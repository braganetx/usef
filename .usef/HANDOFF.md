# 🔄 USEF HANDOFF — Passagem de Bastão de Sprint

> **Projeto:** usef
> **Data:** 2026-12-29
> **Tarefa concluída:** Sprint 5, etapa 5 — Revisor separado (REQ-007)
> **Commit de base:** `a4d0a65` (etapa 4). Esta etapa está no commit seguinte, local, autorizado pelo usuário com o `gate` reprovando; sem push.
> **Atenção:** o `gate` reprovou este commit (`REVISAO_SEPARADA`), porque a revisão independente reprovou REQ-001 a REQ-006. O estado do USEF não é `CONFIRMED`.

## Objetivo e regras fixas
**Objetivo:** o USEF assume o papel de uma equipe de software e obriga qualquer LLM a seguir engenharia de software do começo ao fim: escopo, viabilidade, arquitetura e padrões adequados a cada projeto, sprints, TDD/BDD/DDD, código, testes, E2E, QA, segurança, documentação e entrega. Cada sprint roda em uma conversa nova, a partir deste handoff, sem aprovação falsa.

- Edite somente `/home/adao/Dev/usef/`; `/home/adao/Dev/sandbox/usef/` guarda cópias antigas.
- Não crie novos papéis, artigos ou comandos.
- Commit, push e mudanças no GitHub só com autorização do usuário.

## Evidência
| Comando | Resultado |
|---|---|
| `npm test`, executado pelo `gate` | exit 0: 294 testes aprovados |
| `node --test tests/integration/test_phases.js` antes da implementação | exit 1: 30 falhas, só nos testes novos da revisão |
| `usef gate . --tier 1 --staged` neste repositório | exit 1: `MRP Final: GAP (13/14)`; só `REVISAO_SEPARADA` reprova, por REQ-001 a REQ-006 |
| `usef audit full .` em cópia deste repositório | exit 1: 1 de 8 etapas reprova (testes), pela revisão separada; 56 de 56 cenários, 14 de 14 E2E, 7 de 7 modelos de ameaças |
| `usef update . --check` e `usef audit orphan .` | exit 0 |

Revisão ausente, inválida e vencida reprovam, e a registrada passa, em projetos temporários de `tests/integration/test_phases.js`, no `gate` e no `audit test`, que o `audit full` usa.

## Resultado desta etapa
- **O que existia em `a4d0a65`:** o papel REVIEWER (`agents/reviewer/AGENT.md:5`) e o confronto adversarial (`cli/templates/USEF_AGENTS.md`) eram só texto; nenhuma verificação cobrava revisão.
- **Decisões do usuário (2026-12-29):**
  - Revisa outra sessão, no papel REVIEWER, ou uma pessoa; o registro diz qual.
  - O registro tem autor, revisor diferente, veredito, o que foi conferido como `arquivo:linha` e a impressão digital do código e dos testes; qualquer mudança neles vence a revisão.
  - Bloqueia quando o commit mexe no código, nos testes ou na revisão do requisito; nos demais é `GAP`. No `audit full` reprova sempre.
  - Commit que só altera a matriz dá `GAP`: limite aceito.
  - Os 7 requisitos do USEF foram revisados por subagentes sem o contexto da sessão autora; só entra como aprovado o que eles aprovarem.
- Nova verificação `REVISAO_SEPARADA` no `gate` e a mesma regra no `audit test` (`tools/usef_review.py`, `tools/usef_bdd.py`). Sem dependência nova.
- **REQ-007: `APPROVED`** na quinta rodada; as quatro primeiras acharam defeitos reais em `tools/usef_review.py`, corrigidos com teste.
- **REQ-001 a REQ-006: `CHANGES_REQUESTED`**, por defeitos em geral anteriores a esta etapa. Laudos com `arquivo:linha`, entrada e efeito em `.usef/reviews/`.

## Resultado do piloto
Validador de CPF/CNPJ em `/home/adao/Dev/usef-piloto`: 15 testes, `audit full` 8/8. O gate bloqueou 3 de 5 mudanças ruins provocadas e 1 de 3 boas; deixou passar um cálculo errado e um teste enfraquecido como `CONFIRMED`. Números, limites e as 6 falhas anotadas estão no relatório.

