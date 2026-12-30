# REQ-XXX: [Título Sucinto do Requisito]

---
id: REQ-XXX
title: "[Título do Requisito]"
type: functional | non-functional | constraint
priority: must | should | could | wont
confidence: CONFIRMED | INFERRED | GAP
gap_class: none | critical | moderate | cosmetic | out_of_scope
status: PLANNED | IMPLEMENTED | TESTED | VERIFIED | APPROVED | RELEASED
created_at: YYYY-MM-DD
updated_at: YYYY-MM-DD
owner: "[Nome / Papel / Agente]"
---

## 1. Descrição do Requisito
[Descreva com precisão o que o sistema deve fazer, sob quais circunstâncias e para quem. Evite termos vagos.]

## 2. Racional de Negócio
[Por que este requisito é necessário? Qual valor agrega aos stakeholders ou qual risco mitiga?]

## 3. Critérios de Aceite Objetivos
- [ ] **Critério 1:** Quando [condição], o sistema deve [comportamento observável].
- [ ] **Critério 2:** Se [evento adverso], o sistema deve [resposta esperada e sem efeitos colaterais].
- [ ] **Critério 3:** O tempo de resposta não deve ultrapassar [X] ms no percentil 95.

## 4. Especificações Executáveis (BDD)
- Cenários vinculados:
  - [`SPEC-XXX.feature`](file:///absolute/path/to/spec.feature)

## 5. Rastreabilidade Bidirecional
- **Impacto Arquitetural:** `ARCH-XXX` / `ADR-XXX`
- **Modelo de Domínio:** `DOMAIN-XXX`
- **Tarefas de Engenharia:** `TASK-XXX`
- **Casos de Teste Automatizados:** `TEST-XXX`, `E2E-XXX`
- **Controle de Segurança:** `SEC-XXX`

## 6. Histórico de Incertezas e Gaps
- **Estado de Confiança:** `[CONFIRMED | INFERRED | GAP]`
- **Evidência ou Justificativa:** [Citar linha de código ou documento oficial, se CONFIRMED; explicar dedução se INFERRED; detalhar o que falta se GAP.]
