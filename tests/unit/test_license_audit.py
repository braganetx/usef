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


import tempfile
import shutil
import subprocess

class TestLicenseAudit(unittest.TestCase):
    """Bateria de testes unitários para a auditoria de licenças de software livre."""

    def setUp(self):
        self.test_dir = Path(tempfile.mkdtemp())

    def tearDown(self):
        shutil.rmtree(self.test_dir, ignore_errors=True)

    def _run_cli(self):
        return subprocess.run(
            [sys.executable, os.path.join(ROOT_DIR, "pillars/audit/scripts/license_audit.py"), str(self.test_dir)],
            capture_output=True, text=True
        )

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

    def test_pyproject_without_venv_returns_not_verifiable(self):
        (self.test_dir / "pyproject.toml").write_text('[project]\nname = "app"\ndependencies = ["mysqlclient>=2.0"]\n')
        res = self._run_cli()
        self.assertEqual(res.returncode, 2, res.stdout + res.stderr)
        self.assertIn("mysqlclient", res.stdout)

    def test_go_mod_returns_not_verifiable(self):
        (self.test_dir / "go.mod").write_text('module example.com/app\n\ngo 1.22\n\nrequire (\n\tgithub.com/gin-gonic/gin v1.9.1\n)\n')
        res = self._run_cli()
        self.assertEqual(res.returncode, 2, res.stdout + res.stderr)
        self.assertIn("github.com/gin-gonic/gin", res.stdout)

    def test_requirements_include_flag_returns_not_verifiable(self):
        (self.test_dir / "base.txt").write_text("mysqlclient==2.2.0\n")
        (self.test_dir / "requirements.txt").write_text("-r base.txt\n")
        res = self._run_cli()
        self.assertEqual(res.returncode, 2, res.stdout + res.stderr)
        self.assertIn("mysqlclient", res.stdout)

    def test_venv_with_only_pip_and_requirements_returns_not_verifiable(self):
        meta = self.test_dir / ".venv/lib/python3.12/site-packages/pip-24.0.dist-info"
        meta.mkdir(parents=True)
        (meta / "METADATA").write_text("Name: pip\nLicense: MIT\n")
        (self.test_dir / "requirements.txt").write_text("flask==3.0.0\n")
        res = self._run_cli()
        self.assertEqual(res.returncode, 2, res.stdout + res.stderr)
        self.assertIn("flask", res.stdout)


if __name__ == "__main__":
    unittest.main()
