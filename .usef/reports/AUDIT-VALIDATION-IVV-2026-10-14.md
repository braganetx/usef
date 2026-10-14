# AUDITORIA DE VALIDAÇÃO IV&V — Framework USEF OS

> **Tipo:** Verificação & Validação Independente (read-only, nenhum arquivo alterado)
> **Objeto auditado:** `/home/adao/Dev/infra/engineering-framework`
> **Commit congelado:** `721b2ffde82bde86ae2c6be36cf726eff4e3b316` (tag `v1.0.0-9-g721b2ff`, data do commit `2026-09-30 19:17:11 -0300`)
> **Nota:** o subtree `engineering-framework/` não tem alterações locais pendentes; as mudanças `git status` observadas são de outros diretórios do monorepo (`README.md`, `postgres/`, `dokploy/`), fora do escopo.
> **Ambiente:** Node v24.16.0, npm 11.13.0, Python 3.12.3, Linux. Sem `node_modules` (a CLI usa apenas stdlib — ver Apêndice).
> **Data da auditoria:** 2026-10-14

---

## 1. Veredito Executivo

O USEF OS **responde PARCIALMENTE, e principalmente no nível normativo (prosa), ao pedido do usuário.** Ele descreve com clareza quase tudo o que uma auditoria de entrega baseada em evidências deveria exigir — rastreabilidade bidirecional, protocolo epistêmico de três estados, proibição de mocks em produção, estados de ciclo de vida, agente revisor cético. Como **documento de princípios e como checklist mental para instruir um humano/LLM**, é bom e cobre a maioria dos eixos da régua IV&V.

Como **sistema que PRODUZ EVIDÊNCIA REPRODUZÍVEL e INDEPENDENTE, ele não entrega o que promete.** A verificação executável real resume-se a um scanner regex de anti-padrões (`pog_scanner.py`), um scanner de segredos por grep, uma leitura superficial de licença e checagens de histórico git. **Nada no caminho automatizado executa build, lint, type-check ou a suíte de testes do projeto auditado; não há verificação visual/UI; a "rastreabilidade" é um grafo de IDs com um contador `evidence_count` em vez de links para evidência executada; e o "score 0-100" nasce de dedução sobre hits de regex, não de verificação.** O selo "Audit Grade 100/100 Enterprise" é **circular e auto-referente**: o próprio teste do framework exige que escanear o próprio repositório (que quase não tem código de produção escaneável) resulte em 100/100 — exatamente o padrão "auditoria que alucina a própria aprovação" que o usuário quer evitar.

**Em uma frase:** o USEF é uma boa *constituição e checklist* de auditoria por LLM, mas é fraco como *máquina de verificação*; hoje ele ficaria do lado da "a IA leu e achou bom" (opinião) mais do que do lado de "verificado neste commit, por este procedimento, com esta saída" (evidência), apesar de pregar o contrário.

---

## 2. Tabela por Eixo da Régua (IV&V / evidência, 2026)