## Pendências conhecidas (GAP)
- **Defeitos dos laudos em `.usef/reviews/REQ-001.md` a `REQ-006.md`:** nenhum foi corrigido. Os critérios marcados `[X]` nesses requisitos não valem como prova até a nova revisão.
- **Não use `usef handoff create` nem `usef init --refresh-context` neste repositório:** os dois apagam o `HANDOFF.md` preenchido, sem backup (reproduzido em pasta temporária).
- **Revisor separado:** a identidade de quem revisou é `NOT_VERIFIABLE`; uma LLM pode escrever a revisão sozinha. Esse risco (Spoofing) não tem linha própria nem aceite do usuário no modelo de ameaças. Demais limites em `.usef/requirements/REQ-007.md`, seção 3.
- As falhas 3 a 6 de `.usef/reports/PILOTO.md` não foram corrigidas; a 1 e a 2 foram, na Sprint 5, etapas 1 e 2.
- Nos Tiers 1 e 2, código errado sem teste que o prove ainda entra no commit, sinalizado como `GAP`; o gate não o distingue de uma refatoração correta.
- **REQ-005:** as quatro aprovações falsas e o caso do `audit_run.sh` foram corrigidos na Sprint 3, etapa 1, com testes. Limites que restam em `.usef/requirements/REQ-005.md`, seção 4.
- `audit deps` não examina `package.json` nem `requirements.txt` de subpastas.
- `audit deps` confere lockfile e integridade, não a reputação do pacote.
- **BDD:** o gate não prova que o teste verifica cada passo (`NOT_VERIFIABLE`). Formatos de pytest, vitest, jest, mocha, cargo e go são `INFERRED`: os executores não estavam instalados.
- **E2E:** o gate não prova que o teste usa a entrada real do produto (`NOT_VERIFIABLE`). O formato do Playwright é `INFERRED`: não estava instalado.
- **Modelo de ameaças:** o gate não prova que o controle cobre a ameaça, nem que `Não se aplica` e `Risco aceito pelo usuário` são verdadeiros (`NOT_VERIFIABLE`). Commit que quebra só um teste citado no modelo dá `GAP`, não bloqueio; o `audit full` reprova.
- **Tabela da RTM:** com cenário, E2E ou modelo de ameaças quebrado o `audit full` reprova, mas a linha do requisito na tabela continua `CONFIRMED`/`VERIFIED`, porque `cli/commands/audit-rtm.js` não consulta esse resultado.
- **SPEC-001 a 004:** o texto foi corrigido na etapa 2 para descrever o que a CLI faz; falta a revisão do usuário.
- O piloto `/home/adao/Dev/usef-piloto` e outros projetos com matriz vão reprovar no `audit full` até ligarem os cenários, citarem os E2E por nome, completarem o modelo de ameaças e registrarem a revisão separada.
- `python3 pillars/product/simulador_unit_economics.py --help` termina com erro do argparse; `usef product eval --help` trata `--help` como arquivo.
- `tests/integration/test_cli_integration.js` regrava `.usef/reports/sbom.json` do repositório a cada execução.
- `.usef/discovery/SOUL.md`, que a skill `usef-forward` manda ler, não existe neste repositório.
- **REQ-007:** limites em `.usef/requirements/REQ-007.md`, seção 3. Ordem entre teste e código é `GAP`; veracidade da fonte e da decisão do usuário é `NOT_VERIFIABLE`.
- **Viabilidade do próprio USEF:** os quatro filtros estão `NOT_VERIFIABLE` em `.usef/discovery/VIABILIDADE.md`. O usuário confirmou o `GO` na conversa da Sprint 3.
- A `main` não está protegida: o GitHub respondeu 403 (repositório privado exige plano Pro). Sem isso, o CI reprova mas não impede o merge.
- O hook não está instalado no próprio USEF: `usef compile . --install-hook`, só com autorização do usuário.
- O CI modelo para clientes (`templates/llmops/usef-gate.yml`) exige o segredo `USEF_TOKEN` com leitura do repositório `braganetx/usef`; nunca rodou no GitHub.
- CVEs não fazem parte de `audit full`, só de `audit_run.sh`.
- A evidência da RTM grava o SHA do último commit mesmo com mudanças ainda não commitadas; tratar na Sprint 4, depois da 5.
- `usef update` e `usef compile` substituem regras próprias do cliente nos seis arquivos de LLM (cópia em `.usef/backups/`).
- Skills e regras chamam `usef` pelo PATH: a CLI precisa estar instalada globalmente.
- `docs/USEF-FRAMEWORK-MESTRE-v2.md` cita 6 verificadores que não têm script.
- O CI no GitHub não foi executado com estas mudanças.
- `cli/commands/enforce.js`: remoção revisada e mantida por decisão do usuário.

