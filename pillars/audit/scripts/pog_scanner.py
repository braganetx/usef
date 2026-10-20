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
    ".gemini", ".agent", ".agents", "fixtures", "scratch", ".docusaurus"
}

IGNORE_FILES = {
    "package-lock.json", "bun.lock", "bun.lockb", "pnpm-lock.yaml", "yarn.lock",
    "pog_scanner.py", "secret_leak_scan.sh", "license_audit.py"
}

POG_RULES = [
    {
        "id": "POG-001",
        "name": "Hardcoded Secret / Token",
        "severity": "CRITICAL",
        "weight": 10,
        "regex": r'''(?i)(?:api_key|secret_key|private_key|auth_token|jwt_secret)\s*[:=]\s*["'][A-Za-z0-9_\-\.]{24,}["']''',
        "extensions": [".py", ".ts", ".js", ".tsx", ".jsx"]
    },
    {
        "id": "POG-002",
        "name": "Arbitrary Code Execution (eval/exec)",
        "severity": "CRITICAL",
        "weight": 10,
        "regex": r'''\b(?:eval|exec)\s*\([^)]+\)|\bnew\s+Function\s*\(''',
        "extensions": [".py", ".ts", ".js", ".tsx", ".jsx"]
    },
    {
        "id": "POG-003",
        "name": "Raw SQL Interpolation (SQLi Risk)",
        "severity": "CRITICAL",
        "weight": 10,
        "regex": r'''(?i)(?:SELECT|INSERT|UPDATE|DELETE)\s+.*?\$\{.*?\}''',
        "extensions": [".ts", ".js", ".tsx", ".jsx", ".py"]
    },
    {
        "id": "POG-004",
        "name": "Sensitive/Auth Data in localStorage",
        "severity": "HIGH",
        "weight": 5,
        "regex": r'''localStorage\.setItem\s*\(\s*["'](?:token|auth|password|jwt|session|cred)''',
        "extensions": [".ts", ".js", ".tsx", ".jsx"]
    },
    {
        "id": "POG-005",
        "name": "Hardcoded Tenant/User ID (Bypass Multi-Tenant)",
        "severity": "HIGH",
        "weight": 5,
        "regex": r'''(?i)(?:tenant_?id|user_?id)\s*[:=]\s*["'](?:1|123|admin|default|test-tenant)["']''',
        "extensions": [".py", ".ts", ".js", ".tsx", ".jsx"],
        "skip_tests": True
    },
    {
        "id": "POG-006",
        "name": "Hardcoded Mock Data in Production Route",
        "severity": "HIGH",
        "weight": 5,
        "regex": r'''(?i)return\s+\[?\s*\{\s*["']?id["']?\s*:\s*["']mock''',
        "extensions": [".ts", ".js", ".tsx", ".jsx", ".py"],
        "skip_tests": True
    },
    {
        "id": "POG-007",
        "name": "Silent Exception Swallowing",
        "severity": "HIGH",
        "weight": 5,
        "regex": r'''(?:except(?:\s+\w+)?:\s*pass|catch\s*\([^)]*\)\s*\{\s*\})''',
        "extensions": [".py", ".ts", ".js", ".tsx", ".jsx"]
    },
    {
        "id": "POG-008",
        "name": "Hardcoded Localhost in Non-Config Code",
        "severity": "HIGH",
        "weight": 5,
        "regex": r'''https?://(?:localhost|127\.0\.0\.1):[0-9]{2,5}''',
        "extensions": [".py", ".ts", ".js", ".tsx", ".jsx"],
        "skip_tests": True
    },
    {
        "id": "POG-009",
        "name": "Production print() (Violates Structured Logging)",
        "severity": "MEDIUM",
        "weight": 2,
        "regex": r'''^[ \t]*print\s*\(.*?\)[ \t]*(?:#.*)?$''',
        "extensions": [".py"],
        "skip_tests": True
    },
    {
        "id": "POG-010",
        "name": "Untracked Technical Debt (TODO without Ticket)",
        "severity": "MEDIUM",
        "weight": 2,
        "regex": r'''(?i)\b(?:TODO|FIXME|HACK)\b(?!\s*\(?(?:#?REQ-|\w+-\d+|TASK-))''',
        "extensions": [".py", ".ts", ".js", ".tsx", ".jsx"]
    },
    {
        "id": "POG-011",
        "name": "Type Safety Bypass without Rationale",
        "severity": "MEDIUM",
        "weight": 2,
        "regex": r'''//@ts-ignore\s*$(?!\s*reason)|#\s*type:\s*ignore\s*$(?!\s*#)''',
        "extensions": [".ts", ".tsx", ".py"]
    },
    {
        "id": "POG-012",
        "name": "Synchronous Sleep in Async/Event Loop",
        "severity": "MEDIUM",
        "weight": 2,
        "regex": r'''async\s+def\s+[\s\S]*?time\.sleep\s*\(''',
        "extensions": [".py"]
    }
]

def is_test_file(path_str: str) -> bool:
    lower = path_str.lower()
    return any(t in lower for t in ["test", "spec", "fixture", "mock", "conftest"])

