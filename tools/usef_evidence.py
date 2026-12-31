#!/usr/bin/env python3
"""Assinatura e verificação HMAC-SHA256 de evidências e HANDOFF.md (exclusivo do CI)."""

from __future__ import annotations

import argparse
import datetime
import hashlib
import hmac
import json
import os
import re
import subprocess
from pathlib import Path

EVIDENCE_REL = Path(".usef") / "reports" / "signed-evidence.json"
HANDOFF_REL = Path(".usef") / "HANDOFF.md"
TRACEABILITY_REL = Path(".usef") / "reports" / "traceability.json"
SIGNING_ENV = "USEF_EVIDENCE_SIGNING_KEY"
EVIDENCE_START = "<!-- USEF:EVIDENCE:START -->"
EVIDENCE_END = "<!-- USEF:EVIDENCE:END -->"


def _sha256_file(path: Path) -> str | None:
    if not path.is_file():
        return None
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _git_head(root: Path) -> str | None:
    res = subprocess.run(
        ["git", "-C", str(root), "rev-parse", "HEAD"],
        capture_output=True,
        text=True,
    )
    return res.stdout.strip() if res.returncode == 0 and res.stdout.strip() else None


def _canonical_bytes(payload: dict) -> bytes:
    return json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")


def _format_evidence_block(command: str, result: dict, commit: str | None) -> str:
    status = result.get("epistemic_status", "UNKNOWN")
    passed = result.get("passed", 0)
    total = result.get("total", 0)
    exit_code = result.get("exit_code", 0)
    commit_short = str(commit)[:7] if commit else "NO_GIT"
    safe_cmd = str(command).replace("|", "/").replace("`", "'")
    return "\n".join(
        [
            EVIDENCE_START,
            "| Comando | Resultado |",
            "|---|---|",
            f"| `{safe_cmd}` | exit {exit_code}: `MRP Final: {status} ({passed}/{total})` (commit `{commit_short}`) |",
            EVIDENCE_END,
        ]
    )


def update_handoff_evidence(
    root: Path,
    command: str,
    result: dict,
    commit: str | None = None,
    handoff_path: Path | None = None,
) -> Path:
    """Atualiza a seção de evidência de HANDOFF.md de forma idempotente, preservando seções manuais."""
    resolved_root = Path(root).resolve()
    target = Path(handoff_path) if handoff_path else (resolved_root / HANDOFF_REL)
    resolved_commit = commit or _git_head(resolved_root) or "NO_GIT"
    block = _format_evidence_block(command, result, resolved_commit)

    if not target.is_file():
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(f"# 🔄 USEF HANDOFF\n\n## Evidência\n{block}\n", encoding="utf-8")
        return target

    content = target.read_text(encoding="utf-8")
    start_idx = content.find(EVIDENCE_START)
    end_idx = content.find(EVIDENCE_END)

    if start_idx != -1 and end_idx != -1 and start_idx < end_idx:
        new_text = content[:start_idx] + block + content[end_idx + len(EVIDENCE_END) :]
    else:
        heading = re.search(r"^##\s+Evidência\b.*$", content, flags=re.MULTILINE)
        if heading:
            next_heading = re.search(r"^##\s+", content[heading.end() :], flags=re.MULTILINE)
            insert_at = heading.end() + next_heading.start() if next_heading else len(content)
            before = content[:insert_at].rstrip("\n")
            after = content[insert_at:].lstrip("\n")
            if after:
                new_text = f"{before}\n\n{block}\n\n{after}"
            else:
                new_text = f"{before}\n\n{block}\n"
        else:
            trimmed = content.rstrip("\n")
            new_text = f"{trimmed}\n\n## Evidência\n{block}\n" if trimmed else f"## Evidência\n{block}\n"

    if not new_text.endswith("\n"):
        new_text += "\n"
    target.write_text(new_text, encoding="utf-8")
    return target


