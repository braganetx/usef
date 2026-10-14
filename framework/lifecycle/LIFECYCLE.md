# 🔄 LIFECYCLE.md — O Ciclo de Vida Universal de Engenharia
## Da Intenção à Operação e Evolução Contínua

> **Framework:** USEF (Universal Software Engineering Framework)  
> **Status:** Normativo  
> **Conceito Chave:** O ciclo de vida do software não é uma linha reta pontual, mas um processo fechado de feedback contínuo governado por especificações executáveis.

---

## 1. Visão Geral do Ciclo de Vida

```text
 ┌─────────────┐
 │  INTENÇÃO   │ Problema de negócio, oportunidade ou ideia inicial
 └──────┬──────┘
        ▼
 ┌─────────────┐
 │  DISCOVERY  │ Entrevistas, contexto, stakeholders, objetivos de valor
 └──────┬──────┘
        ▼
 ┌─────────────┐
 │SPECIFICATION│ Elicitação de REQ-XXX, regras de negócio, critérios de aceite
 └──────┬──────┘
        ▼
 ┌─────────────┐
 │   DOMAIN    │ Bounded Contexts, Linguagem Ubíqua, Modelos Conceituais
 └──────┬──────┘
        ▼
 ┌─────────────┐
 │ARCHITECTURE │ Padrão arquitetural, topologia de dados, ADRs estruturais
 └──────┬──────┘
        ▼
 ┌─────────────┐
 │   DESIGN    │ Contratos OpenAPI, Schemas DDL, wireframes UX, componentes UI
 └──────┬──────┘
        ▼
 ┌─────────────┐
 │IMPLEMENTATION Código de produção, infraestrutura (IaC), configurações
 └──────┬──────┘
        ▼
 ┌─────────────────────────┴─────────────────────────┐
 ▼                                                   ▼
┌─────────────────────────┐       ┌─────────────────────────┐
│       VALIDATION        │       │        SECURITY         │
│ Unit, Integration, E2E, │       │ Threat modeling, SAST,  │
│ Visual Regression, BDD  │       │ DAST, Secret Scanning   │
└────────────┬────────────┘       └────────────┬────────────┘
             └─────────────────┬───────────────┘
                               ▼
                        ┌─────────────┐
                        │   RELEASE   │ Gate de Qualidade, CI/CD, SemVer, Rollout
                        └──────┬──────┘
                               ▼
                        ┌─────────────┐
                        │  OPERATION  │ Observabilidade, Métricas, Logs, SLO/SLA
                        └──────┬──────┘
                               ▼
                        ┌─────────────┐
                        │  EVOLUTION  │ Feedback do usuário, novas demandas, migração
                        └──────┬──────┘
                               │
                               └──────────► Retorna ao Discovery / Change Request
```

---

## 2. Detalhamento Fase a Fase

---

### Fase 1: INTENÇÃO & DISCOVERY
*   **Objetivo:** Compreender a dor real, os atores envolvidos e os limites do problema antes de propor soluções técnicas.
*   **Agente Responsável:** `agents/discovery/AGENT.md`
*   **Entradas:** Briefing do usuário, transcrição de entrevistas, ideia de produto ou issue inicial.
*   **Atividades:**
    *   Mapear stakeholders e personas.
    *   Identificar métricas de sucesso (KPIs de negócio).
    *   Mapear restrições orçamentárias, temporais e de conformidade (LGPD, GDPR, PCI-DSS).
*   **Saídas:**
    *   `.engineering/discovery/DISCOVERY.md`
    *   Registro preliminar de riscos e pressupostos.
*   **Critério de Saída (Gate):** O problema está claramente formulado sem ambiguidades básicas.

---

### Fase 2: ESPECIFICAÇÃO DE REQUISITOS (SPECIFICATION)
*   **Objetivo:** Transformar intenções em requisitos formais atômicos, mensuráveis e testáveis.
*   **Agente Responsável:** `agents/requirements/AGENT.md`
*   **Entradas:** `DISCOVERY.md`.
*   **Atividades:**
    *   Classificar requisitos em Funcionais, Não-Funcionais e Restrições.
    *   Atribuir identificadores universais imutáveis (`REQ-001`, `REQ-002`, etc.).
    *   Especificar critérios de aceite usando sintaxe Gherkin (`SPEC-XXX`).
    *   Categorizar incertezas como `[CONFIRMED]`, `[INFERRED]` ou `[GAP]`.
*   **Saídas:**
    *   `.engineering/requirements/REQ-XXX.md`
    *   `.engineering/specifications/SPEC-XXX.feature`
    *   `.engineering/reports/gaps.md`
*   **Critério de Saída (Gate):** 100% dos requisitos possuem critérios de aceite objetivos; zero gaps críticos pendentes.

---

### Fase 3: MODELAGEM DE DOMÍNIO (DOMAIN)
*   **Objetivo:** Construir o modelo conceitual de negócio, isolando a lógica essencial de detalhes de tecnologia.
*   **Agente Responsável:** `agents/domain/AGENT.md`
*   **Entradas:** Lista de `REQ-XXX` e `SPEC-XXX`.
*   **Atividades:**
    *   Definir o Glossário de Linguagem Ubíqua.
    *   Delimitar os Bounded Contexts (Context Mapping).
    *   Identificar Entidades, Value Objects, Agregados e Eventos de Domínio (`DOMAIN-XXX`).
*   **Saídas:**
    *   `.engineering/domain/DOMAIN.md`
    *   Diagramas conceituais (Mermaid) de relacionamentos de domínio.
