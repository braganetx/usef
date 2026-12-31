#!/usr/bin/env python3
"""Executa a suíte do projeto e só aprova quando houve ao menos um teste executado e aprovado.

Saída: 0 = testes verdes; 1 = suíte falhou; 2 = nada foi testado (NOT_VERIFIABLE).
Limite conhecido: detecta suíte vazia ou de fachada, não um script feito para forjar a saída.
"""

from __future__ import annotations

import json
import os
import re
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

IGNORE_DIRS = {".git", ".venv", "venv", "node_modules", "__pycache__", "dist", ".next", "fixtures"}
# Com estas variáveis o executor muda o relatório (o Bun omite os testes aprovados); o CI não as tem.
AGENT_VARS = {"CLAUDECODE", "AGENT", "AI_AGENT", "REPL_ID"}
E2E_SCRIPT = "test:e2e"
TIMEOUT_S = int(os.environ.get("USEF_TEST_TIMEOUT", "900"))

RUNNERS = re.compile(
    r"\b(?:node\b.*\s--test|bun test|jest|vitest|mocha|ava|tap|playwright|cypress|pytest|unittest|"
    r"cargo test|go test|deno test|tox|nox|turbo|nx|lerna)\b"
)
COUNTERS = (
    re.compile(r"^(?:#|ℹ) pass (\d+)", re.M),                 # node:test
    re.compile(r"^Ran (\d+) tests? in ", re.M),                # unittest
    re.compile(r"\b(\d+) (?:passed|passing|pass)\b"),          # pytest, jest, vitest, mocha, bun, cargo
)
NODE_EMPTY_FILE = re.compile(r"^(?:✔ \S+\.(?:[cm]?[jt]sx?) \([\d.]+ms\)|ok \d+ - \S+\.(?:[cm]?[jt]sx?))$", re.M)
FAILURES = (
    re.compile(r"^(?:#|ℹ) fail [1-9]", re.M),                  # node:test
    re.compile(r"^FAILED \((?:failures|errors)=", re.M),       # unittest
    re.compile(r"^=* ?(?:\d+ \w+, )*[1-9]\d* (?:failed|errors?)\b.* in [\d.]+s", re.M),  # pytest
    re.compile(r"^\s*Tests:?\s+(?:.*\s)?[1-9]\d* failed\b", re.M),  # jest, vitest
    re.compile(r"^\s*[1-9]\d* failing\b", re.M),              # mocha
    re.compile(r"^test result: FAILED", re.M),                 # cargo
    re.compile(r"^--- FAIL: ", re.M),                          # go
)
GO_PACKAGE = re.compile(r"^ok\s+\S+\s+(?:[\d.]+s|\(cached\))(?!.*no tests)", re.M)
DIRECT_RUNNERS = {"jest", "vitest", "mocha", "ava", "tap", "playwright", "cypress", "pytest", "tox", "nox", "turbo", "nx", "lerna"}
SUBCMD_RUNNERS = {"bun", "cargo", "go", "deno"}
WRAPPERS = {"npx", "pnpx", "bunx", "cross-env", "dotenv", "env", "sudo", "timeout"}
RUN_WRAPPERS = {"uv", "poetry", "pdm", "pipenv", "hatch", "rye"}
INTERPRETERS = re.compile(r"(?:node|bun|deno|tsx|ts-node|npx|python[\d.]*|(?:ba|z|da)?sh|make|\.)$")
ANSI = re.compile(r"\x1b\[[0-9;]*m")


def count_passed(output: str) -> int:
    text = ANSI.sub("", output)
    total = sum(int(n) for pattern in COUNTERS for n in pattern.findall(text)) + len(GO_PACKAGE.findall(text))
    return max(0, total - len(NODE_EMPTY_FILE.findall(text)))


def reports_failure(output: str) -> bool:
    text = ANSI.sub("", output)
    return any(pattern.search(text) for pattern in FAILURES)


def called_scripts(body: str) -> list[str]:
    return re.findall(r"\b(?:npm|pnpm|yarn|bun)\s+(?:run\s+)?([\w:.-]+)", body)


def reaches(scripts: dict[str, str], name: str, target: str, seen: frozenset[str] = frozenset()) -> bool:
    """`name` já executa `target`, direta ou indiretamente?"""
    called = [c for c in called_scripts(str(scripts.get(name, ""))) if c in scripts and c not in seen]
    return target in called or any(reaches(scripts, c, target, seen | {name, c}) for c in called)


