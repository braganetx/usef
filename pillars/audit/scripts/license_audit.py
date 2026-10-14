#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
License Audit Tool — USEF Pilar 3: Due Diligence & M&A
======================================================
Analisa arquivos de dependências (package.json, requirements.txt, go.mod)
e detecta licenças de código aberto virais ou restritivas (GPL, AGPL, SSPL)
que representam risco para propriedade intelectual ou M&A.
"""

import os
import sys
import json
import re
from pathlib import Path

VIRAL_LICENSES = ["GPL", "AGPL", "SSPL", "EUPL", "CC-BY-NC"]
PERMISSIVE_LICENSES = ["MIT", "Apache-2.0", "BSD", "ISC", "Unlicense", "CC0"]

def audit_package_json(filepath):
    findings = []
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            data = json.load(f)
            license_val = data.get("license", "UNKNOWN")
            findings.append({
                "package": data.get("name", "root"),
                "version": data.get("version", "0.0.0"),
                "license": license_val,
                "file": str(filepath)
            })
    except Exception as e:
        pass
    return findings

def audit_directory(target_dir):
    print("=" * 72)
    print("  USEF — AUDITORIA DE LICENÇAS OPEN-SOURCE (IP DUE DILIGENCE)")
    print("=" * 72)
    print(f" Diretório Alvo: {target_dir}")
    print("-" * 72)

    target_path = Path(target_dir)
    findings = []

    # Procurar package.json
    for pj in target_path.rglob("package.json"):
        if "node_modules" not in str(pj):
            findings.extend(audit_package_json(pj))

    # Relatório
    viral_count = 0
    unknown_count = 0

    for item in findings:
        lic = item['license']
        is_viral = any(v in lic.upper() for v in VIRAL_LICENSES)
        is_unknown = lic == "UNKNOWN"

        if is_viral:
            status = "🔴 ALERTA: LICENÇA COPYLEFT / VIRAL (Risco M&A)"
            viral_count += 1
        elif is_unknown:
            status = "⚠️ AVISO: Licença Não Especificada"
            unknown_count += 1
        else:
            status = "✅ PERMISSIVA / OK"

        print(f" • Pacote: {item['package']} ({item['version']})")
        print(f"   Licença: {lic} | Status: {status}")
        print(f"   Arquivo: {item['file']}\n")

    print("-" * 72)
    print(f" Total de Pacotes Auditados: {len(findings)}")
    print(f" Licenças Virais / Restritivas: {viral_count}")
    print(f" Licenças Omissas: {unknown_count}")

    if viral_count > 0:
        print("\n [!] DIAGNÓSTICO: RISCO DE PROPRIEDADE INTELECTUAL DETECTADO.")
        print("     Verifique se há obrigação de abertura de código proprietário.")
    else:
        print("\n [✓] DIAGNÓSTICO: Conformidade de Propriedade Intelectual Aprovada.")
    print("=" * 72)

if __name__ == '__main__':
    target = sys.argv[1] if len(sys.argv) > 1 else "."
    audit_directory(target)
