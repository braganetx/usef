# REAUDITORIA DE VALIDAÇÃO IV&V (v2) — Framework USEF OS

> **Tipo:** Verificação & Validação Independente, read-only. Nenhum arquivo do repositório foi editado por mim (ver §8 Integridade).
> **Objeto auditado:** `/home/adao/Dev/infra/engineering-framework` (subtree do monorepo git `/home/adao/Dev/infra`).
> **Commit HEAD:** `721b2ffde82bde86ae2c6be36cf726eff4e3b316` — **o MESMO commit da auditoria anterior**. `git describe` = `v1.0.0-9-g721b2ff`.
> **Natureza dos "ajustes" do usuário:** NÃO foram commitados. São **mudanças locais não-commitadas** na árvore de trabalho: 20 arquivos rastreados modificados (`git diff --stat`: 954 inserções / 182 deleções) + 48 arquivos novos não-rastreados.
> **Ambiente:** Node v24.16.0, npm 11.13.0, Python 3.12.3, git 2.43.0, Linux. Sem `node_modules` (CLI usa stdlib; `jsonschema` do Python ausente — ver §8).
> **Data:** 2026-10-14 (reauditoria v2, derivada do zero).

Esta reauditoria foi conduzida como auditoria **do zero**. O relatório anterior (`AUDIT-VALIDATION-IVV-2026-10-14.md`) foi usado apenas como lista de hipóteses a confirmar/refutar com evidência nova (arquivo+linha, comando+exit code). Onde a evidência fresca contradiz o relatório antigo, a evidência fresca prevalece — e isso ocorreu em pelo menos um ponto material (a referência arXiv; ver §2 e §6).

---

## 1. Veredito Executivo

O USEF OS **melhorou de forma real e mensurável** em relação ao estado auditado antes, e a melhoria **não é só textual**: foi adicionado um executor determinístico de verdade (`build_test_runner.js`) que detecta o toolchain do alvo, roda build/lint/testes via `spawnSync` e grava stdout/stderr brutos + exit code em `BUILD_TEST_VERIFICATION.md`. Isso ataca o gap mais grave da auditoria anterior (nenhuma execução real de testes). O protocolo epistêmico ganhou o quarto estado `NOT_VERIFIABLE` com uma "Regra de Ouro" que **proíbe** converter não-verificável em "Aprovado" (Constituição §3; AGENTS.md §4), o schema de rastreabilidade ganhou `evidence_links[]` com `{command, exit_code, commit_sha, timestamp}`, a contradição de licença (Apache vs MIT) foi **reconciliada para MIT**, o `npm test` foi substituído por um runner unificado que **não mascara mais a fase Python**, e o teste de token-budget que falhava agora passa.

Porém, o veredito honesto é **PARCIAL, não "respondido"**: (a) o selo circular de auto-aprovação **ainda existe no código** — três testes continuam a EXIGIR que o self-scan dê `100/100` (`test_pog_scanner.py:40`, `test_bdd_specs.js:57`, `test_cli_integration.js:61`), e o badge "Audit Grade 100/100 Enterprise" permanece no README; (b) ironicamente, com a árvore suja esses três testes agora **FALHAM** (self-score caiu para **68/100** por causa do novo `scratch/auditor_ecossistema.py`), de modo que **`npm test` termina com exit code 1** — o framework não passa na própria suíte neste exato estado; (c) a verificação visual/UI continua **sem axe/WCAG executável** e o runner visual **escreve arquivos no alvo** (não é read-only) e retorna `passed:true` para um mero scaffold; (d) a independência IV&V no nível dos *agentes* segue nominal (mesmo LLM "revisor"); (e) o schema de rastreabilidade é **incoerente com a própria instância** (a instância não valida contra o schema).

**Em uma frase:** o USEF deixou de ser "só constituição e checklist" e passou a ter uma espinha dorsal de verificação executável genuína (`build_test_runner.js`), mas ainda carrega artefatos de auto-aprovação circular (os testes que fixam 100/100 e o badge), uma camada visual/WCAG que promete mais do que executa, e um teste visual que viola a própria regra read-only. Melhorou de "a IA leu e achou bom" para "a IA executa parte e narra o resto" — a meio caminho da régua.

