# TEST-PLAN-XXX: Plano Estratégico de Testes e Validação
## Projeto: [Nome do Projeto]

---
id: TEST-PLAN-XXX
version: 1.0.0
confidence: CONFIRMED
created_at: YYYY-MM-DD
updated_at: YYYY-MM-DD
owner: "[Agente QA / Engenheiro de Testes]"
---

## 1. Escopo e Objetivos de Qualidade
[Descreva os objetivos de validação, limites do que será testado e o que explicitamente não será coberto neste ciclo.]

## 2. Matriz Dinâmica de Testes (Instanciada)

| Camada | Tipo de Teste | Ferramenta | Status de Automação | Meta de Cobertura | Evidência Requerida |
|---|---|---|---|---|---|
| **Domínio** | Unitário Puro | [Ex: Vitest / Pytest] | Automatizado | 100% de Regras | Test Report XML/JSON |
| **Integração** | Contratos de API | [Ex: Schemathesis] | Automatizado | 100% Endpoints | Relatório OpenAPI |
| **Banco de Dados**| Migrations & Integridade | Testcontainers | Automatizado | Todas as Migrations | Logs de container DB |
| **Frontend E2E**| Navegação Funcional | Playwright Headless | Automatizado | Fluxos Críticos | Traces & Screenshots |
| **Visual** | Regressão Pixel-a-Pixel | Playwright Snapshots| Automatizado | Telas Principais | Diffs Visuais (<0.1%) |
| **Acessibilidade**| Auditoria WCAG 2.1 AA | axe-core | Automatizado | Zero Violações Graves | Relatório Axe |
| **Segurança** | SAST & Secret Scan | Semgrep / Gitleaks | Automatizado | Zero High/Critical | Relatório de Scanner |
| **Performance** | Carga e SLOs | k6 | Automatizado | Carga Nominal | Percentis p95/p99 |

## 3. Ambientes de Teste e Isolamento
- **Gerenciamento de Estado:** Contêineres efêmeros locais via Testcontainers. Proibido reaproveitar bancos compartilhados.
- **Serviços Externos:** Mocks locais via WireMock / MSW. Zero chamadas para ambientes de terceiros.

## 4. Mapeamento de Rastreabilidade (Requisito -> Caso de Teste)

| ID Requisito | Cenário BDD (SPEC) | Caso de Teste Unitário/Integração | Teste E2E | Status Atual |
|---|---|---|---|---|
| `REQ-001` | `SPEC-001` | `TEST-010` (test_user_creation.py) | `E2E-001` (user_flow.spec.ts) | `TESTED` |
| `REQ-002` | `SPEC-002` | `TEST-011` (test_payment.py) | `E2E-002` (checkout.spec.ts) | `PLANNED` |

## 5. Critérios de Aprovação de Release Gate
- [ ] 100% dos testes unitários e de integração passando.
- [ ] Requirement Coverage = 100% para requisitos prioritários.
- [ ] Zero vulnerabilidades críticas em dependências e código.
- [ ] Nenhum gap crítico pendente de resolução.
