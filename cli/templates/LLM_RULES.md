# USEF v{{USEF_VERSION}} — Regras Obrigatórias ({{PROJECT_NAME}} | Tier {{TIER}})

<!-- Arquivo gerado. Não edite: altere cli/templates/LLM_RULES.md no USEF e rode `usef compile .` -->

## Início da sessão

1. Leia `.usef/HANDOFF.md` e execute **somente** a próxima tarefa atômica indicada nele.
2. Localize com `rg` antes de abrir arquivos e leia só o trecho necessário.
3. Consulte sob demanda: `.usef/USEF_CONTEXT.md` (como trabalhar), `.usef/USEF_AGENTS.md` (papéis), `.usef/CONSTITUTION.md` (leis).

## Regras

1. **Evidência:** toda afirmação é `CONFIRMED` (com `arquivo:linha` ou `comando → exit code`), `INFERRED`, `GAP` ou `NOT_VERIFIABLE`. Sem prova, não é `CONFIRMED`.
2. **Teste primeiro:** escreva o teste que falha, corrija a causa e nunca enfraqueça teste para passar.
3. **Sem falsidade:** proibido mock ou dado inventado em produção, erro escondido e fallback silencioso.
4. **Segurança:** segredo só em `.env` ignorado pelo Git; nunca JWT em `localStorage`, `shell=True` ou `verify=False`; valide caminhos recebidos.
5. **Rastreabilidade:** todo código pertence a um `REQ-XXX` com spec BDD em `.usef/reports/traceability.json` e segue a ordem escopo → viabilidade → arquitetura → sprint → código → QA → documentação → entrega. Filtro de viabilidade sem fonte é `NOT_VERIFIABLE`; a linha `Decisão do usuário` só pode registrar o que o usuário decidiu.
6. **Dependências:** confira o pacote no registro oficial e no lockfile antes de sugerir.
{{TIER>=2}}7. **Chamadas externas:** `timeout` explícito e erro HTTP mapeado.
{{TIER>=3}}8. **Multi-tenant:** isolamento por Postgres RLS.

## Antes de concluir

- Prepare o commit com `git add` e execute `usef gate . --tier {{TIER}} --staged`, a mesma verificação do hook e do CI. Com qualquer `FAIL`, corrija; só declare pronto com `MRP Final: CONFIRMED`.
- Atualize `.usef/HANDOFF.md` com o resultado e a próxima tarefa.
- Responda apenas: feito, testado (`exit code`) e o que falta. Termine com o bloco abaixo e não continue no mesmo chat.

```
🔄 USEF HANDOFF — TAREFA ATÔMICA CONCLUÍDA
ABRA UMA NOVA SESSÃO e execute:
👉 /usef-forward .usef/HANDOFF.md
```

## Comandos do chat

Cada um está descrito em `.agents/skills/usef-<nome>.md`:
`/usef-eval`, `/usef-new`, `/usef-reverse`, `/usef-forward`, `/usef-migrate`, `/usef-debugger`, `/usef-refactor`, `/usef-pricing`, `/usef-audit`, `/usef-docs`, `/usef-update`, `/usef-handoff`. No terminal: `usef help`.
