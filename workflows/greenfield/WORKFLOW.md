# 🟢 WORKFLOW: Greenfield (Construção do Zero)
## Guia Operacional Passo a Passo para LLMs e Agentes de IA

> **Modo:** `GREENFIELD`  
> **Gatilho:** Novo projeto, ideia ou produto sem base de código pré-existente.  
> **Objetivo:** Da intenção de negócio à primeira versão verificada e pronta para deploy, com rastreabilidade total.

---

## 1. Diagrama de Fluxo de Execução

```text
Passo 1: Discovery ──► Passo 2: Requisitos ──► Passo 3: Domínio ──► Passo 4: Arquitetura
                                                                              │
                                                                              ▼
Passo 8: Release ◄── Passo 7: Validação ◄── Passo 6: Implementação ◄── Passo 5: Design
```

---

## 2. Passo a Passo Sequencial de Execução

### Passo 1: Inicialização e Discovery
*   **Agente:** `agents/discovery/AGENT.md`
*   **Ação:**
    1. Criar a estrutura base `.engineering/`.
    2. Redigir `.engineering/discovery/DISCOVERY.md` contendo: Declaração do Problema, Personas, Limites de Escopo (In/Out) e Restrições.
    3. Criar `.engineering/project.yaml` definindo: id, nome, linguagem alvo, estilo arquitetural preliminar.
    4. Se houver dúvidas não esclarecidas pelo usuário, registrar em `.engineering/reports/questions.md`.

### Passo 2: Elicitação Formal de Requisitos
*   **Agente:** `agents/requirements/AGENT.md`
*   **Ação:**
    1. Extrair os requisitos com IDs imutáveis (`REQ-001`, `REQ-002`, etc.) em `.engineering/requirements/REQ-XXX.md`.
    2. Escrever os cenários BDD preliminares em `.engineering/specifications/SPEC-XXX.feature`.
    3. Categorizar incertezas: se houver lacunas críticas, criar `GAP-XXX` em `.engineering/reports/gaps.md`.

### Passo 3: Modelagem Conceitual de Domínio
*   **Agente:** `agents/domain/AGENT.md`
*   **Ação:**
    1. Criar o Glossário de Linguagem Ubíqua em `.engineering/domain/DOMAIN.md`.
    2. Mapear os Bounded Contexts e desenhar o Context Map em Mermaid.
    3. Definir Entidades, Value Objects, Agregados (`DOMAIN-XXX`) e Invariantes.

### Passo 4: Definição Arquitetural e ADRs
*   **Agente:** `agents/architecture/AGENT.md`
*   **Ação:**
    1. Avaliar trade-offs via `framework/decision-rules/ARCHITECTURE-SELECTION.md`.
    2. Redigir `.engineering/architecture/ARCH.md` com diagramas C4 de contexto e contêineres.
    3. Formalizar as decisões estruturais em `.engineering/architecture/ADR-001.md` (Estilo Arquitetural) e `ADR-002.md` (Estratégia de Persistência).

### Passo 5: Design Técnico de Contratos e Banco
*   **Agentes:** `agents/database/`, `agents/backend/`, `agents/frontend/`, `agents/security/`
*   **Ação:**
    1. **DB:** Gerar scripts DDL e migrações iniciais (`migrations/V1__initial_schema.sql`).
    2. **API:** Escrever o contrato OpenAPI 3.1 em `api/openapi.yaml`.
    3. **UI/UX:** Mapear árvore de rotas e componentes em `.engineering/specifications/ui-specs.md`.
    4. **Sec:** Realizar Threat Modeling STRIDE em `.engineering/security/THREAT-MODEL.md`.

### Passo 6: Implementação Guiada por Contratos (TDD)
*   **Agentes:** `agents/backend/`, `agents/frontend/`
*   **Ação:**
    1. Criar tarefas atômicas (`TASK-001`, `TASK-002`) ligadas aos `REQ-XXX`.
    2. Escrever testes unitários que falham primeiro (Red).
    3. Escrever código mínimo de produção em `src/` para os testes passarem (Green).
    4. Refatorar mantendo cobertura (Refactor).

