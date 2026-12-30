---
description: "Sincroniza e atualiza os artefatos do USEF (skills, contexto epistêmico, regras e constituição) no projeto ou atualiza o framework via Git."
globs: ["*"]
---

# /usef-update — Sincronização e Atualização do USEF

Quando o usuário invocar `/usef-update [opções]`:

1. **Verificação de Atualizações:**
   - Execute: `usef update . --check`
   - Avalia se as skills, contexto ou constituição do projeto estão defasados em relação à versão instalada.

2. **Sincronização e Atualização do Projeto:**
   - Execute: `usef update .`
   - Sincroniza `.usef/`, `.claude/skills/`, `.agents/skills/`, regras de LLM/IDE (via `usef compile`) e `.usef/CONSTITUTION.md` sem sobrescrever código ou especificações de negócio.

3. **Atualização do Próprio Framework:**
   - Se o usuário solicitar atualizar o framework USEF:
   - Execute: `usef update --self`
