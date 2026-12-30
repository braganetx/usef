#!/usr/bin/env python3
"""Fases obrigatórias (REQ-007): examina o conteúdo de um commit, não a pasta de trabalho.

A fase atual nunca é gravada. Ela é calculada, por requisito, a partir da evidência
que está dentro do próprio commit. O hook (`--staged`) e o CI (`--base`) usam este módulo.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from pathlib import Path, PurePosixPath

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pillars" / "audit" / "scripts"))

from secret_scan import clean_env  # noqa: E402
from usef_tests import run_suite  # noqa: E402

MATRIX = ".usef/reports/traceability.json"
FILTERS = ("Dor Real", "Disposição a Pagar", "Viabilidade Técnica", "Defensabilidade")
MIN_QUOTE = 15
INSTALLED_DIRS = ("node_modules", ".venv", "venv")
TEST_DIRS = {"tests", "test", "__tests__"}
TEST_NAME = re.compile(r"^test_|^conftest\.py$|_test\.\w+$|\.(?:test|spec|cy)\.")
CODE_EXTS = set(
    ".js .jsx .mjs .cjs .ts .tsx .mts .cts .vue .svelte .astro .py .sh .bash .zsh .ps1 .go .rs .java .kt .kts .scala "
    ".swift .m .c .h .cc .cpp .hpp .cs .fs .rb .php .pl .lua .dart .ex .exs .erl .clj .hs .r .sql .tf .sol".split()
)


@dataclass
class Change:
    """Um commit (ou intervalo) extraído em pasta temporária."""

    root: Path
    head: str
    base: str
    prefix: str
    repo: Path
    changed: list[str]
    deleted: list[str]
    delivery: bool


def git(repo: Path, *args: str, index: str | None = None) -> str:
    env = clean_env()
    if index:
        env["GIT_INDEX_FILE"] = index
    res = subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True, errors="replace", env=env)
    if res.returncode != 0:
        raise SystemExit(f"❌ git {args[0]} falhou: {res.stderr.strip() or 'sem detalhe'}")
    return res.stdout


def git_ok(repo: Path, *args: str) -> str:
    """Consulta opcional: vazio quando a referência não existe."""
    res = subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True, env=clean_env())
    return res.stdout.strip() if res.returncode == 0 else ""


def empty_tree(repo: Path) -> str:
    return git(repo, "hash-object", "-w", "-t", "tree", "/dev/null").strip()


def commit_index() -> str | None:
    """Índice que o Git passou ao hook; em `git commit <arquivo>` não é o índice comum."""
    given = os.environ.get("GIT_INDEX_FILE")
    return os.path.abspath(given) if given else None


def staged_trees(repo: Path) -> tuple[str, str]:
    head = git(repo, "write-tree", index=commit_index()).strip()
    return head, git_ok(repo, "rev-parse", "--verify", "-q", "HEAD^{tree}") or empty_tree(repo)


def range_trees(repo: Path, base: str) -> tuple[str, str]:
    head = git(repo, "rev-parse", "HEAD^{tree}").strip()
    if re.fullmatch(r"0{40}|0{64}", base):  # primeiro push do ramo
        return head, empty_tree(repo)
    commit = git_ok(repo, "rev-parse", "--verify", "-q", "--end-of-options", f"{base}^{{commit}}") if base else ""
    common = git_ok(repo, "merge-base", commit, "HEAD") if commit else ""
    if not common:
        raise SystemExit(f"❌ Fases não verificadas: base '{base}' vazia ou fora do histórico (no CI, use fetch-depth: 0).")
    return head, git(repo, "rev-parse", f"{common}^{{tree}}").strip()


def is_delivery(repo: Path) -> bool:
    """Commit direto no ramo principal já é entrega."""
    default = git_ok(repo, "symbolic-ref", "--short", "-q", "refs/remotes/origin/HEAD").removeprefix("origin/")
    return git_ok(repo, "symbolic-ref", "--short", "-q", "HEAD") in {"main", "master", default} - {""}


def extract(repo: Path, tree: str, prefix: str, dest: Path, project: Path) -> Path:
    """Grava a árvore em `dest` e reaproveita as dependências já instaladas na pasta de trabalho."""
    dest.mkdir(parents=True)
    index = str(dest.with_name(dest.name + ".index"))
    git(repo, "read-tree", tree, index=index)
    git(repo, "checkout-index", "-a", f"--prefix={dest}/", index=index)
    git(dest, "init", "-q", "--template=")
    git(dest, "-c", "core.safecrlf=false", "add", "-Af")
    root = dest / prefix
    if not root.is_dir():
        raise SystemExit(f"❌ O projeto não existe no conteúdo do commit: {prefix}")
    for folder, names, _ in os.walk(root):
        names[:] = [n for n in names if n != ".git" and n not in INSTALLED_DIRS]
        for name in INSTALLED_DIRS:
            source, link = project / Path(folder).relative_to(root) / name, Path(folder) / name
            if source.is_dir() and not link.exists():
                link.symlink_to(source.resolve(), target_is_directory=True)
    return root


@contextmanager
def open_change(project: Path, base: str | None) -> Iterator[Change]:
    """`base` None = índice do Git (hook); senão, tudo o que HEAD acrescentou desde a base (CI)."""
    repo = Path(git(project, "rev-parse", "--show-toplevel").strip())
    prefix = git(project, "rev-parse", "--show-prefix").strip()
    head, before = staged_trees(repo) if base is None else range_trees(repo, base)

    def touched(kind: str) -> list[str]:
        names = git(repo, "diff-tree", "-r", "-z", "--no-renames", "--name-only", f"--diff-filter={kind}", before, head).split("\0")
        return [n.removeprefix(prefix) for n in names if n and n.startswith(prefix)]

    changed, deleted = touched("d"), touched("D")
    temp = Path(tempfile.mkdtemp(prefix="usef-commit-")).resolve()
    try:
        root = extract(repo, head, prefix, temp / "novo" / repo.name, project)
        yield Change(root, head, before, prefix, repo, changed, deleted, base is not None or is_delivery(repo))
    finally:
        shutil.rmtree(temp, ignore_errors=True)


def is_test(rel: str) -> bool:
    path = PurePosixPath(rel)
    return bool(TEST_DIRS & set(path.parts[:-1]) or TEST_NAME.search(path.name))


def is_code(root: Path, rel: str) -> bool:
    path = PurePosixPath(rel)
    if path.parts[0] == ".usef" or is_test(rel):
        return False
    if path.suffix:
        return path.suffix.lower() in CODE_EXTS
    file = root / rel
    if not file.is_file():
        return False
    with file.open("rb") as handle:
        return handle.read(2) == b"#!"


def as_list(value: object) -> list[str]:
    items = value if isinstance(value, list) else [value]
    return [i for i in items if isinstance(i, str) and i.strip()]


def project_file(root: Path, rel: str) -> Path | None:
    """Arquivo existente dentro do projeto; None também para nome que o sistema não aceita (longo demais, byte nulo)."""
    try:
        file = (root / rel).resolve()
        return file if rel and file.is_relative_to(root) and file.is_file() else None
    except (OSError, ValueError):
        return None


def read_evidence(root: Path, ref: str) -> str | None:
    """Texto do arquivo citado; None se ausente, vazio, fora do projeto ou sem a âncora indicada."""
    rel, _, anchor = ref.partition("#")
    file = project_file(root, rel)
    if file is None:
        return None
    text = file.read_text(encoding="utf-8", errors="replace")
    return text if text.strip() and anchor in text else None


def cites(text: str, *names: str) -> bool:
    return any(re.search(rf"(?<!\w){re.escape(name)}(?!\w)", text) for name in names)


def check_viability(root: Path, ref: str) -> dict:
    """Confere se o trecho citado existe na fonte. Se a fonte é verdadeira, ninguém aqui consegue provar."""
    text = read_evidence(root, ref)
    result: dict = {"filters": [], "problems": [], "unverifiable": []}
    if text is None:
        result["problems"].append(f"arquivo ausente: {ref}")
        return result
    analysis = (root / ref).resolve()
    used: set[str] = set()

    def judge(name: str) -> tuple[str, str]:
        lines = re.findall(rf"^[-*]\s*\**{name}\**\s*:\s*\**(\w+)\**\s*(?:—|–|-)\s*(\S.*?)\s*$", text, re.I | re.M)
        if len(lines) != 1:
            return "GAP", "sem evidência declarada" if not lines else "declarado mais de uma vez"
        status, rest = lines[0]
        if status == "NOT_VERIFIABLE":
            return status, rest
        cited = re.fullmatch(r"(\S+)\s*(?:—|–|-)\s*[\"“](.+)[\"”]", rest)
        if status != "CONFIRMED" or not cited:
            return "GAP", 'use: CONFIRMED — arquivo — "trecho literal"'
        source = (analysis.parent / cited[1]).resolve()
        quote = " ".join(cited[2].split())
        if source == analysis or not source.is_relative_to(root) or not source.is_file():
            return "GAP", f"evidência não encontrada: {cited[1]}"
        if len(quote) < MIN_QUOTE or quote in used:
            return "GAP", "trecho curto demais ou já usado em outro filtro"
        if quote not in " ".join(source.read_text(encoding="utf-8", errors="replace").split()):
            return "GAP", f"trecho não encontrado em {cited[1]}"
        used.add(quote)
        return "CONFIRMED", cited[1]

    for name in FILTERS:
        status, detail = judge(name)
        result["filters"].append({"name": name, "status": status, "detail": detail})
        if status == "GAP":
            result["problems"].append(f"{name}: {detail}")
        elif status == "NOT_VERIFIABLE":
            result["unverifiable"].append(name)
    decisions = re.findall(r"^[-*]\s*\**Decisão do usuário\**\s*:\s*\**(\w+)\**\s*(?:—|–|-)\s*\S", text, re.I | re.M)
    if any(d != "GO" for d in decisions):
        result["problems"].append("a decisão do usuário não é GO")
    elif result["unverifiable"] and not decisions:
        result["problems"].append(f"{', '.join(result['unverifiable'])} sem fonte: falta a linha 'Decisão do usuário: GO — motivo'")
    return result


def missing_phase(root: Path, req_id: str, req: dict, tier: int) -> tuple[str, list[str]]:
    """Devolve (primeira fase sem evidência ou "", filtros de viabilidade sem fonte)."""
    phases = req.get("phases") if isinstance(req.get("phases"), dict) else {}

    description = read_evidence(root, f".usef/requirements/{req_id}.md")
    if not description or not re.search(r"^\s*[-*] \[[ xX]\] \S", description, re.M):
        return f"escopo (.usef/requirements/{req_id}.md sem critério de aceite)", []
    specs = [read_evidence(root, s) for s in as_list(req.get("specifications"))]
    if not specs or not all(s and re.search(r"^\s*(?:Cenário|Esquema do Cenário|Scenario|Scenario Outline):", s, re.M) for s in specs):
        return "escopo (especificação sem cenário)", []

    sources = as_list(phases.get("viabilidade"))
    if len(sources) != 1:
        return "viabilidade (indique um arquivo em phases.viabilidade)", []
    viability = check_viability(root, sources[0])
    if viability["problems"]:
        return f"viabilidade ({'; '.join(viability['problems'])})", []

    required = [("architecture", "documento de arquitetura")]
    required += [("adr", "ADR")] if tier >= 2 else []
    required += [("security", "modelo de ameaças")] if tier >= 3 else []
    for key, label in required:
        refs = as_list(req.get(key))
        if not refs or any(read_evidence(root, r) is None for r in refs):
            return f"arquitetura ({label} ausente em `{key}`)", []

    tasks = as_list(req.get("tasks"))
    plans = [read_evidence(root, p) for p in as_list(phases.get("sprint"))]
    if not tasks or not any(p and cites(p, req_id, *tasks) for p in plans):
        return f"sprint (phases.sprint não cita {req_id} nem a tarefa)", []

    tests = as_list(req.get("tests"))
    if not tests or any(read_evidence(root, t) is None for t in tests):
        return "qa (nenhum teste existente ligado ao requisito)", []
    return "", viability["unverifiable"]


def load_requirements(root: Path) -> dict[str, dict] | None:
    text = read_evidence(root, MATRIX)
    try:
        found = json.loads(text or "")["requirements"]
        return {k: v for k, v in found.items() if isinstance(v, dict)}
    except (ValueError, KeyError, TypeError, AttributeError):
        return None


def documented(change: Change, req_id: str, req: dict) -> bool:
    """Só vale documento alterado nesta entrega com uma linha nova que cite o requisito."""
    phases = req.get("phases") if isinstance(req.get("phases"), dict) else {}
    for rel in as_list(phases.get("documentacao")):
        if rel in change.changed:
            diff = git(change.repo, "diff-tree", "-p", "--no-renames", "--no-ext-diff", "-U0", change.base, change.head, "--", f":(literal){change.prefix}{rel}")
            if cites("\n".join(line[1:] for line in diff.splitlines() if line.startswith("+") and not line.startswith("+++")), req_id):
                return True
    return False


def check(check_id: str, status: str, detail: str) -> dict:
    return {"id": check_id, "passed": status == "PASS", "status": status, "detail": detail}


def summarize(problems: list[str]) -> str:
    return " | ".join(problems[:5]) + (f" | e mais {len(problems) - 5}" if len(problems) > 5 else "")


def check_phases(change: Change, code: list[str], tier: int) -> list[dict]:
    if not code:
        return [check("FASES_OBRIGATORIAS", "PASS", "nenhum código de produção alterado"),
                check("ENTREGA_DOCUMENTADA", "PASS", "nenhum código de produção alterado")]
    requirements = load_requirements(change.root)
    if requirements is None:
        return [check("FASES_OBRIGATORIAS", "FAIL", f"fase pulada: escopo ({MATRIX} ausente ou ilegível)"),
                check("ENTREGA_DOCUMENTADA", "FAIL", "sem requisito não há o que documentar")]

    results = {r: missing_phase(change.root, r, req, tier) for r, req in requirements.items()
               if set(code) & set(as_list(req.get("code_files")))}
    orphans, blocked, used, undocumented = [], {}, set(), set()
    docs = {r: documented(change, r, requirements[r]) for r in results}
    for rel in code:
        owners = [r for r in results if rel in as_list(requirements[r].get("code_files"))]
        ready = [r for r in owners if not results[r][0]]
        if not owners:
            orphans.append(rel)
        elif not ready:
            blocked.update({r: results[r][0] for r in owners})
        else:
            used.update(ready)
        if owners and not any(docs[r] for r in ready or owners):
            undocumented.add(" ou ".join(ready or owners))

    problems = [f"{r}: {why}" for r, why in sorted(blocked.items())]
    if orphans:
        problems.append(f"escopo (código sem requisito: {', '.join(orphans[:5])}{' e outros' if len(orphans) > 5 else ''})")
    if problems:
        phases = check("FASES_OBRIGATORIAS", "FAIL", f"fase pulada — {summarize(problems)}")
    else:
        accepted = sorted({name for r in used for name in results[r][1]})
        note = f"; NOT_VERIFIABLE aceito pelo usuário: {', '.join(accepted)}" if accepted else ""
        phases = check("FASES_OBRIGATORIAS", "PASS", f"{', '.join(sorted(used))} com escopo, viabilidade, arquitetura, sprint e QA; veracidade das fontes é NOT_VERIFIABLE{note}")

    if undocumented:
        detail = f"sem documento alterado que cite: {', '.join(sorted(undocumented))}"
        docs_check = check("ENTREGA_DOCUMENTADA", "FAIL", detail) if change.delivery else check("ENTREGA_DOCUMENTADA", "GAP", f"pendente até a entrega: {detail}")
    elif orphans:
        docs_check = check("ENTREGA_DOCUMENTADA", "FAIL", "há código sem requisito para documentar")
    else:
        docs_check = check("ENTREGA_DOCUMENTADA", "PASS", "documentação alterada cita os requisitos")
    return [phases, docs_check]


def evidence_problem(root: Path, req: dict) -> str:
    """Mesmas exigências de `audit rtm --verify`, sem executar o comando: quem executa é o `audit full`."""
    links = req.get("evidence_links")
    if not isinstance(links, list) or not links:
        return "nenhuma evidência em `evidence_links`"
    if any(not isinstance(e, dict) or not (e.get("path") or e.get("command")) for e in links):
        return "evidência sem arquivo nem comando"
    tests = [e for e in links if e.get("type") == "test"]
    if not tests:
        return "nenhum teste entre as evidências"
    if any(not as_list(e.get("command")) for e in tests):
        return "evidência de teste sem comando"
    lost = [str(e["path"]) for e in links if e.get("path") and not inside(root, str(e["path"]))]
    return f"arquivo de evidência inexistente: {', '.join(lost)}" if lost else ""


def inside(root: Path, rel: str) -> bool:
    file = (root / rel).resolve()
    return file.is_relative_to(root) and file.exists()


def check_evidence(root: Path, code: list[str]) -> dict | None:
    """Requisito sem evidência nunca convive com CONFIRMED; só bloqueia se o commit mexe no código dele."""
    if not (root / MATRIX).is_file():
        return None
    requirements = load_requirements(root)
    if requirements is None:
        return check("EVIDENCIA_LIGADA", "FAIL", f"{MATRIX} ilegível")
    if not requirements:
        return check("EVIDENCIA_LIGADA", "PASS", "nenhum requisito na matriz")
    found = {r: why for r, req in requirements.items() if (why := evidence_problem(root, req))}
    if not found:
        return check("EVIDENCIA_LIGADA", "PASS", "todo requisito tem teste ligado como evidência; a execução é do `audit full`")
    touched = [r for r in found if set(code) & set(as_list(requirements[r].get("code_files")))]
    order = touched + [r for r in found if r not in touched]
    return check("EVIDENCIA_LIGADA", "FAIL" if touched else "GAP", summarize([f"{r}: {found[r]}" for r in order]))


def check_test_proof(change: Change, code: list[str], tier: int, suite_green: bool, project: Path) -> dict:
    """Devolve o código à versão anterior, mantém os testes novos e espera que a suíte falhe."""
    unproven = "FAIL" if tier >= 3 else "GAP"
    if not code:
        return check("TESTE_PROVA_CODIGO", "PASS", "nenhum código de produção alterado")
    if not suite_green:
        return check("TESTE_PROVA_CODIGO", unproven, "não examinado: a suíte não está verde")
    if not any(is_test(rel) for rel in change.changed):
        return check("TESTE_PROVA_CODIGO", unproven, "código alterado sem nenhum teste novo ou alterado")

    temp = Path(tempfile.mkdtemp(prefix="usef-sem-codigo-")).resolve()
    try:
        root = extract(change.repo, change.head, change.prefix, temp / change.repo.name, project)
        old = extract(change.repo, change.base, "", temp / "base" / change.repo.name, project) / change.prefix
        for rel in code:
            (root / rel).unlink()
            if (old / rel).is_file():
                shutil.copy2(old / rel, root / rel)
        code_exit, summary, _ = run_suite(root)
    finally:
        shutil.rmtree(temp, ignore_errors=True)
    if code_exit == 1:
        return check("TESTE_PROVA_CODIGO", "PASS", "a suíte falha sem o código novo e passa com ele; ordem em que foram escritos: GAP")
    return check("TESTE_PROVA_CODIGO", unproven, f"nenhum teste falha sem o código novo ({summary})")


def changed_code(change: Change) -> list[str]:
    return [rel for rel in change.changed if is_code(change.root, rel)]


def check_change(change: Change, tier: int, suite_green: bool, project: Path) -> list[dict]:
    code = changed_code(change)
    return [*check_phases(change, code, tier), check_test_proof(change, code, tier, suite_green, project)]


def main() -> None:
    """Uso interno de `usef product eval`: confere só os filtros de um arquivo de viabilidade."""
    if len(sys.argv) != 2:
        raise SystemExit("Uso: usef_phases.py <viabilidade.md>")
    file, cwd = Path(sys.argv[1]).resolve(), Path.cwd()
    root = cwd if file.is_relative_to(cwd) else file.parent
    print(json.dumps(check_viability(root, str(file.relative_to(root))), ensure_ascii=False))


if __name__ == "__main__":
    main()
