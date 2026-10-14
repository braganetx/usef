# USEF Engineering Rules — usef

Este projeto é governado pelo **USEF OS (Universal Software Engineering Framework)**.
Arquitetura Tripartite de Engenharia: Validação de Produto + Desenvolvimento Guiado por Specs (SDD/BDD) + Auditoria M&A.

Antes de qualquer ação:
- Leia `.usef/USEF_CONTEXT.md` (Protocolo Epistêmico de 4 Estados e Leis Invioláveis).
- Leia `.usef/USEF_AGENTS.md` (Papéis Cognitivos e Confronto Adversarial).
- Leia `.usef/HANDOFF.md` (Estado da última sprint e próxima tarefa atômica).

---

## 🚨 REGRA CONSTITUCIONAL DE PRIMEIRA INTERAÇÃO (UNIFICAÇÃO .usef/)

A pasta canônica de engenharia deste projeto é **`.usef/`**. A pasta antiga `.engineering/` foi descontinuada e unificada em `.usef/`.
Na **primeira interação** de qualquer LLM ou Agente com este projeto, você DEVE:
1. **Validar Base Canônica:** Confirmar que a governança reside em `.usef/` (requisitos, BDDs, decisões e rastreabilidade).
2. **Atualizar Referências Locais:** Inspecionar se existem referências obsoletas a `.engineering/` no `README.md`, `docs/`, scripts ou configurações deste projeto e atualizá-las imediatamente para `.usef/`.
3. **Respeitar o Handoff:** Ler `.usef/HANDOFF.md` para identificar o ponto exato de continuidade e executar SOMENTE a próxima tarefa atômica indicada.

---

## 🤖 Comandos Slash Disponíveis para Agentes de IA

Você pode acionar ou responder a estes comandos diretamente no chat:

| Comando | Descrição | O que você deve fazer |
|---|---|---|
| `/usef-eval` | Avaliação de Ideia em Markdown | Analisa viabilidade de uma ideia a partir de Markdown (Morte Súbita, tokens, prazo e custos) |
| `/usef-reverse` (ou `/reversa`) | Engenharia Reversa de Legado | Mapeia o projeto via Scout, Archaeologist, Detective, Architect, Writer e Reviewer, gerando `SOUL.md` e BDD specs em `.usef/specifications/` |
| `/usef-new` | Greenfield do Zero | Validação de produto (Morte Súbita), PRD, DDD, arquitetura e specs antes de codar |
| `/usef-forward` | Evolução Iterativa | Implementa uma spec BDD de cada vez com ciclo TDD (Red-Green-Refactor) e rastreabilidade RTM |
| `/usef-migrate` | Modernização de Stack | Orquestra migração de tecnologia com Parity Scenarios (Golden Master) e zero regressão |
| `/usef-debugger` | Triagem Causal de Bugs | Registra `BUG-XXX.md`, faz correlação causal na RTM e exige teste de regressão antes do fix |
| `/usef-refactor` | Refatoração Segura | Poda de código morto e modernização arquitetural garantindo que os testes continuem verdes |
| `/usef-pricing` | Sizing & Estimativa | Calcula Story Points, horas de engenharia e modela custos ($) tradicional vs. acelerado com IA |
| `/usef-audit` | Auditoria Técnica M&A | Varredura anti-POG, credenciais vazadas, conformidade de licenças, SBOM e procedência SLSA |
| `/usef-docs` | Portal de Documentação | Gera mini-site HTML interativo autocontido em `.usef/reports/portal.html` |
| `/usef-update` | Atualização & Sincronização | Sincroniza regras, skills e contexto do projeto com a versão mais recente do framework |
| `/usef-handoff` | Sprint Handoff (Context Rot) | Persiste estado da sprint em `.usef/HANDOFF.md` e gera prompt para nova sessão limpa |

---

## 🛡️ Regras Críticas Invioláveis (Artigos da Constituição)

