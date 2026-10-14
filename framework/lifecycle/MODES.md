# 🎛️ MODES.md — Os Modos Operacionais do USEF
## Estratégias Diferenciadas por Contexto de Projeto

> **Framework:** USEF (Universal Software Engineering Framework)  
> **Status:** Normativo  
> **Objetivo:** Definir as trilhas de trabalho especializadas para cada cenário do mundo real: construir do zero, auditar legado, evoluir funcionalidade ou modernizar tecnologia.

---

## 1. Matriz Decisória: Qual Modo Utilizar?

```text
                               ┌───────────────────────────┐
                               │ Qual é o ponto de partida?│
                               └─────────────┬─────────────┘
                                             │
             ┌───────────────────────────────┴───────────────────────────────┐
             ▼                                                               ▼
   [ Não existe código ]                                            [ Já existe código ]
             │                                                               │
             ▼                                               ┌───────────────┴───────────────┐
     MODO GREENFIELD                                         ▼                               ▼
     (Construir do Zero)                            [ O sistema já possui           [ Sistema sem specs,
                                                     specs em .engineering/?]         legado ou opaco ]
                                                             │                               │
                                            ┌────────────────┴────────────────┐              ▼
                                            ▼                                 ▼        MODO EXISTING
                                    [ Alteração funcional ]          [ Troca de stack/ ] (Reverse Doc Eng.)
                                            │                        [ refatoração pura]
                                            ▼                                 │
                                      MODO EVOLUTION                          ▼
                                      (Code Forward)                    MODO MIGRATION
                                                                       (Paridade Estrita)
```

---

## 2. Detalhamento dos Modos Operacionais

---

### Modo 1: GREENFIELD (Projeto do Zero)
*   **Contexto:** O projeto inicia a partir de uma oportunidade de negócio, ideia ou especificação inicial sem base legada prévia.
*   **Trilha de Execução:**
    ```text
    IDEIA ──► DISCOVERY ──► REQUIREMENTS ──► DOMAIN ──► ARCHITECTURE ──► DESIGN ──► IMPL ──► TEST ──► RELEASE
    ```
*   **Entregas Obrigatórias:**
    1. `.engineering/project.yaml` (perfil do projeto e stack selecionada).
    2. `.engineering/requirements/REQ-XXX.md` (requisitos formalizados).
    3. `.engineering/domain/DOMAIN.md` (modelo de domínio inicial).
    4. `.engineering/architecture/ARCH.md` e `ADR-XXX.md`.
    5. Suíte inicial de testes com base na matriz dinâmica.
*   **Gate de Conclusão:** O MVP está verificado por testes unitários e de integração; baseline de qualidade estabelecido.

---

### Modo 2: EXISTING (Reverse Documentation Engineering)
*   **Contexto:** O projeto já possui código em produção, mas a especificação está desatualizada, ausente ou implícita na cabeça de desenvolvedores ou no código.
*   **Fundamentação Teórica:** Metodologia Reversa (Macedo & Costa, 2026 - arXiv:2605.18684v1).
*   **Trilha de Execução:**
    ```text
    REPOSITÓRIO ──► RECONNAISSANCE ──► EXCAVATION ──► RECONSTRUCTION ──► CURRENT SPEC ──► GAP ANALYSIS ──► AUDIT
    ```
*   **Fases Especializadas:**
    1. **Reconnaissance (Reconhecimento):** Mapeamento do inventário de arquivos, stacks, dependências e pontos de entrada (Scout).
    2. **Excavation (Escavação):** Análise aprofundada de módulos, extração de queries SQL, regras implícitas e fluxos de dados (Archaeologist).
    3. **Reconstruction (Reconstrução):** Síntese da arquitetura real e modelos de domínio (Detective & Architect).
    4. **Current Specification:** Redação de especificações unitárias retroativas com evidências explícitas (Writer).
    5. **Audit & Review:** Verificação de incertezas, separando `[CONFIRMED]`, `[INFERRED]` e `[GAP]` (Reviewer).
