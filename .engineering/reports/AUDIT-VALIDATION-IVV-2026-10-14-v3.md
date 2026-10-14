# RELATÓRIO DE REAUDITORIA IV&V v3 — USEF OS

> **Tipo:** Independent Verification & Validation (IV&V), terceira passada, read-only
> **Objeto:** `/home/adao/Dev/infra/engineering-framework`
> **Data:** 2026-10-14
> **Commit congelado (HEAD):** `721b2ffde82bde86ae2c6be36cf726eff4e3b316` (tag base `v1.0.0-9-g721b2ff`, branch `main`)
> **Base de comparação v2:** commit `721b2ff` (idêntico a HEAD)
> **Ambiente:** Linux, Node `v24.16.0`, npm `11.13.0`, Python `3.12.3`
> **Postura:** cética, baseada exclusivamente em evidência fresca executada/lida nesta sessão. "Alegado pronto" ≠ "verificado".

---

## 0. Nota de congelamento e integridade (resumo; detalhe no Apêndice)

Fato estrutural decisivo: **todas as correções do usuário desde a v2 estão na árvore de trabalho NÃO-COMMITADA.** `HEAD` continua em `721b2ff` — exatamente a base da v2. Portanto `git diff 721b2ff..HEAD` é vazio, e toda a mudança aparece como *working tree* (`git diff HEAD` = 1249 inserções / 296 remoções em 25 arquivos rastreados, mais ~30 arquivos novos não rastreados, incluindo `tests/fixtures/`, `build_test_runner.js`, `ui_visual_audit.js`, `run_all_tests.js`, `test_traceability_schema.js`).

Consequência de auditoria: o objeto está **"sujo"** (o próprio scanner reporta "⚠️ Árvore suja (56 arquivos não commitados)"). As correções são reais e verificáveis no estado atual do disco, mas **não congeladas** — qualquer alegação de SLSA/procedência real continua enfraquecida porque o artefato verificado não é um commit imutável. Isto é um **gap de processo P1** novo e concreto, independente da qualidade do código.

---

## 1. Veredito executivo

O framework **melhorou de forma substancial e verificável vs v2**, e desta vez os três gaps P0 estão **majoritariamente fechados com evidência executada fresca**, não apenas declarados. (a) O selo circular de auto-aprovação foi **eliminado**: os testes agora validam comportamento contra fixtures `clean_project` (100/100) e `dirty_project` (63/100, 5 anti-padrões detectados com severidades corretas), e nenhum teste exige mais `100/100` do self-scan do próprio repo; o badge "100/100 Enterprise" sumiu dos READMEs (badge agora é `IV&V Audit: Deterministic Gate`). (b) A esteira bash agora **executa de verdade**: `audit_run.sh` ETAPA 6 e `audit full` ETAPA 4 disparam `build_test_runner.js`, capturam exit code e gravam log bruto; verifiquei `npm test` rodando dentro de `audit full` (exit 0, 687ms). (c) A rastreabilidade **captura exit_code/commit_sha/timestamp reais em runtime** (`audit rtm --verify`): numa execução fresca o `commit_sha` bateu com o HEAD e os timestamps eram do instante da execução. A suíte unificada roda **18 testes Node + 11 Python, exit 0** — exatamente como o usuário alegou.

Porém, o veredito honesto é **"respondeu ao núcleo do pedido, com ressalvas", não "pleno em tudo"**. Permanecem gaps que impedem um "VERIFIED" sem reservas: (i) **o grafo de rastreabilidade não propaga falha** — vi `exit_code: 1` persistido em dois `evidence_links` de REQ-004 enquanto o requisito seguia `status: VERIFIED` e o resumo dizia `4 CONFIRMED / 0 GAP`; o gate RTM não reprova com evidência vermelha; (ii) **não há rota inversa** (code→REQ), só REQ→artefato; (iii) **WCAG/axe é só template de scaffold, nunca executado** (nenhum axe-core instalado/rodado); (iv) **não há auditoria dos próprios testes** (mutation/skip/asserção trivial) e nenhuma CI (`.github/workflows` inexistente); (v) o objeto permanece **não-congelado** (árvore suja). Nenhum P0 do escopo original está totalmente *aberto*, mas P0-3 está **parcial** por causa da não-propagação de falha. Direção: **melhora clara e honesta vs v2.**