### Passo 7: Validação Multidimensional
*   **Agente:** `agents/qa/AGENT.md`, `agents/reviewer/AGENT.md`
*   **Ação:**
    1. Instanciar `TEST-PLAN.md` com base na matriz dinâmica de `TEST-STRATEGY.md`.
    2. Rodar testes de integração com Testcontainers efêmeros.
    3. Rodar testes E2E headless e regressão visual com Playwright.
    4. Gerar `.engineering/reports/test-execution-report.md`.
    5. O Reviewer audita o `SPEC-QUALITY-GATE.md` e emite o veredito.

### Passo 8: Release e Fechamento de Ciclo
*   **Agente:** `agents/devops/AGENT.md`, `agents/documentation/AGENT.md`
*   **Ação:**
    1. Gerar `.engineering/reports/traceability.json` 100% preenchido.
    2. Preencher `.engineering/reports/release-v1.0.0.md`.
    3. Aplicar tag Git semântica (`v1.0.0`).

---

## ⚠️ ADENDO v2.0.0 — Gates Adicionais Obrigatórios (Setembro 2026)

### Passo 5A: Pesquisa de Design & Mockup (OBRIGATÓRIO se houver interface visual)

> **Gatilho:** Qualquer projeto que inclua interface web, mobile, desktop ou componentes visuais.
> **Agente:** `agents/ux/AGENT.md`
> **Pilares:** `pillars/design/DESIGN-SYSTEM-AND-MOCKUP.md` + `pillars/ux-psychology/UX-PSYCHOLOGY-AND-RETENTION.md`

**Ação (sequência inviolável):**
1. Pesquisar na internet: referências visuais reais do nicho, tendências 2026, paletas de mercado
2. Documentar pesquisa em `.engineering/design/RESEARCH-REFERENCES.md`
3. Aplicar Checklist Anti-Clichê de IA (proibições obrigatórias)
4. Criar mockup interativo (imagem via generate_image OU HTML estático)
5. Apresentar ao solicitante com explicação das escolhas de paleta, tipografia e layout
6. Iterar (máximo 3 rodadas)
7. Registrar aprovação formal em `.engineering/design/DESIGN-APPROVAL.md`
8. Criar spec completa em `.engineering/specifications/ui-specs.md`

**Gate de saída:** Status `✅ APROVADO` em `DESIGN-APPROVAL.md`

**O Agente Frontend NUNCA pode ser chamado sem este gate.**

---

### Passo 5B: Revisão de UX Psychology

Para interfaces com objetivo de conversão ou retenção de usuário:
1. Aplicar as 10 Heurísticas de Nielsen (checklist em `pillars/ux-psychology/UX-PSYCHOLOGY-AND-RETENTION.md`)
2. Verificar ausência de dark patterns (lista de proibições do pilar)
3. Mapear o "Momento Aha!" — primeira ação que entrega valor ao usuário
4. Documentar técnicas de persuasão ética usadas

---

### Adições ao Passo 7: Validação Multidimensional (v2.0.0)

Além dos testes existentes, adicionar:
1. **Testing Trophy:** Verificar balanceamento unit/integration/E2E (ver `pillars/audit/checklists/12_testing_modern_2026.md`)
2. **Testes de Responsividade:** Screenshots em 375px, 768px e 1440px (obrigatório)
3. **Auditoria de Acessibilidade:** axe-core sem violações críticas ou graves
4. **Mutation Testing:** Mutation Score > 80% para lógica de domínio crítica
5. **Performance:** Lighthouse score > 85 em Performance e Acessibilidade

---

### Adições ao Passo 8: Release (v2.0.0)

1. **Documentação atualizada:** README, CHANGELOG (Conventional Commits), .env.example
2. **API Docs:** openapi.yaml atualizado e validado sintaticamente
3. **LGPD/GDPR:** Verificar conformidade de coleta de dados (ver `pillars/documentation/DOCUMENTATION-STANDARDS.md`)
4. **SECURITY.md:** Atualizado com práticas de segurança e responsible disclosure
