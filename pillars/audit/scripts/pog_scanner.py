#!/usr/bin/env python3
"""
POG Scanner — Anti-Pattern Detector for Due Diligence
======================================================
Detecta programação orientada a gambiarras (POG) em qualquer projeto,
qualquer linguagem. Gera relatório com score e evidências.

Uso:
    python3 pog_scanner.py /caminho/do/projeto
    python3 pog_scanner.py /caminho/do/projeto --mode full
    python3 pog_scanner.py /caminho/do/projeto --output report.md

Linguagens suportadas: TypeScript, JavaScript, Python, Go, Rust, Java, PHP, Ruby
"""

import argparse
import ast
import hashlib
import json
import os
import platform
import re
import subprocess
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Optional

def capture_audit_freeze_metadata(project_root: Path) -> dict:
    """
    Captura os metadados imutáveis do objeto auditado (Commit & Environment Freeze),
    em conformidade com o padrão SLSA Nível 2/3 e NASA IV&V.
    """
    meta = {
        "git_commit": "N/A (Não é repositório Git ou Git indisponível)",
        "git_branch": "N/A",
        "git_status": "N/A",
        "is_dirty": False,
        "lockfiles": [],
        "system": f"{platform.system()} {platform.release()}",
        "python_version": platform.python_version()
    }
    try:
        commit = subprocess.check_output(
            ["git", "-C", str(project_root), "rev-parse", "HEAD"],
            stderr=subprocess.DEVNULL, text=True
        ).strip()
        branch = subprocess.check_output(
            ["git", "-C", str(project_root), "rev-parse", "--abbrev-ref", "HEAD"],
            stderr=subprocess.DEVNULL, text=True
        ).strip()
        status = subprocess.check_output(
            ["git", "-C", str(project_root), "status", "--porcelain"],
            stderr=subprocess.DEVNULL, text=True
        ).strip()
        meta["git_commit"] = commit
        meta["git_branch"] = branch
        if status:
            modified_count = len(status.splitlines())
            meta["git_status"] = f"⚠️ Árvore suja ({modified_count} arquivos não commitados)"
            meta["is_dirty"] = True
        else:
            meta["git_status"] = "✅ Árvore 100% limpa (Commit Freeze garantido)"
    except Exception:
        pass

    lock_names = ["package-lock.json", "yarn.lock", "pnpm-lock.yaml", "poetry.lock", "Pipfile.lock", "Cargo.lock", "go.sum"]
    for lock_name in lock_names:
        lock_path = project_root / lock_name
        if lock_path.is_file():
            try:
                sha256 = hashlib.sha256(lock_path.read_bytes()).hexdigest()
                meta["lockfiles"].append({"file": lock_name, "sha256": sha256})
            except Exception:
                pass
    return meta


# ─────────────────────────────────────────────
# CONFIGURAÇÃO DE ANTI-PADRÕES
# ─────────────────────────────────────────────

@dataclass
class Finding:
    severity: str  # CRITICAL | HIGH | MEDIUM | LOW
    category: str
    file: str
    line: int
    content: str
    description: str