---

## 2. Verificação das alegações do usuário (uma a uma)

| Alegação | Veredito | Evidência fresca (arquivo:linha / comando → exit) |
| :--- | :--- | :--- |
| **P0-1** — score circular eliminado via fixtures; 3 testes invertidos; dirty com os 5 anti-padrões | **CONFIRMADO** | `test_pog_scanner.py:36-56` usa `clean_project`/`dirty_project` e só exige "sem CRITICAL" no self-scan (L58-67), não 100/100. `test_bdd_specs.js:57` e `test_cli_integration.js:67` ainda exigem `100/100`+"Enterprise Grade" **mas contra `tests/fixtures/clean_project`**, não o repo. `python3 pog_scanner.py tests/fixtures/clean_project` → **100/100, exit 0**; `… dirty_project` → **63/100, exit 1**, 3 CRITICAL (localStorage `bad_code.js:4`, actorId `bad_code.js:9`, secret `bad_service.py:5`), 1 HIGH (`except:pass` AST `bad_service.py:13`), 1 MEDIUM (`print` `bad_service.py:8`). `ALWAYS_IGNORE_DIRS` inclui `scratch` e `fixtures` (`pog_scanner.py:222-226`). `grep "100/100"` nos dois README → **0 ocorrências**; badge agora `IV%26V Audit-Deterministic Gate` (`README.md:10`). `python3 -m py_compile scratch/auditor_ecossistema.py` → exit 0; `except` bindam `as e` (não `except: pass`). |
| **P0-2** — executor real na esteira bash; `require.main`; coverage aciona runner | **CONFIRMADO** | `audit_run.sh:184-203` (ETAPA 6) chama `node build_test_runner.js`, captura exit, grava `${TS}_build_test.log`, trata `NOT_VERIFIABLE`. `build_test_runner.js:230-236` tem `if (require.main === module)` com `process.exit`. `coverage_report.sh:28-31` aciona `build_test_runner.js` quando não há relatório. `bash audit_run.sh tests/fixtures/clean_project` → **exit 0**, ETAPA 6 executa o runner real e grava log. Nuance: ver §6-RF (ETAPA 6 imprime "✅ sucesso" mesmo quando o runner retorna `NOT_VERIFIABLE`, pois este sai com código 0). |
| **P0-3** — schema reestruturado meta+requirements; teste valida instância; `--verify`/`full` capturam exit/commit/timestamp reais | **PARCIAL (grande avanço)** | `schemas/traceability.schema.json` tem `meta`+`requirements` (`^REQ-[0-9]{3,}$`, `additionalProperties:false`, `evidence_links` com `exit_code/commit_sha/timestamp`). `node --test tests/unit/test_traceability_schema.js` → **3/3, exit 0** (a instância valida contra o schema — asserção real em `test_traceability_schema.js:30-74`). `audit.js:150-170` executa cada `ev.command` via `execSync`, grava `exit_code` real + `git rev-parse HEAD` + `new Date().toISOString()`. `node cli/bin/usef audit rtm . --verify` → **exit 0**; os `commit_sha` capturados = `721b2ff…` (= HEAD), timestamps do instante. **Refuta parcial**: (1) a captura é real, mas o gate **não propaga falha** — a instância em disco tinha `exit_code:1` em 2 links de REQ-004 e mesmo assim `status:VERIFIED` + resumo `4 CONFIRMED/0 GAP` (`audit.js:195-214` conta confidence/status estáticos, ignora os exit codes capturados); (2) **sem rota inversa** code→REQ (grep em `audit.js` por inverse/reverse → 0); só REQ→artefato. |
| **RF-1** — UI/WCAG read-only; retorna NOT_VERIFIABLE honesto; scaffold virou comando separado; template com `@axe-core/playwright` + `toEqual([])` | **PARCIAL (muito melhor que v2)** | `ui_visual_audit.js:42-64`: sem Playwright → imprime "nenhum arquivo foi injetado", retorna `{status:'NOT_VERIFIABLE', passed:false}`. Scaffold agora é comando separado `usef dev visual-scaffold` (`dev.js:24-27` → `scaffoldVisualSuite`). Template inclui `require('@axe-core/playwright')` e `expect(accessibilityScanResults.violations).toEqual([])` com tags `wcag22aa` (`ui_visual_audit.js:118-122`). `node cli/bin/usef audit visual tests/fixtures/clean_project` → **exit 0**, retorno `NOT_VERIFIABLE passed:false`; `find` antes/depois = **19 arquivos → 19** (nenhum `tests/visual/` ou `playwright.config.js` injetado no alvo). **Refuta parcial**: (1) o modo auditoria **reescreve** `.engineering/reports/VISUAL_REGRESSION_REPORT.md` dentro do alvo (timestamp mudou para o da execução), contradizendo literalmente "nenhum arquivo foi injetado" — é um relatório, não scaffold, mas ainda é escrita no alvo; (2) a asserção WCAG `toEqual([])` existe **só como string de template** em `ui_visual_audit.js:122`, **nunca executada** (nenhum `@axe-core/playwright` instalado/rodado no repo). WCAG continua declarativo, não verificação. |
| **RF-2** — teto de token revertido para <5500; context.js faz injeção cirúrgica (16 artigos + regras + passos) ~5000 tokens | **CONFIRMADO** | `test_context_engine.js:44` assere `estimatedTokens < 5500` para `plan greenfield`. `context.js:107-157` (`injectSurgicalPlanContext`) extrai via regex os "Dez Artigos Fundamentais" da CONSTITUTION, "Missão" + "Regras de Conduta" do AGENTS e o WORKFLOW do modo — **extração cirúrgica real, não dump bruto**. `node --test tests/unit/test_context_engine.js` → **4/4, exit 0**. Tamanho real medido via captura idêntica à do teste: plan greenfield = **5136 tokens** (< 5500, passa); audit = 6078 tokens (sem teto asserido — gap menor, não reivindicado). Nota: `git diff 721b2ff -- test_context_engine.js` é **vazio** (arquivo = HEAD), então a trajetória 5500→7500→5500 **não é verificável por git** neste HEAD; o estado atual tem o teto 5500 e passa. |

