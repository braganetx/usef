# 🌐 USEF — Universal Software Engineering Framework
## Sistema Operacional Unificado de Engenharia de Software, Validação de IA e Auditoria M&A

> **Idioma:** [English](README.md) | **Português (Brasil)**

> **Missão:** Capacitar equipes humanas de engenharia e agentes autônomos de Inteligência Artificial (LLMs) a conceber, especificar, construir, auditar e migrar software com precisão matemática, rastreabilidade bidirecional, viabilidade financeira e ausência total de alucinações de prontidão.

[![Standard](https://img.shields.io/badge/Architecture-Specification--Driven-blue.svg)](#)
[![Constitution](https://img.shields.io/badge/Norm-CONSTITUTION.md%20(19%20Artigos)-red.svg)](CONSTITUTION.md)
[![Agent Protocol](https://img.shields.io/badge/Protocol-AGENTS.md-green.svg)](AGENTS.md)
[![CLI Version](https://img.shields.io/badge/CLI-v2.3.0-orange.svg)](docs/CLI-REFERENCE.md)
[![IV&V Status](https://img.shields.io/badge/IV%26V%20Audit-DO--178C%20Level%20A-success.svg)](pillars/audit/scripts/pog_scanner.py)
[![Empirical Base](https://img.shields.io/badge/Reference-Reversa%20arXiv%3A2605.18684v1-purple.svg)](https://arxiv.org/abs/2605.18684)
[![License: Elastic 2.0](https://img.shields.io/badge/License-Elastic%202.0-yellow.svg)](LICENSE)

---

## 📑 Navegação Rápida
- [🚀 Como Usar com Agentes de IA / LLMs](#-como-usar-com-agentes-de-ia--llms)
- [💡 Como Avaliar uma Ideia em Markdown](#-como-avaliar-uma-ideia-em-markdown-viabilidade-tokens-e-custos)
- [⚡ Os Comandos Essenciais da CLI](#-os-comandos-essenciais-da-cli)
- [🔄 A Arquitetura Tripartite (Os 3 Pilares)](#-a-arquitetura-tripartite-os-3-pilares)
- [👤 Guia Rápido para Humanos (Tech Leads, Engenheiros e POs)](#-guia-rápido-para-humanos)
- [🤖 Guia Rápido para LLMs e Agentes de IA](#-guia-rápido-para-llms-e-agentes-de-ia)
- [🧠 O Motor Cirúrgico de Contexto (Anti-Lost in the Middle)](#-o-motor-cirúrgico-de-contexto-anti-lost-in-the-middle)
- [📚 Manuais e Documentação Técnica Completa](#-manuais-e-documentação-técnica-completa)
- [🧭 Mapa Completo do Repositório](#-mapa-completo-do-repositório)

---

## 🚀 Como Usar com Agentes de IA / LLMs

Quando você estiver no **Cursor, Claude Code, Windsurf, Antigravity ou Cline**, abra qualquer projeto e envie apenas este prompt no chat:

```text
Use o framework USEF (<CAMINHO_DO_USEF>) neste projeto.
```
*(Ou instale globalmente via `npm install -g @braganetx/usef` e execute `usef init .` ou `npx @braganetx/usef audit scan .` diretamente no terminal).*

### O que a LLM executa automaticamente:
1. Executa `usef init .` na raiz do projeto, instanciando a governança única em `.usef/`.
2. Instala `.usef/USEF_CONTEXT.md` (núcleo epistêmico de ~2.5k tokens), `.usef/USEF_AGENTS.md` e `.usef/HANDOFF.md`.
3. Gera `.clinerules`, `GEMINI.md`, `CLAUDE.md`, `AGENTS.md`, `.cursorrules` e `.github/copilot-instructions.md` de uma só origem (`cli/templates/LLM_RULES.md`) e instala 12 skills em `.claude/skills/` e `.agents/skills/`.
4. A IA passa a operar sob as 19 Leis da Constituição (incluindo Higiene de Sessão, Prevenção de Context Rot e Guardrails Militares Zero-Trust) e o Protocolo de 4 Estados (`CONFIRMED`, `INFERRED`, `GAP`, `NOT_VERIFIABLE`), **sem você precisar pedir para ler o framework novamente**.

📖 **Manual detalhado de prompts:** [docs/GUIA-PROMPT-E-INSTALACAO-LLM.md](docs/GUIA-PROMPT-E-INSTALACAO-LLM.md)

---

## 💡 Como Avaliar uma Ideia em Markdown (Viabilidade, Tokens e Custos)

Você tem uma ideia de SaaS ou produto anotada em um arquivo Markdown (`minha_ideia.md`)? O USEF avalia se vale a pena começar antes de você gastar uma única hora de código:

```bash
./cli/bin/usef product eval minha_ideia.md
```

### O que o motor avalia:
* **Anti-Ideia Vaga:** Avalia se o ICP pagador e a dor são reais ou se é uma proposta superficial.
* **Filtro da Morte Súbita:** Detecta riscos de *Thin-Wrapper* (casca de OpenAI), barreiras de GMUD cultural e tolerância à alucinação.
* **Unit Economics de Tokens de IA:** Calcula consumo mensal de tokens/usuário, COGS de inferência e exige Margem Bruta $\ge 75\%$.
* **Sizing de Engenharia:** Calcula Story Points, semanas até o MVP e custo financeiro ($) da mão de obra tradicional vs. acelerada com IA.
* **Veredicto Executivo:** **🟢 GO** (Aprovado), **🟡 PIVOT** (Ajustes obrigatórios) ou **🔴 KILL** (Inviável no formato atual).

---

## ⚡ Os Comandos Essenciais da CLI

A CLI do USEF (`usef` ou `./cli/bin/usef`) resume todo o ciclo de vida do framework:

```bash
# 1. Avaliar viabilidade de uma ideia a partir de Markdown
usef product eval minha_ideia.md

# 2. Inicializar ou atualizar a governança USEF com auto-injeção de contexto
usef init /caminho/do/projeto                  # Inicializa projeto (.usef/ único)
usef update [dir]                              # Sincroniza artefatos (.usef, skills, regras)
usef update --check                            # Sai com 1 se algo falta, foi editado à mão ou está em outra versão
usef update --self                             # Atualiza a CLI a partir do Git upstream

# 3. Protocolo de Sprint Handoff (Context Rot Prevention — Artigo XVII)
usef handoff status [dir]                      # Exibe status da sprint e próxima tarefa atômica
usef handoff next [dir]                        # Gera prompt cirúrgico enxuto para próxima sessão limpa
usef handoff create [dir]                      # Cria .usef/HANDOFF.md; o anterior vai para .usef/backups/

# 4. Engenharia Reversa de Legado (Paridade Reversa SDD)
usef reversa analyze .                         # Pipeline com 8 agentes de escavação
usef reversa forward .                         # Evolução guiada por BDD/TDD
usef reversa soul .                            # Exibe invariantes de negócio (SOUL.md)

# 5. Sizing de Esforço, Refatoração e Debugging Causal
usef dev pricing .                             # Horas de dev, Story Points e custos
usef dev debug triage "<erro>"                 # Triagem causal com teste reprodutor mandatório
usef dev refactor analyze .                    # Diagnóstico de acoplamento e poda de código morto
usef dev docs .                                # Gera portal HTML interativo (.usef/reports/portal.html)

# 6. Auditoria M&A, Militar e Zero-Trust Completa (DO-178C Nível A + NIST SP 800-218A + SLSA)
usef audit full .                              # Esteira completa 8 etapas (POG + Segredos + Licenças + Testes + Slopsquatting + RTM + Órfão)
usef audit scan .                              # Scanner de 12 anti-padrões e AST Python
usef audit test .                              # Executa testes reais do projeto alvo
usef audit visual .                            # Regressão visual Playwright e WCAG 2.2
usef audit deps .                              # Anti-Slopsquatting: valida dependências vs lockfile
usef audit sbom .                              # Gera SBOM CycloneDX JSON em .usef/reports/sbom.json
usef audit orphan . --strict                   # Checagem de Código Órfão e Dead Code (DO-178C Nível A)
usef audit rtm . --verify                      # Matriz de Rastreabilidade Bidirecional (ISO 29148)
```

---

## 🔄 A Arquitetura Tripartite (Os 3 Pilares)

O USEF consolida **três dimensões críticas** do ciclo de vida de tecnologia em um único ecossistema integrado:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               USEF OPERATING SYSTEM (Tripartite)                       │
├──────────────────────────┬──────────────────────────────┬──────────────────────────────┤
│ 💡 PILAR 1: PRODUTO & IA │ ⚙️ PILAR 2: ENGENHARIA USEF  │ 🔬 PILAR 3: DUE DILIGENCE    │
├──────────────────────────┼──────────────────────────────┼──────────────────────────────┤
│ • Filtro da Morte Súbita │ • Elicitação Formal (REQ)    │ • POG Scanner Automático     │
│ • Unit Economics (>75%)  │ • Modelagem de Domínio DDD   │ • Varredura de Segredos      │
│ • Engine Matrix Dinâmica │ • BDD & Parity Scenarios     │ • Auditoria de Licenças OSS  │
│ • Validação em 7 Dias    │ • Matriz Dinâmica de Testes  │ • 11 Checklists M&A          │
│ • Gestão de Mudança GMUD │ • Rastreabilidade Total      │ • Scorecard Padrão 0 a 100   │
└──────────────────────────┴──────────────────────────────┴──────────────────────────────┘
```

1. **[Pilar 1: Produto & Viabilidade](pillars/product/)**: Impede o desenvolvimento de produtos inviáveis através dos 4 Filtros da Morte Súbita, simulador de COGS/Tokens e matriz de roteamento dinâmico de LLMs.
2. **[Pilar 2: Engenharia de Software Core](framework/)**: Governa o ciclo de vida ponta a ponta com 14 papéis cognitivos especializados, schemas formais JSON e especificações executáveis em BDD Gherkin.
3. **[Pilar 3: Due Diligence & M&A](pillars/audit/)**: Automatiza a fiscalização técnica e a eliminação de anti-padrões (*POG*), garantindo código enterprise-grade pronto para rodadas de investimento ou aquisições corporativas.

---

## 👤 Guia Rápido para Humanos

Para engenheiros, arquitetos, tech leads e fundadores:

```mermaid
flowchart LR
    A[Validar Ideia & Tokens] --> B[Inicializar Memória Viva]
    B --> C[Orquestrar Agente com Contexto Enxuto]
    C --> D[Auditoria Anti-POG & Licenças]
    D --> E[Release Aprovada]
```

### Passo 1: Avalie a Viabilidade Financeira e de Negócio
Antes de aprovar sprints de desenvolvimento, execute o simulador financeiro:
```bash
./cli/bin/usef product economics --ticket 350 --modelo deepseek-v3
```
*Critério Constitucional:* O projeto só avança se a margem bruta projetada for $\ge 75\%$.

### Passo 2: Instancie a Memória Viva no Repositório
```bash
./cli/bin/usef init /meu/projeto
```
Isso cria a pasta `.usef/` com manifestos, diretórios de arquitetura, requisitos e o catálogo de incertezas (`reports/gaps.md`).

### Passo 3: Gere o Prompt Cirúrgico e Alimente sua LLM
Evite colar documentações inteiras no chat. Gere o payload exato:
```bash
./cli/bin/usef context plan greenfield > prompt_sistema.md
```
Cole o conteúdo no Claude, ChatGPT, Cursor ou Windsurf.

### Passo 4: Audite a Qualidade Antes de Aprovar
Antes de fazer merge do código gerado pela IA:
```bash
./cli/bin/usef audit scan /meu/projeto
./cli/bin/usef audit licenses /meu/projeto
```
Se a nota for inferior a 90/100, exija correções da LLM antes da homologação.

👉 **Leia o manual completo:** [Manual Operacional para Humanos](docs/MANUAL-HUMANO.md).

---

## 🤖 Guia Rápido para LLMs e Agentes de IA

Para Claude 3.7 Sonnet, GPT-4o, DeepSeek-V3/R1, Gemini 2.0 Flash/Pro, Llama 3.3 e agentes como Cursor Composer, Claude Code e Antigravity:

### Prompt de Ativação Universal
Copie e cole este bloco no início de qualquer sessão com o agente de IA:

```markdown
Você agora está operando sob o USEF (Universal Software Engineering Framework).
Antes de propor qualquer código ou arquitetura, siga estritamente este protocolo:

1. Leia e obedeça à CONSTITUTION.md (princípios inegociáveis) e ao AGENTS.md (regras do dia a dia).
2. Verifique se o diretório .usef/ existe. Carregue o project.yaml, requisitos ativos e .usef/HANDOFF.md.
3. Declare seu papel cognitivo ativo entre os papéis disponíveis.
4. Aplique o Protocolo Epistêmico de Quatro Estados:
   - [CONFIRMED]: Afirmação baseada em fatos literais do código ou execução de testes (com links/exit code 0).
   - [INFERRED]: Dedução probabilística explicitamente justificada.
   - [GAP]: Ausência de dados. Registre em reports/gaps.md. Gaps críticos impedem a codificação.
   - [NOT_VERIFIABLE]: Impossibilidade de verificação independente por falta de ambiente ou credencial.
5. Utilize o Universal ID System: REQ-XXX, DOMAIN-XXX, ARCH-XXX, SPEC-XXX, TASK-XXX, TEST-XXX.
6. Máquina de Estados: PLANNED → IMPLEMENTED → TESTED → VERIFIED → APPROVED → RELEASED.
7. Regra Anti-POG & Zero-Trust (Art. VI, XII e XVIII): Proibido mocks em produção, proibido localStorage para auth, proibida dependência sem lockfile (anti-slopsquatting).
8. Regra TDD & Rastreabilidade (Art. V, VIII e XVIII): Nenhum código sem teste prévio; código sem requisito é órfão reprovado na DO-178C.
9. Lei de Higiene de Sessão e Handoff (Art. XVII): Ao concluir a tarefa atômica com testes passando, atualize .usef/HANDOFF.md e emita o bloco de handoff para nova sessão limpa.

Aguarde o contexto cirúrgico (via 'usef context') para iniciar.
```

👉 **Leia o manual completo:** [Manual Operacional para LLMs e Agentes](docs/MANUAL-LLM-AGENTES.md).

---

## 🧠 O Motor Cirúrgico de Contexto (Anti-Lost in the Middle)

> [!IMPORTANT]
> Modelos de linguagem sofrem degradação de atenção quando sobrecarregados com prompts extensos. O USEF estabelece **orçamentos rígidos de tokens por fase**:

| Fase Operacional | Comando CLI | Payload Injetado | Teto Máximo |
|---|---|---|---|
| **Validação de Produto** | `usef context product` | `CONSTITUTION` + `FILTRO-MORTE-SUBITA` + `SCORECARD` | $\le \mathbf{3.500}$ tokens |
| **Planejamento / Arquitetura**| `usef context plan [modo]`| `CONSTITUTION` + `AGENTS` + `WORKFLOW do Modo` | $\le \mathbf{4.500}$ tokens |
| **Codificação de Tarefa (TDD)**| `usef context task "<nome>"` | Regras TDD + Anti-POG + Contrato da Tarefa | $\le \mathbf{2.800}$ tokens |
| **Due Diligence & M&A** | `usef context audit` | Artigos de auditoria da `CONSTITUTION` + `SCORING_GUIDE` + `MASTER_CHECKLIST` | $\le \mathbf{4.500}$ tokens |

---

## 📚 Manuais e Documentação Técnica Completa

O ecossistema dispõe de documentação especializada para cada necessidade:

| Documento | Público / Objetivo | Link |
|---|---|---|
| **Referência da CLI `usef`** | Manual exaustivo de todos os comandos, flags e saídas JSON | [docs/CLI-REFERENCE.md](docs/CLI-REFERENCE.md) |
| **Manual do Humano** | Guia prático de cabeceira para engenheiros, tech leads e POs | [docs/MANUAL-HUMANO.md](docs/MANUAL-HUMANO.md) |
| **Manual de LLMs e Agentes** | Protocolo epistêmico, máquina de estados e regras para IA | [docs/MANUAL-LLM-AGENTES.md](docs/MANUAL-LLM-AGENTES.md) |
| **Padrões de Engenharia** | Normas de BDD Gherkin, ADRs, Schemas JSON e Commits Git | [docs/PADROES-ENGENHARIA.md](docs/PADROES-ENGENHARIA.md) |
| **Constituição Inviolável** | Princípios normativos fundamentais e cláusulas pétreas | [CONSTITUTION.md](CONSTITUTION.md) |
| **Protocolo de Agentes** | Orquestração dos 14 papéis e limites de contexto | [AGENT-PROTOCOL.md](framework/AGENT-PROTOCOL.md) |

---

## 🧭 Mapa Completo do Repositório

```text
usef/
│
├── README.md                                 ← Porta de entrada unificada
├── CONSTITUTION.md                           ← Leis fundamentais e regras não-negociáveis
├── AGENTS.md                                 ← Regras de LLM (gerado por `usef compile`)
├── LICENSE                                   ← Licença MIT de código aberto
├── package.json                              ← Manifesto do pacote global (bin: usef)
│
├── docs/                                     ← MANUAIS E DOCUMENTAÇÃO TÉCNICA
│   ├── CLI-REFERENCE.md                      ← Referência completa de todos os comandos da CLI
│   ├── MANUAL-HUMANO.md                      ← Guia prático de cabeceira para humanos
│   ├── MANUAL-LLM-AGENTES.md                 ← Protocolo operacional para LLMs e agentes
│   ├── GUIA-PROMPT-E-INSTALACAO-LLM.md       ← Guia de prompts e integração com IDEs
│   └── PADROES-ENGENHARIA.md                 ← Padrões BDD, ADRs, Schemas e Git
│
├── pillars/                                  ← OS TRÊS PILARES UNIFICADOS
│   ├── product/                              ← [PILAR 1] PRODUTO, VIABILIDADE & UNIT ECONOMICS
│   │   ├── FILTRO-MORTE-SUBITA.md            ← 4 Filtros eliminatórios de negócio
│   │   ├── ENGINE-MATRIX.md                  ← Roteamento dinâmico de LLMs (Flash vs R1 vs Sonnet)
│   │   ├── ESTEIRA-7-DIAS.md                 ← Validação ágil de pretótipo em 1 semana ao Pix
│   │   ├── simulador_unit_economics.py       ← Simulador avançado de COGS, tokens, RAG e Caching
│   │   └── templates/SCORECARD-PRODUTO.md    ← Scorecard formal de viabilidade
│   │
│   ├── reversa/                              ← [PILAR 2] ENGENHARIA REVERSA & PARIDADE SDD
│   │   ├── REVERSA_ORCHESTRATOR.md           ← Orquestrador do pipeline de escavação
│   │   └── agents/                           ← 8 Agentes especializados (Scout, Archaeologist...)
│   │
│   └── audit/                                ← [PILAR 3] DUE DILIGENCE, M&A & ANTI-POG
│       ├── checklists/                       ← 12 Checklists M&A (00_MASTER a 12_TESTING_MODERN)
│       ├── scripts/
│       │   ├── pog_scanner.py                ← Scanner de gambiarras e anti-padrões (0-100)
│       │   ├── secret_leak_scan.sh           ← Scanner de chaves e credenciais expostas
│       │   ├── license_audit.py              ← Auditoria de conformidade de licenças OSS (IP)
│       │   ├── coverage_report.sh            ← Agregador de cobertura de testes automatizados
│       │   ├── build_test_runner.js          ← Executor determinístico de builds e testes reais
│       │   ├── ui_visual_audit.js            ← Auditoria de regressão visual e WCAG 2.2
│       │   └── audit_run.sh                  ← Execução integrada de auditoria
│       └── templates/
│           ├── REPORT_TEMPLATE.md            ← Relatório formal M&A para investidores
│           ├── RISK_MATRIX.md                ← Matriz formal de riscos (Critical/Major/Minor)
│           └── REMEDIATION_PLAN.md           ← Plano de remediação estruturado de 90 dias
│
├── cli/                                      ← CLI UNIFICADO (USEF Engine em Node.js)
│   ├── bin/usef                              ← Executável principal de linha de comando
│   ├── commands/                             ← Subcomandos (init, update, product, dev, audit, context, reversa...)
│   ├── templates/                            ← Templates de injeção automática (.usef, rules, skills)
│   └── package.json                          ← Manifesto da ferramenta CLI
│
├── framework/                                ← CONCEITO NORMATIVO DE ENGENHARIA
│   ├── lifecycle/ (LIFECYCLE.md, MODES.md)   ← Ciclo de vida e 4 modos operacionais
│   ├── patterns/                             ← Padrões arquiteturais e sentinelas autônomas
│   ├── decision-rules/                       ← Matriz agnóstica de seleção arquitetural
│   └── quality-model/                        ← Estratégia de testes dinâmicos e BDD
│
├── agents/                                   ← OS 14 PAPÉIS COGNITIVOS ESPECIALIZADOS
├── templates/                                ← MODELOS DE ARTEFATOS FORMAIS (BDD, ADR, Playwright)
├── schemas/                                  ← VALIDAÇÃO FORMAL VIA JSON SCHEMA (Draft-07)
├── tests/                                    ← SUÍTE UNIFICADA DE TESTES (Node.js + Python 3)
└── workflows/                                ← FLUXOS PASSO A PASSO GUIADOS
```

---

## 🏛️ A Memória Viva (`.usef/`)

O USEF rompe com o modelo de documentação externa estática e abandonada. Toda a memória técnica reside diretamente no diretório `.usef/` no coração de cada repositório:
- **Versionada com o Git:** Evolui no mesmo commit que altera o código-fonte.
- **Rastreabilidade Bidirecional:** Conecta cada linha de teste e código ao requisito original.
- **Contexto Imediato para Agentes:** Qualquer LLM que entra no projeto lê `.usef/` antes de qualquer alteração, eliminando o tempo de onboarding e evitando quebras acidentais de arquitetura.

---

## 🔬 Fundamentação Científica

O USEF é construído sobre pesquisas empíricas de ponta em engenharia de software assistida por inteligência artificial:
1. **Reversa Framework:** *A Reverse Documentation Engineering Framework for Converting Legacy Software into Operational Specifications for AI Agents* (Macedo & Costa, 2026 — [arXiv:2605.18684v1](https://arxiv.org/abs/2605.18684)).
2. **SpecDD:** *Specification-Driven Development for Agentic Coding* (Local, versionable source of truth).
3. **Hexagonal Architecture & DDD:** Domain-Driven Design agnóstico de tecnologia e infraestrutura (Sairyss, 2023).
4. **SWE-bench & SWE-agent:** Metodologia de resolução atômica de problemas de engenharia com evidências de teste reproduzíveis.

---

## 📄 Licença

Distribuído sob a licença **Elastic License 2.0 (ELv2)**. Consulte [`LICENSE`](LICENSE) para mais informações.
