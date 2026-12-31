#!/usr/bin/env python3
"""Gera os arquivos de regras de todos os LLMs/IDEs a partir de cli/templates/LLM_RULES.md e instala o gate no Git."""

from __future__ import annotations

import argparse
import json
import re
import shlex
import subprocess
from datetime import datetime
from pathlib import Path

AUDIT_CMD = f"python3 {shlex.quote(str(Path(__file__).resolve().with_name('usef_audit.py')))}"
USEF_ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = USEF_ROOT / "cli" / "templates" / "LLM_RULES.md"
TARGETS = [".clinerules", "GEMINI.md", "CLAUDE.md", "AGENTS.md", ".cursorrules", ".github/copilot-instructions.md"]
PREVIOUS_HOOK = "pre-commit.antes-do-usef"


def project_setting(root: Path, key: str) -> str | None:
    manifest = root / ".usef" / "project.yaml"
    if not manifest.is_file():
        return None
    found = re.search(rf'^{key}:[ \t]*"?([^"#\n]*)', manifest.read_text(encoding="utf-8"), re.MULTILINE)
    return found.group(1).strip() if found else None


def resolve_tier(root: Path, chosen: int | None) -> int:
    if chosen:
        return chosen
    saved = project_setting(root, "usef_tier")
    if saved is None:
        return 1
    if saved not in {"1", "2", "3"}:
        raise SystemExit(f"❌ usef_tier inválido em .usef/project.yaml: {saved} (use 1, 2 ou 3).")
    return int(saved)


def save_tier(root: Path, tier: int) -> None:
    """Grava o tier escolhido para que update e compile não o rebaixem depois."""
    manifest = root / ".usef" / "project.yaml"
    if project_setting(root, "usef_tier") == str(tier):
        return
    text = manifest.read_text(encoding="utf-8") if manifest.is_file() else f"id: {json.dumps(root.name, ensure_ascii=False)}\n"
    text, replaced = re.subn(r"^usef_tier:.*$", f"usef_tier: {tier}", text, flags=re.MULTILINE)
    if not replaced:
        text = f"{text.rstrip()}\nusef_tier: {tier}\n"
    manifest.parent.mkdir(parents=True, exist_ok=True)
    manifest.write_text(text, encoding="utf-8")


def render_rules(root: Path, tier: int) -> str:
    """Única fonte dos arquivos de LLM: cli/templates/LLM_RULES.md + versão do package.json."""
    lines = []
    for line in TEMPLATE.read_text(encoding="utf-8").splitlines():
        minimum = re.match(r"\{\{TIER>=(\d)\}\}", line)
        if minimum and tier < int(minimum.group(1)):
            continue
        lines.append(line[minimum.end():] if minimum else line)
    values = {
        "USEF_VERSION": json.loads((USEF_ROOT / "package.json").read_text(encoding="utf-8"))["version"],
        "PROJECT_NAME": project_setting(root, "id") or root.name,
        "TIER": str(tier),
    }
    return re.sub(r"\{\{(\w+)\}\}", lambda m: values[m.group(1)], "\n".join(lines) + "\n")


def find_drift(root: Path, content: str) -> dict[str, str]:
    drift = {}
    for name in TARGETS:
        if not (root / name).is_file():
            drift[name] = "AUSENTE"
        elif (root / name).read_bytes() != content.encode("utf-8"):
            drift[name] = "DIVERGENTE"
    return drift


def git_path(root: Path, *args: str) -> str:
    res = subprocess.run(["git", "-C", str(root), "rev-parse", *args], capture_output=True, text=True)
    if res.returncode != 0:
        raise SystemExit(f"❌ Hook não instalado: {root} não está em um repositório Git.")
    return res.stdout.strip()


def find_hooks_dir(root: Path) -> Path:
    hooks = (root / git_path(root, "--git-path", "hooks")).resolve()
    owners = [Path(git_path(root, "--show-toplevel")), (root / git_path(root, "--git-common-dir")).resolve()]
    if not any(hooks.is_relative_to(owner) for owner in owners):
        raise SystemExit(f"❌ Hook não instalado: core.hooksPath aponta para fora do repositório ({hooks}).")
    return hooks