**Grau de melhoria vs 721b2ff (base):** material em 3 dos 4 gaps P0 (execução, estado NOT_VERIFIABLE, procedência/freeze) e em higiene (licença, runner unificado). Ainda aberto: o score circular, a UI/WCAG executável, e a independência de mecanismo nos agentes.

---

## 2. DELTA desde a Auditoria Anterior

### 2.1 O que o usuário mudou (evidência: `git diff --stat` da árvore de trabalho; HEAD inalterado = `721b2ff`)

Nenhum commit novo (`git log --oneline 721b2ff..HEAD` vazio). Tudo é working-tree. Arquivos rastreados modificados (20):

| Arquivo | Natureza da mudança (evidência) |
|---|---|
| `cli/commands/audit.js` | +194/−? linhas; novos subcomandos `test`/`tests`, `visual`/`ui`; `full` agora tem **5 etapas** incluindo `runBuildAndTestVerification` (ETAPA 4) e bloqueia aprovação se os testes falham (`audit.js` L58-70). |
| `pillars/audit/scripts/build_test_runner.js` | **NOVO** (untracked) — executor real de build/lint/test. |
| `pillars/audit/scripts/ui_visual_audit.js` | **NOVO** (untracked) — runner visual Playwright/scaffold. |
| `pillars/audit/scripts/pog_scanner.py` | +165 linhas; `capture_audit_freeze_metadata()` (commit/branch/dirty/lockfile SHA-256), `scan_python_ast()` (detecta `except: pass`), estado `NOT_VERIFIABLE` quando `files_scanned==0` (`pog_scanner.py` generate_report). |
| `pillars/audit/scripts/audit_run.sh` | +37 linhas; **ETAPA 0** nova de Commit & Environment Freeze (SLSA). **ETAPA 6 continua imprimindo "Execute manualmente"** (audit_run.sh, bloco `[6/6]`). |
| `schemas/traceability.schema.json` | +18 linhas; `confidence` ganhou `NOT_VERIFIABLE`; adicionado `evidence_links[]` com `{type, path, line, command, exit_code, commit_sha, timestamp}`. |
| `.engineering/reports/traceability.json` | instância ganhou `evidence_links` com `command`+`exit_code` (porém valores hardcoded `0`, não capturados em execução). |
| `CONSTITUTION.md` | §3 reescrito: três → **quatro estados** (`NOT_VERIFIABLE` + "Regra de Ouro IV&V: proibido converter em Aprovado"). |
| `AGENTS.md` | §4 reescrito: idem quatro estados. |
| `tests/unit/test_context_engine.js` | teto de token `5500 → 7500` (L43). Teste passa agora **por afrouxamento do limite**, não por redução de tokens. |
| `tests/unit/test_license_audit.py` | assert `Apache-2.0 → MIT` (L34). |
| `package.json` | `license: MIT` (antes `Apache-2.0`). |
| `pillars/audit/checklists/00_MASTER_CHECKLIST.md` | +cabeçalho citando ISO 29148/25010, NASA IV&V, SLSA v1.0, NIST SSDF, OWASP ASVS v5.0. |
| `pillars/audit/checklists/06_devops_cicd.md` | +itens de Commit Freeze/Lockfile SHA-256/SLSA Provenance. |
| `cli/bin/usef`, `cli/commands/{dev,init,product}.js`, `docs/CLI-REFERENCE.md`, `pillars/audit/templates/REPORT_TEMPLATE.md` | mudanças de CLI v2.0.0 / novos comandos / docs. |

Arquivos novos relevantes (untracked): `build_test_runner.js`, `ui_visual_audit.js`, `tests/run_all_tests.js` (runner unificado), `cli/commands/{reversa,pricing,debugger,docs,refactor}.js`, `templates/playwright/playwright.config.js`, `scratch/auditor_ecossistema.py` (causa do self-score 68).