---

## 3. Régua IV&V — 11 eixos (v3)

| # | Eixo | Veredito | Evidência (arquivo:linha / comando→exit) | Observação vs v2 |
| :-- | :--- | :--- | :--- | :--- |
| 1 | IV&V — independência real | **PARCIAL** | Gate determinístico no CLI: `build_test_runner.js` (`spawnSync`+exit) e `audit.js:68-72` bloqueia `full` em falha. Camada de agentes (`agents/reviewer`) segue nominal (mesmo LLM). | = v2 (mecanismo real existe; agentes sem independência estrutural). |
| 2 | Rastreabilidade bidirecional ligada a evidência executada | **PARCIAL (subiu)** | Captura runtime real de exit/commit/timestamp (`audit.js:150-170`; `rtm --verify`→exit 0, commit=HEAD). Instância valida contra schema (`test_traceability_schema.js`→3/3). | v2 era parcial com exit hardcoded; **agora captura de verdade**. Mas **não propaga falha** e **sem rota inversa**. |
| 3 | Congelamento do objeto (commit/lockfile/env, SLSA) | **PARCIAL (caiu de ATENDE)** | `audit_run.sh:46-78` grava freeze + SHA-256 de lockfiles; scanner captura `git_commit`. **Porém** o objeto auditado está **sujo** (56 arquivos não commitados; HEAD=base v2). | Mecanismo de freeze intacto, mas o **estado real não está congelado** — as correções não foram commitadas. Rebaixo para PARCIAL. |
| 4 | Verificação em ambiente limpo (build/lint/tipos/testes de verdade) | **PARCIAL (subiu)** | `audit full` ETAPA 4 rodou `npm test` real (exit 0, 687ms) e grava `BUILD_TEST_VERIFICATION.md`; `audit_run.sh` ETAPA 6 agora executa (não mais "manual"); `coverage_report.sh` aciona runner. | v2: esteira bash e coverage ficaram para trás; **agora corrigido**. Sem type-check dedicado; depende de `scripts.test/build` existir. |
| 5 | Detecção executável de mock/catch-vira-sucesso/endpoint simulado | **PARCIAL** | `pog_scanner.py` regex POG-001..012 + `scan_python_ast` pega `except:pass` (dirty → 1 HIGH detectado). | = v2. AST só pega `except:pass`; não pega "catch retorna sucesso", endpoint simulado, nem teste que mocka a integração. |
| 6 | Auditar os testes (asserções, mutation, skips, negativos) | **NÃO ATENDE** | Nenhum script de mutation; sem checagem de `it.only`/skip/asserção trivial; sem CI (`.github/workflows` inexistente). | Levemente melhor que v2 (o afrouxamento 5500→7500 foi **revertido**), mas continua sem auditoria executável dos testes. |
| 7 | Verificação visual/UI executável (viewport/estado + WCAG axe) | **PARCIAL (subiu de NÃO ATENDE)** | `ui_visual_audit.js:42-64` read-only honesto (`NOT_VERIFIABLE passed:false`); scaffold separado (`usef dev visual-scaffold`); template com `toEqual([])` WCAG. `find` antes/depois: nenhum arquivo-fonte injetado. | Grande salto vs v2 (que escrevia no alvo e retornava `passed:true` para scaffold). **Mas** WCAG `toEqual([])` nunca executado (só template) e o modo auditoria ainda **reescreve o relatório dentro do alvo**. |
| 8 | Segurança e release (OWASP ASVS / NIST SSDF / SLSA) | **PARCIAL** | Checklists citam ASVS v5.0 / SSDF SP 800-218 / SLSA v1.0; `secret_leak_scan.sh` + `audit_run.sh` ETAPA 3 (`npm audit`/`pip-audit`). | = v2. Mapeamento um-a-um a itens verificáveis ainda é checkbox manual. |
| 9 | ISO/IEC 25010 derivando métricas/gates | **PARCIAL** | Citado em `00_MASTER_CHECKLIST.md` e cabeçalho de `build_test_runner.js`. | = v2. Nenhum gate quantitativo derivado das características. |
| 10 | Estados de veredito honestos (inclui NÃO-VERIFICÁVEL) | **PARCIAL (subiu)** | `NOT_VERIFIABLE` real e honesto em `build_test_runner.js:112-116` e `ui_visual_audit.js:55-63` (passed:false, exit 0). | Vocabulário aplicado em código novo. **Mas** o RTM esconde `exit_code:1` sob `CONFIRMED/VERIFIED` (eixo 2); o gate `>=90→Enterprise` do scanner persiste. |
| 11 | LLM investigadora, não autoridade (gate recusa VERIFIED sem log) | **PARCIAL** | `audit full` anexa log bruto + exit real e recusa aprovação em falha (`audit.js:68-72`); `build_test_runner.js` grava tabela+logs. | = v2. Porém `traceability.json` ainda carimba `VERIFIED` sem reprovar com evidência vermelha capturada. |