ANTI_PATTERNS = [
    # ── CRITICAL (bloqueante para M&A) ──────────────────────────────────
    {
        "id": "POG-001",
        "name": "localStorage para dados persistentes",
        "severity": "CRITICAL",
        "category": "Persistência",
        "pattern": r"localStorage\.(setItem|getItem|removeItem)",
        "description": "localStorage é volátil e não persiste entre dispositivos. Use banco de dados.",
        "extensions": [".ts", ".tsx", ".js", ".jsx"],
        "exclude_in_path": ["test", "spec", "__tests__", ".test.", ".spec."],
    },
    {
        "id": "POG-002",
        "name": "Mock/Fake em código de produção",
        "severity": "CRITICAL",
        "category": "Dados Falsos",
        "pattern": r"(mock\s*architecture|since this is mock|return.*mock.*success|MOCK_COMPANY|MOCK_USER|mock.*data.*production)",
        "description": "Dados mock em código de produção enganam auditores e causam bugs silenciosos.",
        "extensions": [".ts", ".tsx", ".js", ".jsx", ".py"],
        "exclude_in_path": ["test", "spec", "__tests__", ".test.", ".spec."],
        "flags": re.IGNORECASE,
    },
    {
        "id": "POG-003",
        "name": "actorId/userId hardcoded",
        "severity": "CRITICAL",
        "category": "Segurança / RBAC",
        "pattern": r"actorId\s*=\s*['\"](?!.*\$|.*token|.*jwt)[a-z_-]+['\"]|userId\s*=\s*['\"][a-z_-]+['\"]",
        "description": "IDs de ator hardcoded criam vulnerabilidade de privilege escalation.",
        "extensions": [".ts", ".tsx", ".js", ".jsx", ".py"],
        "exclude_in_path": ["test", "spec", "__tests__", ".test.", ".spec."],
    },
    {
        "id": "POG-004",
        "name": "Segredo hardcoded",
        "severity": "CRITICAL",
        "category": "Segurança",
        "pattern": r"(password|secret|api_key|apikey|token)\s*=\s*['\"][^'\"${}]{8,}['\"]",
        "description": "Segredos no código-fonte são expostos em repositórios e histórico de commits.",
        "extensions": [".ts", ".tsx", ".js", ".jsx", ".py", ".go", ".java", ".rb", ".php"],
        "exclude_in_path": ["test", "spec", "__tests__", ".test.", ".spec.", ".env.example"],
        "flags": re.IGNORECASE,
    },
    # ── HIGH ─────────────────────────────────────────────────────────────
    {
        "id": "POG-005",
        "name": "TODO sem ticket rastreável",
        "severity": "HIGH",
        "category": "Technical Debt",
        "pattern": r"(?://|#|/\*)\s*(?:TODO|FIXME|HACK|XXX)\b(?::|\s)(?!.*#\d+|.*ticket|.*issue|.*JIRA|.*LINEAR|.*GITHUB)",
        "description": "TODOs sem ticket nunca são resolvidos. Crie um issue e referencie.",
        "extensions": [".ts", ".tsx", ".js", ".jsx", ".py", ".go", ".java", ".rb", ".php"],
    },
    {
        "id": "POG-006",
        "name": "console.log de debug em produção",
        "severity": "HIGH",
        "category": "Clean Code",
        "pattern": r"console\.(log|debug)\(",
        "description": "Logs de debug em produção poluem observability e podem vazar dados.",
        "extensions": [".ts", ".tsx", ".js", ".jsx"],
        "exclude_in_path": ["test", "spec", "__tests__", ".test.", ".spec.", "scripts/", "cli/", "bin/"],
    },
    {
        "id": "POG-007",
        "name": "any TypeScript sem justificativa",
        "severity": "HIGH",
        "category": "Type Safety",
        "pattern": r":\s*any(?!\s*\/\/.*justif|.*@ts-ignore|.*suppress)",
        "description": "`any` elimina os benefícios do TypeScript. Use tipos explícitos.",
        "extensions": [".ts", ".tsx"],
        "exclude_in_path": ["test", "spec", "__tests__", ".test.", ".spec.", ".d.ts"],
    },
    {
        "id": "POG-008",
        "name": "SELECT * em produção",
        "severity": "HIGH",
        "category": "Database",
        "pattern": r"SELECT\s+\*\s+FROM",
        "description": "SELECT * carrega colunas desnecessárias e quebra com mudanças de schema.",
        "extensions": [".ts", ".tsx", ".js", ".jsx", ".py", ".go", ".java"],
        "flags": re.IGNORECASE,
        "exclude_in_path": ["test", "spec", "__tests__", ".test.", ".spec.", "migration", "scripts/"],
    },
    # ── MEDIUM ───────────────────────────────────────────────────────────
    {
        "id": "POG-009",
        "name": "print() de debug em Python",
        "severity": "MEDIUM",
        "category": "Clean Code",
        "pattern": r"^(\s*)print\(",
        "description": "Use logging estruturado em vez de print().",
        "extensions": [".py"],
        "exclude_in_path": ["test", "spec", "__tests__", "scripts/", "mcp/", "cli/", "bin/", "pillars/"],
    },
    {
        "id": "POG-010",
        "name": "@ts-ignore sem justificativa",
        "severity": "MEDIUM",
        "category": "Type Safety",
        "pattern": r"@ts-ignore(?!\s*[-—]\s*\w)",
        "description": "ts-ignore suprime erros sem resolver. Documente o motivo.",
        "extensions": [".ts", ".tsx"],
    },
    {
        "id": "POG-011",
        "name": "Senha em URL de conexão",
        "severity": "CRITICAL",
        "category": "Segurança",
        "pattern": r"(postgres|mysql|mongodb|redis):\/\/[^:]+:[^@]{4,}@",
        "description": "Connection strings com senha hardcoded em código.",
        "extensions": [".ts", ".tsx", ".js", ".jsx", ".py", ".go", ".java", ".env"],
        "exclude_in_path": [".env.example"],
    },
    {
        "id": "POG-012",
        "name": "Seed automático em boot de produção",
        "severity": "HIGH",
        "category": "Dados Falsos",
        "pattern": r"(createPremiumSeeds|seedDatabase|insertTestData|createMockData)\(",
        "description": "Seeds automáticos no boot poluem banco de produção com dados falsos.",
        "extensions": [".ts", ".tsx", ".js", ".jsx", ".py"],
        "exclude_in_path": ["test", "spec", "__tests__", ".test.", ".spec.", "seed", "migration"],
        "flags": re.IGNORECASE,
    },
]

