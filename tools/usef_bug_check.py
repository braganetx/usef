#!/usr/bin/env python3
"""Roda a suíte do projeto e confere se um teste que cita o bug (`BUG-001`) rodou e passou.

Uso: usef_bug_check.py PROJETO BUG-ID. A última linha de um resultado aprovado é `PROVA: <arquivo>`.
Saída: 0 = suíte verde e teste do bug aprovado; 1 = qualquer outro caso.
"""

from __future__ import annotations

import os
import re
import sys
from pathlib import Path

from usef_bdd import normalize, test_results
from usef_phases import is_test
from usef_tests import ANSI, IGNORE_DIRS, run_suite


MARK = "usefbugcitado"
# unittest: o ID pode estar só na classe ou no módulo, que não fazem parte do nome do teste
UNITTEST_OWNER = re.compile(rf"^(\w+)( \([\w.]*{MARK}[\w.]*\))", re.M)


def mark(text: str, bug_id: str) -> str:
    """Troca o ID do bug por MARK: depois de `normalize`, "BUG-001: 401" e "BUG-001401" seriam iguais.

    `debug_001` não cita o bug; `TestBug001` e `TestBUG001` citam.
    """
    number = bug_id.partition("-")[2]
    return re.sub(rf"(?:(?<![A-Za-z])(?i:bug)|(?<=[a-z])B(?:ug|UG))[-_]?{number}(?!\d)", MARK, text)


def citing_files(root: Path, bug_id: str) -> dict[str, list[str]]:
    """Arquivo de teste → linhas que citam o bug, marcadas e normalizadas."""
    found = {}
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in IGNORE_DIRS | {".usef", ".engineering"}]
        for name in filenames:
            path = Path(dirpath) / name
            rel = path.relative_to(root).as_posix()
            if is_test(rel) and path.is_file():
                text = path.read_text(encoding="utf-8", errors="replace")
                lines = [normalize(line) for line in mark(text, bug_id).splitlines() if MARK in line]
                if lines:
                    found[rel] = lines
    return dict(sorted(found.items()))


def main() -> int:
    root, bug_id = Path(sys.argv[1]).resolve(), sys.argv[2]
    files = citing_files(root, bug_id)
    if not files:
        print(f"❌ Nenhum arquivo de teste cita {bug_id}. Ponha o ID no nome do teste que reproduz o defeito.")
        return 1
    code, summary, output = run_suite(root)
    print(f"Suíte: {summary}")
    if code != 0:
        print("\n".join(output.strip().splitlines()[-40:]))
        print("❌ A suíte do projeto não passou.")
        return 1
    marked = UNITTEST_OWNER.sub(rf"\1_{MARK}\2", mark(ANSI.sub("", output), bug_id))
    results = {name: status for name, status in test_results(marked).items() if MARK in name}
    if any(status != "passed" for status in results.values()):
        print(f"❌ Há teste de {bug_id} pulado ou reprovado.")
        return 1
    if not results:
        print(f"❌ {', '.join(files)} cita {bug_id}, mas a suíte não mostrou nenhum teste aprovado com esse ID no nome.")
        return 1
    # Nome montado em tempo de execução não aparece no arquivo; aí valem todos os que citam o bug.
    proofs = [rel for rel, lines in files.items() if any(name in line for line in lines for name in results)]
    print(f"PROVA: {', '.join(proofs or files)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