## 🎯 PRÓXIMA TAREFA ATÔMICA
**Sprint 5, etapa 6 — Corrigir os defeitos do REQ-004.** Decidido pelo usuário em 2026-12-29: corrigir por requisito, uma etapa por conversa, antes das CVEs.

**Passos:**
1. Ler `.usef/reviews/REQ-004.md`, seção `Problemas` (12 itens), e reproduzir cada um em pasta temporária.
2. Começar pela perda de dados: `cli/utils/paths.js:86` (migração), `cli/commands/handoff.js:250` e `cli/commands/init.js:102` (HANDOFF apagado), `cli/commands/debugger.js:44` (bug sobrescrito); depois `cli/commands/debugger.js:143` (RESOLVIDO sem teste) e os demais.
3. Escrever o teste que falha antes de cada correção. Comportamento que dependa de escolha, como o teto de tokens do critério 3, é decisão do usuário.
4. Pedir nova revisão do REQ-004 a outra sessão, no papel REVIEWER. Se um arquivo ou teste coberto por outro requisito mudar, a revisão dele também vence: `cli/bin/usef`, por exemplo, está no REQ-007.

**Pronto quando:** os defeitos do laudo têm teste que falhava e passa, e outra sessão registra `APPROVED` para o REQ-004 (e refaz as revisões vencidas). O `gate` ainda pode mostrar `GAP` ou `FAIL` pelos requisitos que faltam.

## Plano das próximas sprints (uma por conversa; decidido pelo usuário em 2026-12-28)
- **Piloto curto:** concluído em 2026-12-28. O usuário decidiu em 2026-12-28 fazer a Sprint 5 antes da Sprint 4.
- **Sprint 5 — QA real (em andamento; etapas 1 a 5 concluídas, etapa 6 acima):** BDD executável, E2E, modelagem de ameaças e revisor separado. Pronto quando cenário quebrado reprova.
  - A modelagem de ameaças (OWASP Agentic Top 10) foi concluída na etapa 4.
  - Correções dos laudos, uma etapa por conversa (decidido pelo usuário em 2026-12-29): REQ-004 (perda de dados), REQ-005 e REQ-003 (aprovação falsa), depois REQ-001, REQ-002 e REQ-006. Cada um é revisado de novo ao final.
  - Depois, CVEs no `audit full`; sem acesso à base = `NOT_VERIFIABLE`.
  - Critério de entrega: deploy aprovado pelo usuário, volta à versão anterior testada, monitoramento, backup restaurado e LGPD quando houver dados pessoais.
- **Sprint 4 — Evidência assinada:** commit, comando, resultado e hash assinados no CI; handoff preenchido automaticamente. Pronto quando evidência ou handoff alterado é recusado.
  - A chave de assinatura fica só no CI, fora do alcance da LLM. A assinatura prova que nada foi alterado, não que o conteúdo é verdadeiro.
  - SLSA e SBOM: retirar "SLSA 3/4" da constituição, dos docs e da CLI enquanto não houver procedência assinada que comprove o nível; atualizar o CycloneDX (hoje 1.4), conferindo a versão vigente na fonte oficial.
- **Sprint 6 — Piloto completo:** um projeto novo e um já existente, com e sem USEF. Pronto quando há números de sucesso, custo e retrabalho.
- **Correção de texto, junto da próxima sprint que mexer em docs:** trocar "Zero Alucinação" por "nada avança sem prova executada" em `framework/patterns/PATTERN_AUTONOMOUS_SENTINEL_PIPELINE.md` e `templates/agents/PATTERN_AUTONOMOUS_SENTINEL_PIPELINE.md`.
- **Não acrescentar nada ao plano sem decisão do usuário.**
