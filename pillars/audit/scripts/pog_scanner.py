#!/usr/bin/env python3
"""
USEF — Pilar 3: Due Diligence & M&A
POG Scanner: Analisador Estático (AST & Regex) de Anti-Padrões e Dívida Técnica.
Detecta 12 anti-padrões destrutivos, gera pontuação de 0 a 100 e valida Commit Freeze SLSA.
"""

import os
import sys
import json
import re
import ast
import hashlib
import subprocess
from pathlib import Path
from typing import Dict, List, Any

IGNORE_DIRS = {
    ".git", "node_modules", ".next", ".venv", "venv", "__pycache__",
    "dist", "build", "test-results", "playwright-report", "coverage",
    ".gemini", ".agent", ".agents", "fixtures", "scratch", ".docusaurus",
    "site-packages", "lib64"
}

IGNORE_FILES = {
    "package-lock.json", "bun.lock", "bun.lockb", "pnpm-lock.yaml", "yarn.lock"
}

DEFAULT_MIN_SCORE = 60
SQL = r"(?:SELECT\s.+?\sFROM\s|INSERT\s+INTO\s|UPDATE\s+\S+\s+SET\s|DELETE\s+FROM\s)"

POG_RULES = [
    {
        "id": "POG-001",
        "name": "Hardcoded Secret / Token",
        "severity": "CRITICAL",
        "weight": 10,
        "regex": r'''(?i)(?:api_key|secret_key|private_key|auth_token|jwt_secret)\s*[:=]\s*["'][A-Za-z0-9_\-\.]{24,}["']''',
        "extensions": [".py", ".ts", ".js", ".tsx", ".jsx", ".mjs", ".cjs"],
        "skip_tests": True
    },
    {
        "id": "POG-002",
        "name": "Arbitrary Code Execution (eval/exec)",
        "severity": "CRITICAL",
        "weight": 10,
        "regex": r'''(?<![.\w])eval\s*\([^)]+\)|\bnew\s+Function\s*\(''',
        "extensions": [".ts", ".js", ".tsx", ".jsx", ".mjs", ".cjs"]
    },
    {
        "id": "POG-003",
        "name": "Raw SQL Interpolation (SQLi Risk)",
        "severity": "CRITICAL",
        "weight": 10,
        "regex": r'''(?is)`(?=[^`]*?''' + SQL + r''')[^`]*?\$\{[^`]*`''',
        "extensions": [".ts", ".js", ".tsx", ".jsx", ".mjs", ".cjs"],
        "multiline": True
    },
    {
        "id": "POG-004",
        "name": "Sensitive/Auth Data in localStorage",
        "severity": "HIGH",
        "weight": 5,
        "regex": r'''localStorage\.setItem\s*\(\s*["'](?:token|auth|password|jwt|session|cred)''',
        "extensions": [".ts", ".js", ".tsx", ".jsx", ".mjs", ".cjs"]
    },
    {
        "id": "POG-005",
        "name": "Hardcoded Tenant/User ID (Bypass Multi-Tenant)",
        "severity": "HIGH",
        "weight": 5,
        "regex": r'''(?i)(?:tenant_?id|user_?id)\s*[:=]\s*["'](?:1|123|admin|default|test-tenant)["']''',
        "extensions": [".py", ".ts", ".js", ".tsx", ".jsx", ".mjs", ".cjs"],
        "skip_tests": True
    },
    {
        "id": "POG-006",
        "name": "Hardcoded Mock Data in Production Route",
        "severity": "HIGH",
        "weight": 5,
        "regex": r'''(?i)return\s+\[?\s*\{\s*["']?id["']?\s*:\s*["']mock''',
        "extensions": [".ts", ".js", ".tsx", ".jsx", ".mjs", ".cjs", ".py"],
        "skip_tests": True
    },
    {
        "id": "POG-007",
        "name": "Silent Exception Swallowing",
        "severity": "HIGH",
        "weight": 5,
        "regex": r'''\bcatch\s*(?:\([^)]*\)\s*)?\{\s*\}''',
        "extensions": [".ts", ".js", ".tsx", ".jsx", ".mjs", ".cjs"],
        "multiline": True,
        "skip_tests": True
    },
    {
        "id": "POG-008",
        "name": "Hardcoded Localhost in Non-Config Code",
        "severity": "HIGH",
        "weight": 5,
        "regex": r'''https?://(?:localhost|127\.0\.0\.1):[0-9]{2,5}''',
        "extensions": [".py", ".ts", ".js", ".tsx", ".jsx", ".mjs", ".cjs"],
        "skip_tests": True,
        "skip_configs": True
    },
    {
        "id": "POG-010",
        "name": "Untracked Technical Debt (TODO without Ticket)",
        "severity": "MEDIUM",
        "weight": 2,
        "regex": r'''\b(?:TODO|FIXME|HACK|fixme|hack)\b(?!\s*\(?(?:#?REQ-|\w+-\d+|TASK-))''',
        "extensions": [".py", ".ts", ".js", ".tsx", ".jsx", ".mjs", ".cjs"]
    },
    {
        "id": "POG-011",
        "name": "Type Safety Bypass without Rationale",
        "severity": "MEDIUM",
        "weight": 2,
        "regex": r'''//\s*@ts-ignore\s*$|#\s*type:\s*ignore\s*$''',
        "extensions": [".ts", ".tsx", ".py"]
    }
]