def split_segments(body: str) -> tuple[list[list[str]], list[str]] | None:
    """Divide um script shell em segmentos e operadores; devolve None se o shell for inválido."""
    lexer = shlex.shlex(body.replace("\n", " ; "), posix=True, punctuation_chars=True)
    lexer.whitespace_split, lexer.commenters = True, ""
    try:
        tokens = list(lexer)
    except ValueError:
        return None
    segments: list[list[str]] = [[]]
    operators: list[str] = []
    for token in tokens:
        operator = token.strip("()")
        if operator in {"||", "&&", "|", ";", "&"}:
            operators.append(operator)
            segments.append([])
        elif operator:
            segments[-1].append(token)
    return segments, operators


def unwrap_command(segment: list[str]) -> list[str]:
    words = list(segment)
    while words and re.match(r"^[A-Za-z_]\w*=.*", words[0]):
        words.pop(0)
    while words:
        cmd = Path(words[0]).name
        if cmd in WRAPPERS:
            words.pop(0)
            while words and (words[0].startswith("-") or re.match(r"^[A-Za-z_]\w*=.*", words[0]) or (cmd == "timeout" and re.match(r"^\d+[smhd]?$", words[0]))):
                words.pop(0)
        elif cmd in RUN_WRAPPERS and len(words) > 1 and words[1] == "run":
            words = words[2:]
        else:
            break
    return words


def runs_tests(segment: list[str], scripts: dict[str, str], root: Path, seen: frozenset[str] = frozenset()) -> bool:
    """O trecho executa a suíte? Citar o nome do executor em `echo` ou num arquivo não conta."""
    words = unwrap_command(segment)
    if not words:
        return False
    cmd = Path(words[0]).name
    if cmd in {"npm", "pnpm", "yarn", "bun"} and len(words) > 1:
        target = words[2] if words[1] == "run" and len(words) > 2 else words[1]
        if target in scripts and target not in seen:
            return uses_real_runner(scripts[target], root, scripts, seen | {target})
    if cmd in DIRECT_RUNNERS or (cmd in SUBCMD_RUNNERS and len(words) > 1 and words[1] == "test"):
        return True
    if cmd == "node" and "--test" in words[1:]:
        return True
    if re.match(r"^python[\d.]*$", cmd) and len(words) >= 3 and words[1] == "-m" and words[2] in {"unittest", "pytest"}:
        return True
    return bool(INTERPRETERS.match(cmd) or (root / words[0]).is_file()) and any(
        (root / token.strip("\"'")).is_file() for token in words
    )


def uses_real_runner(command: str, root: Path, scripts: dict[str, str] | None = None, seen: frozenset[str] = frozenset()) -> bool:
    parsed = split_segments(command)
    if not parsed:
        return False
    segments, _ = parsed
    return any(runs_tests(seg, scripts or {}, root, seen) for seg in segments if seg)


def masked_result(scripts: dict[str, str], name: str, root: Path, seen: frozenset[str] = frozenset()) -> str | None:
    """Devolve o script em que a falha da suíte não chega ao código de saída (`|| true`, `; exit 0`, `| cat`)."""
    if name in seen or name not in scripts:
        return None
    body = str(scripts[name])
    parsed = split_segments(body)
    if not parsed:
        return body
    segments, operators = parsed
    for i, segment in enumerate(segments):
        if not runs_tests(segment, scripts, root):
            continue
        # Depois da suíte, só `&&` preserva a falha; o resto precisa terminar em erro explícito.
        rest = [s for s in segments[i + 1:] if s]
        lost = next((op for op in operators[i:] if op != "&&"), None)
        restored = any(s[0] == "false" or (s[0] == "exit" and s[1:] and s[1] != "0") for s in rest)
        if segment[0] == "!" or (lost and (rest or lost == "&") and not restored):
            return body
        called = called_scripts(" ".join(segment))
        for inner in called:
            found = masked_result(scripts, inner, root, seen | {name})
            if found:
                return found
    return None


def python_tests(root: Path) -> list[str]:
    found: list[str] = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in IGNORE_DIRS]
        found += [
            str((Path(dirpath) / f).relative_to(root))
            for f in filenames
            if f.endswith(".py") and (f.startswith("test_") or f.endswith("_test.py"))
        ]
    return sorted(found)


def execute(cmd: list[str], root: Path) -> tuple[int, str]:
    env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_") and k not in AGENT_VARS | {"NODE_TEST_CONTEXT"}}
    env.update(CI="true", NO_COLOR="1")
    try:
        res = subprocess.run(cmd, cwd=root, capture_output=True, text=True, errors="replace", timeout=TIMEOUT_S, env=env)
    except subprocess.TimeoutExpired:
        return 1, f"{cmd[0]} excedeu {TIMEOUT_S}s"
    except OSError as error:
        return 1, f"{cmd[0]} não pôde ser executado: {error}"
    return res.returncode, f"{res.stdout}\n{res.stderr}"


