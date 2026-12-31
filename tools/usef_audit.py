#!/usr/bin/env python3
"""USEF Auditor Executável por Tier — código, segurança Zero Trust, AI FinOps e MRP."""

from __future__ import annotations

import argparse
import ast
import json
import re
import sys
from contextlib import nullcontext
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pillars" / "audit" / "scripts"))

import secret_scan  # noqa: E402
import usef_bdd  # noqa: E402
import usef_evidence  # noqa: E402
import usef_phases  # noqa: E402
from usef_compile import resolve_tier  # noqa: E402
from usef_tests import run_suite  # noqa: E402

IGNORE_DIRS = {".git", ".venv", "venv", "node_modules", "__pycache__", ".pytest_cache", ".mypy_cache", "dist", ".next"}
JS_EXTS = {".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"}
MOCK_NAMES = {"MagicMock", "AsyncMock"}
CLIENT_NAMES = {"OpenAI", "AsyncOpenAI", "AsyncClient"}
UNSAFE_KEYWORDS = {("shell", True): "subprocess shell=True", ("verify", False): "TLS verify=False"}
JS_TOKEN_STORAGE = re.compile(r"localStorage\.setItem\([^)]*(token|jwt)", re.I)


def iter_files(root: Path) -> list[Path]:
    """Código de produção que pode ser entregue: sem dependências, testes nem arquivos ignorados pelo Git."""
    skipped = IGNORE_DIRS | {"tests", "__tests__"}
    return [
        p
        for p in secret_scan.list_files(root)
        if p.suffix in JS_EXTS | {".py"}
        and not skipped & set(p.relative_to(root).parts[:-1])
        and not p.name.startswith("test_") and ".test." not in p.name and ".spec." not in p.name
    ]


def _name(node: ast.AST) -> str:
    return node.attr if isinstance(node, ast.Attribute) else getattr(node, "id", "")


def inspect_code(files: list[Path], root: Path) -> dict[str, list[str]]:
    """Analisa a sintaxe, não o texto: citar `shell=True` numa mensagem não é usar."""
    hits: dict[str, list[str]] = {"mock": [], "unsafe": [], "timeout": []}
    for path in files:
        rel = path.relative_to(root)
        text = path.read_text(encoding="utf-8", errors="replace")
        if path.suffix in JS_EXTS:
            if JS_TOKEN_STORAGE.search(text):
                hits["unsafe"].append(f"{rel} (JWT/token em localStorage)")
            continue
        try:
            tree = ast.parse(text)
        except (SyntaxError, ValueError) as error:
            hits["unsafe"].append(f"{rel} (não analisável: {error})")
            continue
        for node in ast.walk(tree):
            if isinstance(node, ast.ImportFrom) and (node.module == "unittest.mock" or (
                node.module == "unittest" and any(a.name == "mock" for a in node.names))):
                hits["mock"].append(f"{rel}:{node.lineno}")
            elif isinstance(node, ast.Import) and any(a.name == "unittest.mock" for a in node.names):
                hits["mock"].append(f"{rel}:{node.lineno}")
            elif isinstance(node, ast.Call):
                name = _name(node.func)
                if name in MOCK_NAMES:
                    hits["mock"].append(f"{rel}:{node.lineno}")
                if name in CLIENT_NAMES and not any(k.arg in {"timeout", None} for k in node.keywords):
                    hits["timeout"].append(f"{rel}:{node.lineno}")
                for keyword in node.keywords:
                    value = keyword.value.value if isinstance(keyword.value, ast.Constant) else None
                    label = UNSAFE_KEYWORDS.get((keyword.arg, value)) if isinstance(value, bool) else None
                    if label:
                        hits["unsafe"].append(f"{rel}:{node.lineno} ({label})")
    return hits


