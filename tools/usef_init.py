#!/usr/bin/env python3
"""Inicializador 1-comando do USEF para qualquer projeto (Tier 1, 2 ou 3)."""

from __future__ import annotations

import argparse
import shutil
from pathlib import Path

from usef_compile import compile_targets, resolve_tier

USEF_ROOT = Path(__file__).resolve().parent.parent


def write_if_missing(path: Path, content: str) -> None:
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
        print(f"[CRIADO] {path}")


def main() -> None:
    p = argparse.ArgumentParser(description="Inicializa governança USEF em um projeto.")
    p.add_argument("project_dir", help="Pasta do projeto")
    p.add_argument("--tier", type=int, choices=[1, 2, 3], help="Tier de rigor (padrão: usef_tier do project.yaml, senão 1)")
    args = p.parse_args()

    root = Path(args.project_dir).resolve()
    if not root.is_dir():
        raise SystemExit(f"Diretório inválido: {root}")

    tier = resolve_tier(root, args.tier)
    compile_targets(root, args.tier, only_missing=True)

    if tier >= 2:
        ci_src = USEF_ROOT / "templates" / "llmops" / "usef-gate.yml"
        ci_dst = root / ".github" / "workflows" / "usef-gate.yml"
        if ci_src.is_file() and not ci_dst.exists():
            ci_dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ci_src, ci_dst)
            print(f"[CRIADO] {ci_dst}")

    if tier >= 3:
        write_if_missing(
            root / ".usef" / "CONTEXT.md",
            f"# USEF Context — {root.name}\n\n- **Tier:** {tier}\n- **Status:** Em construção\n",
        )
        write_if_missing(
            root / ".usef" / "HANDOFF.md",
            f"# HANDOFF — {root.name}\n\n## Próxima tarefa atômica\n- [ ] Definir primeira sprint.\n",
        )


if __name__ == "__main__":
    main()
