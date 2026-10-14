# 🏛️ DOMAIN.md — Modelo Conceitual e de Domínio do USEF OS
## Domain-Driven Design (DDD) & Model-Driven Design (MDD) do Framework

> **ID do Domínio:** `DOMAIN-001`  
> **Status:** `VERIFIED`  
> **Classificação Epistêmica:** `[CONFIRMED]` (Derivado dos Artigos Constitucionais I a XII e Reversa, Macedo & Costa, 2026)  
> **Padrão:** DDD / Clean Architecture / Event-Driven Governance  

---

## 1. Glossário Ubíquo (Ubiquitous Language)

| Termo | Definição no Domínio USEF |
|---|---|
| **Tripartite OS** | Sistema operacional de software unificado composto por três pilares inseparáveis: Viabilidade de Produto, Núcleo de Engenharia e Auditoria M&A. |
| **Pilar (Pillar)** | Fronteira delimitada de responsabilidade macro no ciclo de vida do software (Produto, Engenharia ou Auditoria). |
| **Agente Cognitivo (Cognitive Agent)** | Especialista lógico (humano ou LLM) com escopo e orçamento de contexto estritamente delimitados, responsável por gerar evidências em uma fase específica. |
| **Identificador Universal (Universal ID)** | Chave imutável com prefixo normatizado (`REQ-XXX`, `DOMAIN-XXX`, `ARCH-XXX`, `SPEC-XXX`, `TASK-XXX`, `TEST-XXX`, etc.) que garante rastreabilidade bidirecional. |
| **Afirmação Epistêmica (Epistemic Assertion)** | Declaração técnica categorizada formalmente em um dos três estados de confiança: `[CONFIRMED]`, `[INFERRED]` ou `[GAP]`. |
| **Lacuna Priorizada (Gap Item)** | Incerteza ou falta de evidência classificada por severidade (`Critical`, `Moderate`, `Cosmetic`, `Out of Scope`). |
| **Cenário de Paridade (Parity Scenario)** | Especificação Gherkin estrita que comprova equivalência funcional entre código legado e código modernizado. |
| **Injeção Cirúrgica de Contexto (Context-on-Demand)** | Mecanismo de montagem determinística de prompts para LLMs limitado a um teto rígido de tokens ($\le 5.000$ tokens) para prevenir o efeito *Lost in the Middle*. |
| **Anti-POG Standard** | Conjunto normativo de regras que proíbem soluções de contorno ("gambiarras"), mocks em produção, e credenciais expostas. |

---

## 2. Mapa de Contextos Delimitados (Context Map)

```mermaid
C4Context
    title Mapa de Contextos Delimitados (Bounded Contexts) do USEF OS

    Enterprise_Boundary(b0, "Universal Software Engineering Framework (USEF OS)") {
        
        Boundary(b_product, "Bounded Context: Viabilidade & Produto (Pilar 1)") {
            System(ProductContext, "Product Viability Context", "Filtros Morte Súbita, Token Economics, Engine Matrix, Esteira 7 Dias")
        }

        Boundary(b_core, "Bounded Context: Engenharia Core (Pilar 2)") {
            System(LifecycleContext, "Lifecycle & Modes Context", "Modos Greenfield, Existing, Evolution, Migration")
            System(AgentsContext, "Cognitive Agents Context", "14 Agentes Especializados com Separação Cognitiva")
            System(SpecContext, "Executable Specs Context", "BDD Gherkin, Parity Scenarios, Schemas JSON")
        }

        Boundary(b_audit, "Bounded Context: Due Diligence & M&A (Pilar 3)") {
            System(AuditContext, "Due Diligence Audit Context", "11 M&A Checklists, POG Scanner, License & Secret Scanners")
        }

        Boundary(b_cli, "Bounded Context: Orquestração & CLI") {
            System(CliContext, "USEF CLI & Context Engine", "Injeção Cirúrgica de Contexto, CLI Runner, Dogfooding")
        }
    }

    Rel(ProductContext, LifecycleContext, "Fornece Go/No-Go e Scorecard", "Contrato formal")
    Rel(LifecycleContext, SpecContext, "Governa workflows e requisitos", "Universal IDs")
    Rel(SpecContext, AuditContext, "Submete artefatos e código para validação", "Evidências")
    Rel(CliContext, ProductContext, "Invoca simuladores e matrizes", "CLI Ports")
    Rel(CliContext, LifecycleContext, "Injeta contexto cirúrgico de prompt", "Token Budgeting")
    Rel(CliContext, AuditContext, "Executa scanners e relatórios", "Subprocess Runner")
```

