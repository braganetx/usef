---
description: "Sincroniza e atualiza os artefatos do USEF (skills, contexto epistêmico, regras e constituição) no projeto ou atualiza o framework via Git."
globs: ["*"]
---

# /usef-update — Sincronização e Atualização do USEF

Quando o usuário invocar `/usef-update [opções]`:

1. **Verificação de Atualizações:**
   - Execute: `node <USEF_CLI_PATH> update . --check`
   - Avalia se as skills, contexto ou constituição do projeto estão defasados em relação à versão instalada.

2. **Sincronização e Atualização do Projeto:**
   - Execute: `node <USEF_CLI_PATH> update .`
   - Sincroniza `.usef/`, `.claude/skills/`, `.agents/skills/`, `.cursorrules`, `CLAUDE.md` e `.engineering/CONSTITUTION.md` sem sobrescrever código ou especificações de negócio.

3. **Atualização do Próprio Framework:**
   - Se o usuário solicitar atualizar o framework USEF:
   - Execute: `node <USEF_CLI_PATH> update --self`