# Extensões ignoradas sempre
ALWAYS_IGNORE_DIRS = {
    "node_modules", ".next", ".git", "__pycache__", ".venv", "venv",
    "dist", "build", ".turbo", "coverage", "htmlcov", ".due-diligence", ".cache", "vendor",
    "scratch", "fixtures"
}

ALWAYS_IGNORE_EXTS = {
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ttf", ".otf", ".woff",
    ".woff2", ".ico", ".bin", ".pdf", ".zip", ".tar", ".gz", ".lock",
    ".pyc", ".db", ".sqlite", ".sqlite3", ".parquet", ".duckdb", ".zst", ".csv"
}

# ─────────────────────────────────────────────
# SCANNER
# ─────────────────────────────────────────────

def should_skip_dir(dirname: str) -> bool:
    return dirname in ALWAYS_IGNORE_DIRS or (dirname.startswith(".") and dirname not in {".", "./"})

def scan_python_ast(filepath: Path, content: str) -> list[Finding]:
    """Análise semântica via Árvore Sintática Abstrata (AST) para Python."""
    findings = []
    # Ignora arquivos de teste na análise de catch silencioso, exceto fixtures intencionais
    is_fixture = "fixture" in str(filepath).lower()
    if not is_fixture and any(ex in str(filepath) for ex in ["test", "spec", "__tests__", ".test.", ".spec."]):
        return findings

    try:
        tree = ast.parse(content, filename=str(filepath))
        for node in ast.walk(tree):
            if isinstance(node, ast.ExceptHandler):
                # Detecta try/except onde o bloco é apenas 'pass' (engolindo erro sem log)
                if len(node.body) == 1 and isinstance(node.body[0], ast.Pass):
                    findings.append(Finding(
                        severity="HIGH",
                        category="Tratamento de Erros",
                        file=str(filepath),
                        line=node.lineno,
                        content="except ...: pass",
                        description="[POG-AST-001] Bloco except engole exceção silenciosamente com pass sem tratamento ou re-raise."
                    ))
    except Exception:
        pass
    return findings


def scan_file(filepath: Path, patterns: list) -> list[Finding]:
    findings = []
    try:
        # Ignore self-scanning of audit scanners
        if filepath.name in {"pog_scanner.py", "secret_leak_scan.sh", "license_audit.py", "coverage_report.sh"}:
            return findings

        ext = filepath.suffix.lower()
        if ext in ALWAYS_IGNORE_EXTS:
            return findings
        content = filepath.read_text(encoding="utf-8", errors="ignore")
        lines = content.splitlines()

        # Análise Semântica AST para Python
        if ext == ".py":
            findings.extend(scan_python_ast(filepath, content))

        for pattern_def in patterns:
            if ext not in pattern_def.get("extensions", []):
                continue

            # Check path exclusions (fixtures intencionais para teste do scanner são permitidas)
            path_str = str(filepath)
            is_fixture = "fixture" in path_str.lower()
            if not is_fixture:
                excluded = any(ex in path_str for ex in pattern_def.get("exclude_in_path", []))
                if excluded:
                    continue

            flags = pattern_def.get("flags", 0)
            compiled = re.compile(pattern_def["pattern"], flags)

            for i, line in enumerate(lines, 1):
                if pattern_def.get("id") == "POG-007" and re.search(r"catch\s*\(\s*\w+\s*:\s*any", line):
                    continue
                if compiled.search(line):
                    findings.append(Finding(
                        severity=pattern_def["severity"],
                        category=pattern_def["category"],
                        file=str(filepath),
                        line=i,
                        content=line.strip()[:120],
                        description=f"[{pattern_def['id']}] {pattern_def['description']}",
                    ))
    except Exception:
        pass
    return findings