---

## 3. Entidades de Domínio, Objetos de Valor e Agregados

### 3.1. Agregado: `ProductViabilityAggregate`
* **Root Entity:** `ProductEvaluation`
* **Entidades:** `LethalFilterEvaluation`, `TokenEconomicsSimulation`
* **Value Objects:**
  * `ModelRoutingRule` (modelo, ticket, cogs_margem, latencia)
  * `EvaluationVerdict` (`VIABLE`, `UNVIABLE`, `REVISE`)
  * `GrossMarginPercent` (invariante: $\ge 75\%$ para viabilidade)

### 3.2. Agregado: `EngineeringCoreAggregate`
* **Root Entity:** `EngineeringProject`
* **Entidades:** `Requirement` (`REQ-XXX`), `CognitiveAgent` (`ROLE-XXX`), `Specification` (`SPEC-XXX`), `WorkTask` (`TASK-XXX`)
* **Value Objects:**
  * `UniversalId` (tipo, sequencial, imutável)
  * `ConfidenceClassification` (`CONFIRMED`, `INFERRED`, `GAP`)
  * `ArtifactLifecycleState` (`PLANNED` ──► `IMPLEMENTED` ──► `TESTED` ──► `VERIFIED` ──► `APPROVED` ──► `RELEASED`)
  * `OperationalMode` (`Greenfield`, `Existing`, `Evolution`, `Migration`)

### 3.3. Agregado: `DueDiligenceAuditAggregate`
* **Root Entity:** `AuditExecution`
* **Entidades:** `ChecklistEvaluation`, `StaticScanResult`, `LicenseComplianceRecord`
* **Value Objects:**
  * `POGScore` (0 a 100; invariante: 100/100 para *Enterprise Grade*)
  * `RiskLevel` (`Critical`, `High`, `Medium`, `Low`)
  * `LicenseRisk` (`Permissive`, `CopyleftWeak`, `CopyleftViral`)

### 3.4. Agregado: `ContextInjectionAggregate`
* **Root Entity:** `TokenBudgetSession`
* **Entidades:** `ContextPayload`
* **Value Objects:**
  * `PhaseScope` (`product`, `plan`, `task`, `audit`)
  * `TokenBudgetLimit` (máximo: 5.000 tokens)
  * `InjectedArtifactList`

---

## 4. Invariantes de Negócio do Domínio USEF

1. **Invariante de Evidência:** Nenhum artefato de engenharia atinge o estado `VERIFIED` sem um `TEST-XXX` com execução automatizada comprovada por exit code 0.
2. **Invariante de Morte Súbita:** Se qualquer um dos 4 filtros da morte súbita for reprovado, o agregado de viabilidade entra em estado `REJECTED`, bloqueando a criação de tarefas no `EngineeringCore`.
3. **Invariante de Margem:** O COGS de IA deve garantir margem bruta $\ge 75\%$; caso contrário, a arquitetura deve adotar RAG, Semantic Caching ou modelos menores via `ENGINE-MATRIX`.
4. **Invariante de Contexto Cirúrgico:** O gerador de contexto nunca pode injetar mais de 5.000 tokens em uma chamada de agente ativo, sob pena de degradação cognitiva por *Lost in the Middle*.
5. **Invariante Anti-POG:** A pontuação no POG Scanner deve ser estritamente 100/100 para liberação de release.
