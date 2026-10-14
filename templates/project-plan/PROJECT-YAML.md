# PROJECT-YAML.md — Manifesto de Configuração do Projeto
## Arquivo de Referência para `.engineering/project.yaml`

> O arquivo `project.yaml` é o manifesto de cabeçalho que define o perfil tecnológico, modo operacional, restrições e arquivos de contexto que qualquer agente de IA deve carregar obrigatoriamente antes de agir no projeto.

---

### Exemplo Completo de `.engineering/project.yaml`

```yaml
# ==============================================================================
# USEF Project Manifest
# ==============================================================================
id: "banco-atm"
name: "Sistema de Autoatendimento Bancário (ATM)"
version: "1.0.0"

# Modo Operacional: greenfield | existing | evolution | migration
mode: "migration"

# Perfil Tecnológico
technology_profile:
  source_language: "COBOL (GnuCOBOL)"
  target_language: "Go (Golang 1.23+)"
  runtime: "Native CLI / Docker"
  database:
    type: "relational"
    engine: "sqlite3"
    migration_tool: "golang-migrate"
  architecture_style: "modular-monolith"

# Nível de Risco e Criticidade
risk_profile:
  criticality: "mission-critical" # low | medium | high | mission-critical
  data_sensitivity: "financial-pii" # public | internal | confidential | financial-pii
  zero_trust_required: true

# Conformidade e Compliance Obrigatórios
compliance:
  - "LGPD"
  - "PCI-DSS-L3"
  - "WCAG-2.1-AA"

# Padrões de Qualidade e Cobertura Mínima
quality_gates:
  min_requirement_coverage: 100
  min_behavior_coverage: 100
  min_domain_code_coverage: 90
  max_unresolved_critical_gaps: 0
  min_confidence_index: 95.0

# Arquivos Obrigatórios de Contexto para Agentes de IA
llm_context_manifest:
  always_load:
    - ".engineering/project.yaml"
    - "CONSTITUTION.md"
    - "AGENTS.md"
    - ".engineering/domain/DOMAIN.md"
    - ".engineering/architecture/ARCH.md"
    - ".engineering/reports/gaps.md"
  on_demand_directories:
    requirements: ".engineering/requirements/"
    specifications: ".engineering/specifications/"
    decisions: ".engineering/architecture/"
    reports: ".engineering/reports/"

# Configurações de Paridade (Apenas Modo Migration)
migration_parity:
  legacy_source_dir: "legacy/cobol/"
  target_source_dir: "src/"
  parity_specs_dir: ".engineering/specifications/"
  active_modules:
    - "MENU"
    - "CONTA"
    - "EXTRATO"
    - "UTIL"
    - "kbdread"
  excluded_modules:
    - "ADD-CLIENTE"
    - "x25-communication"
```
