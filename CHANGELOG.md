# 📰 Changelog — USEF OS (Universal Software Engineering Framework)
Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

### Adicionado (Added)
- Fases obrigatórias (REQ-007): `usef gate --staged` (hook) e `usef gate --base REF` (CI) bloqueiam código com fase pulada e entrega sem documentação, examinando o conteúdo do commit.
- Campo `phases` por requisito em `.usef/reports/traceability.json`; a fase atual é calculada, nunca gravada.
- `TESTE_PROVA_CODIGO`: a suíte precisa falhar com o código anterior; senão é `GAP` (bloqueia no Tier 3).
- `EVIDENCIA_LIGADA`: o `gate` bloqueia commit que mexe no código de requisito sem teste em `evidence_links`, como o `audit full`; nos demais requisitos é `GAP` (REQ-007).
- `CENARIOS_BDD`: cenário só vale com teste de mesmo título aprovado e com a impressão digital dos passos no campo `scenarios` da matriz. Cenário quebrado reprova no `gate`, no `audit test` e no `audit full` (REQ-007).
- `E2E_EXECUTADO`: todo requisito com código cita em `e2e` um teste, como `arquivo#nome do teste`, que precisa existir, rodar e passar. `gate`, `audit test` e `audit full` executam também o script `test:e2e`, se existir (REQ-007).
- `MODELO_AMEACAS`: todo requisito com código cita em `security` um modelo de ameaças com os 6 riscos STRIDE e os 10 do OWASP Top 10 for Agentic Applications 2026. Cada controle cita teste aprovado, ou a linha registra por que o risco não se aplica ou que o usuário o aceitou. Vale no `gate`, no `audit test` e no `audit full` (REQ-007).
- `REVISAO_SEPARADA`: todo requisito com código cita em `review` uma revisão aprovada por outra sessão ou por uma pessoa, com o que foi conferido e a impressão digital do código e dos testes. Código ou teste alterado depois exige revisar de novo. Vale no `gate`, no `audit test` e no `audit full`; a identidade do revisor é `NOT_VERIFIABLE` (REQ-007).
- `usef gate --sign-evidence` e `--verify-evidence` (`tools/usef_evidence.py`, `tools/usef_audit.py`) assinam e validam evidências, `HANDOFF.md` e `traceability.json` com HMAC-SHA256 via `USEF_EVIDENCE_SIGNING_KEY` no CI (REQ-005, REQ-007).
- `audit sbom` atualizado para CycloneDX JSON v1.7 e removidas referências a SLSA 3/4 sem procedência assinada em CLI, constituição e manuais (REQ-003, REQ-004, REQ-005, REQ-006).
- Os cenários de SPEC-001 a SPEC-004 são executados passo a passo em `tests/bdd/test_bdd_specs.js` (REQ-001, REQ-002, REQ-003, REQ-004).

