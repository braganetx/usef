#!/usr/bin/env python3
"""
TEST-003b: Testes Unitários da Auditoria de Licenças
Rastreabilidade: REQ-003 -> DOMAIN-003 -> ARCH-001 -> SPEC-003 -> TEST-003
"""

import unittest
import sys
import os
from pathlib import Path

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
sys.path.insert(0, os.path.join(ROOT_DIR, "pillars/audit/scripts"))

import license_audit as lic


class TestLicenseAudit(unittest.TestCase):
    """Bateria de testes unitários para a auditoria de licenças de software livre."""

    def test_license_lists_integrity(self):
        """Valida listas de licenças permissivas e virais."""
        self.assertIn("MIT", lic.PERMISSIVE_LICENSES)
        self.assertIn("Apache-2.0", lic.PERMISSIVE_LICENSES)
        self.assertIn("GPL", lic.VIRAL_LICENSES)
        self.assertIn("AGPL", lic.VIRAL_LICENSES)

    def test_audit_package_json_parsing(self):
        """Valida extração correta de licença de um package.json real."""
        pkg_path = os.path.join(ROOT_DIR, "package.json")
        findings = lic.audit_package_json(pkg_path)
        self.assertEqual(len(findings), 1)
        self.assertIn(findings[0]["package"], ["@braganetx/usef", "usef"])
        self.assertEqual(findings[0]["license"], "Elastic-2.0")


if __name__ == "__main__":
    unittest.main()
