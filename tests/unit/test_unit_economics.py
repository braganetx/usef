#!/usr/bin/env python3
"""
TEST-001: Testes Unitários do Simulador de Unit Economics
Rastreabilidade: REQ-001 -> DOMAIN-001 -> ARCH-001 -> SPEC-001 -> TEST-001
"""

import unittest
import sys
import os

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
sys.path.insert(0, os.path.join(ROOT_DIR, "pillars/product"))

import simulador_unit_economics as sim


class TestUnitEconomicsSimulator(unittest.TestCase):
    """Bateria de testes unitários para a engine de viabilidade de produto."""

    def test_pricing_catalog_has_required_models(self):
        """Garante que os modelos fundamentais (DeepSeek, GPT-4o-mini, Claude) estão presentes."""
        self.assertIn("deepseek-v3", sim.MODEL_PRICING)
        self.assertIn("gpt-4o-mini", sim.MODEL_PRICING)
        self.assertIn("claude-3.7-sonnet", sim.MODEL_PRICING)
        self.assertIn("gemini-2.0-flash", sim.MODEL_PRICING)

    def test_calculation_with_deepseek_v3_high_margin(self):
        """Valida que DeepSeek V3 com ticket de R$ 350.00 atinge margem > 75%."""
        result = sim.calcular_unit_economics(
            ticket=350.0,
            modelo="deepseek-v3",
            conversas_dia=20,
            msgs_conversa=4,
            cache_hit_rate=0.40,
            dolar=5.80,
            infra_cost=15.0
        )
        self.assertGreaterEqual(result["margem_bruta_pct"], 75.0)
        self.assertLess(result["custo_tokens_brl"], 5.0)
        self.assertLess(result["break_even_clientes"], 10)

    def test_calculation_with_expensive_model_unviable(self):
        """Valida que ticket de R$ 30 com modelo caro sem cache gera baixa margem."""
        result = sim.calcular_unit_economics(
            ticket=30.0,
            modelo="claude-3.7-sonnet",
            conversas_dia=50,
            msgs_conversa=10,
            cache_hit_rate=0.0,
            dolar=5.80,
            infra_cost=20.0
        )
        self.assertLess(result["margem_bruta_pct"], 50.0)

    def test_semantic_cache_impact(self):
        """Valida que habilitar cache semântico reduz o custo de tokens."""
        sem_cache = sim.calcular_unit_economics(
            ticket=100.0,
            modelo="claude-3.7-sonnet",
            cache_hit_rate=0.0
        )
        com_cache = sim.calcular_unit_economics(
            ticket=100.0,
            modelo="claude-3.7-sonnet",
            cache_hit_rate=0.50
        )
        self.assertLess(com_cache["custo_tokens_usd"], sem_cache["custo_tokens_usd"])

    def test_rejects_invalid_numeric_inputs(self):
        """Valida que cache fora de [0, 1], valores negativos e NaN/Inf são recusados."""
        import subprocess
        script = os.path.join(ROOT_DIR, "pillars/product/simulador_unit_economics.py")
        for kwargs in [
            {"cache_hit_rate": 5.0},
            {"cache_hit_rate": -0.1},
            {"cache_hit_rate": float("nan")},
            {"conversas_dia": -100},
            {"ticket": 0.0},
            {"ticket": -50.0},
            {"ticket": float("inf")},
        ]:
            with self.subTest(kwargs=kwargs):
                with self.assertRaises(ValueError):
                    sim.calcular_unit_economics(**kwargs)

        for cli_args in [
            ["--cache", "5"],
            ["--conversas-dia", "-100"],
            ["--cache", "nan"],
            ["--ticket", "0"],
        ]:
            with self.subTest(cli_args=cli_args):
                res = subprocess.run(
                    ["python3", script, *cli_args],
                    capture_output=True,
                    text=True,
                )
                self.assertNotEqual(res.returncode, 0, res.stdout)


if __name__ == "__main__":
    unittest.main()