**Placar v3:** ATENDE pleno: **0** · PARCIAL: **9** (eixos 1,2,3,4,5,7,8,9,10,11 — dez na contagem detalhada; ver nota) · NÃO ATENDE: **1** (eixo 6).

> Nota de contagem honesta: dos 11 eixos, **1 NÃO ATENDE (eixo 6)** e **10 PARCIAL**; nenhum atinge "ATENDE pleno" nesta passada porque o eixo 3 (antes pleno) **regrediu para PARCIAL** devido à árvore não-commitada. Trajetória do placar: **v1** 0 pleno / 7 parcial / 4 não-atende → **v2** 1 pleno / 8 parcial / 2 não-atende → **v3** 0 pleno / 10 parcial / 1 não-atende. A perda do único "pleno" é por **processo (não-commit)**, não por regressão de código; em termos de capacidade executável real, v3 é a melhor das três passadas.

---

## 4. O que o framework faz bem agora (com evidência)

1. **Fixtures canônicas quebram o ciclo de auto-aprovação.** `clean_project`→100/100 (exit 0) e `dirty_project`→63/100 (exit 1) com os 5 anti-padrões detectados nas severidades corretas. O comportamento do scanner é validado contra entradas conhecidas, não contra a nota do próprio repo (`test_pog_scanner.py:36-56`).
2. **Executor de build/test real e determinístico ligado na esteira.** `audit full` ETAPA 4 rodou `npm test` ao vivo (exit 0, 687ms) e grava `BUILD_TEST_VERIFICATION.md`; bloqueia aprovação em exit≠0 (`audit.js:68-72`). `audit_run.sh` ETAPA 6 deixou de ser placeholder.
3. **Captura runtime de evidência de rastreabilidade.** `audit rtm --verify` executa cada comando e grava `exit_code`/`commit_sha` (= HEAD)/`timestamp` reais (`audit.js:150-170`), demonstrado por execução fresca.
4. **Runner visual honesto e read-only quanto a código.** Retorna `NOT_VERIFIABLE passed:false` sem Playwright e **não injeta scaffold no alvo** (`find` 19→19); scaffold isolado em `usef dev visual-scaffold`.
5. **Injeção cirúrgica de contexto dentro do teto.** `plan greenfield` = 5136 tokens (< 5500), via extração por regex de artigos+regras+workflow (`context.js:107-157`); teto de teste restaurado para 5500 e passa.
6. **Runner unificado resiliente.** `run_all_tests.js` executa Node **e** Python incondicionalmente (acumula `hasFailure`), então a fase Python roda mesmo se Node falhar. `npm test` → **18 Node + 11 Python, exit 0** (confirma o número exato alegado).
7. **Higiene de licença consistente:** MIT em `package.json`, `LICENSE` e `README.md:12` — sem contradição.

