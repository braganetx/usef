# 🟣 WORKFLOW: Migration (Paridade e Modernização Tecnológica)
## Substituição de Stack Preservando 100% do Comportamento Operacional

> **Modo:** `MIGRATION`  
> **Gatilho:** Troca de linguagem (ex: COBOL para Go), framework (AngularJS para React), banco de dados (Oracle para PostgreSQL) ou infraestrutura (VM para Kubernetes).  
> **Referência Científica:** Estudo de Caso COBOL-to-Go no ATM Reversa (Macedo & Costa, 2026 - arXiv:2605.18684v1).  
> **Regra Básica:** Preservar rigorosamente o comportamento operacional especificado enquanto a implementação física muda por completo.

---

## 1. Diagrama de Fluxo de Execução

```text
SISTEMA LEGADO ──► CURRENT SPEC ──► PARITY SCENARIOS (Gherkin)
                                            │
                                            ▼
CUTOVER / RELEASE ◄── VALIDAÇÃO DE PARIDADE ◄── IMPLEMENTAÇÃO ALVO ◄── TARGET ARCH
```

---

## 2. Passo a Passo Sequencial de Execução

### Passo 1: Consolidação da Especificação do Legado
*   **Ação:**
    1. Se o sistema ainda não possuir `.engineering/`, executar primeiro o **Modo EXISTING** (`workflows/existing/WORKFLOW.md`).
    2. Confirmar que a `CURRENT-SPEC.md` está homologada com Índice de Confiança $\ge 90\%$.

### Passo 2: Geração da Bateria de Cenários de Paridade (`PARITY.feature`)
*   **Agente:** `agents/qa/AGENT.md` e `agents/requirements/AGENT.md`
*   **Ação:**
    1. Para cada módulo de negócio no escopo ativo, redigir arquivos `.engineering/specifications/PARITY-XXX.feature`.
    2. Cobrir caminhos felizes, formatação monetária/textual exata, regras de arredondamento, códigos de erro e comportamento sob entradas inválidas.
    3. No caso do ATM COBOL-Go, foram gerados 53 cenários de paridade para validar menus, saldo, saques, extratos e utilitários.

### Passo 3: Definição da Arquitetura Alvo e Estratégia de Migração
*   **Agente:** `agents/architecture/AGENT.md`
*   **Ação:**
    1. Elaborar `.engineering/migrations/MIGRATION-PLAN.md`.
    2. Registrar decisões técnicas em `ADR-XXX.md` (ex: escolha de SQLite/Postgres, pacotes idiomáticos da nova linguagem).
    3. Definir a estratégia: Strangler Fig (estrangulamento progressivo), Parallel Run (execução concorrente) ou Big Bang controlado.
    4. **Elaborar Plano de Rollback detalhado:** Como reverter a operação em caso de emergência durante a janela de corte.

### Passo 4: Decomposição em Tarefas Atômicas de Reconstrução
*   **Agente:** `agents/architecture/AGENT.md`
*   **Ação:**
    1. Dividir a reimplementação em tarefas atômicas sequenciais (`TASK-M01`, `TASK-M02`, etc.) em `MIGRATION-PLAN.md`.
    2. Ordem recomendada:
       - 1. Bootstrap de infraestrutura e utilitários básicos.
       - 2. Adapters de persistência e repositórios.
       - 3. Regras de domínio e serviços centrais.
       - 4. Entry points (CLI, HTTP, Controllers).
       - 5. Testes integrados com Docker/Testcontainers.

### Passo 5: Implementação na Tecnologia de Destino
*   **Agentes:** `agents/backend/`, `agents/frontend/`, `agents/database/`
*   **Ação:**
    1. Codificar cada tarefa respeitando o idioma e convenções modernas da stack alvo (ex: tipagem forte, goroutines em Go, async/await em TypeScript).
    2. Executar os cenários de `PARITY.feature` continuamente sobre o código novo.

### Passo 6: Validação de Paridade Funcional Estrita
*   **Agente:** `agents/qa/AGENT.md` e `agents/reviewer/AGENT.md`
*   **Ação:**
    1. Executar os cenários `PARITY.feature` alimentando os mesmos datasets de entrada tanto no sistema legado quanto no novo sistema.
    2. Comparar as saídas geradas: **100% de paridade é obrigatória** em todos os cenários ativos.
    3. Verificar que o Quality Gate (`SPEC-QUALITY-GATE.md`) alcançou nota de corte máxima.

### Passo 7: Cutover e Homologação Final
*   **Agente:** `agents/devops/AGENT.md`
*   **Ação:**
    1. Executar o procedimento de migração de dados com conciliação contábil/hash de integridade.
    2. Realizar o corte de tráfego conforme definido no plano.
    3. Manter o sistema legado em modo leitura/standby até expiração da janela de garantia.