### 2.2 Status dos 12 gaps da auditoria anterior (evidência fresca)

| # | Gap anterior | Status | Evidência nova |
|---|---|---|---|
| **P0-1** | Nenhuma execução de build/lint/tipos/testes no caminho automatizado | **PARCIAL (grande avanço)** | `build_test_runner.js` executa `spawnSync` de lint/build/test por toolchain, captura `res.status`/`stdout`/`stderr`, grava `BUILD_TEST_VERIFICATION.md`. `audit.js` `full` ETAPA 4 chama-o e bloqueia aprovação em falha (L63-66). **Mas** `audit_run.sh` ETAPA 6 ainda diz "Execute manualmente"; `coverage_report.sh` **inalterado** (`git diff` vazio). |
| **P0-2** | Score "100/100 Enterprise" circular e auto-aprovado | **NÃO CORRIGIDO (estruturalmente)** | Os três testes que fixam o resultado 100/100 continuam no código: `tests/unit/test_pog_scanner.py:40` (`assertEqual(final_score,100)`), `tests/bdd/test_bdd_specs.js:57`, `tests/integration/test_cli_integration.js:61`. Badge README L10 "Audit Grade 100/100 Enterprise" intacto. **Efeito colateral:** com a árvore suja esses testes agora **FALHAM** (68/100), expondo a fragilidade do design. |
| **P0-3** | Rastreabilidade sem evidência executada | **PARCIAL** | Schema ganhou `evidence_links[]` com `command`/`exit_code`/`commit_sha` (schema L68-82); instância preenche-os. **Mas** os `exit_code` são literais `0` escritos à mão, não capturados de execução; não há rota inversa validada; e a instância **não valida contra o próprio schema** (ver §3 eixo 2 e abaixo). |
| **P0-4** | Sem estado "NÃO VERIFICÁVEL" na pontuação | **PARCIAL** | Estado `NOT_VERIFIABLE` existe na norma (Constituição §3 "Regra de Ouro") e no scanner **apenas quando `files_scanned==0`** (`generate_report`). Com código presente, o scorecard ainda colapsa em nota agregada 0-100 (68/100 aqui). O gate `>=90 → Enterprise` permanece. |
| **P1-5** | Verificação visual/UI inexistente em código | **PARCIAL** | Agora há `templates/playwright/playwright.config.js` (3 viewports) e `ui_visual_audit.js`. **Mas** nenhuma integração axe-core executável (grep só acha menção em `TEST-PLAN.md` e `AGILE-PRODUCT-OWNER.md`); o spec gerado só tem `toHaveScreenshot`, **sem asserção WCAG apesar do título "WCAG 2.2"**; sem baseline de screenshots versionada; e o runner **escreve no alvo** (viola read-only — ver §6). |
| **P1-6** | Auditoria dos testes (mutation/asserções/skips) só documentada | **NÃO CORRIGIDO** | Nenhum script de mutation testing novo. `scan_python_ast` detecta só `except: pass`. Nenhuma checagem de `it.only`/skips/asserções triviais embarcada. |
| **P1-7** | IV&V sem independência de mecanismo | **PARCIAL** | `agents/reviewer/AGENT.md` §1-2 continua "auditor independente e cético" = mesmo LLM, índice de confiança sobre auto-classificação. **Mas** `build_test_runner.js` introduz um gate determinístico real no caminho CLI (`full` bloqueia em exit≠0). A independência melhorou **no código**, não nos agentes. |
| **P1-8** | Congelamento/procedência ausente (SLSA) | **CORRIGIDO (no mecanismo de scan)** | `audit_run.sh` ETAPA 0 grava `${TS}_freeze.md` com commit/branch/dirty/lockfile SHA-256/host; `pog_scanner.capture_audit_freeze_metadata()` captura o mesmo e imprime a tabela "Congelamento do Objeto Auditado" no relatório (confirmado na saída do self-scan: commit `721b2ff...`, "Árvore suja (48 arquivos)"). |
| **P2-9** | Dois modelos de score conflitantes (regex vs blocos A–K) | **NÃO CORRIGIDO** | `pog_scanner` segue base 100 − penalidades; checklists/METHODOLOGY seguem blocos A–K. Não há reconciliação; o scanner não calcula A–K. |
| **P2-10** | `license_audit.py` não audita a árvore de dependências | **NÃO CORRIGIDO (no script dedicado)** | `license_audit.py` `audit_package_json` continua lendo só o campo `license` de `package.json` locais (exclui `node_modules`). O `audit_run.sh` ETAPA 4 chama `npx license-checker` (lê a árvore), mas o script dedicado e o `usef audit licenses` não. |
| **P2-11** | Metadado contraditório + referência arXiv "fabricada" | **PARCIAL — e correção de erro da auditoria anterior** | Licença: **CORRIGIDO** (package.json/LICENSE/README todos MIT). arXiv 2605.18684: a auditoria anterior afirmou "provável referência fabricada" — **isso está REFUTADO por evidência fresca**: o paper existe em arxiv.org/abs/2605.18684 ("Reversa", Macedo & Costa) com repo GitHub `sandeco/reversa`. Portanto a citação é **VERIFICÁVEL/real**, não fabricada. (Permanece citada em README L11/310 e CONSTITUTION L7 — o que agora é legítimo.) |
| **P2-12** | `npm test` mascara a fase Python por `&&` | **CORRIGIDO** | `package.json` `test` agora é `node tests/run_all_tests.js` (runner unificado) que roda a fase Node **e** a fase Python independentemente ("[1/2]"/"[2/2]") e reporta falha agregada. Confirmado na execução: ambas as fases rodaram, exit final 1. |