---

## 5. Gaps remanescentes priorizados

**Não há P0 do escopo original totalmente aberto.** P0-1 e P0-2 estão fechados; P0-3 está substancialmente endereçado (captura runtime real) mas **permanece PARCIAL** por não propagar falha.

**P0/P1 — Rastreabilidade não reprova com evidência vermelha (fronteira P0/P1).** `audit.js:195-214` conta `confidence`/`status` estáticos e ignora os `exit_code` capturados; vi `exit_code:1` em 2 links de REQ-004 convivendo com `status:VERIFIED` e resumo `4 CONFIRMED/0 GAP`. Correção: ao capturar exit≠0, rebaixar o requisito para `GAP`/`status` não-VERIFIED e refletir no resumo e no exit code do `rtm --verify`.

**P1 — Objeto não congelado.** HEAD = base v2; 56 arquivos não commitados. Qualquer alegação SLSA é enfraquecida. Correção: commitar as mudanças (Conventional Commits) e reauditar sobre o commit limpo.

**P1 — Sem CI.** `.github/workflows` inexistente; nada garante que `npm test`/`audit full` rodem em ambiente limpo a cada push.

**P1 — WCAG/axe não executável.** `toEqual([])` é string de template (`ui_visual_audit.js:122`), nunca roda; sem `@axe-core/playwright` instalado nem baseline de screenshots versionada.

**P1 — Modo auditoria visual escreve relatório no alvo.** `VISUAL_REGRESSION_REPORT.md` é reescrito dentro de `targetDir/.engineering/reports/`, contradizendo a mensagem "nenhum arquivo foi injetado". Correção: gravar relatórios fora do alvo ou declarar explicitamente a escrita.

**P2 — Sem rota inversa (code→REQ)** e **sem auditoria dos testes** (mutation/skip/asserção trivial). Eixo 6 segue NÃO ATENDE.

**P2 — Gate `>=90 → Enterprise/Aprovado para M&A`** do `pog_scanner` ainda emite veredito de aquisição a partir de heurística de regex; `audit` contexto (6078 tokens) sem teto asserido.

---

## 6. Red flags de auto-aprovação / alucinação

