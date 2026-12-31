#!/usr/bin/env python3
"""TEST-009: leitura de cenários e de nomes de teste na saída de cada executor (REQ-007).

Saídas de node, bun e unittest copiadas de execuções reais. As de pytest, vitest, playwright, cargo e go
seguem o formato documentado: esses executores não estavam instalados para conferir.
"""

import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))

import usef_bdd as bdd


def one(text: str) -> dict:
    return bdd.parse_feature(text)[0]


class TestFeature(unittest.TestCase):
    BASE = "Funcionalidade: F\n  Contexto:\n    Dado a\n  Cenário: Um\n    Quando b\n    Então c\n"

    def test_portuguese_and_english(self):
        self.assertEqual(one(self.BASE), {"title": "Um", "context": ["Dado a"], "steps": ["Quando b", "Então c"]})
        english = bdd.parse_feature("Feature: F\n  Background:\n    Given a\n  Scenario: One\n    When b\n  Scenario Outline: Two\n    Then c\n")
        self.assertEqual([(s["title"], s["context"]) for s in english], [("One", ["Given a"]), ("Two", ["Given a"])])

    def test_fingerprint_ignores_layout_and_comments_only(self):
        stamp = bdd.fingerprint(one(self.BASE))
        layout = self.BASE.replace("    Quando b", "  @x\n  # nota\n\n\t Quando   b")
        self.assertEqual(bdd.fingerprint(one(layout)), stamp)
        for old, new in (("Então c", "Então d"), ("Dado a", "Dado z"), ("Quando b\n", ""), ("Então c\n", "Então c\n    E d\n")):
            self.assertNotEqual(bdd.fingerprint(one(self.BASE.replace(old, new))), stamp, new)

    def test_examples_and_docstrings_count(self):
        outline = "Funcionalidade: F\n  Esquema do Cenário: Um\n    Então <x>\n    Exemplos:\n      | x |\n      | 1 |\n"
        self.assertNotEqual(bdd.fingerprint(one(outline)), bdd.fingerprint(one(outline.replace("| 1 |", "| 2 |"))))
        doc = 'Funcionalidade: F\n  Cenário: Um\n    Então a saída é\n      """\n      Cenário: texto\n      """\n'
        self.assertEqual(len(bdd.parse_feature(doc)), 1)


