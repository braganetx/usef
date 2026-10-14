---
description: "Estima o esforço de engenharia (Story Points, horas) e modela custos financeiros para desenvolvimento novo, refatoração ou migração."
globs: ["*"]
---

# /usef-pricing — Sizing & Estimativa de Esforço de Engenharia

Quando o usuário invocar `/usef-pricing [dir]`:

1. **Execução:**
   - Execute: `node /home/adao/Dev/usef/cli/bin/usef dev pricing [dir]`
2. **Escopo Analisado:**
   - Contagem de arquivos, linhas de código efetivas (SLOC), densidade de comentários.
   - Detecção de ramificações, endpoints de API e consultas a banco de dados.
   - Cálculo de Story Points e estimativa de horas por disciplina (Specs, Arquitetura/DB, Backend, Frontend, QA).
3. **Modelagem Econômica:**
   - Comparativo de custos entre Equipe Humana Tradicional vs. Equipe Aumentada por Agentes USEF (aceleração média de ~3.8x).
   - Relatório gerado em `.usef/reports/PRICING_ESTIMATE.md`.
