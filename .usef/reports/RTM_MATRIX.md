# 📋 Matriz de Rastreabilidade de Requisitos (RTM)
> **Normas de Referência:** ISO/IEC/IEEE 29148:2018 (Requirements Engineering) & NASA IV&V Facility  
> **Modelo de Garantia:** Rastreabilidade Bidirecional Contínua com Evidências Auditáveis

---

## 📊 Sumário de Execução
* **Projeto:** `/home/adao/Dev/usef`
* **Data da Extração:** `2026-12-28 23:14:53`
* **Total de Requisitos:** `7`
* **Confiabilidade Epistêmica:** 🟢 **7 CONFIRMED** | 🟡 **0 INFERRED** | 🔴 **0 GAP** | ⚪ **0 NOT_VERIFIABLE**
* **Status do Ciclo de Vida:** 🚀 **7 VERIFIED/APPROVED** | 🧪 **0 TESTED** | 🔨 **0 IMPLEMENTED** | 📝 **0 PLANNED**

---

## 🔗 Matriz Bidirecional (Requisito ➔ Especificação ➔ Código ➔ Teste ➔ Evidência)

| ID Requisito | Título / Escopo | Domínio & Arq | BDD / SPEC | Código Fonte | Testes / E2E | Confiança | Status | Evidências |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| **REQ-001** | Validação Eliminatória de Negócio e Simulação de Tokens de IA | ProductViabilityAggregate / ARCH.md | `SPEC-001-product-viability.feature` | `simulador_unit_economics.py`, `FILTRO-MORTE-SUBITA.md`, `product.js`, `idea_evaluator.js` | `test_unit_economics.py`, `test_cli_integration.js`, `simulador_unit_economics.py` | 🟢 CONFIRMED | ✅ VERIFIED | 6 |
| **REQ-002** | Governança do Ciclo de Vida e Separação Cognitiva de Papéis | EngineeringCoreAggregate / ARCH.md | `SPEC-002-engineering-lifecycle.feature` | `LIFECYCLE.md`, `MODES.md`, `TEST-STRATEGY.md`, `dev.js`, `context.js` | `test_context_engine.js`, `test_cli_integration.js` | 🟢 CONFIRMED | ✅ VERIFIED | 8 |
| **REQ-003** | Due Diligence M&A, Checklists Técnicos e Scanners Anti-POG | DueDiligenceAuditAggregate / ARCH.md | `SPEC-003-audit-due-diligence.feature` | `pog_scanner.py`, `secret_leak_scan.sh`, `license_audit.py`, `coverage_report.sh`, `build_test_runner.js`, `ui_visual_audit.js`, `audit_run.sh`, `audit.js`, `audit-deps.js`, `audit-infra.js`, `audit-orphan.js`, `audit-rtm.js`, `audit-sbom.js` | `test_pog_scanner.py`, `test_license_audit.py`, `test_cli_integration.js` | 🟢 CONFIRMED | ✅ VERIFIED | 8 |
| **REQ-004** | Orquestração Modular via CLI e Motor Cirúrgico de Tokens | ContextInjectionAggregate / ARCH.md | `SPEC-004-cli-engine.feature` | `usef`, `init.js`, `product.js`, `dev.js`, `audit.js`, `context.js`, `reversa.js`, `pricing.js`, `debugger.js`, `docs.js`, `refactor.js`, `handoff.js`, `update.js`, `update-target.js`, `enforce.js`, `paths.js` | `test_cli_integration.js`, `test_bdd_specs.js`, `run_all_tests.js`, `test_traceability_schema.js` | 🟢 CONFIRMED | ✅ VERIFIED | 8 |
| **REQ-005** | Portões Honestos (Fail-Closed) | DueDiligenceAuditAggregate / ARCH.md | `SPEC-005-honest-gates.feature` | `audit-deps.js`, `audit-rtm.js`, `enforce.js`, `v2.js`, `audit_run.sh`, `coverage_report.py`, `secret_scan.py`, `run_evals.py`, `usef_audit.py`, `usef_compile.py`, `usef_init.py`, `usef_tests.py` | `test_honest_gates.js` | 🟢 CONFIRMED | ✅ VERIFIED | 1 |
| **REQ-006** | Fonte Única de Regras e Versão | ContextInjectionAggregate / ARCH.md | `SPEC-006-single-source.feature` | `source.js`, `LLM_RULES.md`, `usef_compile.py`, `usef_init.py` | `test_single_source.js` | 🟢 CONFIRMED | ✅ VERIFIED | 1 |
| **REQ-007** | Fases Obrigatórias no Hook e no CI | EngineeringCoreAggregate / ARCH.md | `SPEC-007-mandatory-phases.feature` | `usef_phases.py`, `usef_audit.py`, `usef_compile.py`, `idea_evaluator.js`, `usef`, `ci.yml`, `usef-gate.yml` | `test_phases.js` | 🟢 CONFIRMED | ✅ VERIFIED | 1 |

---

## 🔄 Rastreabilidade Reversa (Código & Testes ➔ Requisitos)