TEST_DIRS = {"test", "tests", "__tests__", "spec", "specs", "fixtures", "mocks", "__mocks__", "e2e", "playwright"}
TEST_NAME = re.compile(r"^(test_.*|.*_test|conftest)\.py$|\.(test|spec)\.[mc]?[jt]sx?$|^test_.*\.[mc]?[jt]s$")
CONFIG_NAME = re.compile(r"^(config|settings|setup|env)\.\w+$|\.config\.[jt]s$")


# As três funções recebem o caminho relativo ao alvo: o nome da pasta do projeto não conta.
def is_test_file(rel: Path) -> bool:
    return bool(TEST_DIRS & {p.lower() for p in rel.parts[:-1]}) or bool(TEST_NAME.search(rel.name.lower()))


def is_config_file(rel: Path) -> bool:
    return "config" in {p.lower() for p in rel.parts[:-1]} or bool(CONFIG_NAME.search(rel.name.lower()))


def is_cli_file(rel: Path, content: str) -> bool:
    """Programa de linha de comando: o stdout é a interface dele, não um log."""
    return "scripts" in rel.parts[:-1] or (
        content.startswith("#!") and re.search(r"^if __name__ == ['\"]__main__['\"]:", content, re.M) is not None)


def _is_interpolated_sql(node: ast.AST) -> bool:
    if not isinstance(node, ast.JoinedStr) or not any(isinstance(v, ast.FormattedValue) for v in node.values):
        return False
    text = "".join(str(v.value) if isinstance(v, ast.Constant) else " x " for v in node.values)
    return re.match(r"(?is)\s*" + SQL, text + " ") is not None


def _is_time_sleep(node: ast.AST) -> bool:
    return (isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr == "sleep"
            and isinstance(node.func.value, ast.Name) and node.func.value.id == "time")


def scan_python_ast(rel: Path, content: str) -> List[Dict[str, Any]]:
    findings: List[Dict[str, Any]] = []

    def add(pattern_id: str, name: str, severity: str, weight: int, line: int, snippet: str) -> None:
        findings.append({
            "pattern_id": pattern_id, "name": name, "severity": severity, "weight": weight,
            "file": str(rel), "line": line, "snippet": snippet, "confidence": "CONFIRMED"
        })

    try:
        tree = ast.parse(content, filename=str(rel))
    except (SyntaxError, ValueError) as error:
        add("POG-000", "Unparseable Python File (not analysed)", "HIGH", 5, getattr(error, "lineno", None) or 1, str(error)[:100])
        return findings

    is_test = is_test_file(rel)
    prints_are_logs = not is_test and not is_cli_file(rel, content)
    for node in ast.walk(tree):
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
            if prints_are_logs and node.func.id == "print":
                add("POG-009", "Production print() (Violates Structured Logging)", "MEDIUM", 2, node.lineno, "print(...) call")
            elif node.func.id in {"eval", "exec"}:
                add("POG-002", "Arbitrary Code Execution (eval/exec)", "CRITICAL", 10, node.lineno, f"{node.func.id}(...) call")
        elif isinstance(node, ast.ExceptHandler):
            if not is_test and len(node.body) == 1 and isinstance(node.body[0], ast.Pass):
                add("POG-007", "Silent Exception Swallowing", "HIGH", 5, node.lineno, "except ...: pass")
        elif _is_interpolated_sql(node):
            add("POG-003", "Raw SQL Interpolation (SQLi Risk)", "CRITICAL", 10, node.lineno, "f-string com SQL interpolado")
        elif isinstance(node, ast.AsyncFunctionDef):
            for call in filter(_is_time_sleep, ast.walk(node)):
                add("POG-012", "Synchronous Sleep in Async/Event Loop", "MEDIUM", 2, call.lineno, "time.sleep(...) em função async")
    return findings


