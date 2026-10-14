---
description: "Executa a pipeline completa de engenharia reversa para transformar código legado ou opaco em especificações executáveis e rastreabilidade."
globs: ["*"]
---

# /usef-reverse — Engenharia Reversa de Especificações

Quando o usuário invocar `/usef-reverse` (ou `/reversa`):

1. **Objetivo:** Analisar a base de código existente e extrair especificações operacionais completas sem alterar uma única linha do projeto original.
2. **Execução:**
   - Execute no terminal: `node /home/adao/Dev/usef/cli/bin/usef reversa analyze .` (ou consulte `.usef/discovery/`).
   - Siga a ordem dos agentes especializados:
     - 🔍 **Scout:** Mapeia arquitetura, linguagens e pastas.
     - 🏛️ **Archaeologist:** Mapeia fluxos de controle e módulos.
     - 🗄️ **Data Master:** Analisa bancos, schemas e modelos de dados.
     - 🎨 **Design System:** Analisa componentes e tokens de interface.
     - 🕵️ **Detective:** Extrai regras de negócio tácitas e ADRs retroativos.
     - 🏗️ **Architect:** Gera diagramas C4 e ERD Mermaid.
     - ✍️ **Writer:** Gera `SOUL.md`, contratos de API e cenários Gherkin BDD (`.usef/specifications/SPEC-XXX.feature`).
     - 👁️ **Reviewer:** Revisa contradições e cataloga gaps.
3. **Regra de Ouro:** Não invente comportamento. O que não puder ser provado por arquivo:linha deve ser classificado como `NOT_VERIFIABLE`.
