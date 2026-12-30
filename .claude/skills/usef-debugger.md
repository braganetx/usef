---
description: "Executa triagem causal e resolução de defeitos com rastreabilidade formal e teste de regressão obrigatório."
globs: ["*"]
---

# /usef-debugger — Triagem Causal & Correção de Defeitos

Quando o usuário invocar `/usef-debugger "<descrição do defeito>"`:

1. **Triagem Causal:**
   - Execute: `usef dev debug triage "<descrição>"`
   - Consulte `.usef/reports/traceability.json` para identificar os componentes suspeitos.
2. **Reprodução Obrigatória:**
   - Crie um teste que reproduza exatamente o erro relatado (estado RED), com o ID do bug no nome (ex.: `BUG-001 token expirado`).
   - Não toque no código de produção até que o teste falhe de forma determinística.
3. **Aplicação do Fix:**
   - Modifique o código necessário para fazer o teste passar (estado GREEN).
   - Valide que nenhum outro teste da suíte quebrou.
4. **Encerramento:**
   - Execute: `usef dev debug fix BUG-XXX`. O comando roda a suíte e sai com 1, sem encerrar, se nenhum teste com esse ID passar.