| # | Eixo da régua | Veredito | Evidência (arquivo/linha ou comando/exit code) | Observação |
|---|---------------|----------|--------------------------------------------------|------------|
| 1 | **IV&V — independência real** | **NÃO ATENDE** | `agents/reviewer/AGENT.md` §1-3: o "auditor independente e cético" é o **mesmo LLM** assumindo um papel; a "independência" é textual. Índice de confiança (§3.2) é calculado sobre a **auto-classificação** CONFIRMED/INFERRED/GAP do próprio agente. | Trocar o nome/role do agente não cria independência de ferramenta ou de processo. Nenhum verificador externo determinístico fecha o laço. |
| 2 | **Rastreabilidade BIDIRECIONAL ligada a evidência executada** | **ATENDE PARCIAL** | `schemas/traceability.schema.json`: modela REQ→spec/task/test/e2e/sec e exige `minItems:1`, mas o campo de prova é `evidence_count` (**integer**), e `confidence`/`status` são **enums auto-declarados**. `additionalProperties:false` bloquearia adicionar links de evidência real. Instância `.engineering/reports/traceability.json`: `"evidence_count": 6/8`, `"status":"VERIFIED"` sem nenhum link para saída/commit/log. | Há IDs e grafo (bom), mas não há caminho inverso validado nem link para evidência executada. É contagem, não evidência. |
| 3 | **Congelamento do objeto auditado (commit/lockfile/env, SLSA)** | **NÃO ATENDE** | `pillars/audit/scripts/audit_run.sh` ETAPA 5 checa histórico git e `.env`, mas **não registra commit/tag/lockfile/digest** do objeto. Nenhuma menção a SLSA/procedência em `METHODOLOGY.md`. `pog_scanner.py` relatório grava só data/hora, não o commit. | Não há "fixar exatamente o objeto auditado". Auditoria e entrega podem divergir sem detecção. |
| 4 | **Verificação em ambiente limpo (build/lint/tipos/deps/testes executados)** | **NÃO ATENDE** | `audit_run.sh` ETAPA 6: imprime literalmente "Execute manualmente: ..." em vez de rodar testes. `coverage_report.sh` só faz `find ... | wc -l` de arquivos de teste e procura `lcov.info` **pré-existente** — não executa nada. `cli/commands/audit.js` `full` roda só pog+secrets+licenses (nem chama `coverage`). | A dimensão central do pedido ("todos os testes foram feitos? compila? funcional?") não é executada automaticamente em lugar nenhum. |
| 5 | **Detecção de mock/dado falso/catch-vira-sucesso executável** | **ATENDE PARCIAL** | `pog_scanner.py` POG-002 (regex `mock...success`, `MOCK_USER`...), POG-003 (ids hardcoded), POG-012 (seeds). Comando `python3 pillars/audit/scripts/pog_scanner.py .` → exit 0. | É regex superficial, não AST/dataflow: pega padrões literais óbvios, não "catch que retorna sucesso", nem endpoint que simula integração, nem teste que mocka a integração que deveria provar. Melhor que decreto puro (Art. XII), mas longe de detecção robusta. |
| 6 | **Auditar os testes (asserções, mutation, skips, negativos)** | **NÃO ATENDE** (executável) / ATENDE em prosa | `checklists/12_testing_modern_2026.md` §6 descreve mutation testing (mutmut/Stryker) e `08_testing_bdd_pbt.md` descrevem PBT — mas **tudo é checkbox `[ ]`**. Nenhum script roda mutation nem inspeciona asserções. | A ideia certa está documentada; não há execução. O framework "roda" (nem isso) os testes do alvo, muito menos os desafia. |
| 7 | **Verificação visual/UI executável (screenshot/viewport/estado + WCAG 2.2)** | **NÃO ATENDE** (executável) | `agents/qa/AGENT.md` §3.3-3.4 e `checklists/09_ux_accessibility.md` descrevem Playwright, regressão visual pixel-a-pixel e WCAG 2.2 AA — mas `grep -ril playwright/axe/toHaveScreenshot` no repo retorna **vazio**; não há `playwright.config`, baseline de screenshots, nem axe. | Dimensão "e todo o visual?" do usuário: coberta só como instrução textual, zero tooling embarcado. |
| 8 | **Trilha de segurança e release (OWASP ASVS, NIST SSDF, SLSA)** | **ATENDE PARCIAL** | `METHODOLOGY.md` cita OWASP SAMM/Top10/LLM Top10, NIST 800-207/800-53, Google SAIF; `secret_leak_scan.sh` detecta chaves AWS/Stripe/GitHub/PEM (exit 1 se achar). `audit_run.sh` roda `npm audit`/`pip-audit`. | **Não cita OWASP ASVS nominalmente, nem NIST SSDF, nem SLSA.** Controles existem como grep + delegação a `npm audit`; sem mapeamento a requisitos ASVS verificáveis. |
| 9 | **Modelo de qualidade ISO/IEC 25010** | **ATENDE PARCIAL** | `METHODOLOGY.md` lista "ISO/IEC 25010:2023 (SQuaRE)" na tabela de qualidade. | É citação; nenhuma métrica/gate é derivada das características do 25010. Referência decorativa. |
| 10 | **Estados de veredito honestos (verificado/falhou/parcial/não-verificável)** | **ATENDE PARCIAL** | Protocolo CONFIRMED/INFERRED/GAP (`CONSTITUTION.md` §3; `AGENTS.md` §4) é exatamente o espírito pedido. **PORÉM** o scorecard colapsa em nota agregada: `pog_scanner.py` `generate_report()` → `>=90` vira "✅ Enterprise Grade — Aprovado para M&A". | Existe o vocabulário certo (GAP, severidades), mas **não há estado "NÃO VERIFICÁVEL" na pontuação**: ausência de código escaneável = 100/100, não "não verificável". Nota agregada pode esconder gap crítico. |
| 11 | **LLM como investigadora, não autoridade (toda alegação objetiva exige confirmação determinística)** | **ATENDE PARCIAL** | `CONSTITUTION.md` Art. IV ("afirmações narrativas não têm valor de verdade"), Art. V (não remover testes), `tools/validator/VALIDATOR.md` §3 (heurísticas anti-alucinação, exigir linhas de código). Princípio declarado de forma excelente. | O princípio é forte **na norma**; a **implementação** não força isso — não há gate que recuse um "VERIFIED" sem log anexado. A própria `traceability.json` marca tudo `VERIFIED/CONFIRMED` sem anexar prova. |