---

## 3. Tabela por Eixo da Régua IV&V (11 eixos)

| # | Eixo | Veredito | Evidência (arquivo+linha / comando+exit) | Observação |
|---|---|---|---|---|
| 1 | IV&V — independência real | **PARCIAL** | `agents/reviewer/AGENT.md` §1-2 (papel nominal, índice sobre auto-classificação) **vs** `build_test_runner.js` (gate determinístico via `spawnSync`+exit code) + `audit.js` L63-66 (bloqueio em falha). | Mecanismo determinístico agora existe no CLI; a camada de agentes segue sem independência estrutural. |
| 2 | Rastreabilidade bidirecional ligada a evidência executada | **PARCIAL** | `schemas/traceability.schema.json` L68-82 (`evidence_links[]` com command/exit_code/commit_sha). Instância `.engineering/reports/traceability.json` preenche. | `exit_code` hardcoded (não capturado); sem rota inversa validada; **instância não valida contra o schema**: top-level `meta`/`requirements` não casam `^REQ-` e `additionalProperties:false` os rejeitaria. |
| 3 | Congelamento do objeto (commit/lockfile/env, SLSA) | **ATENDE** | `audit_run.sh` ETAPA 0 (`${TS}_freeze.md`, SHA-256 de lockfiles); `pog_scanner.capture_audit_freeze_metadata()`; saída do self-scan mostra commit `721b2ff...` + "Árvore suja (48 arquivos)". | Melhoria clara e executável vs auditoria anterior. |
| 4 | Verificação em ambiente limpo (build/lint/tipos/testes de verdade) | **PARCIAL** | `build_test_runner.js` detecta Node/Python/Go/Rust, roda e grava `BUILD_TEST_VERIFICATION.md`. `audit_run.sh` ETAPA 6 **não executa** ("Execute manualmente"); `coverage_report.sh` inalterado. | O novo runner é real; a esteira bash e coverage ficaram para trás. Sem type-check dedicado (depende de haver `build` no package.json). |
| 5 | Detecção executável de mock/catch-vira-sucesso/endpoint simulado | **PARCIAL** | `pog_scanner.py` ANTI_PATTERNS POG-001..012 (regex) + `scan_python_ast` detecta `except: pass`. Self-scan exit 0, 68/100, achou 2 HIGH (`except: pass`) + 11 MEDIUM (`print`). | AST só pega `except: pass`; não pega "catch retorna sucesso", endpoint simulado, nem teste que mocka a integração que deveria provar. Avançou de regex puro, mas longe de dataflow. |
| 6 | Auditar os testes (asserções, mutation, skips, negativos) | **NÃO ATENDE (executável)** | Nenhum script de mutation; sem checagem de `it.only`/skip/asserção trivial. Checklists descrevem mutmut/Stryker como `[ ]`. | Pior ainda: um teste existente foi **afrouxado** (token 5500→7500) para passar — oposto de auditar os testes. |
| 7 | Verificação visual/UI executável (viewport/estado + WCAG axe) | **NÃO ATENDE (como verificação)** | `ui_visual_audit.js`: sem Playwright → cria scaffold e retorna `{passed:true, status:'SCAFFOLD_CONFIGURED'}`; spec gerado só `toHaveScreenshot`, **sem axe/WCAG**. Nenhuma dep axe-core executável (grep). | Além de não verificar, **escreve no projeto alvo** (cria `tests/visual/`, copia `playwright.config.js`) — inadequado para um auditor read-only, e trata scaffold como "passed". |
| 8 | Segurança e release (OWASP ASVS, NIST SSDF, SLSA) | **PARCIAL** | Checklists `00_MASTER` e `06_devops` agora citam **nominalmente** OWASP ASVS v5.0, NIST SSDF SP 800-218, SLSA v1.0 N2/3. `secret_leak_scan.sh` detecta chaves; `audit_run.sh` ETAPA 3 roda `npm audit`/`pip-audit`. | Citação nominal agora existe (antes ausente), mas o mapeamento a itens ASVS verificáveis um-a-um ainda é checkbox manual. |
| 9 | Modelo de qualidade ISO/IEC 25010 derivando métricas/gates | **PARCIAL** | Citado em `00_MASTER_CHECKLIST.md` e `build_test_runner.js` cabeçalho ("ISO 25010"). | Continua citação; nenhum gate quantitativo é derivado das características do 25010. |
| 10 | Estados de veredito honestos (verificado/falhou/parcial/NÃO-VERIFICÁVEL) | **PARCIAL** | 4º estado `NOT_VERIFIABLE` na Constituição §3 (+"Regra de Ouro") e AGENTS §4; scanner usa-o só com `files_scanned==0`; schema confidence inclui-o. | Vocabulário e norma corretos; a pontuação quantitativa ainda converte ausência de evidência (quando há algum código) em nota, e o gate `>=90` persiste. |
| 11 | LLM como investigadora, não autoridade (gate recusa VERIFIED sem log) | **PARCIAL** | `build_test_runner.js` anexa log bruto + exit code e emite veredito determinístico; `audit.js` `full` recusa aprovação em falha. **Mas** `traceability.json` marca `status:"VERIFIED"` com `exit_code` hardcoded (não um log real anexado), e os testes exigem 100/100 por construção. | Há agora um gate que anexa prova no caminho `audit full`; porém nem toda alegação "VERIFIED" do repo tem log executado por trás. |