def scan_text(rel: Path, content: str) -> List[Dict[str, Any]]:
    findings: List[Dict[str, Any]] = []
    is_test, is_config = is_test_file(rel), is_config_file(rel)
    lines = content.splitlines()
    for rule in POG_RULES:
        if rel.suffix.lower() not in rule["extensions"]:
            continue
        if (rule.get("skip_tests") and is_test) or (rule.get("skip_configs") and is_config):
            continue
        if rule.get("multiline"):
            numbers = [content.count("\n", 0, m.start()) + 1 for m in re.finditer(rule["regex"], content)]
        else:
            numbers = [n for n, line in enumerate(lines, start=1) if re.search(rule["regex"], line)]
        for number in numbers:
            findings.append({
                "pattern_id": rule["id"], "name": rule["name"], "severity": rule["severity"], "weight": rule["weight"],
                "file": str(rel), "line": number, "snippet": lines[number - 1].strip()[:100], "confidence": "CONFIRMED"
            })
    return findings


def read_min_score(target_dir: Path) -> int:
    """O projeto pode exigir mais que o padrão em .usef/project.yaml, nunca menos."""
    config = target_dir / ".usef" / "project.yaml"
    declared = re.search(r"^\s*min_pog_score:\s*(\d+)", config.read_text(encoding="utf-8"), re.M) if config.is_file() else None
    return max(DEFAULT_MIN_SCORE, int(declared.group(1))) if declared else DEFAULT_MIN_SCORE


def get_git_commit(target_dir: Path) -> str:
    try:
        res = subprocess.run(
            ["git", "rev-parse", "HEAD"],
            cwd=str(target_dir),
            capture_output=True,
            text=True,
            timeout=5
        )
        if res.returncode == 0:
            return res.stdout.strip()
    except (OSError, subprocess.TimeoutExpired) as error:
        print(f"⚠️ Commit não identificado: {error}", file=sys.stderr)
    return "UNKNOWN"

def get_lockfile_hash(target_dir: Path) -> str:
    lockfiles = ["bun.lock", "bun.lockb", "package-lock.json", "pnpm-lock.yaml", "poetry.lock"]
    for lf in lockfiles:
        p = target_dir / lf
        if p.exists() and p.is_file():
            return f"{lf}:{hashlib.sha256(p.read_bytes()).hexdigest()[:16]}"
    return "NONE"

