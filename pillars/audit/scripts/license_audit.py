#!/usr/bin/env python3
"""USEF — Pilar 3: auditoria de licenças do projeto e das dependências instaladas.

Saída: 0 = todas conhecidas e permissivas; 1 = copyleft; 2 = licença não verificável.
"""

from __future__ import annotations

import json
import re
import sys
from email.parser import HeaderParser
from pathlib import Path

PERMISSIVE_LICENSES = {
    "MIT", "MIT-0", "Apache-2.0", "BSD", "BSD-2-Clause", "BSD-3-Clause", "0BSD", "ISC", "Unlicense", "CC0-1.0",
    "CC-BY-3.0", "CC-BY-4.0", "Zlib", "Python-2.0", "PSF-2.0", "BlueOak-1.0.0", "WTFPL", "BSL-1.0", "Elastic-2.0",
}
VIRAL_LICENSES = {"GPL", "AGPL", "LGPL", "SSPL"}
RANK = {"permissive": 0, "review_required": 1, "viral": 2}
CLASSIFIERS = {
    "MIT License": "MIT", "Apache Software License": "Apache-2.0", "BSD License": "BSD",
    "ISC License (ISCL)": "ISC", "Python Software Foundation License": "PSF-2.0", "The Unlicense (Unlicense)": "Unlicense",
}


def classify(expression: str) -> str:
    """Avalia uma expressão SPDX: em OR vale a melhor opção; em AND, a pior."""
    tokens = re.findall(r"\(|\)|[^\s()]+", expression)

    def term() -> str:
        if not tokens:
            return "review_required"
        token = tokens.pop(0)
        if token == "(":
            value = either()
            if tokens:
                tokens.pop(0)
            return value
        if tokens and tokens[0] == "WITH":
            del tokens[:2]
        if token.split("-")[0].rstrip("+").upper() in VIRAL_LICENSES:
            return "viral"
        return "permissive" if token in PERMISSIVE_LICENSES else "review_required"

    def both() -> str:
        value = term()
        while tokens and tokens[0] == "AND":
            tokens.pop(0)
            value = max(value, term(), key=RANK.get)
        return value

    def either() -> str:
        value = both()
        while tokens and tokens[0] == "OR":
            tokens.pop(0)
            value = min(value, both(), key=RANK.get)
        return value

    result = either()
    # Texto livre ("GNU General Public License"): sobra o que não é SPDX.
    if tokens:
        return "viral" if re.search(r"(?i)\b(?:[AL]?GPL|general public license)", expression) else "review_required"
    return result


def license_text(raw: object) -> str:
    if isinstance(raw, dict):
        raw = raw.get("type")
    if isinstance(raw, list):
        raw = " OR ".join(license_text(item) for item in raw)
    return str(raw).strip() if raw else ""


def finding(name: str, license_id: str, source: Path) -> dict:
    return {
        "package": name,
        "license": license_id or "UNKNOWN",
        "status": classify(license_id) if license_id else "unknown",
        "path": str(source),
    }


def audit_package_json(pkg_path: str) -> list[dict]:
    """Extrai a licença declarada em um package.json."""
    path = Path(pkg_path)
    if not path.exists():
        return []
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return [finding(data.get("name", "unknown"), license_text(data.get("license") or data.get("licenses")), path)]
    except (OSError, ValueError, AttributeError) as error:
        return [{"package": str(path), "license": "ERROR", "status": "error", "error": str(error)}]


def node_dependencies(root: Path) -> list[dict]:
    """Une o que está instalado e o que o lockfile e o manifesto declaram."""
    found: dict[str, dict] = {}
    manifest = json.loads((root / "package.json").read_text(encoding="utf-8"))
    for group in ("dependencies", "devDependencies", "optionalDependencies"):
        for name, spec in (manifest.get(group) or {}).items():
            if not str(spec).startswith(("file:", "link:", "workspace:")):
                found[name] = finding(name, "", root / "package.json")
    lock_path = root / "package-lock.json"
    if lock_path.is_file():
        for key, entry in (json.loads(lock_path.read_text(encoding="utf-8")).get("packages") or {}).items():
            if "node_modules/" in key and not entry.get("link"):
                name = key.split("node_modules/")[-1]
                found[name] = finding(name, license_text(entry.get("license")), lock_path)
    modules = root / "node_modules"
    if modules.is_dir():
        for path in modules.rglob("package.json"):
            parts = path.relative_to(modules).parts[:-1]
            tail = parts[len(parts) - parts[::-1].index("node_modules"):] if "node_modules" in parts else parts
            if len(tail) == (2 if tail and tail[0].startswith("@") else 1) and not tail[0].startswith("."):
                item = audit_package_json(str(path))[0]
                if item["status"] != "unknown" or "/".join(tail) not in found:
                    found["/".join(tail)] = item
    return list(found.values())


def python_license(metadata: Path) -> dict:
    headers = HeaderParser().parsestr(metadata.read_text(encoding="utf-8", errors="replace"))
    license_id = headers.get("License-Expression") or ""
    if not license_id:
        names = [c.split(" :: ")[-1] for c in headers.get_all("Classifier", []) if c.startswith("License ::")]
        license_id = " AND ".join(CLASSIFIERS.get(n, n) for n in names if n != "OSI Approved") or headers.get("License") or ""
    return finding(headers.get("Name", metadata.parent.name), license_id.strip().split("\n")[0], metadata)


def python_dependencies(root: Path) -> list[dict]:
    installed = [python_license(p) for p in root.glob(".venv/lib*/python*/site-packages/*.dist-info/METADATA")]
    if installed:
        return installed
    requirements = root / "requirements.txt"
    if not requirements.is_file():
        return []
    names = re.findall(r"^([A-Za-z0-9][\w.-]*)", requirements.read_text(encoding="utf-8"), re.M)
    return [finding(name, "", requirements) for name in names]


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    print("📜 AUDITORIA DE LICENÇAS OSS & CONFORMIDADE DE IP")
    print(f"Alvo: {root}")

    own = audit_package_json(str(root / "package.json"))
    try:
        dependencies = (node_dependencies(root) if own else []) + python_dependencies(root)
    except (OSError, ValueError, AttributeError) as error:
        print(f"❌ REPROVADO: manifesto ou lockfile ilegível: {error}")
        return 1

    # Projeto sem licença ou UNLICENSED é proprietário: não contamina ninguém.
    items = [f for f in own if f["license"] not in {"UNKNOWN", "UNLICENSED"}] + dependencies
    viral = [f for f in items if f["status"] == "viral"]
    pending = [f for f in items if f["status"] not in {"viral", "permissive"}]
    for f in viral:
        print(f"  🔴 Copyleft: {f['package']} ({f['license']})")
    for f in pending:
        print(f"  ⚪ NOT_VERIFIABLE: {f['package']} ({f['license']})")
    if viral:
        print(f"❌ REPROVADO: {len(viral)} licenças copyleft em {len(items)} pacotes.")
        return 1
    if pending:
        print(f"⚠️ NOT_VERIFIABLE: {len(pending)} de {len(items)} licenças precisam de revisão; instale as dependências ou confira à mão.")
        return 2
    print(f"✅ Conformidade de Propriedade Intelectual Aprovada ({len(dependencies)} dependências verificadas)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
