# 🟠 WORKFLOW: Modernization (Refatoração Segura e Eliminação de Débito Técnico)
## Modernização Interna de Sistemas sem Troca de Linguagem Hospedeira

> **Modo:** `MODERNIZATION`  
> **Gatilho:** Código espaguete, alto acoplamento, dependências obsoletas, ausência de tipagem estrita ou baixa manutenibilidade.  
> **Objetivo:** Elevar o padrão arquitetural e a qualidade interna do código preservando integralmente o comportamento funcional.

---

## 1. Diagrama de Fluxo de Execução

```text
Código com Débito Técnico
           │
           ▼
[ Passo 1: Test Harness ] ──────► Blindagem inicial com testes de caracterização
           │
           ▼
[ Passo 2: Inventário   ] ──────► Mapeamento de acoplamento e dívidas críticas
           │
           ▼
[ Passo 3: Target Model ] ──────► Definição da arquitetura limpa alvo (ADR)
           │
           ▼
[ Passo 4: Refatoração  ] ──────► Passos atômicos de refatoração (Martin Fowler)
           │
           ▼
[ Passo 5: Verificação  ] ──────► Testes de caracterização passam inalterados
```

---

## 2. Passo a Passo Sequencial de Execução

### Passo 1: Construção do Arnês de Testes (Characterization Tests)
*   **Regra de Ouro:** Nunca refatore código legado sem antes criar testes de caracterização (Approval Tests / Golden Master) que registram a saída real do código atual para uma ampla gama de entradas.
*   **Ação:**
    1. Escrever testes cobrindo os módulos a serem modernizados, mesmo que o código atual seja feio ou desestruturado.
    2. O objetivo do teste é congelar o comportamento observável atual.

### Passo 2: Inventário de Débito Técnico e Acoplamento
*   **Ação:**
    1. Identificar funções excessivamente longas (God Classes, métodos com centenas de linhas).
    2. Mapear variáveis globais, dependências circulares e chamadas diretas a banco dentro de regras de apresentação.
    3. Registrar a lista de refatoração priorizada em `.engineering/reports/technical-debt.md`.

### Passo 3: Definição do Padrão Arquitetural Alvo
*   **Ação:**
    1. Definir a estrutura alvo (ex: migrar de código procedural para Ports & Adapters, ou introduzir TypeScript estrito em JavaScript legado).
    2. Documentar em `ADR-XXX.md`.

### Passo 4: Ciclos Atômicos de Refatoração (Refactoring Loop)
*   **Ação:**
    1. Executar refatorações pequenas e seguras:
       - Extrair Métodos / Funções puras.
       - Isolar dependências externas através de Interfaces / Protocolos.
       - Substituir condicionais complexas por Polimorfismo ou State Pattern.
       - Introduzir Value Objects para validação de dados primitivos.
    2. **Executar a suíte de testes após CADA pequena alteração.** Se quebrar, reverta imediatamente via `git checkout`.

### Passo 5: Verificação Final e Limpeza de Dependências
*   **Ação:**
    1. Comprovar que 100% dos testes de caracterização do Passo 1 continuam verdes.
    2. Remover código morto, classes não utilizadas e imports obsoletos.
    3. Atualizar o modelo de domínio em `.engineering/domain/DOMAIN.md`.