| Arquivo / Artefato | Tipo | Requisitos Atendidos |
| :--- | :---: | :--- |
| `pillars/product/simulador_unit_economics.py` | Código Fonte | **REQ-001** |
| `pillars/product/FILTRO-MORTE-SUBITA.md` | Código Fonte | **REQ-001** |
| `cli/commands/product.js` | Código Fonte | **REQ-001**, **REQ-004** |
| `cli/commands/idea_evaluator.js` | Código Fonte | **REQ-001**, **REQ-007** |
| `tests/unit/test_unit_economics.py` | Teste Automatizado | **REQ-001** |
| `.usef/specifications/SPEC-001-product-viability.feature` | Especificação BDD | **REQ-001** |
| `framework/lifecycle/LIFECYCLE.md` | Código Fonte | **REQ-002** |
| `framework/lifecycle/MODES.md` | Código Fonte | **REQ-002** |
| `framework/quality-model/TEST-STRATEGY.md` | Código Fonte | **REQ-002** |
| `cli/commands/dev.js` | Código Fonte | **REQ-002**, **REQ-004** |
| `cli/commands/context.js` | Código Fonte | **REQ-002**, **REQ-004** |
| `tests/unit/test_context_engine.js` | Teste Automatizado | **REQ-002** |
| `.usef/specifications/SPEC-002-engineering-lifecycle.feature` | Especificação BDD | **REQ-002** |
| `pillars/audit/scripts/pog_scanner.py` | Código Fonte | **REQ-003** |
| `pillars/audit/scripts/secret_leak_scan.sh` | Código Fonte | **REQ-003** |
| `pillars/audit/scripts/license_audit.py` | Código Fonte | **REQ-003** |
| `pillars/audit/scripts/coverage_report.sh` | Código Fonte | **REQ-003** |
| `pillars/audit/scripts/build_test_runner.js` | Teste Automatizado | **REQ-003** |
| `pillars/audit/scripts/ui_visual_audit.js` | Código Fonte | **REQ-003** |
| `pillars/audit/scripts/audit_run.sh` | Código Fonte | **REQ-003**, **REQ-005** |
| `cli/commands/audit.js` | Código Fonte | **REQ-003**, **REQ-004** |
| `cli/commands/audit-deps.js` | Código Fonte | **REQ-003**, **REQ-005** |
| `cli/commands/audit-infra.js` | Código Fonte | **REQ-003** |
| `cli/commands/audit-orphan.js` | Código Fonte | **REQ-003** |
| `cli/commands/audit-rtm.js` | Código Fonte | **REQ-003**, **REQ-005** |
| `cli/commands/audit-sbom.js` | Código Fonte | **REQ-003** |
| `tests/unit/test_pog_scanner.py` | Teste Automatizado | **REQ-003** |
| `tests/unit/test_license_audit.py` | Teste Automatizado | **REQ-003** |
| `.usef/specifications/SPEC-003-audit-due-diligence.feature` | Especificação BDD | **REQ-003** |
| `cli/bin/usef` | Código Fonte | **REQ-004**, **REQ-007** |
| `cli/commands/init.js` | Código Fonte | **REQ-004** |
| `cli/commands/reversa.js` | Código Fonte | **REQ-004** |
| `cli/commands/pricing.js` | Código Fonte | **REQ-004** |
| `cli/commands/debugger.js` | Código Fonte | **REQ-004** |
| `cli/commands/docs.js` | Código Fonte | **REQ-004** |
| `cli/commands/refactor.js` | Código Fonte | **REQ-004** |
| `cli/commands/handoff.js` | Código Fonte | **REQ-004** |
| `cli/commands/update.js` | Código Fonte | **REQ-004** |
| `cli/commands/update-target.js` | Código Fonte | **REQ-004** |
| `cli/commands/enforce.js` | Código Fonte | **REQ-004**, **REQ-005** |
| `cli/utils/paths.js` | Código Fonte | **REQ-004** |
| `tests/integration/test_cli_integration.js` | Teste Automatizado | **REQ-004** |
| `tests/bdd/test_bdd_specs.js` | Teste Automatizado | **REQ-004** |
| `tests/run_all_tests.js` | Teste Automatizado | **REQ-004** |
| `tests/unit/test_traceability_schema.js` | Teste Automatizado | **REQ-004** |
| `.usef/specifications/SPEC-004-cli-engine.feature` | Especificação BDD | **REQ-004** |
| `cli/commands/v2.js` | Código Fonte | **REQ-005** |
| `pillars/audit/scripts/coverage_report.py` | Código Fonte | **REQ-005** |
| `pillars/audit/scripts/secret_scan.py` | Código Fonte | **REQ-005** |
| `templates/llmops/run_evals.py` | Código Fonte | **REQ-005** |
| `tools/usef_audit.py` | Código Fonte | **REQ-005**, **REQ-007** |
| `tools/usef_compile.py` | Código Fonte | **REQ-005**, **REQ-006**, **REQ-007** |
| `tools/usef_init.py` | Código Fonte | **REQ-005**, **REQ-006** |
| `tools/usef_tests.py` | Teste Automatizado | **REQ-005** |
| `tests/integration/test_honest_gates.js` | Teste Automatizado | **REQ-005** |
| `.usef/specifications/SPEC-005-honest-gates.feature` | Especificação BDD | **REQ-005** |
| `cli/utils/source.js` | Código Fonte | **REQ-006** |
| `cli/templates/LLM_RULES.md` | Código Fonte | **REQ-006** |
| `tests/integration/test_single_source.js` | Teste Automatizado | **REQ-006** |
| `.usef/specifications/SPEC-006-single-source.feature` | Especificação BDD | **REQ-006** |
| `tools/usef_phases.py` | Código Fonte | **REQ-007** |
| `.github/workflows/ci.yml` | Código Fonte | **REQ-007** |
| `templates/llmops/usef-gate.yml` | Código Fonte | **REQ-007** |
| `tests/integration/test_phases.js` | Teste Automatizado | **REQ-007** |
| `.usef/specifications/SPEC-007-mandatory-phases.feature` | Especificação BDD | **REQ-007** |

---
*Gerado automaticamente via USEF CLI (ISO/IEC/IEEE 29148 RTM Engine)*
