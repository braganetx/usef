# 🌐 Walkthrough: Unificação Tripartite do USEF e CLI
## Universal Software Engineering Framework (USEF OS)

Consolidamos com sucesso a unificação dos três ecossistemas em um único repositório integrado em [`/home/adao/Dev/infra/engineering-framework`](file:///home/adao/Dev/infra/engineering-framework):
1. **Pilar 1:** Produto, Viabilidade & Token Economics (incorporando e aprimorando [`framework-validacao-ia`](file:///home/adao/Dev/infra/framework-validacao-ia))
2. **Pilar 2:** Engenharia de Software Core, Domínio, BDD e Paridade (o núcleo `USEF Core`)
3. **Pilar 3:** Due Diligence, M&A & Anti-POG (incorporando e corrigindo [`due-diligence`](file:///home/adao/Dev/infra/due-diligence))
4. **CLI Unificado em Node.js:** Executável [`cli/bin/usef`](file:///home/adao/Dev/infra/engineering-framework/cli/bin/usef) com motor cirúrgico de injeção de contexto (*Context-on-Demand*).

---

## 📦 Sumário da Estrutura Tripartite Entregue

```text
engineering-framework/
│
├── 📜 README.md                                  ← Visão geral tripartite e guia do CLI
├── 📜 CONSTITUTION.md                            ← Princípios invioláveis (inclui Art. XI Economics e Art. XII Anti-POG)
├── 🤖 AGENTS.md                                  ← Protocolo de trabalho e orçamento estrito de tokens
│
├── 💡 pillars/product/                           ← [PILAR 1] PRODUTO, VIABILIDADE & TOKENS
│   ├── FILTRO-MORTE-SUBITA.md                    ← 4 Filtros eliminatórios com modelo epistêmico
│   ├── ENGINE-MATRIX.md                          ← Roteamento dinâmico de LLMs (Flash vs R1 vs Sonnet)
│   ├── ESTEIRA-7-DIAS.md                         ← Esteira de pretótipo ao Pix em 1 semana
│   ├── simulador_unit_economics.py               ← Simulador com semantic caching, RAG e break-even
│   └── templates/
│       ├── SCORECARD-PRODUTO.md                  ← Scorecard quantitativo de aprovação
│       └── CASOS-PRATICOS-EVAL.md                ← Biblioteca de casos avaliados
│
├── ⚙️ pillars/engineering/ (ou framework/)       ← [PILAR 2] NÚCLEO DE ENGENHARIA (USEF Core)
│   ├── framework/lifecycle/                      ← LIFECYCLE.md e MODES.md
│   ├── framework/decision-rules/                 ← ARCHITECTURE-SELECTION.md
│   ├── framework/quality-model/                  ← TEST-STRATEGY.md, COVERAGE-MODEL.md, BDD-GUIDE.md
│   ├── agents/                                   ← 14 Agentes especializados com separação cognitiva
│   ├── templates/                                ← REQ, ADR, FEATURE.feature, PARITY.feature, MIGRATION-PLAN
│   ├── schemas/                                  ← Schemas JSON formais (Draft-07)
│   └── workflows/                                ← Greenfield, Existing, Evolution, Migration, Bugfix, Modernization
│
├── 🔬 pillars/audit/                             ← [PILAR 3] DUE DILIGENCE, M&A & ANTI-POG
│   ├── checklists/                               ← 11 Checklists M&A (00_MASTER a 11_HUMAN_CAPITAL)
│   ├── scripts/
│   │   ├── pog_scanner.py                        ← Scanner de gambiarras e anti-padrões
│   │   ├── secret_leak_scan.sh                   ← Varredura de credenciais e chaves expostas
│   │   ├── license_audit.py                      ← [NOVO] Auditoria de licenças virais (GPL vs MIT)
│   │   ├── coverage_report.sh                    ← [NOVO] Agregador de cobertura de testes
│   │   └── audit_run.sh                          ← Execução unificada da esteira de auditoria
│   ├── templates/
│   │   ├── REPORT_TEMPLATE.md                    ← Relatório formal M&A para investidores
│   │   ├── DATA_ROOM_CHECKLIST.md                ← Checklist de Data Room técnico
│   │   ├── RISK_MATRIX.md                        ← [NOVO] Matriz formal de riscos (Critical/Major/Minor)
│   │   └── REMEDIATION_PLAN.md                   ← [NOVO] Plano de remediação pós-auditoria de 90 dias
│   └── docs/
│       ├── METHODOLOGY.md                        ← Metodologia de auditoria
│       ├── GLOSSARY.md                           ← Glossário técnico
│       └── SCORING_GUIDE.md                      ← [NOVO] Guia de pontuação quantitativa 0-100
│
└── 💻 cli/                                       ← CLI UNIFICADO (Node.js)
    ├── bin/usef                                  ← Ponto de entrada executável (chmod +x)
    ├── commands/
    │   ├── init.js                               ← Instanciação de .engineering/
    │   ├── product.js                            ← Comandos de viabilidade e unit economics
    │   ├── dev.js                                ← Comandos de engenharia e paridade
    │   ├── audit.js                              ← Scanners anti-POG, segredos e licenças
    │   └── context.js                            ← Motor Cirúrgico de Injeção de Contexto
    └── package.json                              ← Manifesto npm (@usef/cli)
```

---

## 🔬 Correções Realizadas nas Lacunas do `due-diligence` Original

Foram implementados os **5 arquivos que estavam ausentes** no repositório original do due diligence:
1. [`license_audit.py`](file:///home/adao/Dev/infra/engineering-framework/pillars/audit/scripts/license_audit.py): Inspeciona dependências e alerta riscos de contaminação por licenças copyleft (GPL/AGPL).
2. [`coverage_report.sh`](file:///home/adao/Dev/infra/engineering-framework/pillars/audit/scripts/coverage_report.sh): Agregador de relatórios de cobertura LCOV/XML e verificação de suítes de teste.
3. [`RISK_MATRIX.md`](file:///home/adao/Dev/infra/engineering-framework/pillars/audit/templates/RISK_MATRIX.md): Matriz estruturada de riscos (Critical / Major / Minor).
4. [`REMEDIATION_PLAN.md`](file:///home/adao/Dev/infra/engineering-framework/pillars/audit/templates/REMEDIATION_PLAN.md): Cronograma quinzenal de remediação de 90 dias.
5. [`SCORING_GUIDE.md`](file:///home/adao/Dev/infra/engineering-framework/pillars/audit/docs/SCORING_GUIDE.md): Critérios objetivos de pontuação de 0 a 100 com instant kill gates.

---

## ⚡ O Motor Cirúrgico de Contexto (Prevenção de Sobrecarga de Tokens)

O comando `usef context <fase>` resolve o problema do "Lost in the Middle":

| Comando | Escopo Injetado | Teto de Tokens |
|---|---|---|
| `./cli/bin/usef context product` | `CONSTITUTION` + `FILTRO-MORTE-SUBITA` + `SCORECARD` | ~3.500 tokens |
| `./cli/bin/usef context plan greenfield` | `CONSTITUTION` + `AGENTS` + `WORKFLOW-GREENFIELD` | ~4.500 tokens |
| `./cli/bin/usef context task "Nome da Tarefa"` | Regras de TDD, Anti-POG e rastreabilidade da tarefa | ~2.800 tokens |
| `./cli/bin/usef context audit` | `CONSTITUTION` + `SCORING-GUIDE` + `MASTER-CHECKLIST` | ~4.500 tokens |

---

## 🧪 Validação dos Comandos Executados

1. **CLI Help:** `./cli/bin/usef --help` ──► ✅ Exibição categorizada de comandos.
2. **Simulador de Unit Economics:** `./cli/bin/usef product economics --ticket 350 --modelo deepseek-v3` ──► ✅ Margem bruta calculada em 95.31% (R$ 1.40 em tokens).
3. **Auditoria de Licenças:** `./cli/bin/usef audit licenses .` ──► ✅ Varredura executada com sucesso (zero contaminações virais).
4. **Gerador de Contexto:** `./cli/bin/usef context task "Criar endpoint JWT"` ──► ✅ Payload enxuto gerado instantaneamente.
