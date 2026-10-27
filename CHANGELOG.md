# 📰 Changelog — USEF OS (Universal Software Engineering Framework)
Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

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