def write_with_backup(root: Path, drift: dict[str, str], content: str) -> None:
    for name in drift:
        resolved = (root / name).resolve()
        if not resolved.is_relative_to(root):
            raise SystemExit(f"❌ Recusado: {name} aponta para fora do projeto ({resolved}).")
    changed = [name for name, state in drift.items() if state == "DIVERGENTE"]
    if changed:
        backup = root / ".usef" / "backups" / datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        for name in changed:
            (backup / name).parent.mkdir(parents=True, exist_ok=True)
            (backup / name).write_bytes((root / name).read_bytes())
        print(f"Versão anterior de {', '.join(changed)} guardada em: {backup}")
    for name in drift:
        (root / name).parent.mkdir(parents=True, exist_ok=True)
        (root / name).write_text(content, encoding="utf-8")


def install_pre_commit(root: Path, hooks: Path, tier: int) -> None:
    hooks.mkdir(parents=True, exist_ok=True)
    hook, previous = hooks / "pre-commit", hooks / PREVIOUS_HOOK
    if hook.exists() and "usef_audit.py" not in hook.read_text(encoding="utf-8", errors="replace"):
        if previous.exists():
            raise SystemExit(f"❌ Hook não instalado: já existe {previous}; junte os dois hooks antes de continuar.")
        hook.rename(previous)
        print(f"Hook anterior preservado e encadeado: {previous}")
    project = shlex.quote(git_path(root, "--show-prefix") or ".")  # o Git roda o hook na raiz do repositório
    hook.write_text(
        "#!/usr/bin/env bash\nset -e\n"
        f'previous="$(dirname "$0")/{PREVIOUS_HOOK}"\n'
        'if [ -x "$previous" ]; then "$previous" "$@"; fi\n'
        f"{AUDIT_CMD} {project} --tier {tier} --staged\n",
        encoding="utf-8",
    )
    hook.chmod(0o755)
    print(f"Git pre-commit hook obrigatório instalado em: {hook}")


def check_targets(root: Path, tier: int | None) -> None:
    drift = find_drift(root, render_rules(root, resolve_tier(root, tier)))
    for name, state in drift.items():
        print(f"{state}: {name}")
    if drift:
        raise SystemExit(1)
    print(f"Arquivos de LLM em dia com a origem: {', '.join(TARGETS)}")


def compile_targets(root: Path, tier: int | None = None, install_hook: bool = False, only_missing: bool = False) -> None:
    hooks = find_hooks_dir(root) if install_hook else None
    level = resolve_tier(root, tier)
    if tier:
        save_tier(root, tier)
    content = render_rules(root, level)
    drift = find_drift(root, content)
    if only_missing:
        drift = {name: state for name, state in drift.items() if state == "AUSENTE"}
    write_with_backup(root, drift, content)
    print(f"Regras USEF Tier {level}: {', '.join(drift) or 'nada a gravar'}")
    if hooks:
        install_pre_commit(root, hooks, level)


def main() -> None:
    p = argparse.ArgumentParser(description="Gera os arquivos de regras de todos os LLMs/IDEs a partir de uma só origem.")
    p.add_argument("project_dir", help="Diretório do projeto")
    p.add_argument("--tier", type=int, choices=[1, 2, 3], help="Tier de rigor (padrão: usef_tier do project.yaml, senão 1)")
    p.add_argument("--install-hook", action="store_true", help="Instala git pre-commit hook bloqueante")
    mode = p.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true", help="Só confere: sai com 1 se algum arquivo falta ou diverge")
    mode.add_argument("--only-missing", action="store_true", help="Cria os ausentes sem tocar nos existentes")
    args = p.parse_args()
    if args.check and args.install_hook:
        p.error("--check não altera nada; use --install-hook separadamente")

    root = Path(args.project_dir).resolve()
    if not root.is_dir():
        raise SystemExit(f"Diretório inválido: {root}")
    if args.check:
        check_targets(root, args.tier)
    else:
        compile_targets(root, args.tier, args.install_hook, args.only_missing)


if __name__ == "__main__":
    main()