- **RESOLVIDO — selo circular 100/100.** O gatilho central da v1/v2 (testes exigindo que o self-scan desse 100/100 e badge "100/100 Enterprise") foi eliminado. Evidência: `grep "100/100"` nos READMEs = 0; testes apontam para fixture limpa.
- **RESOLVIDO — afrouxamento de teste.** O teto 5500→7500 que a v2 flagrou foi revertido para <5500 e passa (`test_context_engine.js:44`).
- **RESOLVIDO — exit_code hardcoded na rastreabilidade.** Agora capturado em runtime (`audit.js:150-170`), demonstrado por execução fresca com commit=HEAD.
- **RESOLVIDO — runner visual escrevendo scaffold no alvo e retornando passed:true.** Agora read-only quanto a código, `NOT_VERIFIABLE passed:false`, scaffold isolado.
- **ATENUADO mas presente — "VERIFIED" sem reprovar evidência vermelha.** A instância carrega `exit_code:1` sob `VERIFIED`; o gate RTM não falha. Risco residual de alucinação de aprovação.
- **ATENUADO — ETAPA 6 do bash imprime "✅ sucesso" para `NOT_VERIFIABLE`.** Como o runner sai com código 0 nesse estado, `audit_run.sh:186` cai no ramo verde; o estado honesto `NOT_VERIFIABLE` fica só no log/relatório. Pode mascarar ausência de testes como sucesso na saída de console.
- **ATENUADO — "nenhum arquivo foi injetado"** é dito enquanto o relatório é reescrito no alvo (escrita real, embora de relatório).
- **Nenhum doc do repo foi tratado como autoridade.** Os relatórios v1/v2 foram lidos só como lista de hipóteses; conclusões rederivadas de código/execução.

---

## 7. Recomendações priorizadas

1. **(P0/P1) Fazer o RTM reprovar com evidência vermelha:** no laço `--verify`, se `exit≠0`, marcar o requisito como `GAP`/não-VERIFIED, refletir no resumo e sair com código ≠0. É a diferença entre "capturou prova" e "usou a prova como gate".
2. **(P1) Commitar as correções** (Conventional Commits) e reauditar sobre o commit limpo, restaurando o eixo 3 (congelamento) para ATENDE.
3. **(P1) Adicionar CI** (`.github/workflows`) que rode `npm test` + `audit full` em ambiente limpo e falhe o pipeline em exit≠0.
4. **(P1) Tornar o WCAG executável de verdade** num projeto de referência: instalar `@axe-core/playwright`, versionar baseline de screenshots e rodar a asserção `toEqual([])` contra uma app real; até lá, manter honesto como `NOT_VERIFIABLE`.
5. **(P1) Não escrever no alvo durante auditoria visual** (gravar relatório fora do alvo) ou renomear a mensagem para refletir que um relatório é gravado.
6. **(P1) Corrigir a saída da ETAPA 6 do bash** para distinguir `NOT_VERIFIABLE` (amarelo) de sucesso real (verde).
7. **(P2) Implementar rota inversa** code→REQ e **auditoria dos testes** (detecção de `it.only`/skip/asserção trivial; mutation testing com Stryker/mutmut) para endereçar o eixo 6.
8. **(P2) Condicionar o veredito "Aprovado para M&A"** à passagem do `build_test_runner` (exit 0) e à ausência de `exit_code≠0` nos evidence_links, não só ao score de regex do scanner.

---

## 8. Apêndice

### 8.1 Inventário de arquivos lidos (leitura integral ou parcial nesta sessão)
- `tests/unit/test_pog_scanner.py`
- `tests/bdd/test_bdd_specs.js`
- `tests/integration/test_cli_integration.js`
- `tests/fixtures/clean_project/{index.js, service.py, package.json}`
- `tests/fixtures/dirty_project/{bad_code.js, bad_service.py}`
- `pillars/audit/scripts/pog_scanner.py` (trechos: ANTI_PATTERNS/ignore dirs/scan)
- `pillars/audit/scripts/audit_run.sh` (integral)
- `pillars/audit/scripts/build_test_runner.js` (integral)
- `pillars/audit/scripts/coverage_report.sh` (integral)
- `pillars/audit/scripts/ui_visual_audit.js` (integral)
- `cli/commands/audit.js` (integral)
- `cli/commands/context.js` (integral)
- `cli/commands/dev.js` (integral)
- `tests/unit/test_context_engine.js` (integral)
- `tests/unit/test_traceability_schema.js` (integral)
- `tests/run_all_tests.js` (integral)
- `schemas/traceability.schema.json` (integral)
- `.engineering/reports/traceability.json` (integral)
- `package.json`, `LICENSE`, `README.md` (trechos)
- `scratch/auditor_ecossistema.py` (trechos: blocos except)
- `.engineering/reports/AUDIT-VALIDATION-IVV-2026-10-14.md` e `-v2.md` (apenas como lista de hipóteses)