def check_env_protection(root: Path) -> tuple[bool, str]:
    tracked = [str(p.relative_to(root)) for p in secret_scan.tracked_env_files(root)]
    if tracked:
        return False, f".env rastreado no Git: {tracked[:5]}"
    if not (root / ".env").is_file():
        return True, "Sem .env exposto"
    if secret_scan.in_git(root):
        ignored = secret_scan.git(root, "check-ignore", "-q", ".env").returncode == 0
    else:
        gi = root / ".gitignore"
        rules = gi.read_text(encoding="utf-8", errors="replace").split() if gi.is_file() else []
        ignored = any(rule.lstrip("/") in {".env", ".env*", "*.env"} for rule in rules)
    return ignored, ".env ignorado pelo Git" if ignored else ".env presente e não ignorado pelo Git"


def audit_project(
    project: Path, tier: int, change: usef_phases.Change | None = None, verify_signed: bool = False
) -> dict:
    """Com `change`, examina o conteúdo do commit; sem ele, a pasta de trabalho."""
    root = change.root if change else project
    sec_hits, _ = secret_scan.scan(root)
    code = inspect_code(iter_files(root), root)
    mock_hits, zt_hits, fin_hits = code["mock"], code["unsafe"], code["timeout"]
    sec_ok, mock_ok, zt_ok, fin_ok = not sec_hits, not mock_hits, not zt_hits, not fin_hits
    env_ok, env_msg = check_env_protection(root)
    if change and env_ok:  # o .env que falta ignorar só existe na pasta de trabalho
        env_ok, env_msg = check_env_protection(project)
    test_code, test_msg, test_output = run_suite(root)
    test_ok = test_code == 0

    checks = [
        {"id": "ZERO_SEGREDO", "passed": sec_ok, "detail": "Limpo" if sec_ok else f"Possível segredo em: {sec_hits[:5]}"},
        {"id": "ENV_PROTEGIDO", "passed": env_ok, "detail": env_msg},
        {"id": "ZERO_MOCK_PROD", "passed": mock_ok, "detail": "Limpo" if mock_ok else f"Mock fora de tests/: {mock_hits[:5]}"},
        {"id": "ZERO_TRUST_SCAN", "passed": zt_ok, "detail": "Limpo" if zt_ok else f"Padrão inseguro: {zt_hits[:5]}"},
        {"id": "AI_FINOPS_TIMEOUT", "passed": fin_ok, "detail": "Limpo" if fin_ok else f"Cliente IA/HTTP sem timeout: {fin_hits[:5]}"},
        {"id": "TESTES_VERDES", "passed": test_ok, "detail": test_msg},
    ]

    if tier >= 2:
        readme_ok = (root / "README.md").is_file()
        checks.append({"id": "README_PRESENTE", "passed": readme_ok, "detail": "README.md presente" if readme_ok else "README.md ausente"})
        ci_ok = (root / ".github" / "workflows").is_dir()
        checks.append({"id": "CI_WORKFLOW", "passed": ci_ok, "detail": ".github/workflows presente" if ci_ok else ".github/workflows ausente"})

    if tier >= 3:
        usef_ok = (root / ".usef" / "CONTEXT.md").is_file() or (root / ".usef" / "HANDOFF.md").is_file()
        checks.append({"id": "USEF_GOVERNANCA", "passed": usef_ok, "detail": ".usef/CONTEXT.md ou HANDOFF.md presente" if usef_ok else "Governança .usef/ ausente"})

    if change:
        checks += usef_phases.check_change(change, tier, test_ok, project)
    evidence = usef_phases.check_evidence(root.resolve(), usef_phases.changed_code(change) if change else [])
    checks += [evidence] if evidence else []
    checks += usef_bdd.check_links(root.resolve(), test_output, [*change.changed, *change.deleted] if change else [])
    if verify_signed:
        sig_ok, sig_msg = usef_evidence.verify_evidence(project.resolve())
        checks.append({"id": "EVIDENCIA_ASSINADA", "passed": sig_ok, "detail": sig_msg})

    for c in checks:
        c.setdefault("status", "PASS" if c["passed"] else "FAIL")
    blocked = any(c["status"] == "FAIL" for c in checks)
    all_ok = all(c["status"] == "PASS" for c in checks)
    return {
        "project": project.name,
        "path": str(project),
        "tier": tier,
        "epistemic_status": "CONFIRMED" if all_ok else "GAP",
        "blocked": blocked,
        "passed": sum(1 for c in checks if c["passed"]),
        "total": len(checks),
        "gaps": [c["id"] for c in checks if c["status"] == "GAP"],
        "checks": checks,
    }


