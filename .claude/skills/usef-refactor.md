---
description: "Executa refatoração segura, poda de código morto e modernização arquitetural preservando 100% do comportamento observável."
globs: ["*"]
---

# /usef-refactor — Refatoração Segura & Modernização

Quando o usuário invocar `/usef-refactor`:

1. **Pré-validação Constitucional:**
   - Execute: `node /home/adao/Dev/usef/cli/bin/usef dev refactor verify .`
   - O Art. V da Constituição proíbe qualquer refatoração sem testes prévios ativos. Se não houver testes, crie Characterization Tests (Pinning Tests) primeiro.
2. **Diagnóstico:**
   - Execute: `node /home/adao/Dev/usef/cli/bin/usef dev refactor analyze .`
   - Avalie as oportunidades de modularização, desacoplamento de banco e simplificação de ramificações lógicas.
3. **Passo a Passo:**
   - Aplique uma transformação por vez.
   - Execute a suíte de testes após cada pequena alteração.
   - Poda de código morto e funções não referenciadas.