def scan_python_ast(filepath: Path) -> List[Dict[str, Any]]:
    findings = []
    try:
        content = filepath.read_text(encoding="utf-8", errors="ignore")
        tree = ast.parse(content, filename=str(filepath))
    except Exception:
        return findings

    is_test = is_test_file(str(filepath))

    for node in ast.walk(tree):
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
            # POG-009: print em produção
            if not is_test and node.func.id == "print":
                findings.append({
                    "pattern_id": "POG-009",
                    "name": "Production print() (Violates Structured Logging)",
                    "severity": "MEDIUM",
                    "weight": 2,
                    "file": str(filepath),
                    "line": getattr(node, "lineno", 1),
                    "snippet": f"print(...) call at line {getattr(node, 'lineno', 1)}",
                    "confidence": "CONFIRMED"
                })
            # POG-002: eval/exec
            elif node.func.id in {"eval", "exec"}:
                findings.append({
                    "pattern_id": "POG-002",
                    "name": "Arbitrary Code Execution (eval/exec)",
                    "severity": "CRITICAL",
                    "weight": 10,
                    "file": str(filepath),
                    "line": getattr(node, "lineno", 1),
                    "snippet": f"{node.func.id}(...) call",
                    "confidence": "CONFIRMED"
                })
        # POG-007: except pass
        elif isinstance(node, ast.ExceptHandler):
            if len(node.body) == 1 and isinstance(node.body[0], ast.Pass):
                findings.append({
                    "pattern_id": "POG-007",
                    "name": "Silent Exception Swallowing",
                    "severity": "HIGH",
                    "weight": 5,
                    "file": str(filepath),
                    "line": getattr(node, "lineno", 1),
                    "snippet": "except ...: pass",
                    "confidence": "CONFIRMED"
                })

    return findings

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
    except Exception:
        pass
    return "UNKNOWN"

def get_lockfile_hash(target_dir: Path) -> str:
    lockfiles = ["bun.lock", "bun.lockb", "package-lock.json", "pnpm-lock.yaml", "poetry.lock"]
    for lf in lockfiles:
        p = target_dir / lf
        if p.exists() and p.is_file():
            try:
                data = p.read_bytes()
                return f"{lf}:{hashlib.sha256(data).hexdigest()[:16]}"
            except Exception:
                pass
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
            dirs[:] = [d for d in dirs if d not in IGNORE_DIRS]
            for f in files:
                if f in IGNORE_FILES:
                    continue
                ext = Path(f).suffix.lower()
                if ext in {".py", ".ts", ".js", ".tsx", ".jsx"}:
                    candidate_files.append(Path(root) / f)

    for fpath in candidate_files:
        files_scanned += 1
        is_test = is_test_file(str(fpath))
        ext = fpath.suffix.lower()

        # AST scan para Python
        if ext == ".py":
            ast_findings = scan_python_ast(fpath)
            findings.extend(ast_findings)

        # Regex scan linha a linha
        try:
            lines = fpath.read_text(encoding="utf-8", errors="ignore").splitlines()
        except Exception:
            continue

        for line_no, line in enumerate(lines, start=1):
            for rule in POG_RULES:
                if ext not in rule["extensions"]:
                    continue
                if rule.get("skip_tests") and is_test:
                    continue
                # Se for Python print/eval/except e já tratado no AST
                if ext == ".py" and rule["id"] in {"POG-002", "POG-007", "POG-009"}:
                    continue

                if re.search(rule["regex"], line):
                    # Ignorar falsos positivos de exemplos e docstrings
                    if "example" in line.lower() or "mock" in line.lower() and is_test:
                        continue
                    findings.append({
                        "pattern_id": rule["id"],
                        "name": rule["name"],
                        "severity": rule["severity"],
                        "weight": rule["weight"],
                        "file": str(fpath.relative_to(target_path) if target_path.is_dir() else fpath.name),
                        "line": line_no,
                        "snippet": line.strip()[:100],
                        "confidence": "CONFIRMED"
                    })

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
    score = max(0, 100 - total_deductions)

    if score >= 90:
        verdict = "Enterprise Grade — Aprovado para M&A"
    elif score >= 75:
        verdict = "Production Ready"
    elif score >= 60:
        verdict = "MVP — Dívida Técnica Moderada"
    else:
        verdict = "Debt — Reprovado para M&A"

    commit_sha = get_git_commit(target_path if target_path.is_dir() else target_path.parent)
    lock_hash = get_lockfile_hash(target_path if target_path.is_dir() else target_path.parent)

    return {
        "files_scanned": files_scanned,
        "findings": unique_findings,
        "score": score,
        "verdict": verdict,
        "commit_sha": commit_sha,
        "lockfile_sha256": lock_hash
    }

def main():
    target_arg = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else "."
    is_json = "--json" in sys.argv
    is_full = "--mode" in sys.argv and "full" in sys.argv

    target_path = Path(target_arg)
    if not target_path.exists():
        print(f"❌ Diretório ou arquivo não encontrado: {target_arg}", file=sys.stderr)
        sys.exit(1)

    result = scan_target(target_path)

    if is_json:
        print(json.dumps(result, indent=2, ensure_ascii=False))
        sys.exit(0)

    # Output legível / CLI Full
    print("======================================================================")
    print("🔬 POG Scanner — Relatório de Due Diligence (AST & Pattern Analysis)")
    print("======================================================================")
    print(f"Diretório Alvo:      {target_path.resolve()}")
    print(f"Arquivos Analisados: {result['files_scanned']}")
    print(f"Achados Detectados:  {len(result['findings'])}")
    print("----------------------------------------------------------------------")
    if result["findings"]:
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
    print(f"Veredicto: {result['verdict']}")
    print(f"Commit Freeze SLSA: {result['commit_sha']} | Lockfile SHA: {result['lockfile_sha256']}")
    print("======================================================================")

    # Retorna código 0 se score >= 60 (aprovado para esteiras ou clean fixture), 1 se reprovado
    sys.exit(0 if result["score"] >= 60 else 1)

if __name__ == "__main__":
    main()
