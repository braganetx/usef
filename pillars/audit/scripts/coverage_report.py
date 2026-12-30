#!/usr/bin/env python3
"""Lê o relatório de cobertura gerado pelos testes; sem relatório, não há o que aprovar."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

MINIMUM = 80.0


def from_lcov(text: str) -> float:
    found, hit = (sum(map(int, re.findall(rf"^{key}:(\d+)", text, re.M))) for key in ("LF", "LH"))
    return 100 * hit / found


SOURCES = {
    "coverage/coverage-summary.json": lambda t: float(json.loads(t)["total"]["lines"]["pct"]),
    "coverage.json": lambda t: float(json.loads(t)["totals"]["percent_covered"]),
    "coverage.xml": lambda t: 100 * float(re.search(r'<coverage[^>]*\bline-rate="([\d.]+)"', t).group(1)),
    "coverage/lcov.info": from_lcov,
    "lcov.info": from_lcov,
}


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    print(f"📊 USEF Coverage Report: {root}")
    source = next((name for name in SOURCES if (root / name).is_file()), None)
    if source is None:
        print(f"⚠️ NOT_VERIFIABLE: nenhum relatório de cobertura encontrado ({', '.join(SOURCES)}).")
        return 2
    try:
        percent = SOURCES[source]((root / source).read_text(encoding="utf-8"))
    except (ValueError, KeyError, TypeError, AttributeError, ZeroDivisionError) as error:
        print(f"⚠️ NOT_VERIFIABLE: {source} sem cobertura legível ({error!r}).")
        return 2
    approved = percent >= MINIMUM
    print(f"{'✅ APROVADO' if approved else '❌ REPROVADO'}: {percent:.1f}% de linhas em {source} (mínimo {MINIMUM:.0f}%)")
    return 0 if approved else 1


if __name__ == "__main__":
    sys.exit(main())
