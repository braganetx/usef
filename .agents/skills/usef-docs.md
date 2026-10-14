---
description: "Gera o portal executivo interativo em HTML compilando especificações, matriz RTM, diagramas C4 e métricas do projeto."
globs: ["*"]
---

# /usef-docs — Portal Executivo e Documentação Interativa

Quando o usuário invocar `/usef-docs [dir]`:

1. **Execução:**
   - Execute: `node /home/adao/Dev/usef/cli/bin/usef dev docs [dir]`
2. **Entregável:**
   - Compilação do portal autocontido em `.usef/reports/portal.html`.
   - Inclui Dashboard de KPIs, SOUL do sistema, Matriz RTM interativa, Catálogo de Gaps e diagramas Mermaid.
   - Forneça o link local clicável para o usuário: `file://.../.usef/reports/portal.html`.
