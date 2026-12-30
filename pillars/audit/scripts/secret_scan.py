#!/usr/bin/env python3
"""Varredura de segredos: única fonte dos padrões usados por `usef audit secrets` e `usef gate`.

Em repositório Git lê o que está ou pode entrar no histórico (rastreado + não ignorado);
fora do Git, lê tudo menos dependências instaladas e o próprio `.env`.
O valor encontrado nunca é impresso.
"""

from __future__ import annotations

import os
import re
import subprocess
import sys
from pathlib import Path

DEPENDENCY_DIRS = {".git", "node_modules", ".pnpm-store", ".venv", "venv", "site-packages", "__pycache__", ".next"}
ENV_SAMPLES = (".example", ".sample", ".template", ".dist")

_B = r"(?<![A-Za-z0-9_-])"
PATTERNS = {
    "Chave privada": re.compile(r"-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY(?: BLOCK)?-----"),
    "AWS": re.compile(_B + r"(?:AKIA|ASIA)[0-9A-Z]{16}(?![0-9A-Za-z])"),
    "GitHub": re.compile(_B + r"(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})"),
    "GitLab": re.compile(_B + r"glpat-[A-Za-z0-9_-]{20,}"),
    "Slack": re.compile(_B + r"xox[abprs]-[0-9A-Za-z-]{10,}"),
    "Google": re.compile(_B + r"(?:AIza|AQ\.)[A-Za-z0-9_-]{24,}"),
    "Groq": re.compile(_B + r"gsk_[A-Za-z0-9_-]{24,}"),
    "Stripe": re.compile(_B + r"[sr]k_live_[A-Za-z0-9]{16,}"),
    "npm": re.compile(_B + r"npm_[A-Za-z0-9]{36}"),
    "OpenAI/Anthropic": re.compile(_B + r"sk-(?=[A-Za-z0-9_-]*\d)[A-Za-z0-9_-]{24,}"),
}


def clean_env() -> dict[str, str]:
    """Sem GIT_*: dentro de um hook elas apontariam para outro repositório ou índice."""
    return {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}


def git(root: Path, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run(["git", "-C", str(root), *args], capture_output=True, text=True, env=clean_env())


def in_git(root: Path) -> bool:
    """Falso também quando o alvo é uma pasta ignorada: o Git não listaria nada dela."""
    if git(root, "rev-parse", "--is-inside-work-tree").stdout.strip() != "true":
        return False
    return git(root, "check-ignore", "-q", ".").returncode != 0


def _git_files(root: Path, *flags: str) -> list[Path]:
    res = git(root, "ls-files", "-z", *flags)
    if res.returncode != 0:
        raise RuntimeError(f"git ls-files falhou: {res.stderr.strip()}")
    return [root / name for name in res.stdout.split("\0") if name]


def is_env_file(path: Path) -> bool:
    name = path.name
    if name.endswith(ENV_SAMPLES):
        return False
    return name == ".env" or name.startswith(".env.") or name.endswith(".env")


def tracked_env_files(root: Path) -> list[Path]:
    return [p for p in _git_files(root) if is_env_file(p)] if in_git(root) else []


def list_files(root: Path) -> list[Path]:
    if in_git(root):
        found = _git_files(root, "--cached", "--others", "--exclude-standard")
        return sorted({p for p in found if p.is_file()})
    out: list[Path] = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in DEPENDENCY_DIRS]
        out += [Path(dirpath) / f for f in filenames if not is_env_file(Path(f))]
    return sorted(p for p in out if p.is_file())


def _is_placeholder(value: str) -> bool:
    body = re.sub(r"^[A-Za-z]+[-_.]", "", value)
    return "EXAMPLE" in value or re.search(r"(?i)x{6}|your[-_]|\.{3}", value) is not None or len(set(body)) < 4


def scan(root: Path) -> tuple[list[str], int]:
    """Devolve (achados sem o valor do segredo, total de arquivos lidos)."""
    hits: list[str] = []
    files = list_files(root)
    for path in files:
        rel = path.relative_to(root)
        try:
            with path.open(encoding="utf-8", errors="replace") as handle:
                for number, line in enumerate(handle, 1):
                    for label, pattern in PATTERNS.items():
                        match = pattern.search(line)
                        if match and not (label != "Chave privada" and _is_placeholder(match.group())):
                            hits.append(f"{rel}:{number} ({label})")
        except OSError as error:
            hits.append(f"{rel} (não foi possível ler: {error.strerror})")
    return hits, len(files)


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    print("🔐 USEF Secret Leak Scanner — Validação de Credenciais & Segredos")
    print(f"Diretório Alvo: {root}")
    if not root.is_dir():
        print("❌ REPROVADO: diretório inexistente.")
        return 1

    hits, total = scan(root)
    hits += [f"{p.relative_to(root)} (.env rastreado no Git)" for p in tracked_env_files(root)]
    for hit in hits:
        print(f"  🔴 CRITICAL: {hit}")
    if hits:
        print(f"❌ REPROVADO: {len(hits)} achados de credenciais em {total} arquivos.")
        return 1
    if total == 0:
        print("⚠️ NOT_VERIFIABLE: nenhum arquivo para analisar.")
        return 2
    print(f"✅ APROVADO: nenhum padrão conhecido de credencial em {total} arquivos.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