*   **Critério de Saída (Gate):** Nenhuma terminologia ambígua entre engenharia e negócio.

---

### Fase 4: ARQUITETURA E DECISÕES (ARCHITECTURE)
*   **Objetivo:** Escolher a estrutura técnica adequada ao problema, justificando cada trade-off.
*   **Agente Responsável:** `agents/architecture/AGENT.md`
*   **Entradas:** `REQ-XXX`, `DOMAIN.md`, restrições de escala e equipe.
*   **Atividades:**
    *   Avaliar estilo arquitetural (Modular Monolith, Hexagonal, Clean, Event-Driven, Serverless) com base em `ARCHITECTURE-SELECTION.md`.
    *   Documentar cada decisão estrutural em um ADR (`ADR-XXX`).
    *   Definir estratégias de integração e tolerância a falhas.
*   **Saídas:**
    *   `.engineering/architecture/ARCH.md`
    *   `.engineering/architecture/ADR-XXX.md`
*   **Critério de Saída (Gate):** Todas as decisões fundamentais estão documentadas com alternativas consideradas e consequências.

---

### Fase 5: DESIGN TÉCNICO E CONTRATOS (DESIGN)
*   **Objetivo:** Definir os contratos de interface, schemas de dados e wireframes antes do código de produção.
*   **Agentes Responsáveis:** `agents/database/`, `agents/backend/`, `agents/frontend/`, `agents/ux/`
*   **Entradas:** `ARCH.md`, `DOMAIN.md`.
*   **Atividades:**
    *   **DB:** Schemas DDL, scripts de migração versionados, integridade referencial.
    *   **API:** Contratos OpenAPI/Swagger ou schemas GraphQL/gRPC.
    *   **UI/UX:** Componentes visuais, árvore de rotas, especificações de acessibilidade (WCAG 2.1 AA).
*   **Saídas:**
    *   `api/openapi.yaml` (ou similar)
    *   `migrations/V1__initial_schema.sql` (ou schemas ORM)
    *   `.engineering/specifications/ui-specs.md`
*   **Critério de Saída (Gate):** Schemas e contratos validados sintaticamente e semanticamente.

---

### Fase 6: IMPLEMENTAÇÃO (IMPLEMENTATION)
*   **Objetivo:** Escrever o código mínimo e necessário para satisfazer a especificação e os contratos de design.
*   **Agente Responsável:** `agents/backend/`, `agents/frontend/`, `agents/devops/`
*   **Entradas:** Contratos de Design, `SPEC-XXX`, `TASK-XXX`.
*   **Atividades:**
    *   Decomposição de tarefas atômicas (`TASK-001`, `TASK-002`).
    *   Desenvolvimento guiado por contratos e testes (TDD/Outside-In).
    *   Aplicação de boas práticas (Clean Code, SOLID, tipagem estrita).
*   **Saídas:**
    *   Código fonte em `src/`.
    *   Configurações de ambiente isoladas.
*   **Critério de Saída (Gate):** Código compila limpo, sem warnings críticos e mapeado para as respectivas `TASK-XXX`.

---

### Fase 7: VALIDAÇÃO MULTIDIMENSIONAL & SEGURANÇA
*   **Objetivo:** Obter evidência empírica e irrefutável de que o sistema cumpre a especificação e resiste a falhas e ataques.
*   **Agentes Responsáveis:** `agents/qa/`, `agents/security/`, `agents/performance/`
*   **Entradas:** Código implementado, ambiente de testes, `TEST-STRATEGY.md`.
*   **Atividades:**
    *   Execução de Testes Unitários e de Integração com contêineres efêmeros (ex: Testcontainers).
    *   Execução de E2E funcional e regressão visual pixel-a-pixel no motor headless (Playwright).
    *   Auditoria de segurança estática (SAST), análise de vulnerabilidades em dependências e secret scanning.
    *   Testes de carga e stress (k6) para validar SLOs de performance.
*   **Saídas:**
    *   `.engineering/reports/test-execution-report.md`
    *   `.engineering/reports/security-scan.md`
    *   `.engineering/reports/performance-benchmarks.md`
*   **Critério de Saída (Gate):** 100% de testes passando (`PASS`), zero vulnerabilidades de severidade Alta/Crítica, conformidade com a matriz de rastreabilidade.

---

### Fase 8: RELEASE E OPERAÇÃO (RELEASE & OPS)
*   **Objetivo:** Empacotar e disponibilizar o software com garantia de rollback e observabilidade ativa.
*   **Agente Responsável:** `agents/devops/`
*   **Entradas:** Relatórios de validação aprovados, artefatos gerados.
*   **Atividades:**
    *   Validação no Quality Gate (`SPEC-QUALITY-GATE.md`).
    *   Geração de release notes automáticas baseadas em Conventional Commits.
    *   Deploy canário ou blue/green com feature toggles ativos.
    *   Ativação de métricas de telemetria, logs estruturados e tracing distribuído.
*   **Saídas:**
    *   Tag de versão semântica (`vX.Y.Z`).
    *   `.engineering/reports/release-vX.Y.Z.md`
*   **Critério de Saída (Gate):** Smoke tests aprovados em produção, alertas estáveis.

---

### Fase 9: EVOLUÇÃO E MELHORIA CONTÍNUA
*   **Objetivo:** Retroalimentar o conhecimento a partir de dados reais de uso e novos requisitos.
*   **Atividades:**
    *   Revisão de anomalias operacionais.
    *   Disparo do modo **Evolution** para novas features ou **Migration** para modernização de stacks.
