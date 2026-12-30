#!/usr/bin/env bash
# USEF — Pilar 3: Secret Leak Scanner (NIST SP 800-218A / OWASP Top 10)
# Entrada estável para scripts e CI; a varredura fica em secret_scan.py.
set -euo pipefail
exec python3 "$(dirname "${BASH_SOURCE[0]}")/secret_scan.py" "${1:-.}"