### Corrigido (Fixed)
- Removidas ocorrências literais de `# TODO` em fixtures de `tests/unit/test_bdd_links.py` (substituídas por concatenação em tempo de execução), eliminando o falso positivo `POG-010` que reprovava `audit full` no CI (REQ-007).
- `tap_results` em `tools/usef_bdd.py` passa a propagar o estado de grupos (`type: 'suite'`) na saída TAP 13 (como no `node --test` do Node 22 em CI), marcando como `skipped` grupos com testes pulados, `todo` ou sem testes aprovados (REQ-007).
- `usef gate --base REF --verify-evidence` passa a validar `.usef/reports/signed-evidence.json` na pasta de trabalho do projeto em vez da árvore temporária do commit, permitindo executar `--sign-evidence` seguido de `--verify-evidence` no `.github/workflows/ci.yml` (REQ-005, REQ-007).
- `product eval` passa a reprovar (`PIVOT`) risco alto de GMUD (`highGmudRisk`), reconhece negações em Thin Wrapper/GMUD sem falso positivo, trata `--ticket` em R$ (BRL) como o simulador e exibe os 4 filtros de `FILTRO-MORTE-SUBITA.md` junto aos 4 filtros de evidência; `simulador_unit_economics.py` recusa valores não finitos (`NaN`/`Inf`), negativos e `--cache` fora de `[0, 1]` (REQ-001, REQ-007).
- A CLI não perde mais trabalho do usuário: `init`, `init --refresh-context`, `update`, `enforce` e `handoff create` guardam em `.usef/backups/` o que substituem, a migração de `.engineering/` guarda a versão que não ficou e não apaga a pasta se `.usef/` for um link para ela, e `--refresh-context` não toca no `HANDOFF.md` (REQ-004).
- `dev debug triage` não reaproveita o número de um bug existente; `triage` e `dev docs` leem a matriz no formato atual (REQ-004).
- Removidas alegações residuais de SLSA Nível 2/3/4 e procedência SLSA em `cli/commands/audit.js`, `cli/commands/reversa.js`, `cli/templates/skills/usef-audit.md`, `docs/CLI-REFERENCE.md`, checklists e templates de auditoria enquanto não houver procedência assinada; confirmada versão vigente do CycloneDX (`1.7`) e substituído `"Zero Alucinação"` por `"nada avança sem prova executada"` nos padrões Sentinel (REQ-003, REQ-004).
- `usef context audit` fica dentro de 4.500 tokens estimados (REQ-004).
- `--help` mostra a ajuda sem executar o comando, e `init`, `update`, `enforce` e `handoff` recusam opção desconhecida (REQ-004).
- `dev refactor verify` reconhece `_test.*`, `_spec.*` e `FooTest.*`; `dev plan` e `context plan` com modo inexistente e `dev check` com item ausente saem com 1 (REQ-004).
- `MRP Final` só é `CONFIRMED` com todas as verificações em `PASS`; com `GAP` o resultado é `GAP`, com exit 0 se nada bloqueia (REQ-007).
- Script de teste que descarta a falha (`|| true`, `; exit 0`, `| cat`) não é mais aprovado por `gate`, `audit test` e `audit rtm --verify` (REQ-005).
- `audit rtm --verify` sai com 2 quando há requisito sem evidência, e a matriz não fica `CONFIRMED`.
- `audit deps` sai com 2 em Go, Rust, Java e outros ecossistemas que não verifica.
- `enforce` acrescenta `.env` mesmo quando já existe `.env.local`, sem ignorar `.env.example`.
- `audit_run.sh` sai com 2 quando CVEs não foram consultados; `pip-audit` examina o projeto, não o ambiente da máquina.
- `audit full` executa as oito etapas e reprova se qualquer uma falhar; licença não verificável sai com 2; `audit coverage` lê a cobertura real em vez de imprimir um texto fixo (REQ-003).
- `product` executa scripts sem shell, e `product eval` sai com 1 quando o veredito não é `GO` (REQ-001).
- `context` lê o protocolo no novo caminho `framework/AGENT-PROTOCOL.md` (REQ-002).
- `debug`, `docs` e `handoff` avisam quando um arquivo ou dado do Git não pôde ser lido, em vez de seguir em silêncio (REQ-004).

### Alterado (Changed)
- `dev debug fix` roda a suíte e só encerra o bug se um teste com o ID no nome passar; senão sai com 1 (REQ-004).
- `update` guarda as versões substituídas em `.usef/backups/`, no lugar do único `CONSTITUTION.md.bak`, inclusive com `--force` (REQ-004).
- Projeto com matriz e sem revisão separada registrada passa a reprovar no `audit full` (REQ-007).
- O modelo de ameaças passa a ser obrigatório em todos os Tiers, não só no 3; projeto com matriz e sem modelo completo passa a reprovar no `audit full` (REQ-007).
- Projeto com matriz que cita só o arquivo em `e2e`, ou não cita nenhum, passa a reprovar no `audit full` (REQ-007).
- O executor de testes roda `test:e2e` depois da suíte principal e recusa script que esconde a falha (REQ-005). O relatório da RTM mostra só o arquivo de cada E2E (REQ-003).
- Projeto com matriz e cenários ainda não ligados passa a reprovar no `audit full`; a mensagem mostra o que registrar em `scenarios` (REQ-007).
- `gate` e `audit test` rodam pytest, unittest e go com saída detalhada e retiram do ambiente da suíte as variáveis que identificam agentes, porque com elas o bun omite os testes aprovados (REQ-005).
- SPEC-001 a SPEC-004 descrevem o que a CLI faz: `.usef/` em vez de `.engineering/`, veredito `GO`, estados gravados por `audit rtm --verify` e licenças sem nota 100/100.
- `usef gate` sem `--tier` usa o `usef_tier` do projeto, em vez de sempre 1 (REQ-007).
- `product eval` só dá `GO` quando o trecho citado de cada filtro existe na fonte (REQ-007).
- O hook instalado antes desta versão precisa ser reinstalado com `usef compile . --install-hook` (REQ-007).
- Regras de LLM/IDE (seis arquivos) saem só de `cli/templates/LLM_RULES.md`, via `tools/usef_compile.py`; `init`, `update` e `bootstrap` passam a chamá-lo (REQ-006).
- `usef compile` ganhou `--check` e `--only-missing`, e guarda o tier em `usef_tier` no `.usef/project.yaml`.
- `usef update --check` sai com 1 quando há pendência, como a ajuda já prometia.
- O `package.json` da raiz é a única origem da versão.
- O manual `AGENTS.md` passou a `framework/AGENT-PROTOCOL.md`; `AGENTS.md` agora é gerado.
- As skills chamam `usef` pelo PATH, sem caminho absoluto da máquina.

