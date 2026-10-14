# 🔴 WORKFLOW: Bugfix (Resolução Ágil de Defeitos com Não-Regressão)
## Protocolo Rápido de Correção com Reprodução por Testes

> **Modo:** `BUGFIX`  
> **Gatilho:** Incidente em produção, bug reportado ou falha de teste detectada.  
> **Regra Constitucional Inviolável:** É expressamente proibido propor código de correção de bug sem antes escrever o teste automatizado que reproduz a falha (`RED`).

---

## 1. Diagrama de Fluxo de Execução

```text
Defeito Reportado
       │
       ▼
[ Passo 1: Reprodução ] ────► Escreve teste que falha demonstrando o erro (RED)
       │
       ▼
[ Passo 2: Root Cause ] ────► Análise estática/dinâmica da causa raiz
       │
       ▼
[ Passo 3: Patch      ] ────► Aplica código corretivo mínimo necessário
       │
       ▼
[ Passo 4: Verificação] ────► Teste reprodutor agora passa (GREEN)
       │
       ▼
[ Passo 5: Regressão  ] ────► Suíte inteira passa sem efeitos colaterais
       │
       ▼
[ Passo 6: Post-Mortem] ────► Registra causa raiz e atualiza especificação
```

---

## 2. Passo a Passo Sequencial de Execução

### Passo 1: Criação do Teste Reprodutor (Test-First Reproducer)
*   **Agente:** `agents/qa/AGENT.md`
*   **Ação:**
    1. Criar um caso de teste unitário, de integração ou E2E dedicado ao defeito (ex: `test_bug_duplicate_charge_on_timeout()`).
    2. Executar o teste sobre o código atual e comprovar que ele **falha** de forma consistente.
    3. Registrar o log de falha como evidência inicial.

### Passo 2: Análise de Causa Raiz (Root Cause Analysis)
*   **Agentes:** `agents/backend/` ou `agents/frontend/`
*   **Ação:**
    1. Rastrear o fluxo de dados desde a entrada anômala até o ponto de exceção ou corrupção de estado.
    2. Identificar se o defeito decorre de:
       - Falha de validação na borda.
       - Condição de corrida (race condition) ou concorrência.
       - Incoerência de modelo de dados / constraint ausente.
       - Suposição incorreta de comportamento de API externa.

### Passo 3: Aplicação do Patch Corretivo
*   **Ação:**
    1. Implementar a correção mais cirúrgica e atômica possível.
    2. Evitar refatorações amplas e não-relacionadas no mesmo patch de bugfix.

### Passo 4: Verificação da Correção
*   **Ação:**
    1. Executar o teste reprodutor criado no Passo 1.
    2. Comprovar que ele agora é aprovado com sucesso (`GREEN`).

### Passo 5: Bateria Completa de Regressão
*   **Ação:**
    1. Executar 100% da suíte de testes do repositório para garantir que o patch não introduziu regressão em fluxos colaterais.

### Passo 6: Atualização da Especificação e Registro
*   **Ação:**
    1. Adicionar o cenário de exceção ao respectivo arquivo `SPEC-XXX.feature`.
    2. Se o bug revelou uma lacuna conceitual na arquitetura, redigir `ADR-XXX.md`.
    3. Commitar seguindo Conventional Commits: `fix(modulo): descricao do bug [resolves #XXX]`.