def sign_evidence(
    root: Path,
    command: str,
    result: dict,
    key: str | None = None,
    commit: str | None = None,
    out_path: Path | None = None,
    update_handoff: bool = False,
) -> Path:
    """Assina commit, comando, resultado e hashes de HANDOFF.md e traceability.json."""
    resolved_root = Path(root).resolve()
    secret = key if key is not None else os.environ.get(SIGNING_ENV, "")
    if not secret:
        raise ValueError(f"Chave de assinatura ausente ({SIGNING_ENV}): assinatura é exclusiva do CI")

    resolved_commit = commit or _git_head(resolved_root) or "NO_GIT"
    if update_handoff:
        update_handoff_evidence(resolved_root, command=command, result=result, commit=resolved_commit)

    artifact_hashes = {
        "handoff_sha256": _sha256_file(resolved_root / HANDOFF_REL),
        "traceability_sha256": _sha256_file(resolved_root / TRACEABILITY_REL),
    }
    timestamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    payload = {
        "version": "1.0",
        "algorithm": "HMAC-SHA256",
        "commit": resolved_commit,
        "command": command,
        "result": result,
        "timestamp": timestamp,
        "artifact_hashes": artifact_hashes,
    }
    raw = _canonical_bytes(payload)
    payload_sha256 = hashlib.sha256(raw).hexdigest()
    signature = hmac.new(secret.encode("utf-8"), raw, hashlib.sha256).hexdigest()

    document = {
        "version": payload["version"],
        "algorithm": payload["algorithm"],
        "commit": resolved_commit,
        "command": command,
        "result": result,
        "timestamp": timestamp,
        "hashes": {**artifact_hashes, "payload_sha256": payload_sha256},
        "signature": signature,
    }
    target = Path(out_path) if out_path else (resolved_root / EVIDENCE_REL)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(document, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return target


def verify_evidence(
    root: Path,
    key: str | None = None,
    evidence_path: Path | None = None,
    expected_commit: str | None = None,
) -> tuple[bool, str]:
    """Verifica assinatura HMAC-SHA256 e integridade de HANDOFF.md e traceability.json."""
    resolved_root = Path(root).resolve()
    secret = key if key is not None else os.environ.get(SIGNING_ENV, "")
    if not secret:
        return False, f"Chave de assinatura ausente ({SIGNING_ENV}): verificação exclusiva do CI"

    target = Path(evidence_path) if evidence_path else (resolved_root / EVIDENCE_REL)
    if not target.is_file():
        return False, f"Evidência assinada ausente: {EVIDENCE_REL.as_posix()}"

    try:
        data = json.loads(target.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return False, "Evidência assinada ilegível ou malformada"

    if not isinstance(data, dict) or data.get("version") != "1.0" or data.get("algorithm") != "HMAC-SHA256":
        return False, "Formato ou algoritmo de evidência assinada inválido"

    hashes = data.get("hashes")
    if not isinstance(hashes, dict):
        return False, "Bloco de hashes ausente na evidência assinada"

    payload = {
        "version": data["version"],
        "algorithm": data["algorithm"],
        "commit": data.get("commit"),
        "command": data.get("command"),
        "result": data.get("result"),
        "timestamp": data.get("timestamp"),
        "artifact_hashes": {
            "handoff_sha256": hashes.get("handoff_sha256"),
            "traceability_sha256": hashes.get("traceability_sha256"),
        },
    }
    raw = _canonical_bytes(payload)
    expected_payload_sha256 = hashlib.sha256(raw).hexdigest()
    if hashes.get("payload_sha256") != expected_payload_sha256:
        return False, "Hash da evidência adulterado (payload_sha256 divergente)"

    expected_sig = hmac.new(secret.encode("utf-8"), raw, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(str(data.get("signature", "")), expected_sig):
        return False, "Assinatura HMAC inválida: evidência adulterada ou chave incorreta"

    if expected_commit and data.get("commit") != expected_commit:
        return False, f"Commit da evidência ({data.get('commit')}) diverge do commit atual ({expected_commit})"

    if _sha256_file(resolved_root / HANDOFF_REL) != hashes.get("handoff_sha256"):
        return False, f"{HANDOFF_REL.as_posix()} alterado fora do fluxo assinado"

    if _sha256_file(resolved_root / TRACEABILITY_REL) != hashes.get("traceability_sha256"):
        return False, f"{TRACEABILITY_REL.as_posix()} alterado fora do fluxo assinado"

    return True, f"Evidência assinada válida (commit {str(data.get('commit'))[:7]})"


def main() -> None:
    parser = argparse.ArgumentParser(description="Assina ou verifica evidências USEF com HMAC-SHA256.")
    sub = parser.add_subparsers(dest="action", required=True)

    p_sign = sub.add_parser("sign", help="Gera .usef/reports/signed-evidence.json")
    p_sign.add_argument("project_dir")
    p_sign.add_argument("--command", required=True)
    p_sign.add_argument("--status", default="CONFIRMED")
    p_sign.add_argument("--passed", type=int, default=0)
    p_sign.add_argument("--total", type=int, default=0)
    p_sign.add_argument("--exit-code", type=int, default=0)
    p_sign.add_argument("--commit", default=None)
    p_sign.add_argument("--update-handoff", action="store_true", help="Atualiza seção Evidência de HANDOFF.md antes de assinar")

    p_ver = sub.add_parser("verify", help="Verifica .usef/reports/signed-evidence.json")
    p_ver.add_argument("project_dir")
    p_ver.add_argument("--commit", default=None)

    args = parser.parse_args()
    root = Path(args.project_dir).resolve()
    if args.action == "sign":
        try:
            out = sign_evidence(
                root,
                command=args.command,
                result={
                    "epistemic_status": args.status,
                    "passed": args.passed,
                    "total": args.total,
                    "exit_code": args.exit_code,
                },
                commit=args.commit,
                update_handoff=args.update_handoff,
            )
            print(f"[PASS] Evidência assinada em: {out}")
        except ValueError as err:
            print(f"[FAIL] {err}")
            raise SystemExit(1)
    else:
        ok, msg = verify_evidence(root, expected_commit=args.commit)
        print(f"[{'PASS' if ok else 'FAIL'}] {msg}")
        if not ok:
            raise SystemExit(1)


if __name__ == "__main__":
    main()