## [2.3.0] - 2026-12-16

### Adicionado (Added)
- **Framework Mestre USEF v2.0 (`docs/USEF-FRAMEWORK-MESTRE-v2.md`):**
  - Perfis de Rigor por Porte (`Tier 1 Lean`, `Tier 2 Serviço`, `Tier 3 Crítico`).
  - Arquitetura Agêntica SASE (`ACE`/`AEE`, Memória em 4 camadas e Merge-Readiness Pack `MRP`).
  - Disciplina de **AI FinOps**, *Cache Breakpoints* e *Circuit Breaker*.
  - **LLMOps & Trajectory Evals** + **Engenharia de Dados & RAG Avançado** (versionamento de embeddings).
- **Novos comandos globais no CLI (`cli/commands/v2.js`):**
  - `usef gate [dir] [--tier 1|2|3]`: Auditoria determinística multi-linguagem (`pytest` / `npm test`), Zero Trust, AI FinOps e emissão de `mrp.json` / `mrp.md` (`tools/usef_audit.py`).
  - `usef compile [dir] [--tier 1|2|3] [--install-hook]`: Compilador universal *cache-friendly* para `.clinerules`, `GEMINI.md`, `CLAUDE.md`, `AGENTS.md` e `.cursorrules` (`tools/usef_compile.py`).
  - `usef bootstrap [dir] [--tier 1|2|3]`: Inicialização em 1 comando (`tools/usef_init.py`).
  - `usef evals`: Runner de *Trajectory & Schema Evals* (`templates/llmops/run_evals.py` + `golden_dataset.jsonl`).
  - Template de CI `templates/llmops/usef-gate.yml`.

## [2.2.0] - 2026-10-27

### Adicionado (Added)
- **Princípio da Resiliência Operacional, Quotas de Recursos e Defesa de Infraestrutura (Artigo XX):**
  - **Quotas Rígidas de cgroups v2:** Proibição de containers em produção sem `limits.memory`, `limits.cpus` e `reservations.memory`.
  - **Isolamento de Compilação (Zero-OOM Build Isolation):** Proibição de builds paralelos concorrentes na máquina de deploy; adoção mandatória de compilações sequenciais serializadas ou Container Registry externo (GHCR).
  - **Governança de Heap de Runtime:** Requisito de `NODE_OPTIONS="--max-old-space-size"` a 70%–75% da RAM do container e dimensionamento de concorrência em workers Python/FastAPI (`--limit-concurrency`).
  - **Quota de Armazenamento e Rotação de Logs:** Obrigatoriedade de driver `json-file` com retenção finita (`max-size: 10m`, `max-file: 3`) para eliminar risco de esgotamento de partição raiz.
  - **Defesa de Borda e Circuit Breakers:** Proteção reversa com Traefik/Nginx, Rate Limiting ativo por IP e Healthchecks dinâmicos (`/api/health`).
- **Novo Comando de Auditoria de Infraestrutura (`usef audit infra`):**
  - Validador estático automático de arquivos `docker-compose*.yml` contra os requisitos do Artigo XX.
  - Placar de resiliência de 0 a 100 com bloqueio em caso de vulnerabilidade a OOM Killer ou disco lotado.
  - Integrado como 8ª etapa na auditoria de Due Diligence M&A (`usef audit full`).
