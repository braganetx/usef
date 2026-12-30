# 📐 COVERAGE-MODEL.md — Modelo Multidimensional de Cobertura
## Superando a Ilusão da Cobertura de Linhas (Line Coverage)

> **Framework:** USEF (Universal Software Engineering Framework)  
> **Status:** Normativo  
> **Teorema Fundamental:** `100% Line Coverage ≠ 100% Behavior Coverage` e `100% Test Coverage ≠ Software Correto`. O USEF adota uma abordagem de cobertura holística e orientada a risco.

---

## 1. As Oito Dimensões da Cobertura USEF

Em vez de focar apenas em quantas linhas de código foram tocadas durante o teste, o USEF exige aferição em oito eixos complementares:

```text
                           ┌────────────────────────────┐
                           │    COVERAGE MULTIDIMENSIONAL│
                           └─────────────┬──────────────┘
                                         │
        ┌───────────────┬────────────────┼───────────────┬───────────────┐
        ▼               ▼                ▼               ▼               ▼
 [ Requisito ]    [ Comportamento]   [ Risco ]     [ Segurança ]   [ Integridade ]
   REQ-XXX          BDD Scenarios     Failure Modes   Threat Model      DB & Data
        │               │                │               │               │
        └───────────────┼────────────────┴───────────────┼───────────────┘
                        ▼                                ▼
                 [ Ramificações ]                 [ Interface UI ]
                  Branch & Edge                    Visual & IHC
```

---

## 2. Detalhamento e Fórmulas de Cálculo

### 1. Requirement Coverage (Cobertura de Requisitos)
*   **Definição:** Percentual de requisitos formalizados (`REQ-XXX`) que possuem ao menos um teste automatizado validado.
*   **Fórmula:**  
    $$\text{Cov}_{\text{REQ}} = \frac{|\{r \in \text{REQs} \mid \text{Possui Teste Associado}\}|}{|\text{REQs Total}|} \times 100$$
*   **Meta Constitucional:** **100% obrigatório** para requisitos de prioridade `Must` e `Should`.

### 2. Behavior Coverage (Cobertura Comportamental / BDD)
*   **Definição:** Percentual de cenários Given/When/Then documentados em arquivos `.feature` com automação implementada e passando.
*   **Fórmula:**  
    $$\text{Cov}_{\text{BDD}} = \frac{|\text{Cenários BDD Passando}|}{|\text{Cenários BDD Especificados}|} \times 100$$
*   **Meta Constitucional:** **100%** de cenários de caminho feliz e exceção mapeados.

### 3. Branch & Condition Coverage (Cobertura de Decisão)
*   **Definição:** Percentual de caminhos de ramificação (`if/else`, `switch/case`, guard clauses, loops) exercitados por testes.
*   **Meta Constitucional:** Mínimo de **85%** no núcleo de regras de negócio (Domínio/Application).

### 4. Code / Line Coverage (Cobertura de Linha)
*   **Definição:** Proporção de linhas de código executadas durante a suíte.
*   **Regra de Aplicação:**
    *   **Camada de Domínio / Entidades:** Mínimo **90%**.
    *   **Camada de Infraestrutura / Drivers:** Mínimo **70%**.
    *   **Boilerplate / DTOs / Configurações:** Isento ou opcional.

### 5. Risk Coverage (Cobertura de Risco e Modos de Falha)
*   **Definição:** Percentual de riscos de negócio e técnicos catalogados na fase de Discovery/Architecture que possuem testes de resiliência (ex: timeout de rede, concorrência, deadlock, dados corrompidos).
*   **Meta Constitucional:** **100% dos riscos classificados como Críticos/Altos**.

### 6. Security Coverage (Cobertura do Modelo de Ameaças)
*   **Definição:** Proporção de mitigações especificadas no Threat Model (STRIDE) que são validadas por testes de segurança automatizados (SAST, DAST, testes de controle de acesso/IDOR).
*   **Meta Constitucional:** **100% das ameaças de severidade Crítica/Alta**.

### 7. UI / Visual & IHC Coverage (Cobertura de Interface)
*   **Definição:** Percentual de telas, modais e componentes interativos cobertos por testes de navegação E2E e testes de regressão visual com snapshots de referência.
*   **Meta Constitucional:** 100% dos fluxos transacionais centrais (ex: login, checkout, preenchimento de formulários principais).

### 8. Data Integrity Coverage (Cobertura de Integridade de Dados)
*   **Definição:** Validação de constraints de banco de dados (chaves estrangeiras, regras de unicidade, triggers, migrações de rollback íntegras).
*   **Meta Constitucional:** Todas as migrações DDL devem ter teste de ida (`up`) e volta (`down`).

---

## 3. Matriz Consolidada de Quality Gate

Nenhuma versão é promovida para release se não atingir os limiares mínimos:

| Dimensão de Cobertura | Nível Mínimo para Homologação | Nível Mínimo para Produção |
|---|---|---|
| Requirement Coverage | 90% | **100%** |
| Behavior Coverage | 90% | **100%** |
| Branch Coverage (Domínio) | 75% | **85%** |
| Code Coverage (Domínio) | 80% | **90%** |
| Critical Risk Mitigations | 100% | **100%** |
| Security Threat Mitigations | 100% | **100%** |
| Database Migration Rollback | 100% | **100%** |