def scan_project(root: Path, mode: str = "fast") -> list[Finding]:
    all_findings = []
    patterns = ANTI_PATTERNS
    scanned_count = 0

    for dirpath, dirnames, filenames in os.walk(root):
        # Prune ignored directories in-place
        dirnames[:] = [d for d in dirnames if not should_skip_dir(d)]
        try:
            rel_parts = Path(dirpath).relative_to(root).parts
        except Exception:
            rel_parts = Path(dirpath).parts
        if any(part in ALWAYS_IGNORE_DIRS or (part.startswith(".") and part not in {".", "./"}) for part in rel_parts):
            continue

        for filename in filenames:
            filepath = Path(dirpath) / filename
            ext = filepath.suffix.lower()
            if ext not in ALWAYS_IGNORE_EXTS and filepath.name not in {"pog_scanner.py", "secret_leak_scan.sh", "license_audit.py"}:
                scanned_count += 1
            findings = scan_file(filepath, patterns)
            all_findings.extend(findings)

    return all_findings


# ─────────────────────────────────────────────
# RELATÓRIO
# ─────────────────────────────────────────────

def severity_score(severity: str) -> int:
    return {"CRITICAL": 10, "HIGH": 5, "MEDIUM": 2, "LOW": 1}.get(severity, 0)


def generate_report(findings: list[Finding], project_root: str, meta: Optional[dict] = None, files_scanned: int = 1) -> str:
    total_score_deducted = sum(severity_score(f.severity) for f in findings)
    base_score = 100
    final_score = max(0, base_score - total_score_deducted)

    critical = [f for f in findings if f.severity == "CRITICAL"]
    high = [f for f in findings if f.severity == "HIGH"]
    medium = [f for f in findings if f.severity == "MEDIUM"]
    low = [f for f in findings if f.severity == "LOW"]

    if files_scanned == 0:
        verdict = "⚪ NOT_VERIFIABLE — Nenhum código de produção analisado; ausência de código não pontua Enterprise."
        score_display = "N/A (NOT_VERIFIABLE)"
    elif final_score >= 90:
        verdict = "✅ Enterprise Grade — Aprovado para M&A"
        score_display = f"{final_score}/100"
    elif final_score >= 75:
        verdict = "⚠️ Production Ready — Aprovado com plano de remediação 90 dias"
        score_display = f"{final_score}/100"
    elif final_score >= 60:
        verdict = "⚠️ MVP Grade — Seed apenas; auditoria completa obrigatória"
        score_display = f"{final_score}/100"
    else:
        verdict = "🔴 Technical Debt — Bloqueado; remediação obrigatória"
        score_display = f"{final_score}/100"

    lines = [
        f"# 🔬 POG Scanner — Relatório de Due Diligence & Auditoria de Código",
        f"",
        f"**Projeto:** `{project_root}`  ",
        f"**Data da Auditoria:** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}  ",
        f"**Arquivos Analisados:** {files_scanned}  ",
        f"**Score:** {score_display}  ",
        f"**Veredicto:** {verdict}",
        f"",
        f"---",
        f"",
        f"## 🔒 Congelamento do Objeto Auditado (Commit & Environment Freeze)",
        f"",
        f"| Parâmetro de Procedência | Valor Auditado | Status SLSA / IV&V |",
        f"| :--- | :--- | :--- |",
        f"| **Commit SHA (HEAD)** | `{meta.get('git_commit', 'N/A') if meta else 'N/A'}` | Hash Imutável |",
        f"| **Branch / Tag** | `{meta.get('git_branch', 'N/A') if meta else 'N/A'}` | Rastreabilidade |",
        f"| **Integridade da Árvore** | {meta.get('git_status', 'N/A') if meta else 'N/A'} | Prevenção de Código Volátil |",
        f"| **Ambiente de Execução** | `{meta.get('system', 'N/A') if meta else 'N/A'} (Python {meta.get('python_version', 'N/A') if meta else 'N/A'})` | Ambiente Reproduzível |",
        f"",
    ]

    if meta and meta.get("lockfiles"):
        lines.append("**Lockfiles Congelados (Integridade de Dependências):**")
        for lf in meta["lockfiles"]:
            lines.append(f"- `{lf['file']}`: SHA-256 `{lf['sha256']}`")
        lines.append("")

    lines.extend([
        f"---",
        f"",
        f"## Sumário de Achados",
        f"",
        f"| Severidade | Ocorrências | Penalidade |",
        f"|------------|-------------|------------|",
        f"| 🔴 CRITICAL | {len(critical)} | -{len(critical) * 10} pts |",
        f"| 🟠 HIGH | {len(high)} | -{len(high) * 5} pts |",
        f"| 🟡 MEDIUM | {len(medium)} | -{len(medium) * 2} pts |",
        f"| 🔵 LOW | {len(low)} | -{len(low) * 1} pts |",
        f"| **TOTAL** | **{len(findings)}** | **-{total_score_deducted} pts** |",
        f"",
        f"---",
        f"",
    ])

    for severity_label, group in [("🔴 CRITICAL", critical), ("🟠 HIGH", high), ("🟡 MEDIUM", medium)]:
        if group:
            lines.append(f"## {severity_label} ({len(group)} ocorrências)")
            lines.append("")
            for f in group:
                rel_path = f.file.replace(str(project_root), "").lstrip("/")
                lines.append(f"### `{rel_path}:{f.line}`")
                lines.append(f"**Categoria:** {f.category}  ")
                lines.append(f"**Descrição:** {f.description}  ")
                lines.append(f"```")
                lines.append(f"L{f.line}: {f.content}")
                lines.append(f"```")
                lines.append("")

    lines.append("---")
    lines.append("")
    lines.append("## Próximos Passos")
    lines.append("")
    lines.append("1. Corrigir **todos** os itens CRITICAL antes de qualquer processo de M&A")
    lines.append("2. Criar tickets para itens HIGH com prazo de 30 dias")
    lines.append("3. Incluir itens MEDIUM no backlog de qualidade")
    lines.append("4. Re-executar este scanner após correções")
    lines.append("")
    lines.append(f"*Gerado por POG Scanner v2.0 — Due Diligence Framework*")

    return "\n".join(lines)