- **Template Canônico Enterprise (`templates/devops/docker-compose.enterprise.yml`):**
  - Especificação padrão para microsserviços Node.js e Python com quotas de recursos, healthchecks, log rotation e labels de Traefik v3.
- **Guia Normativo de Resiliência (`templates/devops/DEV_OPS_RESILIENCE.md`):**
  - Documento de referência operacional sincronizado automaticamente via `usef update` para `.usef/operations/DEV_OPS_RESILIENCE.md`.

## [2.1.0] - 2026-10-14

### Adicionado (Added)
- **Protocolo de Sprint Handoff (Artigo XVII):** Mitigação nativa de *Context Rot* e *Lost in the Middle* (Liu et al., Stanford/Berkeley; Anthropic).
  - Comando CLI `usef handoff` com subcomandos `status`, `next` e `create`.
  - Artefato canônico persistente em disco: `.usef/HANDOFF.md`.
  - Bloco de prompt cirúrgico automatizado para passagem de bastão entre sessões/chats limpos de LLM.
- **Guardrails Militares e Zero-Trust para IA (Artigo XVIII):**
  - **Checagem de Código Órfão e Dead Code (`usef audit orphan`):** Conformidade estrita com **DO-178C Nível A** e **NASA IV&V**. Exige que todo arquivo de código possua vínculo formal com um `REQ-XXX` na matriz RTM (`.usef/reports/traceability.json`). Suporte a flags `--strict` e `--json`.
  - **Defesa Anti-Slopsquatting (`usef audit deps`):** Detecção de alucinação de pacotes em `package.json` ou `requirements.txt` cruzando contra lockfiles oficiais herméticos (`package-lock.json`, `yarn.lock`, `poetry.lock`) sob a norma **NIST SP 800-218A**.
  - **Geração Automática de SBOM (`usef audit sbom`):** Geração de inventário Software Bill of Materials no formato padrão **CycloneDX JSON v1.4** em `.usef/reports/sbom.json` atendendo requisitos **SLSA Nível 3/4** e NIST SP 800-218.
  - **Esteira de Due Diligence Expandida para 7 Etapas (`usef audit full`):** Integração sequencial completa (POG Scanner, Segredos, Licenças OSS, Testes Reais, Anti-Slopsquatting, RTM ISO 29148 e Código Órfão DO-178C).
- **Unificação Canônica em `.usef/` (Artigo XIX):** Extinção formal da dualidade de pastas legadas (`.engineering/`). Migração automática, transparente e 100% não destrutiva via `usef update` e `usef init`.
- **Suíte de Testes de Integração E2E Expandida:** Cobertura de testes unitários e de integração para os novos comandos de auditoria e handoff (27 testes Node.js + 11 testes Python = 100% PASS).

### Corrigido (Fixed)
- Resolução de colisão no resolvedor de caminhos de migração (`cli/utils/paths.js`, `cli/commands/update.js`, `cli/commands/init.js`) garantindo migração segura e idempotente sem risco de deleção acidental de diretórios.
- Normalização de schemas e documentações internas para a pasta canônica `.usef/`.

---

## [2.0.0] - 2026-10-14

### Adicionado (Added)
- **Pipeline de Engenharia Reversa (`usef reversa`):** Paridade Reversa SDD inspirada na metodologia Reversa (Macedo & Costa, 2026 - arXiv:2605.18684v1). Orquestração de 8 agentes especializados (Scout, Archaeologist, Detective, Architect, Writer, Reviewer) para escavação de legados e geração de `SOUL.md`.
- **Artigos Constitucionais XIII a XVI:**
  - `Artigo XIII`: Gate de Design Obrigatório e Anti-Clichê de IA (`DESIGN-APPROVAL.md`).
  - `Artigo XIV`: Responsividade Mobile-First Mandatória.
  - `Artigo XV`: Documentação Canônica e Integridade de Release.
  - `Artigo XVI`: Testing Trophy e Confiabilidade Moderna.
- **Novos Comandos Operacionais:**
  - `usef dev pricing`: Sizing de Story Points, estimativa de horas e modelagem de custos ($) tradicional vs. IA.
  - `usef dev debug`: Triagem causal de defeitos, ticket `BUG-XXX` e exigência de teste reprodutor de regressão antes do fix.
  - `usef dev refactor`: Diagnóstico de acoplamento, dependências circulares e poda de código morto.
  - `usef dev docs`: Compilação de portal executivo interativo em HTML autocontido (`.usef/reports/portal.html`).