1. **Evidência Obrigatória (Art. IV):** Afirmações narrativas não têm valor de verdade. Cite `arquivo:linha` ou `comando → exit code`.
2. **4 Estados Epistêmicos:** Toda asserção deve ser `CONFIRMED`, `INFERRED`, `GAP` ou `NOT_VERIFIABLE`.
3. **Proibição de Mocks em Produção (Art. XII):** Nunca use dados falsos, stubs ou mocks fora do diretório de testes.
4. **Segurança Zero Trust (Art. VI + XVIII):** Nunca armazene JWT em `localStorage`. Credenciais em `.env` protegidas por `.gitignore`. Menor privilégio operacional.
5. **Rastreabilidade Bidirecional (Art. VIII + XVIII):** Todo código deve rastrear até um `REQ-XXX.md` e uma spec BDD. Código órfão é defeito reprovado em auditoria DO-178C.
6. **Commit Freeze:** Antes de qualquer auditoria, congele e registre o SHA do commit auditado.
7. **Higiene de Sessão Obrigatória (Art. XVII):** Ao concluir uma tarefa atômica com testes `exit code 0`, você DEVE: (a) persistir estado em `.usef/HANDOFF.md`; (b) emitir o bloco de handoff padrão; (c) NÃO encorajar o usuário a continuar no mesmo chat.
8. **Anti-Slopsquatting (Art. XVIII):** NUNCA sugira pacotes sem verificar contra o lockfile oficial. Toda nova dependência exige validação de integridade.
9. **Sprint Atômica (Art. XVII):** Uma tarefa verificável por sessão. Escopo expandido viola o princípio de Single Responsibility Prompting (SRP).

---

## 💻 Comandos Rápidos de Terminal

```bash
usef reversa analyze .          # Engenharia reversa completa do projeto
usef reversa forward .          # Evolução a partir das specs geradas
usef dev pricing .              # Estimativa de esforço e sizing financeiro
usef dev debug triage "<erro>"  # Triagem causal de defeito
usef dev docs .                 # Compila portal HTML interativo
usef audit full .               # Auditoria completa anti-POG, segredos e licenças
usef audit rtm .                # Gera matriz de rastreabilidade formal
usef context task <nome>        # Contexto atômico enxuto (~2.8k tokens)
usef handoff create .           # Persiste estado da sprint em .usef/HANDOFF.md
usef handoff next .             # Gera prompt cirúrgico para nova sessão limpa
```

## ⚠️ LEI DE HIGIENE DE SESSÃO (Art. XVII — MANDATÓRIO)

> Ao concluir uma tarefa atômica com `exit code 0` nos testes, você DEVE emitir:

```
═══════════════════════════════════════════════════════════
🔄 USEF HANDOFF — TAREFA ATÔMICA CONCLUÍDA COM SUCESSO
═══════════════════════════════════════════════════════════
Para manter máxima precisão e evitar degradação de contexto (Context Rot),
ABRA UMA NOVA SESSÃO e execute o comando abaixo:

👉 /usef-forward .usef/HANDOFF.md
Execute a próxima tarefa atômica especificada no handoff.
═══════════════════════════════════════════════════════════
```

## 📁 Onde Estão os Artefatos
- Requisitos Formais: `.usef/requirements/`
- Especificações BDD: `.usef/specifications/`
- Decisões de Arquitetura: `.usef/decisions/`
- Matriz RTM e Relatórios: `.usef/reports/`
- SBOM (CycloneDX): `.usef/reports/sbom.json`
- Registro Causal de Bugs: `.usef/bugs/`
- Invariantes do Sistema: `.usef/discovery/SOUL.md`
- Leis Supremas do Projeto: `.usef/CONSTITUTION.md`
- **Passagem de Bastão (Handoff):** `.usef/HANDOFF.md`
- Protocolo Epistêmico: `.usef/USEF_CONTEXT.md`
- Papéis e Adversarial: `.usef/USEF_AGENTS.md`
