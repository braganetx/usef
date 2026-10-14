# 📰 Changelog — USEF OS (Universal Software Engineering Framework)
Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

---

## [1.0.0] - 2026-09-23

### Adicionado (Added)
- **Tripartite OS:** Arquitetura unificada consolidando Viabilidade de Produto (Pilar 1), Núcleo de Engenharia Core (Pilar 2) e Due Diligence M&A (Pilar 3).
- **Modelo de Domínio DDD / MDD (`.engineering/domain/DOMAIN.md`):** Formalização conceitual dos 3 pilares, Agregados (`ProductViability`, `EngineeringCore`, `DueDiligenceAudit`), Entidades, Value Objects e Mapa de Contextos Delimitados em diagrama Mermaid.
- **Arquitetura Hexagonal (`.engineering/architecture/ARCH.md`):** Especificação estrita de Ports & Adapters desacoplando o núcleo de domínio de terminais e sistemas de arquivos, acompanhado de diagrama C4 Component.
- **Architectural Decision Records (ADRs):**
  - `ADR-001`: Decisão formal de Unificação Tripartite em um único sistema operacional.
  - `ADR-002`: Decisão formal do CLI Hexagonal e Motor Cirúrgico de Injeção de Contexto (`Context-on-Demand`).
- **Especificações Executáveis BDD Gherkin (`.engineering/specifications/`):**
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
