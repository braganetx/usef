---
description: "Executa triagem causal e resolução de defeitos com rastreabilidade formal e teste de regressão obrigatório."
globs: ["*"]
---

# /usef-debugger — Triagem Causal & Correção de Defeitos

Quando o usuário invocar `/usef-debugger "<descrição do defeito>"`:

1. **Triagem Causal:**
   - Execute: `node /home/adao/Dev/usef/cli/bin/usef dev debug triage "<descrição>"`
   - Consulte `.usef/reports/traceability.json` para identificar os componentes suspeitos.
2. **Reprodução Obrigatória:**
   - Crie um teste que reproduza exatamente o erro relatado (estado RED).
   - Não toque no código de produção até que o teste falhe de forma determinística.
3. **Aplicação do Fix:**
   - Modifique o código necessário para fazer o teste passar (estado GREEN).
   - Valide que nenhum outro teste da suíte quebrou.
4. **Encerramento:**
   - Execute: `node /home/adao/Dev/usef/cli/bin/usef dev debug fix BUG-XXX`