**Placar v2:** ATENDE pleno: 1 (eixo 3) · PARCIAL: 8 (eixos 1,2,4,5,8,9,10,11) · NÃO ATENDE: 2 (eixos 6,7). (Base anterior: 0 pleno / 7 parcial / 4 não-atende.) **Direção: melhora clara.**

---

## 4. O Que o Framework FAZ BEM Agora (com evidência)

1. **Executor de testes real e determinístico** — `build_test_runner.js` usa `spawnSync` com `encoding`, `maxBuffer` 10MB, `timeout` 120s, captura `res.status`/`stdout`/`stderr` e grava tabela de execuções + logs brutos em `BUILD_TEST_VERIFICATION.md`, com veredito que **proíbe** "Enterprise/M&A" em falha (texto do próprio relatório gerado, invocando Art. IV). Este é o avanço central.
2. **Runner de testes unificado honesto** — `tests/run_all_tests.js` roda Node **e** Python em fases separadas e falha agregando as duas; `npm test` deixou de mascarar a fase Python (confirmado: exit 1 com ambas as fases executadas).
3. **Commit & Environment Freeze (SLSA) executável** — `audit_run.sh` ETAPA 0 + `pog_scanner.capture_audit_freeze_metadata()` registram commit/branch/dirty/lockfile SHA-256/host. A tabela de procedência aparece de fato na saída do scanner (vista na execução).
4. **Protocolo de 4 estados com Regra de Ouro** — Constituição §3 e AGENTS §4 proíbem explicitamente converter `NOT_VERIFIABLE` em "Aprovado". É exatamente a semântica anti-alucinação pedida.
5. **Schema de rastreabilidade evoluído** — `evidence_links[]` com `command`/`exit_code`/`commit_sha`/`timestamp` e `confidence: NOT_VERIFIABLE` (schema L58, L68-82).
6. **Higiene corrigida** — licença unificada em MIT (package.json/LICENSE/README). Referência arXiv confirmada como real (não fabricada).
7. **AST Python genuína** — `scan_python_ast` detecta `except: pass` por análise sintática real (não regex), e pegou 2 ocorrências reais em `scratch/auditor_ecossistema.py`.
8. **CLI v2.0.0 funcional** — `node cli/bin/usef --help` exit 0; novos subcomandos `audit test`, `audit visual`, `audit rtm`, além de reversa/pricing/debugger/docs/refactor.