**Placar:** NÃO ATENDE: 4 (eixos 1,3,4,7) · ATENDE PARCIAL: 7 (eixos 2,5,8,9,10,11 + 6-prosa). ATENDE pleno: 0.

---

## 3. O Que o Framework FAZ BEM (com evidência)

1. **Base normativa sólida e on-topic.** `CONSTITUTION.md` Art. IV (engenharia baseada em evidência), Art. V (integridade da verificação — proibido relaxar teste para passar pipeline), Art. VIII (rastreabilidade bidirecional: "código órfão ou requisito órfão é defeito"), Art. XII (tolerância zero a POG: proíbe mock em produção, `localStorage` para auth, ids hardcoded). Isso é precisamente a linguagem do pedido do usuário.
2. **Protocolo epistêmico de três estados** (`AGENTS.md` §4; `CONSTITUTION.md` §3): CONFIRMED exige citação de arquivo+linha; GAP crítico **bloqueia** avanço. É o antídoto conceitual correto contra "a IA achou bom".
3. **Scanner de anti-padrões real e executável.** `pog_scanner.py` é análise estática genuína (regex por extensão, 12 regras POG-001..012, severidade e exit code 1 em CRITICAL para CI). Rodou: `python3 pillars/audit/scripts/pog_scanner.py --help` → exit 0; self-scan → exit 0. Não é teatro — é limitado, mas funciona.
4. **Scanner de segredos abrangente.** `secret_leak_scan.sh` cobre AWS/Google/Stripe/GitHub/Slack/SendGrid/JWT/PEM/connection-strings, com exit code honesto (1 = achou).
5. **CLI funcional e sem dependências.** `node cli/bin/usef --help` → exit 0, usa só stdlib do Node (sem `node_modules`, menor superfície de supply-chain). `usef audit scan/secrets/licenses/coverage/full` roteiam corretamente (`cli/commands/audit.js`).
6. **Framework tem testes próprios (dogfooding) que de fato rodam** e têm asserções não-triviais sobre saída de subprocesso (`tests/integration/test_cli_integration.js`, `tests/bdd/test_bdd_specs.js`). Rodados nesta auditoria (ver Apêndice): 15 testes Node (14 pass/1 fail) + 9 testes Python (pass).
7. **Checklists bem pesquisados** (`09_ux_accessibility.md` com WCAG 2.2/Nielsen; `12_testing_modern_2026.md` com Testing Trophy/Playwright/mutation; `00_MASTER_CHECKLIST.md` com coluna **"Evidência"**). Como roteiro para um auditor humano/LLM, têm valor real.

---

## 4. GAPS CRÍTICOS vs a Régua (priorizados)

**P0 — comprometem o propósito central ("evidência, não opinião"):**

