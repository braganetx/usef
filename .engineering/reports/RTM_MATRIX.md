# 📋 Matriz de Rastreabilidade de Requisitos (RTM)
> **Normas de Referência:** ISO/IEC/IEEE 29148:2018 (Requirements Engineering) & NASA IV&V Facility  
> **Modelo de Garantia:** Rastreabilidade Bidirecional Contínua com Evidências Auditáveis

---

## 📊 Sumário de Execução
* **Projeto:** `/home/adao/Dev/usef`
* **Data da Extração:** `2026-10-14 13:34:02`
* **Total de Requisitos:** `4`
* **Confiabilidade Epistêmica:** 🟢 **4 CONFIRMED** | 🟡 **0 INFERRED** | 🔴 **0 GAP** | ⚪ **0 NOT_VERIFIABLE**
* **Status do Ciclo de Vida:** 🚀 **4 VERIFIED/APPROVED** | 🧪 **0 TESTED** | 🔨 **0 IMPLEMENTED** | 📝 **0 PLANNED**

---

## 🔗 Matriz Bidirecional (Requisito ➔ Especificação ➔ Código ➔ Teste ➔ Evidência)

| ID Requisito | Título / Escopo | Domínio & Arq | BDD / SPEC | Código Fonte | Testes / E2E | Confiança | Status | Evidências |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| **REQ-001** | Validação Eliminatória de Negócio e Simulação de Tokens de IA | ProductViabilityAggregate / ARCH.md | `SPEC-001-product-viability.feature` | `simulador_unit_economics.py`, `FILTRO-MORTE-SUBITA.md`, `product.js` | `test_unit_economics.py`, `test_cli_integration.js` | 🟢 CONFIRMED | ✅ VERIFIED | 6 |
| **REQ-002** | Governança do Ciclo de Vida e Separação Cognitiva de Papéis | EngineeringCoreAggregate / ARCH.md | `SPEC-002-engineering-lifecycle.feature` | `LIFECYCLE.md`, `MODES.md`, `TEST-STRATEGY.md`, `dev.js`, `context.js` | `test_context_engine.js`, `test_cli_integration.js` | 🟢 CONFIRMED | ✅ VERIFIED | 8 |
| **REQ-003** | Due Diligence M&A, Checklists Técnicos e Scanners Anti-POG | DueDiligenceAuditAggregate / ARCH.md | `SPEC-003-audit-due-diligence.feature` | `pog_scanner.py`, `secret_leak_scan.sh`, `license_audit.py`, `coverage_report.sh`, `build_test_runner.js`, `audit.js` | `test_pog_scanner.py`, `test_license_audit.py`, `test_cli_integration.js` | 🟢 CONFIRMED | ✅ VERIFIED | 8 |
| **REQ-004** | Orquestração Modular via CLI e Motor Cirúrgico de Tokens | ContextInjectionAggregate / ARCH.md | `SPEC-004-cli-engine.feature` | `usef`, `init.js`, `product.js`, `dev.js`, `audit.js`, `context.js`, `reversa.js`, `pricing.js`, `debugger.js`, `docs.js`, `refactor.js` | `test_cli_integration.js`, `test_bdd_specs.js`, `test_cli_integration.js` | 🟢 CONFIRMED | ✅ VERIFIED | 8 |

---

## 🔄 Rastreabilidade Reversa (Código & Testes ➔ Requisitos)

| Arquivo / Artefato | Tipo | Requisitos Atendidos |
| :--- | :---: | :--- |
| `pillars/product/simulador_unit_economics.py` | Código Fonte | **REQ-001** |
| `pillars/product/FILTRO-MORTE-SUBITA.md` | Código Fonte | **REQ-001** |
| `cli/commands/product.js` | Código Fonte | **REQ-001**, **REQ-004** |
| `tests/unit/test_unit_economics.py` | Teste Automatizado | **REQ-001** |
| `.engineering/specifications/SPEC-001-product-viability.feature` | Especificação BDD | **REQ-001** |
| `framework/lifecycle/LIFECYCLE.md` | Código Fonte | **REQ-002** |
| `framework/lifecycle/MODES.md` | Código Fonte | **REQ-002** |
| `framework/quality-model/TEST-STRATEGY.md` | Código Fonte | **REQ-002** |
| `cli/commands/dev.js` | Código Fonte | **REQ-002**, **REQ-004** |
| `cli/commands/context.js` | Código Fonte | **REQ-002**, **REQ-004** |
| `tests/unit/test_context_engine.js` | Teste Automatizado | **REQ-002** |
| `.engineering/specifications/SPEC-002-engineering-lifecycle.feature` | Especificação BDD | **REQ-002** |
| `pillars/audit/scripts/pog_scanner.py` | Código Fonte | **REQ-003** |
| `pillars/audit/scripts/secret_leak_scan.sh` | Código Fonte | **REQ-003** |
| `pillars/audit/scripts/license_audit.py` | Código Fonte | **REQ-003** |
| `pillars/audit/scripts/coverage_report.sh` | Código Fonte | **REQ-003** |
| `pillars/audit/scripts/build_test_runner.js` | Teste Automatizado | **REQ-003** |
| `cli/commands/audit.js` | Código Fonte | **REQ-003**, **REQ-004** |
| `tests/unit/test_pog_scanner.py` | Teste Automatizado | **REQ-003** |
| `tests/unit/test_license_audit.py` | Teste Automatizado | **REQ-003** |
| `.engineering/specifications/SPEC-003-audit-due-diligence.feature` | Especificação BDD | **REQ-003** |
| `cli/bin/usef` | Código Fonte | **REQ-004** |
| `cli/commands/init.js` | Código Fonte | **REQ-004** |
| `cli/commands/reversa.js` | Código Fonte | **REQ-004** |
| `cli/commands/pricing.js` | Código Fonte | **REQ-004** |
| `cli/commands/debugger.js` | Código Fonte | **REQ-004** |
| `cli/commands/docs.js` | Código Fonte | **REQ-004** |
| `cli/commands/refactor.js` | Código Fonte | **REQ-004** |
| `tests/integration/test_cli_integration.js` | Teste Automatizado | **REQ-004** |
| `tests/bdd/test_bdd_specs.js` | Teste Automatizado | **REQ-004** |
| `.engineering/specifications/SPEC-004-cli-engine.feature` | Especificação BDD | **REQ-004** |

---
*Gerado automaticamente via USEF CLI (ISO/IEC/IEEE 29148 RTM Engine)*