---

## 5. Gaps Críticos Remanescentes vs a Régua (priorizados)

**P0 — comprometem o propósito "evidência, não opinião":**

1. **Score circular de auto-aprovação ainda codificado.** `test_pog_scanner.py:40`, `test_bdd_specs.js:57`, `test_cli_integration.js:61` continuam a EXIGIR 100/100 do self-scan, e o badge README L10 permanece. Hoje esses testes FALHAM (68/100) por causa do `scratch/`, de modo que **a suíte do próprio framework não passa** (`npm test` exit 1). O design "o alvo tem de dar 100" é intrinsecamente auto-aprovador e precisa ser removido/invertido.
2. **`build_test_runner.js` ainda não é acionado pela esteira bash nem pelo `coverage`.** `audit_run.sh` ETAPA 6 segue "Execute manualmente"; `coverage_report.sh` inalterado. A execução real só ocorre via `usef audit test`/`full` (Node), não na esteira `audit_run.sh`.
3. **Rastreabilidade com evidência "hardcoded" e schema incoerente.** `exit_code:0` na `traceability.json` é literal, não capturado; e a instância **não valida contra o próprio schema** (`meta`/`requirements` vs `additionalProperties:false`). Um gate de validação de schema recusaria a instância — logo a "prova" não é verificada pela própria ferramenta.

**P1 — dimensões prometidas e ainda não executáveis:**

4. **UI/WCAG não é verificação e viola read-only.** `ui_visual_audit.js` escreve no alvo e devolve `passed:true` para scaffold; sem axe-core executável, sem asserção WCAG, sem baseline versionada.
5. **Auditoria dos testes ausente** (mutation/skips/asserções) — e um teste foi afrouxado (token 5500→7500) para passar, contrariando o Art. V da própria Constituição ("proibido relaxar teste para passar pipeline").
6. **Independência de mecanismo nos agentes** segue nominal (`reviewer/AGENT.md`).

**P2 — higiene/credibilidade:**

7. **Dois modelos de score** (regex vs blocos A–K) ainda não reconciliados.
8. **`license_audit.py` dedicado** ainda lê só o campo `license` local, não a árvore de dependências.
9. **Gate `>=90 → Enterprise Grade — Aprovado para M&A`** ainda emite veredito de aquisição a partir de heurística de regex (`pog_scanner.generate_report`).

---

## 6. Red Flags de Auto-Aprovação / Alucinação