class TestRunnerOutput(unittest.TestCase):
    def check(self, output: str, **expected: str) -> None:
        results = bdd.test_results(output)
        self.assertEqual({k: results.get(bdd.normalize(k)) for k in expected}, expected, output)

    def test_node_spec_and_tap(self):
        self.check("▶ grupo\n  ✔ soma dois (0.5ms)\n  ✖ falha (1ms)\n  ﹣ pulado (0.1ms) # SKIP\n✖ grupo (3ms)\n",
                   somadois="passed", falha="failed", pulado="skipped", grupo="failed")
        self.check("ok 1 - soma dois\nnot ok 2 - falha\nok 3 - pulado # SKIP\n", somadois="passed", falha="failed", pulado="skipped")

    def test_group_needs_a_passing_test_and_no_skip(self):
        self.check("▶ g\n  ✔ a (1ms)\n✔ g (2ms)\n", g="passed")
        self.check("▶ g\n  ✔ a (1ms)\n  ﹣ b (1ms) # SKIP\n✔ g (2ms)\n", g="skipped")

    def test_bun(self):
        self.check("(pass) grupo > soma dois [0.10ms]\n(fail) grupo > falha [1.00ms]\n(skip) pulado\n",
                   somadois="passed", falha="failed", pulado="skipped")

    def test_unittest_by_method_or_docstring(self):
        self.check("test_soma_dois (t.T.test_soma_dois) ... ok\n"
                   "test_b (t.T.test_b)\nCenário: Com frase ... ok\n"
                   "test_c (t.T.test_c) ... FAIL\ntest_d (t.T.test_d) ... skipped 'x'\n",
                   somadois="passed", comfrase="passed", c="failed", d="skipped")

    def test_pytest_and_xdist(self):
        self.check("t.py::T::test_soma_dois PASSED [ 50%]\nt.py::test_falha FAILED [100%]\n", somadois="passed", falha="failed")
        self.check("[gw0] [ 50%] PASSED t.py::test_soma_dois \n[gw1] [100%] SKIPPED t.py::test_pulado \n", somadois="passed", pulado="skipped")

    def test_vitest_cargo_go(self):
        self.check(" ✓ a.test.ts > grupo > soma dois 2ms\n × a.test.ts > grupo > falha 3ms\n", somadois="passed", falha="failed")
        self.check("test mod::soma_dois ... ok\ntest mod::falha ... FAILED\n", somadois="passed", falha="failed")
        self.check("--- PASS: TestSomaDois (0.00s)\n    --- FAIL: TestX/falha (0.00s)\n", somadois="passed", falha="failed")

    def test_playwright_list(self):
        self.check("  ✓  1 [chromium] › e2e/login.spec.ts:3:1 › Login › Entra no painel (1.2s)\n"
                   "  ✘  2 [chromium] › e2e/login.spec.ts:9:1 › Login › Sai do painel (900ms)\n"
                   "  -  3 [chromium] › e2e/login.spec.ts:15:1 › Login › Troca a senha\n",
                   entranopainel="passed", saidopainel="failed", trocaasenha=None)

    def test_worst_result_wins_and_prose_is_not_a_result(self):
        self.check("✔ igual (1ms)\n✖ igual (1ms)\n", igual="failed")
        self.assertEqual(bdd.test_results("soma dois passou\nPASSED soma dois\n"), {})

    def test_node_failing_todo_is_skipped(self):
        todo_marker = "# TO" + "DO"
        output = (
            f"⚠ solto (0.3ms) {todo_marker}\n"
            "⚠ motivo (0.1ms) # depois\n"
            "▶ grupo\n"
            "  ✔ ok (0.2ms)\n"
            f"  ⚠ falha (0.1ms) {todo_marker}\n"
            "✔ grupo (0.5ms)\n"
        )
        results = bdd.test_results(output)
        for name in ("solto", "motivo", "falha", "grupo"):
            self.assertEqual(results[bdd.normalize(name)], "skipped", name)

    def test_warning_logged_by_a_test_does_not_hide_a_skipped_one(self):
        for log in ("⚠ aviso solto", "⚠ aviso (5 ms)", "⚠ aviso # TO" + "DO"):
            output = f"▶ fora\n  ▶ dentro\n    ﹣ pulado (0.7ms) # SKIP\n    ✔ verde (0.1ms)\n{log}\n    ✔ com log (9ms)\n  ✔ dentro (9ms)\n✔ fora (9ms)\n"
            results = bdd.test_results(output)
            self.assertEqual((results["dentro"], results["fora"]), ("skipped", "skipped"), log)
            self.assertNotIn("aviso", "".join(results), log)

    def test_unittest_result_followed_by_class_output(self):
        for body, status in (
            ("expected failure\nWARNING:root:fechando\n", "skipped"),
            ("skipped 'x'\nfechando ok\nok\n", "skipped"),
            ("WARNING:root:x\nFAIL\nfechando\n", "failed"),
            ("sem quebra skipped 'x'\nfechando\n", "skipped"),
            ("saída sem resultado\n", "skipped"),
            ("ok\nsem quebra skipped 'x'\n", "skipped"),
            ("WARNING:root:cache ERROR\nok\n", "passed"),
            ("ok\nWARNING:root:fechando\n", "passed"),
            ("lendo cache skipped hoje\nok\n", "passed"),
        ):
            output = f"test_um (tests.T.test_um) ... {body}test_dois (tests.U.test_dois) ... ok\n"
            self.assertEqual(bdd.test_results(output), {"testum": status, "um": status, "testdois": "passed", "dois": "passed"}, body)

    def test_unittest_header_after_stderr_without_newline(self):
        for prefix, suffix, status in (
            ("fechando... ", "skipped 'x'", "skipped"),
            ("carregando ", "skipped 'x'", "skipped"),
            (".", "expected failure", "skipped"),
        ):
            output = f"{prefix}test_um (tests.T.test_um) ... {suffix}\ntest_dois (tests.U.test_dois) ... ok\n"
            self.assertEqual(bdd.test_results(output), {"testum": status, "um": status, "testdois": "passed", "dois": "passed"}, prefix)

    def test_tap_suite_with_skipped_or_todo_child_is_skipped(self):
        tap_skip = "\n".join([
            "TAP version 13",
            "# Subtest: Dois números",
            "    # Subtest: a",
            "    ok 1 - a # SKIP",
            "      ---",
            "      duration_ms: 0.4",
            "      type: 'test'",
            "      ...",
            "    1..1",
            "ok 1 - Dois números",
            "  ---",
            "  duration_ms: 1.1",
            "  type: 'suite'",
            "  ...",
        ])
        self.assertEqual(bdd.test_results(tap_skip), {"a": "skipped", "doisnumeros": "skipped"})

        tap_todo = "\n".join([
            "TAP version 13",
            "# Subtest: BUG-001 grupo",
            "    # Subtest: a",
            "    ok 1 - a",
            "      ---",
            "      duration_ms: 0.1",
            "      ...",
            "    # Subtest: b",
            "    ok 2 - b # TO" + "DO",
            "      ---",
            "      duration_ms: 0.1",
            "      ...",
            "    1..2",
            "ok 1 - BUG-001 grupo",
            "  ---",
            "  duration_ms: 0.5",
            "  type: 'suite'",
            "  ...",
        ])
        self.assertEqual(bdd.test_results(tap_todo), {"a": "passed", "b": "skipped", "bug001grupo": "skipped"})

        tap_ok = "\n".join([
            "TAP version 13",
            "# Subtest: Grupo ok",
            "    # Subtest: a",
            "    ok 1 - a",
            "      ---",
            "      duration_ms: 0.1",
            "      ...",
            "    1..1",
            "ok 1 - Grupo ok",
            "  ---",
            "  duration_ms: 0.5",
            "  type: 'suite'",
            "  ...",
        ])
        self.assertEqual(bdd.test_results(tap_ok), {"a": "passed", "grupook": "passed"})


class TestReport(unittest.TestCase):
    def test_report_returns_verdict_and_every_broken_scenario(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            self.assertTrue(bdd.report(root, "")[0])
            matrix = root / bdd.MATRIX
            matrix.parent.mkdir(parents=True)
            (root / "a.feature").write_text(TestFeature.BASE, encoding="utf-8")
            stamp = bdd.fingerprint(one(TestFeature.BASE))
            requirement = {"specifications": ["a.feature"], "scenarios": {"Um": stamp}, "e2e": ["a.test.js#Um"]}
            (root / "a.test.js").write_text("test('Um')", encoding="utf-8")
            matrix.write_text(json.dumps({"requirements": {"REQ-001": requirement}}), encoding="utf-8")
            self.assertTrue(bdd.report(root, "✔ Um (1ms)\n")[0])
            for output in ("✖ Um (1ms)\n", "✔ outro (1ms)\n"):
                linked, text = bdd.report(root, output)
                self.assertFalse(linked)
                self.assertIn("REQ-001", text)
            matrix.write_text("{", encoding="utf-8")
            self.assertFalse(bdd.report(root, "✔ Um (1ms)\n")[0])


if __name__ == "__main__":
    unittest.main()
