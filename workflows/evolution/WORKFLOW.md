# 🔵 WORKFLOW: Evolution (Code Forward)
## Adição de Novas Funcionalidades e Mudanças Controladas em Sistemas Mapeados

> **Modo:** `EVOLUTION`  
> **Gatilho:** Recebimento de um Change Request (CR) em um sistema que já possui `.engineering/`.  
> **Objetivo:** Implementar novas funcionalidades ou alterar regras de negócio com análise de impacto prévia e garantia de não-regressão.

---

## 1. Diagrama de Fluxo de Execução

```text
Change Request (CR)
       │
       ▼
[ Passo 1: Análise de Impacto ] ────► Identifica REQs, ARCHs, Códigos e Testes afetados
       │
       ▼
[ Passo 2: Specification Delta] ────► Atualiza/cria REQ-XXX e SPEC-XXX.feature
       │
       ▼
[ Passo 3: Architecture Delta ] ────► ADR-XXX (se houver alteração estrutural)
       │
       ▼
[ Passo 4: Test Delta (TDD)   ] ────► Novos testes que falham antes do código (RED)
       │
       ▼
[ Passo 5: Implementação      ] ────► Código de produção atômico
       │
       ▼
[ Passo 6: Regressão Total    ] ────► Suíte antiga + nova suíte passando 100% (GREEN)
       │
       ▼
[ Passo 7: Knowledge Update   ] ────► Atualização de traceability.json e release notes
```

---

## 2. Passo a Passo Sequencial de Execução

### Passo 1: Formulação do Change Request e Análise de Impacto
*   **Agente:** `agents/requirements/AGENT.md` e `agents/architecture/AGENT.md`
*   **Ação:**
    1. Registrar o Change Request formal em `.engineering/specifications/CR-XXX.md`.
    2. Consultar o `.engineering/reports/traceability.json` para mapear dependências:
       - Quais `REQ-XXX` existentes serão alterados ou depreciados?
       - Quais tabelas de banco de dados (`migrations/`) precisarão de novos campos?
       - Quais controllers e endpoints de API sofrerão mutação de contrato?
       - Quais testes automatizados existentes correm risco de quebrar?

### Passo 2: Geração do Specification Delta
*   **Agente:** `agents/requirements/AGENT.md`
*   **Ação:**
    1. Criar novo requisito `REQ-XXX.md` ou versionar o requisito existente.
    2. Escrever novos cenários BDD em `.engineering/specifications/SPEC-XXX.feature`.
    3. Para regras que alteram comportamento anterior, registrar explicitamente a revogação do comportamento antigo.

### Passo 3: Architecture Delta (se aplicável)
*   **Agente:** `agents/architecture/AGENT.md`
*   **Ação:**
    1. Se a nova funcionalidade introduzir nova tecnologia, protocolo ou padrão, redigir `ADR-XXX.md`.
    2. Se for uma evolução incremental dentro dos padrões existentes, referenciar o `ADR` original.

### Passo 4: Test Delta (TDD First)
*   **Agente:** `agents/qa/AGENT.md`
*   **Ação:**
    1. Implementar novos casos de teste unitários e de integração baseados no Specification Delta.
    2. Executar os novos testes e comprovar que eles falham (`RED`) com mensagens claras de ausência de implementação.

### Passo 5: Implementação Incremental
*   **Agentes:** `agents/backend/`, `agents/frontend/`, `agents/database/`
*   **Ação:**
    1. Criar scripts de migração DDL (se necessário) com suporte a rollback.
    2. Codificar a lógica de domínio e adapters necessários.
    3. Fazer os novos testes passarem (`GREEN`).

### Passo 6: Verificação de Regressão e Validação Completa
*   **Agente:** `agents/qa/AGENT.md`
*   **Ação:**
    1. Executar a suíte inteira de regressão (testes antigos + novos testes).
    2. **Regra Inviolável:** Nenhum teste antigo pode ser comentado ou deletado para contornar falha. Se o requisito antigo mudou, o teste antigo deve ser ajustado para refletir o novo requisito.
    3. Executar testes E2E headless (Playwright) para garantir que fluxos existentes permanecem íntegros.

### Passo 7: Sincronização do Knowledge Base
*   **Agente:** `agents/documentation/AGENT.md`
*   **Ação:**
    1. Atualizar `.engineering/reports/traceability.json` associando o novo `REQ-XXX` aos novos arquivos e testes.
    2. Atualizar o changelog e documentação operacional.

---

## ⚠️ ADENDO v2.0.0 — Gate de Design Obrigatório para Mudanças Visuais

Para qualquer mudança que afete interface visual (cor, layout, componente, tipografia):

1. **STOP:** Não alterar código de produção diretamente
2. Executar Passo 5A do Greenfield (pesquisa + mockup + aprovação)
3. Registrar aprovação em `.engineering/design/DESIGN-APPROVAL.md`
4. Somente então implementar

**Regra de ouro:** Uma linha de CSS de produção só pode ser escrita após `DESIGN-APPROVAL.md` com status `✅ APROVADO`.
