---
description: "Persiste o estado da sprint atômica em .usef/HANDOFF.md e gera o comando para o operador abrir uma nova sessão limpa sem degradação de contexto (Context Rot)."
globs: ["*"]
---

# /usef-handoff — Passagem de Bastão de Sessão (Context Rot Prevention)

Quando o usuário invocar `/usef-handoff [status|next|create]`:

1. **Persistência de Estado:**
   - Registre a tarefa atômica recém-concluída, evidências de testes (exit code 0) e arquivos alterados em `.usef/HANDOFF.md`.
2. **Definição da Próxima Tarefa:**
   - Especifique a ÚNICA próxima tarefa a ser executada na sessão seguinte (Single Responsibility Prompting).
   - Defina as restrições invioláveis (o que a próxima sessão NÃO deve alterar).
3. **Geração do Prompt para Nova Sessão:**
   - Emita o bloco formatado com o comando `/usef-forward .usef/HANDOFF.md` pronto para o operador copiar e colar em um chat novo e limpo.
