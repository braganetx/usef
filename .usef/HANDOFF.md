# 🔄 USEF HANDOFF — Passagem de Bastão de Sprint

> **Projeto:** usef
> **Data:** 2026-12-31
> **Tarefa concluída:** Sprint 4, etapa 2 — Preenchimento automático idempotente do `HANDOFF.md` no fluxo assinado do CI
> **Commit de base:** `9c7c2f3` (main). Alterações locais não commitadas (aguardando autorização do usuário para commit/push).
> **Status do gate:** `usef gate . --tier 1 --staged` fechou `MRP Final: CONFIRMED (14/14)` com todos os 7 requisitos (`REQ-001` a `REQ-007`) `APPROVED` e em dia.

## Objetivo e regras fixas
**Objetivo:** o USEF assume o papel de uma equipe de software e obriga qualquer LLM a seguir engenharia de software do começo ao fim: escopo, viabilidade, arquitetura e padrões adequados a cada projeto, sprints, TDD/BDD/DDD, código, testes, E2E, QA, segurança, documentação e entrega. Cada sprint roda em uma conversa nova, a partir deste handoff, sem aprovação falsa.

- Edite somente `/home/adao/Dev/usef/`; `/home/adao/Dev/sandbox/usef/` guarda cópias antigas.
- Não crie novos papéis, artigos ou comandos.
- Commit, push e mudanças no GitHub só com autorização do usuário.

## Evidência
| Comando | Resultado |
|---|---|
| `python3 -m unittest tests/unit/test_signed_evidence.py` | exit 1 (RED antes de `update_handoff_evidence`), depois exit 0: 6/6 aprovados |
| `node --test --test-name-pattern="HANDOFF.md de forma idempotente" tests/integration/test_honest_gates.js` | exit 1 (RED), depois exit 0: 1/1 aprovado |
| `env -u http_proxy -u HTTP_PROXY -u https_proxy -u HTTPS_PROXY npm test` | exit 0: 386 testes Node.js + 40 testes Python (426/426 aprovados) |
| `env -u http_proxy -u HTTP_PROXY -u https_proxy -u HTTPS_PROXY ./cli/bin/usef gate . --tier 1 --staged` | exit 0: `MRP Final: CONFIRMED (14/14)` |
| Revisões independentes (`ROLE-REVIEWER` `5193faeb-8058-4b12-b78e-24e3119b4afd`, `7b5f2864-0c30-4bd8-87cd-ca75f380c28d`) | `REQ-005` (`c16fbbb12a7a`), `REQ-007` (`805e8c701c55`): `APPROVED` |

## Resultado desta etapa
- `tools/usef_evidence.py:38-120,232,250`: adicionados `_format_evidence_block` e `update_handoff_evidence` usando marcadores `<!-- USEF:EVIDENCE:START -->` / `<!-- USEF:EVIDENCE:END -->` para atualizar `## Evidência` em `HANDOFF.md` de forma idempotente preservando seções manuais (`Objetivo`, `Pendências`, `Plano`); `sign_evidence` ganhou `update_handoff: bool = False` (validando `USEF_EVIDENCE_SIGNING_KEY` antes de alterar `HANDOFF.md` e assinando o hash do `HANDOFF.md` atualizado) e a CLI `sign` ganhou `--update-handoff`.
- `tools/usef_audit.py:221`: `--sign-evidence` passou a acionar `usef_evidence.sign_evidence(..., update_handoff=True)` após aprovação do gate.
- `tests/unit/test_signed_evidence.py:108-200` e `tests/integration/test_honest_gates.js:660-695`: adicionados 2 testes unitários e 1 teste de integração cobrindo atualização automática idempotente do `HANDOFF.md`, preservação de seções manuais, recusa sem chave sem alterar `HANDOFF.md` e verificação conjunta com `signed-evidence.json`.
- `.usef/reviews/REQ-005.md` e `.usef/reviews/REQ-007.md`: revisões independentes atualizadas e aprovadas (`c16fbbb12a7a` e `805e8c701c55`); todos os 7 requisitos estão `APPROVED` e em dia.