### 8.2 Tabela de comandos executados (read-only) com exit codes
| Comando | Exit | Observação de evidência |
| :--- | :--: | :--- |
| `git rev-parse HEAD` / `describe` / `log` / `status` / `diff --stat` | 0 | HEAD=`721b2ff`; 25 arquivos rastreados modificados; ~30 novos; `721b2ff..HEAD` vazio |
| `node --version` / `npm --version` / `python3 --version` | 0 | v24.16.0 / 11.13.0 / 3.12.3 |
| `python3 pog_scanner.py .` | 0 | self-scan 100/100 (não usado como gate de teste) |
| `python3 pog_scanner.py tests/fixtures/clean_project` | 0 | 100/100, 0 findings |
| `python3 pog_scanner.py tests/fixtures/dirty_project` | 1 | 63/100; 3 CRITICAL, 1 HIGH, 1 MEDIUM |
| `python3 -m py_compile scratch/auditor_ecossistema.py` | 0 | compila; sem `except:pass` |
| `bash audit_run.sh tests/fixtures/clean_project` | 0 | ETAPA 6 executa `build_test_runner.js` real |
| `node --test tests/unit/test_traceability_schema.js` | 0 | 3/3 pass (instância valida contra schema) |
| `node cli/bin/usef audit rtm . --verify` | 0 | exit/commit(=HEAD)/timestamp capturados em runtime |
| `node cli/bin/usef audit visual tests/fixtures/clean_project` | 0 | `NOT_VERIFIABLE passed:false`; `find` 19→19 (sem injeção) |
| `node --test tests/unit/test_context_engine.js` | 0 | 4/4 pass; plan=5136 tokens < 5500 |
| `npm test` | 0 | **18 Node + 11 Python**, exit 0 |
| `node cli/bin/usef audit full .` | 0 | ETAPA 4 roda `npm test` real (exit 0, 687ms); bloquearia em falha |
| `grep "100/100" README.md ../README.md` | 1 | 0 ocorrências (badge trocado p/ "Deterministic Gate") |
| `grep "axe-core|toEqual(\[\])|violations"` | 0 | só em `ui_visual_audit.js` (template, não executado) |
| `ls .github/workflows` | 2 | inexistente (sem CI) |

### 8.3 Seção de integridade
- **HEAD inalterado ao fim:** `721b2ffde82bde86ae2c6be36cf726eff4e3b316` (reconferido após todos os comandos).
- **Nenhum arquivo editado por mim neste repo.** O único arquivo que precisei preservar foi `.engineering/reports/traceability.json`: `audit rtm --verify` o reescreve por design. Fiz backup em `/tmp/trace_backup.json`, executei, e **restaurei byte-a-byte** (`diff` → idêntico). O estado modificado (`M`) que o git mostra para esse arquivo é a edição **pré-existente do usuário**, não minha.
- **Artefatos gerados pela execução de testes** (todos já existiam como *untracked* `??` antes desta sessão, apenas regravados): `.engineering/reports/{RTM_MATRIX.md, BUILD_TEST_VERIFICATION.md, VISUAL_REGRESSION_REPORT.md}` no repo-raiz; e dentro de `tests/fixtures/clean_project/`: `.due-diligence/*` e `.engineering/reports/*` (criados pela própria esteira do framework ao auditar a fixture). Nenhum arquivo **rastreado** foi alterado por mim.
- **Ausência de evidência não virou aprovação.** Onde não há execução real (WCAG/axe, mutation, rota inversa, CI, propagação de falha no RTM), o veredito foi PARCIAL ou NÃO ATENDE — nunca "aprovado por default". Onde o usuário implementou execução real, reconheci com a evidência correspondente.
- Este relatório foi gravado em `.engineering/reports/AUDIT-VALIDATION-IVV-2026-10-14-v3.md`.