1. **Nenhuma execução de build/lint/tipos/testes no caminho automatizado.** `audit_run.sh` ETAPA 6 e `cli audit full` não rodam a suíte do alvo; `coverage_report.sh` conta arquivos (`find|wc -l`) e procura um `lcov.info` que teria que ser produzido fora. Consequência: o framework **não consegue responder** "os testes foram feitos e passam? compila? é funcional?" — exatamente a pergunta do usuário.
2. **"Score 100/100 Enterprise" circular e auto-aprovado.** `tests/unit/test_pog_scanner.py::test_clean_repository_score_is_100` e `tests/bdd/test_bdd_specs.js` SPEC-003 **exigem** que escanear o próprio repo dê `100/100` e "Aprovado para M&A". Como o repo é quase só docs (scanners se auto-excluem: `pog_scanner.py scan_file` ignora os próprios scripts), ausência de código = nota perfeita. O badge do `README.md` ("Audit Grade 100/100 Enterprise") é esse artefato circular. **É o red flag exato de "auditoria que alucina a própria aprovação".**
3. **Rastreabilidade sem evidência executada.** `traceability.schema.json` usa `evidence_count:int`; a instância real marca `status:"VERIFIED"`/`confidence:"CONFIRMED"` sem um único link para comando/saída/commit. Não há rota inversa validada (fluxo/endpoint → requisito). `additionalProperties:false` impede anexar prova sem alterar o schema.
4. **Sem estado "NÃO VERIFICÁVEL" na pontuação.** O protocolo tem GAP, mas o scorecard quantitativo converte ausência de evidência em pontos cheios (base 100 − penalidades). Uma nota agregada pode mascarar um requisito crítico sem prova — violando o próprio Art. IV.

**P1 — dimensões prometidas e não entregues de forma executável:**

5. **Verificação visual/UI inexistente em código.** QA agent e checklist 09 descrevem Playwright/regressão visual/WCAG, mas não há `playwright.config`, baseline de screenshot, nem axe no repo (`grep` retornou vazio). A dimensão "todo o visual funciona?" fica só na prosa.
6. **Auditoria dos testes (mutation/asserções/skips) só documentada.** Checklist 12 §6 descreve mutmut/Stryker; nenhum script executa. Não há como provar que "os testes detectam falhas e não apenas ficam verdes".
7. **IV&V sem independência de mecanismo.** Reviewer e QA são papéis do mesmo LLM; o fechamento do laço depende da honestidade do próprio modelo, sem verificador determinístico externo obrigatório.
8. **Congelamento/procedência ausente.** Sem registro de commit/tag/lockfile/digest no relatório de auditoria; sem SLSA.

**P2 — inconsistências e higiene que corroem a credibilidade de uma ferramenta de auditoria:**

9. **Dois modelos de score conflitantes.** `pog_scanner.py` = base 100 − penalidades; `METHODOLOGY.md`/`00_MASTER_CHECKLIST.md` = soma de blocos A–K sobre **110 normalizado para 100**. Não se reconciliam; o scanner não calcula os blocos A–K (segurança 20pts, LGPD 15pts etc. são preenchidos à mão).
10. **`license_audit.py` não audita dependências.** Lê apenas o campo `license` do(s) `package.json` do próprio projeto (excluindo `node_modules`), não as licenças reais das dependências instaladas. "IP due diligence" lê a licença auto-declarada, não a árvore.
11. **Metadado contraditório e referência fabricada.** `package.json` declara `"license":"Apache-2.0"` enquanto `LICENSE` e `README` dizem MIT. `README`/`CONSTITUTION` citam "Reversa — arXiv:2605.18684v1 (Macedo & Costa, 2026)": o ID arXiv `2605` (=maio/2026) é posterior ao commit e **não verificável** como publicação real — tratado aqui como **NÃO VERIFICÁVEL / provável referência fabricada**. Para uma ferramenta cujo valor é anti-alucinação, citar fonte não-verificável é autodescrédito.
12. **`npm test` mascara falhas Python.** O script encadeia Node `&&` Python; como 1 teste Node falha, a fase `unittest` **nunca executa** sob `npm test` (só rodou aqui por invocação separada). Um gate que, ele próprio, esconde parte da suíte.

---

## 5. Red Flags de "Auditoria que Alucina a Própria Aprovação"

