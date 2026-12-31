import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))


class TestSignedEvidence(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = Path(tempfile.mkdtemp(prefix="usef-evidence-test-"))
        (self.tmp / ".usef" / "reports").mkdir(parents=True, exist_ok=True)
        (self.tmp / ".usef" / "HANDOFF.md").write_text("# HANDOFF\nStatus: OK\n", encoding="utf-8")
        (self.tmp / ".usef" / "reports" / "traceability.json").write_text(
            json.dumps({"meta": {"overall_confidence": "CONFIRMED"}, "requirements": {}}),
            encoding="utf-8",
        )
        self.key = "ci-only-secret-signing-key-test"

    def tearDown(self) -> None:
        import shutil
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_accepts_valid_signed_evidence(self) -> None:
        import usef_evidence

        out = usef_evidence.sign_evidence(
            self.tmp,
            command="usef gate . --tier 1",
            result={"epistemic_status": "CONFIRMED", "passed": 11, "total": 11, "exit_code": 0},
            key=self.key,
            commit="abc1234deadbeef",
        )
        self.assertTrue(out.is_file())
        ok, msg = usef_evidence.verify_evidence(self.tmp, key=self.key, expected_commit="abc1234deadbeef")
        self.assertTrue(ok, msg)

    def test_rejects_tampered_handoff_outside_signed_flow(self) -> None:
        import usef_evidence

        usef_evidence.sign_evidence(
            self.tmp,
            command="usef gate . --tier 1",
            result={"epistemic_status": "CONFIRMED", "passed": 11, "total": 11, "exit_code": 0},
            key=self.key,
            commit="abc1234deadbeef",
        )
        (self.tmp / ".usef" / "HANDOFF.md").write_text("# HANDOFF\nStatus: FORGED\n", encoding="utf-8")
        ok, msg = usef_evidence.verify_evidence(self.tmp, key=self.key, expected_commit="abc1234deadbeef")
        self.assertFalse(ok)
        self.assertIn("HANDOFF.md", msg)

    def test_rejects_tampered_evidence_or_traceability(self) -> None:
        import usef_evidence

        sig_file = usef_evidence.sign_evidence(
            self.tmp,
            command="usef gate . --tier 1",
            result={"epistemic_status": "CONFIRMED", "passed": 11, "total": 11, "exit_code": 0},
            key=self.key,
            commit="abc1234deadbeef",
        )
        data = json.loads(sig_file.read_text(encoding="utf-8"))
        data["result"]["passed"] = 99
        sig_file.write_text(json.dumps(data, indent=2), encoding="utf-8")
        ok, _ = usef_evidence.verify_evidence(self.tmp, key=self.key)
        self.assertFalse(ok)

        # Restore signature and tamper traceability.json instead
        usef_evidence.sign_evidence(
            self.tmp,
            command="usef gate . --tier 1",
            result={"epistemic_status": "CONFIRMED", "passed": 11, "total": 11, "exit_code": 0},
            key=self.key,
            commit="abc1234deadbeef",
        )
        (self.tmp / ".usef" / "reports" / "traceability.json").write_text('{"forged": true}', encoding="utf-8")
        ok2, msg2 = usef_evidence.verify_evidence(self.tmp, key=self.key)
        self.assertFalse(ok2)
        self.assertIn("traceability.json", msg2)

    def test_rejects_missing_key_or_wrong_key(self) -> None:
        import usef_evidence

        usef_evidence.sign_evidence(
            self.tmp,
            command="usef gate . --tier 1",
            result={"epistemic_status": "CONFIRMED", "passed": 11, "total": 11, "exit_code": 0},
            key=self.key,
            commit="abc1234deadbeef",
        )
        ok_wrong, _ = usef_evidence.verify_evidence(self.tmp, key="wrong-key")
        self.assertFalse(ok_wrong)

        env = {k: v for k, v in os.environ.items() if k != "USEF_EVIDENCE_SIGNING_KEY"}
        res = subprocess.run(
            [sys.executable, str(ROOT / "tools" / "usef_evidence.py"), "verify", str(self.tmp)],
            env=env,
            capture_output=True,
            text=True,
        )
        self.assertNotEqual(res.returncode, 0)

    def test_updates_handoff_evidence_preserving_manual_sections_and_idempotent(self) -> None:
        import usef_evidence

        handoff = self.tmp / ".usef" / "HANDOFF.md"
        original = (
            "# 🔄 USEF HANDOFF\n\n"
            "## Objetivo e regras fixas\n"
            "Regra fixa importante.\n\n"
            "## Evidência\n"
            "| Comando | Resultado |\n"
            "|---|---|\n"
            "| `revisao-manual` | APPROVED |\n\n"
            "## Pendências conhecidas (GAP)\n"
            "- Item pendente A\n\n"
            "## Plano das próximas sprints\n"
            "- Sprint 6\n"
        )
        handoff.write_text(original, encoding="utf-8")

        result = {"epistemic_status": "CONFIRMED", "passed": 11, "total": 11, "exit_code": 0}
        usef_evidence.update_handoff_evidence(
            self.tmp,
            command="usef gate . --tier 1",
            result=result,
            commit="abc1234deadbeef",
        )
        first = handoff.read_text(encoding="utf-8")
        self.assertIn("Regra fixa importante.", first)
        self.assertIn("| `revisao-manual` | APPROVED |", first)
        self.assertIn("- Item pendente A", first)
        self.assertIn("- Sprint 6", first)
        self.assertIn("CONFIRMED", first)
        self.assertIn("11/11", first)
        self.assertIn("abc1234", first)

        # Idempotência: segunda execução com mesmos dados produz exatamente o mesmo arquivo
        usef_evidence.update_handoff_evidence(
            self.tmp,
            command="usef gate . --tier 1",
            result=result,
            commit="abc1234deadbeef",
        )
        second = handoff.read_text(encoding="utf-8")
        self.assertEqual(first, second)

        # Atualização subsequente substitui o bloco gerado sem duplicar
        usef_evidence.update_handoff_evidence(
            self.tmp,
            command="usef gate . --tier 1",
            result={"epistemic_status": "CONFIRMED", "passed": 12, "total": 12, "exit_code": 0},
            commit="def5678deadbeef",
        )
        third = handoff.read_text(encoding="utf-8")
        self.assertIn("12/12", third)
        self.assertNotIn("11/11", third)
        self.assertEqual(third.count("<!-- USEF:EVIDENCE:START -->"), 1)

    def test_sign_evidence_with_update_handoff_signs_updated_content(self) -> None:
        import usef_evidence

        handoff = self.tmp / ".usef" / "HANDOFF.md"
        initial = "# HANDOFF\n\n## Objetivo\nManter.\n\n## Plano\nSeguir.\n"
        handoff.write_text(initial, encoding="utf-8")

        # Sem chave, não deve alterar HANDOFF.md
        with self.assertRaises(ValueError):
            usef_evidence.sign_evidence(
                self.tmp,
                command="usef gate . --tier 1",
                result={"epistemic_status": "CONFIRMED", "passed": 11, "total": 11, "exit_code": 0},
                key="",
                commit="abc1234deadbeef",
                update_handoff=True,
            )
        self.assertEqual(handoff.read_text(encoding="utf-8"), initial)

        usef_evidence.sign_evidence(
            self.tmp,
            command="usef gate . --tier 1",
            result={"epistemic_status": "CONFIRMED", "passed": 11, "total": 11, "exit_code": 0},
            key=self.key,
            commit="abc1234deadbeef",
            update_handoff=True,
        )
        updated = handoff.read_text(encoding="utf-8")
        self.assertIn("## Evidência", updated)
        self.assertIn("CONFIRMED", updated)
        self.assertIn("## Objetivo\nManter.", updated)
        self.assertIn("## Plano\nSeguir.", updated)

        ok, msg = usef_evidence.verify_evidence(self.tmp, key=self.key, expected_commit="abc1234deadbeef")
        self.assertTrue(ok, msg)


if __name__ == "__main__":
    unittest.main()