def score(mrp: dict) -> str:
    gaps = f"; GAP: {', '.join(mrp['gaps'])}" if mrp["gaps"] else ""
    return f"({mrp['passed']}/{mrp['total']}{gaps})"


def to_markdown(mrp: dict) -> str:
    lines = [
        f"# Merge-Readiness Pack (MRP) — {mrp['project']}",
        f"- **Tier:** {mrp['tier']}",
        f"- **Status Epistêmico:** `{mrp['epistemic_status']}` {score(mrp)}",
        "",
        "| Gate | Status | Detalhe |",
        "| :--- | :---: | :--- |",
    ]
    for c in mrp["checks"]:
        lines.append(f"| `{c['id']}` | **{c['status']}** | {c['detail'].replace('|', '/')} |")
    return "\n".join(lines) + "\n"


def main() -> None:
    parser = argparse.ArgumentParser(description="Auditor USEF por Tier (gera MRP).")
    parser.add_argument("project_dir", help="Diretório do projeto a auditar")
    parser.add_argument("--tier", type=int, choices=[1, 2, 3], help="Perfil de rigor (padrão: usef_tier do project.yaml, senão 1)")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--staged", action="store_true", help="Examina o conteúdo que entra no commit e cobra as fases (hook)")
    mode.add_argument("--base", metavar="REF", help="Examina o que HEAD acrescentou desde REF e cobra as fases (CI)")
    parser.add_argument("--out", default="", help="Pasta opcional para salvar mrp.json e mrp.md")
    parser.add_argument("--sign-evidence", action="store_true", help="Assina evidências e HANDOFF.md com USEF_EVIDENCE_SIGNING_KEY (exclusivo do CI)")
    parser.add_argument("--verify-evidence", action="store_true", help="Exige e verifica .usef/reports/signed-evidence.json com USEF_EVIDENCE_SIGNING_KEY")
    args = parser.parse_args()

    root = Path(args.project_dir).resolve()
    if not root.is_dir():
        raise SystemExit(f"Diretório inválido: {root}")

    by_commit = args.staged or args.base is not None
    with usef_phases.open_change(root, args.base) if by_commit else nullcontext() as change:
        mrp = audit_project(root, resolve_tier(change.root if change else root, args.tier), change, verify_signed=args.verify_evidence)
    if args.out:
        out_dir = Path(args.out).resolve()
        out_dir.mkdir(parents=True, exist_ok=True)
        (out_dir / "mrp.json").write_text(json.dumps(mrp, indent=2, ensure_ascii=False), encoding="utf-8")
        (out_dir / "mrp.md").write_text(to_markdown(mrp), encoding="utf-8")

    for c in mrp["checks"]:
        print(f"[{c['status']}] {c['id']}: {c['detail']}")
    if not by_commit:
        print("Fases não examinadas: use --staged (conteúdo do commit) ou --base REF (CI).")
    print(f"MRP Final: {mrp['epistemic_status']} {score(mrp)}")
    if mrp["gaps"] and not mrp["blocked"]:
        print("Sem bloqueio, mas sem prova completa: não declare pronto enquanto houver GAP.")
    if mrp["blocked"]:
        raise SystemExit(1)
    if args.sign_evidence:
        try:
            sig_path = usef_evidence.sign_evidence(
                root,
                command=" ".join(["usef", "gate", *sys.argv[1:]]),
                result={
                    "epistemic_status": mrp["epistemic_status"],
                    "passed": mrp["passed"],
                    "total": mrp["total"],
                    "exit_code": 0,
                },
                update_handoff=True,
            )
            print(f"[PASS] EVIDENCIA_ASSINADA: {sig_path}")
        except ValueError as err:
            print(f"[FAIL] EVIDENCIA_ASSINADA: {err}")
            raise SystemExit(1)


if __name__ == "__main__":
    main()