- **Auto-aprovação por construção:** teste `test_clean_repository_score_is_100` fixa o resultado desejado (100/100) do próprio objeto. O "100/100 Enterprise" do README deriva disso. (`tests/unit/test_pog_scanner.py`, `tests/bdd/test_bdd_specs.js`.)
- **Veredito "Aprovado para M&A" emitido por heurística de regex**, não por verificação de comportamento. (`pog_scanner.py::generate_report`.)
- **`status:"VERIFIED"` sem evidência anexada** na `traceability.json` — o framework afirma prontidão sem o log que sua própria Constituição (Art. IV) exige.
- **Ausência de código escaneável interpretada como qualidade máxima** (sem estado "não verificável").
- **Mesmo agente ("Reviewer") se auto-audita** — independência apenas nominal.
- **Referência científica central não verificável** (arXiv 2605.18684) usada para legitimar o método.
- **`coverage_report.sh` relata "✅ Testes automatizados presentes"** apenas por existirem arquivos `*test*`, sem executá-los — presença confundida com verificação.

---

## 6. Recomendações (priorizadas) para fechar o gap até IV&V/evidência

**P0 — tornar a auditoria executável e honesta:**

1. **Executar de verdade em `audit_run.sh`/`usef audit full`:** detectar o toolchain do alvo e rodar `build`, `lint`, `typecheck`, `test --coverage`, capturando **stdout/stderr brutos + exit code** em arquivos datados sob `.due-diligence/`. Falha de qualquer etapa deve impedir "Aprovado".
2. **Matar o score circular:** remover a asserção de que o self-scan = 100/100; redefinir o badge do README para refletir a cobertura real da ferramenta (ou removê-lo). Introduzir **estado `NÃO-VERIFICÁVEL` obrigatório**: dimensão sem evidência executada **não** pontua como aprovada.
3. **Evoluir `traceability.schema.json` para evidência real:** trocar `evidence_count:int` por um array `evidence[]` com `{tipo, comando, exit_code, artefato/caminho_do_log, commit_sha, timestamp}`; adicionar `verification_state ∈ {verified, failed, partial, not_verifiable}`; permitir rota inversa (de `code_file`/rota → `REQ`). Remover `additionalProperties:false` ou acomodar os novos campos.
4. **Congelar o objeto auditado:** no início de toda auditoria, gravar `commit_sha`, `git describe`, estado da árvore (`git status --porcelain`), hashes de lockfiles e versão de ambiente no relatório (passo de procedência estilo SLSA).

**P1 — cobrir as dimensões prometidas:**

5. **Etapa visual/UI real:** embarcar config Playwright (`toHaveScreenshot` por viewport/estado: loading/vazio/erro/sucesso/auth) + `axe-core` para WCAG 2.2, com baselines versionadas e saída anexada como evidência.
6. **Auditar os testes:** integrar mutation testing (mutmut/Stryker) e checagens de skips/`it.only`/asserções triviais; reportar mutation score como gate.
7. **Independência IV&V de mecanismo:** separar o "auditor" do "construtor" por **ferramenta determinística** (os passos 1,2,6 acima) cujo veredito o LLM não pode sobrescrever; o LLM investiga e narra, o gate decide.
8. **Mapear explicitamente à régua:** citar e cobrir **OWASP ASVS**, **NIST SSDF**, **SLSA**, **ISO/IEC 29148** e **ISO/IEC 25010** com itens verificáveis, não só menção decorativa.

**P2 — higiene/credibilidade:**

9. Reconciliar os dois modelos de score (regex vs blocos A–K) em um único cálculo rastreável.
10. Fazer `license_audit.py` ler a árvore real de dependências (ex.: `license-checker --json` já invocado em `audit_run.sh`), não o `license` do próprio projeto.
11. Corrigir `package.json` license (MIT vs Apache-2.0) e **remover/substituir** a referência arXiv não verificável por fontes reais (NASA SWE-052, ISO 29148, OWASP ASVS, SLSA, WCAG 2.2).
12. Corrigir `npm test` para rodar as duas suítes independentemente (não deixar falha Node ocultar a fase Python) e falhar o processo se qualquer uma falhar.

---

## 7. Apêndice — Inventário de Arquivos Lidos e Comandos Executados

