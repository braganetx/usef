#!/usr/bin/env python3
"""
TEST-003a: Testes Unitários do POG Scanner
Rastreabilidade: REQ-003 -> DOMAIN-003 -> ARCH-001 -> SPEC-003 -> TEST-003
"""

import unittest
import sys
import os
from pathlib import Path

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
sys.path.insert(0, os.path.join(ROOT_DIR, "pillars/audit/scripts"))

import pog_scanner as pog


class TestPOGScanner(unittest.TestCase):
    """Bateria de testes unitários para o scanner de anti-padrões e gambiarras."""

    def test_patterns_list_integrity(self):
        """Valida que a lista de anti-padrões contém as severidades fundamentais."""
        severities = {p["severity"] for p in pog.ANTI_PATTERNS}
        self.assertIn("CRITICAL", severities)
        self.assertIn("HIGH", severities)
        self.assertIn("MEDIUM", severities)

    def test_severity_scoring(self):
        """Valida os pesos de penalidade por severidade."""
        self.assertEqual(pog.severity_score("CRITICAL"), 10)
        self.assertEqual(pog.severity_score("HIGH"), 5)
        self.assertEqual(pog.severity_score("MEDIUM"), 2)
        self.assertEqual(pog.severity_score("LOW"), 1)

    def test_clean_fixture_score_is_100(self):
        """Valida que um projeto limpo (fixture canônica) não possui findings e pontua 100/100."""
        clean_dir = Path(ROOT_DIR) / "tests/fixtures/clean_project"
        findings = pog.scan_project(clean_dir)
        total_deducted = sum(pog.severity_score(f.severity) for f in findings)
        final_score = max(0, 100 - total_deducted)
        self.assertEqual(len(findings), 0, f"Projeto limpo não deveria ter achados, teve: {findings}")
        self.assertEqual(final_score, 100, f"Score deveria ser 100, mas foi {final_score}")

    def test_dirty_fixture_detects_violations_and_penalizes(self):
        """Valida que o scanner detecta violações reais em uma fixture propositalmente defeituosa."""
        dirty_dir = Path(ROOT_DIR) / "tests/fixtures/dirty_project"
        findings = pog.scan_project(dirty_dir)
        self.assertGreater(len(findings), 0, "Deveria ter encontrado violações na fixture suja")
        
        severities = {f.severity for f in findings}
        self.assertIn("CRITICAL", severities, "Deveria ter detectado POG CRITICAL")
        self.assertIn("HIGH", severities, "Deveria ter detectado POG HIGH (AST except:pass)")
        self.assertIn("MEDIUM", severities, "Deveria ter detectado POG MEDIUM (print)")

        total_deducted = sum(pog.severity_score(f.severity) for f in findings)
        final_score = max(0, 100 - total_deducted)
        self.assertLess(final_score, 100, "Score da fixture suja deve ser estritamente menor que 100")

    def test_framework_integrity_zero_critical_and_freeze(self):
        """Valida integridade do framework USEF: varredura executa, captura freeze e não possui CRITICAL."""
        findings = pog.scan_project(Path(ROOT_DIR))
        critical = [f for f in findings if f.severity == "CRITICAL"]
        self.assertEqual(len(critical), 0, f"Framework não pode ter POG CRITICAL: {critical}")
        
        freeze = pog.capture_audit_freeze_metadata(Path(ROOT_DIR))
        self.assertIn("git_commit", freeze)
        self.assertIn("system", freeze)


if __name__ == "__main__":
    unittest.main()