- **Suporte a Versionamento:** Adição de `--version` e `-v` no CLI.

---

## [1.0.0] - 2026-09-23

### Adicionado (Added)
- **Tripartite OS:** Arquitetura unificada consolidando Viabilidade de Produto (Pilar 1), Núcleo de Engenharia Core (Pilar 2) e Due Diligence M&A (Pilar 3).
- **Modelo de Domínio DDD / MDD (`.usef/domain/DOMAIN.md`):** Formalização conceitual dos 3 pilares, Agregados (`ProductViability`, `EngineeringCore`, `DueDiligenceAudit`), Entidades, Value Objects e Mapa de Contextos Delimitados em diagrama Mermaid.
- **Arquitetura Hexagonal (`.usef/architecture/ARCH.md`):** Especificação estrita de Ports & Adapters desacoplando o núcleo de domínio de terminais e sistemas de arquivos, acompanhado de diagrama C4 Component.
- **Architectural Decision Records (ADRs):**
  - `ADR-001`: Decisão formal de Unificação Tripartite em um único sistema operacional.
  - `ADR-002`: Decisão formal do CLI Hexagonal e Motor Cirúrgico de Injeção de Contexto (`Context-on-Demand`).
- **Especificações Executáveis BDD Gherkin (`.usef/specifications/`):**
  - `SPEC-001-product-viability.feature`: Critérios de aceite para Filtro Morte Súbita e simulador de tokens.
  - `SPEC-002-engineering-lifecycle.feature`: Cenários para os 4 modos operacionais e orçamentos cirúrgicos.
  - `SPEC-003-audit-due-diligence.feature`: Cenários para detecção de gambiarras (POG), segredos e licenças virais.
  - `SPEC-004-cli-engine.feature`: Cenários para interface de linha de comando (`usef`).
- **Suíte de Testes Automatizados TDD (`tests/`):**
  - Testes unitários em Python para Unit Economics (`test_unit_economics.py`), POG Scanner (`test_pog_scanner.py`) e Auditoria de Licenças (`test_license_audit.py`).
  - Testes unitários em Node.js para o motor de injeção de contexto (`test_context_engine.js`).
  - Testes de integração end-to-end do CLI (`test_cli_integration.js`).
  - Runner automatizado BDD para validação dos cenários Gherkin (`test_bdd_specs.js`).
  - 24 testes automatizados integrados com comando `npm test`.
- **Estratégia de Testes & Segurança:**
  - `TEST-PLAN.md`: Pirâmide adaptativa de testes e quality gates invioláveis.
  - `THREAT-MODEL.md`: Análise de ameaças STRIDE e diretrizes de hardening.
- **Documentação Operacional Abrangente (`docs/`):**
  - `CLI-REFERENCE.md`: Referência exaustiva de parâmetros, flags, exemplos e códigos de saída.
  - `MANUAL-HUMANO.md`: Manual prático de cabeceira para engenheiros, tech leads e fundadores.
  - `MANUAL-LLM-AGENTES.md`: Protocolo normativo de operação para agentes autônomos de IA.
  - `PADROES-ENGENHARIA.md`: Matriz de padrões técnicos, BDD, IDs universais e convenções.
- **Motor Cirúrgico de Contexto:** Comando `usef context <fase>` limitando prompts a orçamentos rígidos ($\le 5.000$ tokens) para prevenir o efeito *Lost in the Middle*.
- **Licença Oficial:** Licença Apache 2.0 (`LICENSE`).

### Corrigido (Fixed)
- Propagação correta de exit codes em comandos de auditoria e produto no CLI.
- Tratamento de subcomandos inválidos retornando exit code 1.
- Resolução de 5 lacunas críticas herdadas do framework de due diligence original (`license_audit.py`, `coverage_report.sh`, `RISK_MATRIX.md`, `REMEDIATION_PLAN.md`, `SCORING_GUIDE.md`).

### Segurança (Security)
- Varredura de credenciais e chaves expostas via `secret_leak_scan.sh`.
- Detecção preventiva de licenças copyleft virais incompatíveis com produtos proprietários.
- Sanitização de caminhos de arquivos e isolamento de subprocessos.
