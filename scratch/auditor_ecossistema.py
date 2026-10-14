#!/usr/bin/env python3
"""
Auditor em Lote do Ecossistema Dev via USEF OS
Varre todos os diretórios e arquivos em /home/adao/Dev/, aplica o framework USEF
e gera dossiê de auditoria técnica determinística.
"""

import os
import sys
import json
import subprocess
from pathlib import Path
from datetime import datetime

DEV_ROOT = Path("/home/adao/Dev")
USEF_ROOT = Path("/home/adao/Dev/infra/engineering-framework")
CLI_BIN = USEF_ROOT / "cli/bin/usef"
POG_SCANNER = USEF_ROOT / "pillars/audit/scripts/pog_scanner.py"
SECRET_SCANNER = USEF_ROOT / "pillars/audit/scripts/secret_leak_scan.sh"
LICENSE_SCANNER = USEF_ROOT / "pillars/audit/scripts/license_audit.py"
BUILD_RUNNER = USEF_ROOT / "pillars/audit/scripts/build_test_runner.js"

EXCLUDE_DIRS = {
    "infra", ".git", "var", "backups_pessoais", "favoritos",
    "Plano de Carreira & Aposentadoria aos 50 Anos - Adão Braga_files"
}

def analyze_target(target: Path):
    target_name = target.name
    print(f"\n=======================================================", flush=True)
    print(f"🔍 AUDITANDO: {target_name} ({target})", flush=True)
    print(f"=======================================================", flush=True)

    result = {
        "name": target_name,
        "path": str(target),
        "is_dir": target.is_dir(),
        "has_usef_before": (target / ".engineering").exists() if target.is_dir() else False,
        "category": "DESCONHECIDO",
        "pog_score": "N/A",
        "pog_verdict": "N/A",
        "critical_pog": 0,
        "high_pog": 0,
        "files_scanned": 0,
        "secrets_found": 0,
        "license_status": "N/A",
        "tests_status": "N/A",
        "sloc": 0,
        "story_points": 0,
        "planned_vs_done": "N/A",
        "readiness_verdict": "NOT_VERIFIABLE",
        "details": []
    }

    # Se for arquivo Markdown solto (Ideia ou Manifesto)
    if target.is_file():
        if target.suffix.lower() == ".md":
            result["category"] = "DOCUMENTO_OU_IDEIA"
            # Roda usef product eval
            try:
                res = subprocess.run(
                    ["node", str(CLI_BIN), "product", "eval", str(target)],
                    cwd=str(USEF_ROOT),
                    capture_output=True,
                    text=True,
                    timeout=30
                )
                output = res.stdout
                if "VEREDICTO: 🟢 GO" in output:
                    result["readiness_verdict"] = "GO (Ideia Viável)"
                elif "VEREDICTO: 🟡 PIVOT" in output:
                    result["readiness_verdict"] = "PIVOT (Ajustes Necessários)"
                elif "VEREDICTO: 🔴 KILL" in output:
                    result["readiness_verdict"] = "KILL (Inviável)"
                result["details"].append(output[:500])
            except Exception as e:
                result["details"].append(f"Erro na avaliação de ideia: {e}")
        return result

    # Se for diretório:
    # 1. Se já tem .engineering, atualiza o contexto
    if result["has_usef_before"]:
        print(f"  🔄 Atualizando contexto USEF existente em {target_name}...", flush=True)
        try:
            subprocess.run(
                ["node", str(CLI_BIN), "init", str(target), "--refresh-context"],
                cwd=str(USEF_ROOT),
                capture_output=True,
                text=True,
                timeout=30
            )
            result["details"].append("Contexto USEF e Skills atualizados.")
        except Exception as e:
            result["details"].append(f"Erro ao atualizar USEF: {e}")

    # 2. Identificar categoria tecnológica
    files = [f.name for f in target.iterdir() if f.is_file()]
    subdirs = [d.name for d in target.iterdir() if d.is_dir()]

    has_pkg = "package.json" in files
    has_py = any(f.endswith(".py") for f in files) or "pyproject.toml" in files or "requirements.txt" in files
    has_html = any(f.endswith(".html") for f in files)
    has_docker = "Dockerfile" in files or "docker-compose.yml" in files

    if has_pkg and has_py:
        result["category"] = "FULLSTACK_HYBRID"
    elif has_pkg:
        result["category"] = "NODE_JS / TYPESCRIPT"
    elif has_py:
        result["category"] = "PYTHON_SERVICE"
    elif has_html and not has_pkg:
        result["category"] = "STATIC_WEB"
    elif all(f.endswith(".md") for f in files if f != ".gitignore"):
        result["category"] = "DOCUMENTACAO_BRAND"
    else:
        result["category"] = "WORKSPACE_MISTO"

    # 3. POG Scanner
    try:
        pog_res = subprocess.run(
            ["python3", str(POG_SCANNER), str(target), "--json"],
            cwd=str(USEF_ROOT),
            capture_output=True,
            text=True,
            timeout=60
        )
        if pog_res.stdout.strip():
            try:
                data = json.loads(pog_res.stdout)
                findings = data.get("findings", [])
                result["files_scanned"] = data.get("files_scanned", 0)
                crit = [f for f in findings if f["severity"] == "CRITICAL"]
                high = [f for f in findings if f["severity"] == "HIGH"]
                result["critical_pog"] = len(crit)
                result["high_pog"] = len(high)

                if result["files_scanned"] == 0:
                    result["pog_score"] = "N/A"
                    result["pog_verdict"] = "NOT_VERIFIABLE (Sem código escaneável)"
                else:
                    deducted = sum(10 if f["severity"] == "CRITICAL" else 5 if f["severity"] == "HIGH" else 2 for f in findings)
                    score = max(0, 100 - deducted)
                    result["pog_score"] = f"{score}/100"
                    result["pog_verdict"] = "Enterprise" if score >= 90 else "Production Ready" if score >= 75 else "MVP" if score >= 60 else "Debt"
            except Exception as e:
                result["details"].append(f"Erro parse POG JSON: {e}")
    except Exception as e:
        result["details"].append(f"Erro POG scanner: {e}")

    # 4. Secret Scanner
    try:
        sec_res = subprocess.run(
            ["bash", str(SECRET_SCANNER), str(target)],
            cwd=str(USEF_ROOT),
            capture_output=True,
            text=True,
            timeout=30
        )
        if sec_res.returncode != 0:
            result["secrets_found"] = 1
            result["details"].append("⚠️ Segredos potencialmente expostos detectados.")
        else:
            result["secrets_found"] = 0
    except Exception as e:
        result["details"].append(f"Erro na auditoria de segredos: {e}")

    # 5. Sizing de Código (SLOC / SP)
    try:
        pricing_res = subprocess.run(
            ["node", str(CLI_BIN), "dev", "pricing", str(target)],
            cwd=str(USEF_ROOT),
            capture_output=True,
            text=True,
            timeout=40
        )
        p_out = pricing_res.stdout
        for line in p_out.splitlines():
            if "SLOC (Código Efetivo):" in line:
                result["sloc"] = line.split("SLOC (Código Efetivo):")[1].strip()
            if "Complexidade Total:" in line:
                result["story_points"] = line.split("Complexidade Total:")[1].strip()
    except Exception as e:
        result["details"].append(f"Erro no cálculo de pricing: {e}")

    # 6. Verificação Real de Testes (NASA IV&V)
    try:
        test_res = subprocess.run(
            ["node", str(CLI_BIN), "audit", "test", str(target)],
            cwd=str(USEF_ROOT),
            capture_output=True,
            text=True,
            timeout=90
        )
        t_out = test_res.stdout
        if "✅ SUCESSO" in t_out:
            result["tests_status"] = "PASSED (100% Verificado)"
        elif "❌ FALHA" in t_out:
            result["tests_status"] = "FAILED (Testes Quebrados)"
        elif "NOT_VERIFIABLE" in t_out or "Nenhum toolchain executável" in t_out:
            result["tests_status"] = "NOT_VERIFIABLE (Sem testes configurados)"
        else:
            result["tests_status"] = "N/A"
    except Exception as e:
        result["tests_status"] = f"TIMEOUT/ERRO: {e}"

    # 7. Confronto: Planejado vs. Implementado
    # Lê README, PRD ou requirements
    planned_docs = []
    for doc in ["PRD-ADORCHESTRA.md", "README.md", "IDENTITY.md", "PLANO_MESTRE_PINTEREST_AUTONOMO.md"]:
        if (target / doc).exists():
            planned_docs.append(doc)

    if planned_docs:
        result["planned_vs_done"] = f"Docs de Planejamento: {', '.join(planned_docs)}"
        # Se tem código e os testes passam
        if result["tests_status"] == "PASSED (100% Verificado)":
            result["readiness_verdict"] = "CONFIRMED (Funcional & Verificado)"
        elif result["critical_pog"] > 0 or result["secrets_found"] > 0:
            result["readiness_verdict"] = "BLOCKED (Violações de Segurança ou POG Crítico)"
        elif result["files_scanned"] > 0 and result["tests_status"] != "PASSED (100% Verificado)":
            result["readiness_verdict"] = "INCOMPLETE (Código Existe mas Sem Testes Verificáveis)"
        elif result["category"] == "DOCUMENTACAO_BRAND":
            result["readiness_verdict"] = "PLANNED (Apenas Documentação / Sem Código)"
        else:
            result["readiness_verdict"] = "PARTIAL (Em Desenvolvimento)"
    else:
        result["planned_vs_done"] = "Sem doc formal de planejamento na raiz"
        result["readiness_verdict"] = "ORPHAN (Código sem especificação formal rastreável)"

    print(f"  • Categoria: {result['category']}")
    print(f"  • POG Score: {result['pog_score']} ({result['pog_verdict']})")
    print(f"  • Testes: {result['tests_status']}")
    print(f"  • Veredicto de Prontidão: {result['readiness_verdict']}", flush=True)

    return result

def main():
    print("🚀 Iniciando Auditoria em Lote do Ecossistema /home/adao/Dev/ via USEF OS")
    all_results = []

    targets = sorted(list(DEV_ROOT.iterdir()))
    for target in targets:
        if target.name in EXCLUDE_DIRS:
            continue
        # Ignora arquivos zip ou backups
        if target.name.endswith(".zip") or target.name.endswith(".bak"):
            continue
        try:
            res = analyze_target(target)
            all_results.append(res)
        except Exception as e:
            print(f"❌ Erro auditando {target.name}: {e}")

    # Salva JSON consolidado
    out_json = USEF_ROOT / ".engineering/reports/ECOSYSTEM_AUDIT_2026.json"
    out_json.write_text(json.dumps(all_results, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\n✅ Dossiê consolidado gravado em JSON: {out_json}")

if __name__ == "__main__":
    main()