## Resultado do piloto
Validador de CPF/CNPJ em `/home/adao/Dev/usef-piloto`: 15 testes, `audit full` 8/8. O gate bloqueou 3 de 5 mudanças ruins provocadas e 1 de 3 boas; deixou passar um cálculo errado e um teste enfraquecido como `CONFIRMED`. Números, limites e as 6 falhas anotadas estão no relatório.

## Pendências conhecidas (GAP)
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
- A evidência da RTM grava o SHA do último commit mesmo com mudanças ainda não commitadas; tratar na Sprint 4.
- `usef update` e `usef compile` substituem regras próprias do cliente nos seis arquivos de LLM (cópia em `.usef/backups/`).
- Skills e regras chamam `usef` pelo PATH: a CLI precisa estar instalada globalmente.
- `docs/USEF-FRAMEWORK-MESTRE-v2.md` cita 6 verificadores que não têm script.
- O CI no GitHub não foi executado com estas mudanças.
- `cli/commands/enforce.js`: remoção revisada e mantida por decisão do usuário.

## 🎯 PRÓXIMA TAREFA ATÔMICA
**Commit/push das Sprints 5 e 4 (com autorização do usuário) e Sprint 6, etapa 1 — Piloto completo (projeto novo e projeto existente, com e sem USEF).**

**Passos:**
1. Solicitar autorização do usuário para commit/push das alterações pendentes da Sprint 5 e Sprint 4 (`etapas 1 e 2`).
2. Executar o piloto completo da Sprint 6 comparando um projeto novo e um já existente, com e sem USEF, registrando números de sucesso, custo e retrabalho.
3. Fechar com `usef gate . --tier 1 --staged` (`CONFIRMED`).

**Pronto quando:** há números medidos de sucesso, custo e retrabalho registrados para o piloto completo (com e sem USEF).

## Plano das próximas sprints (uma por conversa; decidido pelo usuário em 2026-12-28)
- **Piloto curto:** concluído em 2026-12-28. O usuário decidiu em 2026-12-28 fazer a Sprint 5 antes da Sprint 4.
- **Sprint 5 — QA real (etapas 1 a 12 concluídas; pendente apenas commit/push e critério de entrega com o usuário):** BDD executável, E2E, modelagem de ameaças, revisor separado e CVEs no `audit full`.
  - A modelagem de ameaças (OWASP Agentic Top 10) foi concluída na etapa 4.
  - Correções dos laudos (REQ-004, REQ-005, REQ-003, REQ-001, REQ-002 e REQ-006): todas concluídas e aprovadas por revisão independente.
  - CVEs no `audit full`: concluído na etapa 12 (sem acesso à base = `NOT_VERIFIABLE`).
  - Critério de entrega: deploy aprovado pelo usuário, volta à versão anterior testada, monitoramento, backup restaurado e LGPD quando houver dados pessoais.
- **Sprint 4 — Evidência assinada:** commit, comando, resultado e hash assinados no CI; handoff preenchido automaticamente. Pronto quando evidência ou handoff alterado é recusado.
  - A chave de assinatura fica só no CI, fora do alcance da LLM. A assinatura prova que nada foi alterado, não que o conteúdo é verdadeiro.
  - SLSA e SBOM: retirar "SLSA 3/4" da constituição, dos docs e da CLI enquanto não houver procedência assinada que comprove o nível; atualizar o CycloneDX (hoje 1.4), conferindo a versão vigente na fonte oficial.
- **Sprint 6 — Piloto completo:** um projeto novo e um já existente, com e sem USEF. Pronto quando há números de sucesso, custo e retrabalho.
- **Correção de texto, junto da próxima sprint que mexer em docs:** trocar "Zero Alucinação" por "nada avança sem prova executada" em `framework/patterns/PATTERN_AUTONOMOUS_SENTINEL_PIPELINE.md` e `templates/agents/PATTERN_AUTONOMOUS_SENTINEL_PIPELINE.md`.
- **Não acrescentar nada ao plano sem decisão do usuário.**