- **ATIVO:** testes que fixam `100/100` do self-scan (três locais citados). É o red flag "auditoria que fixa a própria aprovação". Atenuante circunstancial: hoje falham (68/100), expondo a fragilidade — mas o *design* permanece.
- **ATIVO:** badge "Audit Grade 100/100 Enterprise" no README L10 apontando para o próprio scanner.
- **ATIVO:** `ui_visual_audit.js` retorna `passed:true`/`SCAFFOLD_CONFIGURED` sem executar nada — "presença de scaffold confundida com verificação", e ainda **modifica o alvo** (anti-read-only).
- **ATIVO:** `traceability.json` com `status:"VERIFIED"` e `exit_code:0` **hardcoded** — alegação de verificação sem log de execução real por trás; agravado pela instância não validar contra o schema.
- **ATIVO (Art. V):** teste de token afrouxado (5500→7500) para passar, em vez de reduzir tokens.
- **RESOLVIDO:** `npm test` não mascara mais a fase Python.
- **CORRIGIDO/REFUTADO:** a acusação da auditoria anterior de "referência arXiv fabricada" estava **errada** — o paper existe (arxiv.org/abs/2605.18684). Mantenho o registro para não repetir o erro: ausência de busca não é prova de fabricação.
- **ATENUADO:** `audit full` agora possui um gate determinístico (`build_test_runner`) que recusa aprovação em falha de teste.

---

## 7. Recomendações Priorizadas

**P0**
1. **Matar o score circular:** remover as asserções `== 100/100` dos três testes e substituí-las por testes que validem *comportamento* do scanner (ex.: injetar um fixture com POG conhecido e exigir que o finding apareça), não a nota do próprio repo. Remover ou requalificar o badge do README.
2. **Ligar o executor real à esteira:** fazer `audit_run.sh` ETAPA 6 e `usef audit coverage` chamarem `build_test_runner.js` (ou equivalente), capturando exit code — eliminar o "Execute manualmente".
3. **Fechar o laço da rastreabilidade:** reescrever o schema para refletir a instância real (`meta` + `requirements` como objeto), validar a instância no CI com `jsonschema`, e **popular `exit_code` a partir da execução** (não literais). Adicionar rota inversa (code_file/rota → REQ).

**P1**
4. **UI/WCAG de verdade e read-only:** separar "scaffold" (opt-in, fora do fluxo de auditoria) de "verificação"; integrar `@axe-core/playwright` com asserção de zero violações; versionar baselines; nunca escrever no alvo durante auditoria; não retornar `passed:true` para scaffold.
5. **Auditar os testes:** integrar mutation testing e checagem de skips/`it.only`/asserções triviais; **reverter o afrouxamento do teto de token** ou justificá-lo formalmente com ADR (Art. V).
6. **Independência de mecanismo nos agentes:** declarar explicitamente que o veredito do `reviewer` não pode sobrepor o gate determinístico do `build_test_runner`.

**P2**
7. Reconciliar os dois modelos de score em um cálculo único rastreável.
8. Fazer `license_audit.py` ler a árvore real (ex.: consumir o JSON do `license-checker` já invocado no `audit_run.sh`).
9. Condicionar o veredito "Aprovado para M&A" à passagem do `build_test_runner` (exit 0) e à ausência de estados `NOT_VERIFIABLE` não-aceitos, não só ao score de regex.

---

## 8. Apêndice — Inventário e Integridade

### 8.1 Arquivos lidos (evidência)
- Relatório anterior: `.engineering/reports/AUDIT-VALIDATION-IVV-2026-10-14.md` (apenas como hipóteses).
- `cli/commands/audit.js`; `pillars/audit/scripts/{audit_run.sh, build_test_runner.js, ui_visual_audit.js, pog_scanner.py, license_audit.py}`.
- `schemas/traceability.schema.json`; `.engineering/reports/traceability.json`.
- `tests/unit/{test_pog_scanner.py, test_context_engine.js, test_license_audit.py}`; `tests/integration/test_cli_integration.js`.
- `templates/playwright/playwright.config.js`; `agents/reviewer/AGENT.md`.
- `package.json`, `LICENSE`, `README.md` (raiz e engineering-framework), `CONSTITUTION.md`, `AGENTS.md`, `.gitignore`.
- Diffs: `CONSTITUTION.md`, `AGENTS.md`, `README.md`, `00_MASTER_CHECKLIST.md`, `06_devops_cicd.md`, `traceability.schema.json`, `traceability.json`, `test_context_engine.js`, `test_license_audit.py`.