def scan_target(target_path: Path) -> Dict[str, Any]:
    target_path = target_path.resolve()
    findings: List[Dict[str, Any]] = []
    files_scanned = 0

    if target_path.is_file():
        candidate_files = [target_path]
    else:
        candidate_files = []
        for root, dirs, files in os.walk(target_path):
            dirs[:] = [d for d in dirs if d not in IGNORE_DIRS and not d.startswith("venv") and not d.startswith(".venv")]
            for f in files:
                if f in IGNORE_FILES:
                    continue
                ext = Path(f).suffix.lower()
                if ext in {".py", ".ts", ".js", ".tsx", ".jsx", ".mjs", ".cjs"}:
                    candidate_files.append(Path(root) / f)

    base = target_path if target_path.is_dir() else target_path.parent
    for fpath in candidate_files:
        # O próprio scanner contém os padrões que procura.
        if fpath == Path(__file__).resolve():
            continue
        files_scanned += 1
        rel = fpath.relative_to(base)
        content = fpath.read_text(encoding="utf-8", errors="replace")
        if fpath.suffix.lower() == ".py":
            findings.extend(scan_python_ast(rel, content))
        findings.extend(scan_text(rel, content))

    # Deduplicar findings por arquivo, linha e pattern_id
    unique_findings = []
    seen = set()
    for f in findings:
        key = (f["file"], f["line"], f["pattern_id"])
        if key not in seen:
            seen.add(key)
            unique_findings.append(f)

    # Cálculo do Score
    total_deductions = sum(f["weight"] for f in unique_findings)
    min_score = read_min_score(base)
    has_critical = any(f["severity"] == "CRITICAL" for f in unique_findings)

    if files_scanned == 0:
        score = 0
        approved = False
        verdict = "NOT_VERIFIABLE — Nenhum arquivo suportado encontrado"
    else:
        score = max(0, 100 - total_deductions)
        approved = score >= min_score and not has_critical
        if has_critical:
            verdict = "Debt — Reprovado para M&A"
        elif score >= 90:
            verdict = "Enterprise Grade — Aprovado para M&A"
        elif score >= 75:
            verdict = "Production Ready"
        elif score >= 60:
            verdict = "MVP — Dívida Técnica Moderada"
        else:
            verdict = "Debt — Reprovado para M&A"

    commit_sha = get_git_commit(base)
    lock_hash = get_lockfile_hash(base)

    return {
        "files_scanned": files_scanned,
        "findings": unique_findings,
        "score": score,
        "verdict": verdict,
        "min_score": min_score,
        "approved": approved,
        "commit_sha": commit_sha,
        "lockfile_sha256": lock_hash
    }

def main():
    target_arg = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else "."
    is_json = "--json" in sys.argv

    target_path = Path(target_arg)
    if not target_path.exists():
        print(f"❌ Diretório ou arquivo não encontrado: {target_arg}", file=sys.stderr)
        sys.exit(1)

    result = scan_target(target_path)
    exit_code = 2 if result["files_scanned"] == 0 else (0 if result["approved"] else 1)

    if is_json:
        print(json.dumps(result, indent=2, ensure_ascii=False))
        sys.exit(exit_code)

    # Output legível / CLI Full
    print("======================================================================")
    print("🔬 POG Scanner — Relatório de Due Diligence (AST & Pattern Analysis)")
    print("======================================================================")
    print(f"Diretório Alvo:      {target_path.resolve()}")
    print(f"Arquivos Analisados: {result['files_scanned']}")
    print(f"Achados Detectados:  {len(result['findings'])}")
    print("----------------------------------------------------------------------")
    if result["files_scanned"] == 0:
        print("  ⚠️ NOT_VERIFIABLE: Nenhum arquivo suportado encontrado no escopo escaneado.")
    elif result["findings"]:
        for f in result["findings"][:25]:
            sev_badge = "🔴 CRITICAL" if f["severity"] == "CRITICAL" else "🟡 HIGH" if f["severity"] == "HIGH" else "⚪ MEDIUM"
            print(f"  {sev_badge} [{f['pattern_id']}] {f['file']}:{f['line']} — {f['name']}")
            print(f"     Trecho: {f['snippet']}")
        if len(result["findings"]) > 25:
            print(f"  ... e mais {len(result['findings']) - 25} ocorrências.")
    else:
        print("  ✅ Nenhum anti-padrão POG detectado no escopo escaneado.")
    print("----------------------------------------------------------------------")
    print(f"Score: {result['score']}/100")
    print(f"Mínimo exigido: {result['min_score']}/100, sem achado CRITICAL")
    print(f"Veredicto: {result['verdict']}")
    print(f"Commit Freeze SLSA: {result['commit_sha']} | Lockfile SHA: {result['lockfile_sha256']}")
    print("======================================================================")

    sys.exit(exit_code)

if __name__ == "__main__":
    main()
