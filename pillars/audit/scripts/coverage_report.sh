#!/usr/bin/env bash
# USEF Coverage Report: entrada estável; a leitura fica em coverage_report.py.
set -euo pipefail
exec python3 "$(dirname "${BASH_SOURCE[0]}")/coverage_report.py" "${1:-.}"