*   **Entregas Obrigatórias:**
    1. `.engineering/specifications/CURRENT-SPEC.md`
    2. `.engineering/reports/confidence-report.md` (com distribuição estatística)
    3. `.engineering/reports/gaps.md` (com classificação por severidade)
    4. `.engineering/reports/questions.md` (perguntas para o PO/humano)
*   **Gate de Conclusão:** Zero gaps críticos não-documentados; índice de confiança inicial medido; base pronta para o ciclo de evolução.

---

### Modo 3: EVOLUTION (Code Forward)
*   **Contexto:** O sistema já está mapeado em `.engineering/` e uma nova funcionalidade, alteração de regra de negócio ou otimização foi solicitada.
*   **Trilha de Execução:**
    ```text
    CHANGE REQUEST ──► IMPACT ANALYSIS ──► SPEC DELTA ──► ARCH DELTA ──► TEST DELTA ──► IMPL ──► REGRESSION
    ```
*   **Fases Especializadas:**
    1. **Change Request Formulation:** Registro formal da solicitação de mudança.
    2. **Impact Analysis (Análise de Impacto):** Consulta ao grafo de rastreabilidade para descobrir quais `REQ`, `DOMAIN`, `ARCH`, `CODE` e `TEST` são afetados.
    3. **Specification Delta:** Atualização dos arquivos `REQ-XXX.md` e adição de novos cenários `SPEC-XXX.feature`.
    4. **Test Delta:** Criação prévia dos testes automatizados que comprovam a nova funcionalidade (TDD).
    5. **Implementation & Regression:** Codificação da nova funcionalidade e execução da suíte inteira de regressão para garantir zero quebras.
*   **Gate de Conclusão:** Todos os novos cenários passam (`PASS`); nenhum teste existente regrediu; `.engineering/` atualizado.

---

### Modo 4: MIGRATION (Paridade Tecnológica Estrita)
*   **Contexto:** Necessidade de modernizar ou trocar a linguagem, framework, banco de dados ou infraestrutura, preservando 100% do comportamento operacional do sistema original.
*   **Exemplos Reais:** COBOL para Go, AngularJS para React, Monólito para Modular Monolith, Oracle para PostgreSQL.
*   **Trilha de Execução:**
    ```text
    LEGACY SYSTEM ──► CURRENT SPEC ──► PARITY SCENARIOS ──► TARGET ARCH ──► MIGRATION TASKS ──► CUTOVER
    ```
*   **Regra Fundamental:** O comportamento observável do sistema de destino deve ser estritamente idêntico ao de origem, exceto onde explicitamente documentado em um ADR.
*   **Entregas Obrigatórias:**
    1. `.engineering/specifications/PARITY-XXX.feature` (cenários de teste de paridade comportamental).
    2. `.engineering/migrations/MIGRATION-PLAN.md` (estratégia: Strangler Fig, Parallel Run ou Big Bang com rollback detalhado).
    3. `.engineering/migrations/PARITY-MATRIX.md` (tabela de equivalência funcional entre origem e destino).
*   **Gate de Conclusão:** 100% dos cenários de paridade aprovados em ambos os sistemas (ou contra o oráculo de dados); procedimento de rollback testado.

---

### Modos Secundários: BUGFIX & MODERNIZATION
*   **Modo BUGFIX:**
    *   Fluxo ultrarrápido: `ISSUE ──► REPRODUCER TEST (RED) ──► PATCH ──► VERIFICATION (GREEN) ──► REGRESSION REPORT`.
    *   Regra constitucional: Nunca corrija um bug sem antes escrever o teste que falha reproduzindo o bug.
*   **Modo MODERNIZATION:**
    *   Subvariante da migração focada em refatoração interna (eliminação de dívida técnica, tipagem forte, desacoplamento) sem alterar a linguagem hospedeira.
