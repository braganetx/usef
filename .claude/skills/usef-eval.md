---
description: "Avalia a viabilidade de uma ideia a partir de um arquivo Markdown (Filtro da Morte Súbita, Unit Economics de Tokens, Sizing de Horas/Custos e Decisão GO/PIVOT/KILL)."
globs: ["*"]
---

# /usef-eval — Avaliação de Viabilidade de Ideia (Markdown)

Quando o usuário invocar `/usef-eval <caminho_da_ideia.md>`:

1. **Execução:**
   - Execute no terminal: `usef product eval "<caminho_da_ideia.md>"`
   - Cada filtro precisa de uma linha no arquivo, e o trecho é conferido na fonte: `- Dor Real: CONFIRMED — entrevistas.md — "trecho literal"`.
   - Sem fonte, escreva `- Dor Real: NOT_VERIFIABLE — motivo`. Nunca invente fonte nem a linha `- Decisão do usuário: GO — motivo`.
2. **Análise das 5 Dimensões:**
   - **Tese de Problema & ICP:** Identifique quem paga e qual é a dor urgente. Se for vaga, aponte imediatamente.
   - **Filtro da Morte Súbita:** Avalie risco de Thin-Wrapper sobre OpenAI, barreira cultural de GMUD e tolerância a alucinação (exigir Human-in-the-Loop em áreas críticas).
   - **Unit Economics de Tokens de IA:** Calcule o COGS de inferência por usuário/mês e valide se a Margem Bruta é $\ge 75\%$.
   - **Sizing de Engenharia:** Estime Story Points, horas de desenvolvimento (tradicional vs. acelerado com USEF) e prazo em semanas até o MVP.
   - **Veredicto Executivo:** Emita veredito explícito: 🟢 **GO**, 🟡 **PIVOT** ou 🔴 **KILL**.
3. **Se for GO:**
   - Ofereça para criar o projeto imediatamente com `usef init <nome_do_projeto>` e iniciar a elicitação de requisitos BDD via `/usef-new`.