def python_command(root: Path, files: list[str]) -> list[str]:
    local = root / ".venv" / "bin" / "pytest"
    pytest_bin = str(local) if local.is_file() else shutil.which("pytest")
    return [pytest_bin, "-v", "--tb=short"] if pytest_bin else [sys.executable, "-m", "unittest", "-v", *files]


def run_suite(root: Path, script: tuple[str, str] | None = None) -> tuple[int, str, str]:
    """Devolve (código, resumo, saída completa). `script` = (gerenciador, nome) roda só aquele script.

    Sem `script`, roda também `test:e2e`, se existir e a suíte principal não o chamar (REQ-007).
    """
    outputs: list[str] = []
    summary: list[str] = []

    def step(label: str, cmd: list[str]) -> int:
        code, out = execute(cmd, root)
        outputs.append(out)
        passed = count_passed(out)
        summary.append(f"{label}: exit={code}, {passed} testes aprovados")
        if code == 0 and reports_failure(out):
            summary.append("a suíte relatou falha, mas saiu com 0")
            return 1
        return 1 if code != 0 else (0 if passed else 2)

    def run_script(manager: str, scripts: dict[str, str], name: str) -> tuple[int, str]:
        """(código, motivo da recusa); a recusa acontece antes de executar."""
        if not uses_real_runner(str(scripts[name]), root, scripts, frozenset({name})):
            return 2, f'o script "{name}" não chama nenhum executor de testes: {scripts[name]}'
        masked = masked_result(scripts, name, root)
        if masked:
            return 2, f'o script "{name}" descarta o resultado da suíte: {masked}'
        return step(f"{manager} run {name}", [manager, "run", name]), ""

    codes: list[int] = []
    scripts: dict[str, str] = {}
    name: str | None = None
    manager = script[0] if script else "npm" if shutil.which("npm") else "bun"
    pkg_file = root / "package.json"
    if pkg_file.is_file():
        try:
            scripts = json.loads(pkg_file.read_text(encoding="utf-8")).get("scripts") or {}
        except (ValueError, AttributeError) as error:
            return 1, f"package.json inválido: {error}", ""
        name = script[1] if script else next((n for n in ("test", "test:unit") if n in scripts), None)
        if script and name not in scripts:
            return 1, f'script "{name}" inexistente em package.json', ""
        if name:
            code, refusal = run_script(manager, scripts, name)
            if refusal:
                return code, refusal, ""
            codes.append(code)

    files = [] if script else python_tests(root)
    if files and not re.search(r"^Ran \d+ tests? in |\d+ passed.* in [\d.]+s", "\n".join(outputs), re.M):
        codes.append(step("python", python_command(root, files)))

    if not codes and not script:
        for manifest, cmd in (("bun.lock", ["bun", "test"]), ("Cargo.toml", ["cargo", "test"]), ("go.mod", ["go", "test", "-v", "./..."])):
            if (root / manifest).is_file():
                codes.append(step(" ".join(cmd), cmd))
                break
    if not script and E2E_SCRIPT in scripts and not (name and reaches(scripts, name, E2E_SCRIPT)):
        code, refusal = run_script(manager, scripts, E2E_SCRIPT)
        if refusal:
            return 1 if 1 in codes else code, "; ".join([*summary, refusal]), "\n".join(outputs)
        codes.append(code)

    if not codes:
        return 2, "nenhuma suíte executável encontrada", ""
    code = 1 if 1 in codes else max(codes)
    return code, "; ".join(summary), "\n".join(outputs)


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    print(f"🧪 USEF Test Runner — Verificação Automatizada de Testes (Art. XI)\nDiretório: {root}", flush=True)
    script = (sys.argv[3], sys.argv[4]) if len(sys.argv) == 5 and sys.argv[2] == "--script" else None
    code, summary, output = run_suite(root, script)
    if code == 1:
        print("\n".join(output.strip().splitlines()[-60:]))
    label = {0: "✅ APROVADO", 1: "❌ REPROVADO", 2: "⚠️ NOT_VERIFIABLE"}[code]
    print(f"{label}: {summary}")
    if script:
        return code
    import usef_bdd  # importa este módulo; no topo fecharia um ciclo

    linked, text = usef_bdd.report(root, output)
    print(text)
    return code if linked else code or 1


if __name__ == "__main__":
    sys.exit(main())