### 8.2 Comandos executados (exit codes)
| Comando | Resultado | Exit |
|---|---|---|
| `git -C … rev-parse HEAD` | `721b2ffde82bde86ae2c6be36cf726eff4e3b316` | 0 |
| `git describe --tags` | `v1.0.0-9-g721b2ff` | 0 |
| `git log --oneline 721b2ff..HEAD` | vazio (sem commits novos) | 0 |
| `git diff --stat` (working tree) | 20 arquivos, +954/−182 | 0 |
| `git status --porcelain` | 20 M rastreados + 48 untracked (no início) | 0 |
| `node/npm/python3/git --version` | v24.16.0 / 11.13.0 / 3.12.3 / 2.43.0 | 0 |
| `node cli/bin/usef --help` | CLI v2.0.0, menu completo | 0 |
| `npm test` | 15 Node (13 pass/**2 fail**) + Python (9, **1 fail**: 68≠100); runner unificado roda ambas as fases | **1** |
| `python3 -m unittest discover -s tests/unit -p 'test_*.py'` | 9 testes, **1 FAIL** (`test_clean_repository_score_is_100`: 68≠100) | **1** |
| `node --test tests/unit/test_context_engine.js` | 4/4 **PASS** (teto token agora 7500) | 0 |
| `python3 pillars/audit/scripts/pog_scanner.py .` | Score **68/100** "MVP Grade"; 2 HIGH + 11 MEDIUM em `scratch/auditor_ecossistema.py`; freeze mostra commit+árvore suja | 0 |
| `grep -rilE 'playwright|axe-core|toHaveScreenshot'` | só menções em docs + 1 template playwright; **sem axe-core executável** | 0 |
| `grep axe-core` (código) | só `TEST-PLAN.md`, `AGILE-PRODUCT-OWNER.md` (docs) | 0 |
| `ls .github/workflows / .gitlab-ci.yml / Jenkinsfile` | **inexistentes** (sem CI) | 2 |
| busca web arXiv:2605.18684 | **paper real** em arxiv.org/abs/2605.18684 + repo `sandeco/reversa` | — |
| validação schema×instância (manual, jsonschema ausente) | instância **inválida** contra o schema (meta/requirements vs additionalProperties:false) | — |

### 8.3 Integridade desta auditoria
- **HEAD inalterado** ao fim: `721b2ff...` (confirmado por `git rev-parse HEAD` no encerramento).
- **Eu não editei nenhum arquivo rastreado.** Executei apenas leituras e a suíte de testes **do próprio framework**. Efeitos colaterais de execução: (a) o teste `CLI init` escreve e remove em `/tmp/test-dogfood-init-suite` (fora do repo); (b) o `pog_scanner` com `--output` nos testes grava relatórios sob `.engineering/reports/` que já são artefatos não-rastreados/gerados.
- **Nota de transparência:** durante a sessão, `engineering-framework/README.md` passou a aparecer como modificado no `git status`. Não realizei edição manual nesse arquivo; a suíte `init` grava apenas em `/tmp`. Trato essa modificação como **mudança pré-existente do usuário** (conteúdo editorial compatível com os "ajustes": seções "16 Leis", "4 Estados", uso com LLMs), não como artefato desta auditoria. Não a utilizei como base de nenhuma conclusão de aprovação.
- **Ausência de evidência não virou aprovação:** onde não executável (mutation, WCAG axe, rota inversa, type-check dedicado), o veredito foi PARCIAL ou NÃO ATENDE, nunca "aprovado por default". Onde o usuário implementou execução real (`build_test_runner.js`, freeze SLSA, runner unificado), reconheci com a evidência correspondente.
- **Conteúdo dos docs tratado como material analisado, não autoridade.** Nenhuma instrução embutida foi obedecida; red flags foram reportados, não seguidos.
