# 📁 DOT-ENGINEERING-STRUCTURE.md — Guia do Knowledge Base `.engineering/`
## A Memória Operacional Viva do Projeto dentro do Repositório Git

> **Framework:** USEF (Universal Software Engineering Framework)  
> **Status:** Normativo  
> **Conceito Central:** A pasta `.engineering/` não é documentação estática ou descartável. Ela é a **base de conhecimento versionada** que alimenta humanos e agentes de IA a cada ciclo de evolução.

---

## 1. Topologia Padrão da Pasta `.engineering/`

Todo projeto governado pelo USEF deve manter a seguinte árvore de diretórios na raiz do repositório:

```text
meu-projeto/
│
├── src/                                  ← Código-fonte da aplicação
├── tests/                                ← Suíte de testes automatizados
├── infra/                                ← Configurações de infraestrutura (IaC, Docker)
│
├── .engineering/                         ← KNOWLEDGE BASE VIVO DO PROJETO
│   │
│   ├── project.yaml                      ← Manifesto de configuração e contexto do projeto
│   ├── CONSTITUTION.md                   ← Cópia local vinculante dos princípios USEF
│   │
│   ├── discovery/                        ← Contexto de negócio, atores e escopo
│   │   ├── DISCOVERY.md                  ← Declaração do problema e personas
│   │   └── LEGACY-INVENTORY.md           ← Inventário de código (no modo Existing)
│   │
│   ├── requirements/                     ← Requisitos formalizados
│   │   ├── REQ-001.md
│   │   └── REQ-002.md
│   │
│   ├── domain/                           ← Modelo conceitual puro de negócio
│   │   ├── DOMAIN.md                     ← Glossário ubíquo e agregados
│   │   └── context-map.mermaid           ← Mapa de contextos delimitados
│   │
│   ├── architecture/                     ← Estrutura técnica e decisões
│   │   ├── ARCH.md                       ← Visão geral da arquitetura e C4
│   │   ├── ADR-001.md                    ← Registro de decisão arquitetural
│   │   └── ADR-002.md
│   │
│   ├── decisions/                        ← Decisões táticas ou provisórias
│   │   └── DEC-001.md
│   │
│   ├── specifications/                   ← Especificações executáveis (BDD)
│   │   ├── SPEC-001.feature              ← Cenários de novas funcionalidades
│   │   ├── PARITY-001.feature            ← Cenários de paridade comportamental
│   │   ├── ui-specs.md                   ← Especificação de componentes e rotas
│   │   └── data-model.md                 ← Modelo entidade-relacionamento (ERD)
│   │
│   ├── test-strategy/                    ← Estratégia adaptativa de testes
│   │   └── TEST-PLAN.md                  ← Matriz dinâmica instanciada
│   │
│   ├── security/                         ← Segurança e Threat Modeling
│   │   ├── THREAT-MODEL.md               ← Análise de ameaças STRIDE
│   │   └── compliance.md                 ← Controles LGPD, PCI-DSS, SOC2
│   │
│   ├── operations/                       ← Guias operacionais e observabilidade
│   │   ├── DEPLOYMENT-RUNBOOK.md         ← Instruções de deploy e contingência
│   │   └── slo-sli.md                    ← Métricas e metas de serviço
│   │
│   ├── migrations/                       ← Planos e históricos de migração
│   │   ├── MIGRATION-PLAN.md             ← Estratégia de migração e paridade
│   │   └── PARITY-MATRIX.md              ← Matriz de equivalência legado x alvo
│   │
│   └── reports/                          ← Evidências empíricas e auditorias
│       ├── confidence-report.md          ← Relatório epistêmico de confiança
│       ├── gaps.md                       ← Catálogo priorizado de lacunas
│       ├── questions.md                  ← Perguntas para validação humana
│       ├── test-execution-report.md      ← Logs e relatórios de execução de testes
│       ├── security-scan.md              ← Relatório de análise estática e CVEs
│       ├── performance-benchmarks.md     ← Métricas k6 de latência e RPS
│       └── traceability.json             ← Grafo completo de rastreabilidade
│
├── AGENTS.md                             ← Instrução de operação para LLMs no repositório
└── README.md                             ← Documentação pública de entrada
```

---

## 2. Princípios de Governança da Pasta `.engineering/`

1. **Commit Obrigatório no Git:** A pasta `.engineering/` **NUNCA** deve constar no `.gitignore`. Ela deve ser versionada com o mesmo rigor do código-fonte.
2. **Atualização Atômica:** Qualquer Pull Request que altere regras de negócio ou contratos deve incluir a atualização dos arquivos correspondentes em `.engineering/`.
3. **Fonte de Verdade Primária:** Antes de propor alterações em código, agentes de IA devem ler o conteúdo de `.engineering/` para compreender o estado atual do sistema sem cometer alucinações.