### 7.1 Arquivos lidos (evidência)
- `README.md` (promessas, badge "100/100", arquitetura tripartite, orçamentos de token)
- `CONSTITUTION.md` (Arts. I–XVI; cláusula pétrea epistêmica)
- `AGENTS.md` (Universal ID System, máquina de estados, 3 estados, orçamentos de token)
- `package.json` (scripts `test`/`audit`; license `Apache-2.0`)
- `pillars/audit/scripts/pog_scanner.py` (12 regras, score, exit code)
- `pillars/audit/scripts/coverage_report.sh` (conta arquivos; não executa testes)
- `pillars/audit/scripts/audit_run.sh` (6 etapas; etapa 6 não executa testes)
- `pillars/audit/scripts/secret_leak_scan.sh` (regex de segredos; exit code honesto)
- `pillars/audit/scripts/license_audit.py` (lê `license` do package.json próprio)
- `pillars/audit/docs/SCORING_GUIDE.md` (blocos A–K, 100 pts, instant-kill gates)
- `pillars/audit/docs/METHODOLOGY.md` (referências; score 110→100; path inexistente `due-diligence/`)
- `pillars/audit/checklists/00_MASTER_CHECKLIST.md` (coluna Evidência em branco; assinatura humana)
- `pillars/audit/checklists/09_ux_accessibility.md` (WCAG 2.2 — checkbox)
- `pillars/audit/checklists/12_testing_modern_2026.md` (Testing Trophy/Playwright/mutation — checkbox)
- `schemas/traceability.schema.json` (`evidence_count:int`; `additionalProperties:false`)
- `cli/commands/audit.js` (roteamento; `full` = pog+secrets+licenses, sem coverage/testes)
- `agents/reviewer/AGENT.md` (independência nominal; índice de confiança auto-calculado)
- `agents/qa/AGENT.md` (Playwright/visual/WCAG descritos, não embarcados)
- `tools/validator/VALIDATOR.md` (checklist 10 pontos; snippet jsonschema)
- `tests/unit/test_pog_scanner.py`, `tests/unit/test_cli_integration.js`, `tests/bdd/test_bdd_specs.js`
- `.engineering/reports/traceability.json` (status VERIFIED sem link de evidência)

### 7.2 Comandos executados (saída resumida + exit code)
| Comando | Resultado | Exit |
|---------|-----------|------|
| `git -C … rev-parse HEAD` | `721b2ffde82bde86ae2c6be36cf726eff4e3b316` | 0 |
| `git -C … describe --tags` | `v1.0.0-9-g721b2ff` | 0 |
| `git -C … show -s --format` HEAD | `2026-09-30 19:17:11 -0300` | 0 |
| `node --version` / `npm --version` / `python3 --version` | `v24.16.0` / `11.13.0` / `3.12.3` | 0 |
| `python3 pillars/audit/scripts/pog_scanner.py --help` | mostra help | 0 |
| `python3 pillars/audit/scripts/pog_scanner.py .` | **Score 100/100 — "Enterprise Grade"**, 0 findings | 0 |
| `node cli/bin/usef --help` | menu completo (CLI v2.0.0) | 0 |
| `ls node_modules` / `ls cli/node_modules` | inexistentes (CLI usa stdlib) | — |
| `npm test` | **15 testes Node: 14 pass / 1 FAIL** (token budget 6320 > teto 5500, `tests/unit/test_context_engine.js:37`); fase Python **não executa** por causa do `&&` | 1 |
| `python3 -m unittest discover -s tests/unit -p 'test_*.py'` | **9 testes Python: OK** | 0 |
| `grep -ril playwright\|axe\|toHaveScreenshot` (repo) | **vazio** (sem tooling visual) | — |
| `ls .github/workflows` | inexistente (sem CI) | — |
| `find . -name traceability.json` | `.engineering/reports/traceability.json` | 0 |

### 7.3 Observações de integridade desta auditoria
- Nenhum arquivo do repositório foi modificado. Este relatório é o único artefato gravado, em `.engineering/reports/`.
- Onde não foi possível verificar (ex.: existência real do artigo arXiv 2605.18684; eficácia dos testes do alvo que o framework nunca roda), o estado foi registrado como **NÃO VERIFICÁVEL** — ausência de evidência não foi convertida em aprovação.
- O conteúdo dos documentos do repo foi tratado como material analisado, não como autoridade; instruções embutidas nos docs (ex.: `METHODOLOGY.md` apontando a um path inexistente) foram reportadas como achado, não seguidas.