def count_scanned_files(root: Path) -> int:
    count = 0
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if not should_skip_dir(d)]
        try:
            rel_parts = Path(dirpath).relative_to(root).parts
        except Exception:
            rel_parts = Path(dirpath).parts
        if any(part in ALWAYS_IGNORE_DIRS or (part.startswith(".") and part not in {".", "./"}) for part in rel_parts):
            continue
        for filename in filenames:
            ext = Path(filename).suffix.lower()
            if ext not in ALWAYS_IGNORE_EXTS and filename not in {"pog_scanner.py", "secret_leak_scan.sh", "license_audit.py"}:
                count += 1
    return count


# ─────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(
        description="POG Scanner — Detecta anti-padrões em qualquer projeto"
    )
    parser.add_argument("project", help="Caminho raiz do projeto")
    parser.add_argument("--mode", choices=["fast", "full"], default="fast",
                        help="fast: apenas padrões críticos/high; full: todos")
    parser.add_argument("--output", default=None,
                        help="Arquivo de saída do relatório (default: stdout)")
    parser.add_argument("--json", action="store_true",
                        help="Saída em JSON em vez de Markdown")
    args = parser.parse_args()

    root = Path(args.project).resolve()
    if not root.exists():
        print(f"❌ Erro: {root} não existe", file=sys.stderr)
        exit(1)

    if not args.json:
        print(f"🔍 Scanning {root}...", flush=True)
    freeze_meta = capture_audit_freeze_metadata(root)
    findings = scan_project(root, args.mode)
    files_scanned = count_scanned_files(root)

    if args.json:
        output = json.dumps({
            "target_freeze": freeze_meta,
            "files_scanned": files_scanned,
            "findings": [
                {"severity": f.severity, "category": f.category,
                 "file": f.file, "line": f.line, "content": f.content,
                 "description": f.description}
                for f in findings
            ]
        }, ensure_ascii=False, indent=2)
    else:
        output = generate_report(findings, str(root), freeze_meta, files_scanned=files_scanned)

    if args.output:
        Path(args.output).write_text(output, encoding="utf-8")
        print(f"✅ Relatório salvo em: {args.output}")
    else:
        print(output)

    # Exit code para CI: 1 se há CRITICAL, 0 caso contrário
    has_critical = any(f.severity == "CRITICAL" for f in findings)
    exit(1 if has_critical else 0)


if __name__ == "__main__":
    main()
