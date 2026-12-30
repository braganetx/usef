# 🚀 Guia de Instalação, Prompts para LLMs e Descoberta de Ideias

> **USEF OS (Universal Software Engineering Framework)**  
> **Objetivo:** Manual prático para desenvolvedores e agentes de IA sobre como instalar o framework, inicializar projetos do zero, avaliar ideias em Markdown e governar sistemas existentes.

---

## 📑 Índice
1. [O Prompt Universal para Qualquer Agente de IA](#1-o-prompt-universal-para-qualquer-agente-de-ia)
2. [O Que a LLM Executa Automaticamente](#2-o-que-a-llm-executa-automaticamente)
3. [Como Avaliar uma Ideia em Markdown (Viabilidade, Tokens e Custos)](#3-como-avaliar-uma-ideia-em-markdown-viabilidade-tokens-e-custos)
4. [Criando um Novo Projeto (Greenfield) a Partir de uma Ideia](#4-criando-um-novo-projeto-greenfield-a-partir-de-uma-ideia)
5. [Auditoria e Refatoração de Projeto Existente (Legado)](#5-auditoria-e-refatoração-de-projeto-existente-legado)
6. [Resumo dos Comandos de Terminal (CLI)](#6-resumo-dos-comandos-de-terminal-cli)
7. [Comandos Slash Conversacionais nos Chats (Cursor, Claude Code)](#7-comandos-slash-conversacionais-nos-chats-cursor-claude-code)

---

## 1. O Prompt Universal para Qualquer Agente de IA

Quando você estiver no **Cursor, Claude Code, Windsurf, Antigravity ou Cline** e abrir um projeto novo ou existente, basta enviar esta instrução no chat:

```text
Use o framework USEF (<CAMINHO_DO_USEF>) neste projeto.
```

*(Substitua pelo caminho do `usef` na sua máquina, ou utilize a CLI global `usef init .`).*

---

## 2. O Que a LLM Executa Automaticamente

Ao receber esse comando, a LLM executa nos bastidores:

```bash
usef init .
# ou: node /caminho/do/usef/cli/bin/usef init .
```

Isso gera instantaneamente no projeto:
1. **`.usef/USEF_CONTEXT.md`:** Contexto epistêmico enxuto (~2.5k tokens) com o protocolo de 4 estados (`CONFIRMED`, `INFERRED`, `GAP`, `NOT_VERIFIABLE`) e leis anti-POG.
2. **`.usef/USEF_AGENTS.md`:** Papéis cognitivos e confronto adversarial.
3. **Regras de LLM/IDE:** `.clinerules`, `GEMINI.md`, `CLAUDE.md`, `AGENTS.md`, `.cursorrules` e `.github/copilot-instructions.md`, idênticos e gerados de uma só origem. Não edite à mão: `usef update --check` reprova.
4. **`CLAUDE.md`:** Lido nativamente pelo Claude Code e assistentes Anthropic.
5. **`.github/copilot-instructions.md`:** Lido nativamente pelo Copilot.
6. **`.claude/skills/` e `.agents/skills/`:** 11 skills conversacionais prontas para uso via comandos slash (`/usef-reverse`, `/usef-forward`, `/usef-update`, etc.).
7. **`.usef/`:** Estrutura de memória viva (requisitos, arquitetura, relatórios, bugs).

> 💡 **Você nunca mais precisa dizer "leia o framework" a cada sessão.** A IA já acorda blindada contra alucinações.

---

## 3. Como Avaliar uma Ideia em Markdown (Viabilidade, Tokens e Custos)

Se você tem uma anotação de ideia de produto, rascunho de SaaS ou pitch em um arquivo `.md` (ex: `minha_ideia.md`):

### Via CLI:
```bash
usef product eval minha_ideia.md
```

### O Que o Motor Analisa:
1. **Anti-Ideia Vaga & ICP:** Analisa se o público comprador é claro, se a dor é quantificada e se a arquitetura tem tese real de valor.
2. **Filtro da Morte Súbita (Eliminatório):**
   - *Risco de Thin-Wrapper:* É apenas uma casca sobre a API da OpenAI sem defensabilidade?
   - *Risco de GMUD:* Exige mudança drástica de hábito cultural das pessoas?
   - *Tolerância a Alucinações:* Se a IA errar 5%, o negócio quebra? Exige Human-in-the-Loop?
3. **Unit Economics de Tokens de IA:**
   - Consumo projetado de tokens/mês por usuário ativo (com RAG, áudio, texto).
   - COGS de inferência em dólar ($/usuário).
   - Margem Bruta Projetada (exigência constitucional de $\ge 75\%$).
4. **Sizing de Horas, Prazo e Custo de Mão de Obra:**
   - Estimativa de Story Points para o MVP.
   - Horas humanas tradicionais vs. Horas aceleradas com agentes USEF (~3.8x mais rápido).
   - Custo financeiro estimado da mão de obra ($).
   - Semanas estimadas até o primeiro deploy funcional.
5. **Veredicto Executivo Formal:**
   - 🟢 **GO:** Ideia com excelentes fundamentos econômicos e técnicos.
   - 🟡 **PIVOT:** Ideia aprovada com ressalvas — ajustes obrigatórios antes de escrever código.
   - 🔴 **KILL:** Inviável no modelo atual — economiza semanas de esforço inútil.

---

## 4. Criando um Novo Projeto (Greenfield) a Partir de uma Ideia

Se o veredito for **GO**, crie a pasta do projeto e inicie a especificação:

```bash
# 1. Cria a pasta e inicializa a governança USEF
mkdir meu-novo-saas
cd meu-novo-saas
usef init .

# 2. No chat do agente, dispare a descoberta:
/usef-new "Construir plataforma de automação previdenciária com base em minha_ideia.md"
```

A IA conduzirá o ciclo formal:
`Ideia ➔ Validação de Produto ➔ REQ-001 ➔ Domínio DDD ➔ ADR Arquitetural ➔ BDD (.feature) ➔ TDD (Código)`

---

## 5. Auditoria e Refatoração de Projeto Existente (Legado)

Se o projeto já existe e você quer reestruturá-lo ou colocá-lo no padrão ouro:

```bash
# 1. No diretório do projeto legado:
usef init .

# 2. Engenharia Reversa (8 Agentes especializados extraem a inteligência oculta):
usef reversa analyze .
# (Ou no chat: /usef-reverse)

# 3. Auditoria Técnica Completa M&A (Anti-POG + Segredos + Testes Reais):
usef audit full .

# 4. Evolução Segura Feature por Feature (TDD):
usef reversa forward .
# (Ou no chat: /usef-forward)
```

---

## 6. Resumo dos Comandos de Terminal (CLI)

```bash
# INICIALIZAÇÃO & ATUALIZAÇÃO
usef init [dir]                    # Inicializa pasta com memória viva e auto-injeção de contexto
usef init [dir] --refresh-context  # Atualiza regras e skills; não toca no código nem no HANDOFF.md
usef update [dir]                  # Sincroniza artefatos (.usef, skills, regras) com a versão mais recente
usef update --check                # Sai com 1 se há pendência ou edição manual; não altera arquivos
usef update --self                 # Atualiza a instalação do framework a partir do Git upstream

# PRODUTO & VIABILIDADE (PILAR 1)
usef product eval <ideia.md>       # Avalia viabilidade, tokens, prazo e custos de uma ideia
usef product economics [flags]     # Simulador matemático de Unit Economics de IA
usef product validate              # Exibe as regras eliminatórias do Filtro da Morte Súbita

# ENGENHARIA & CICLO DE VIDA (PILAR 2)
usef dev pricing [dir]             # Sizing de Story Points, horas de dev e custos ($)
usef dev debug triage "<erro>"     # Triagem causal de bug com teste reprodutor mandatório
usef dev debug fix <BUG-XXX>       # Roda a suíte; encerra se um teste com o ID do bug no nome passar
usef dev refactor analyze [dir]    # Diagnóstico de refatoração, acoplamento e código morto
usef dev refactor verify [dir]     # Validação constitucional de testes prévios antes de refatorar
usef dev docs [dir]                # Compila portal executivo interativo em HTML (portal.html)

# ENGENHARIA REVERSA (PARIDADE REVERSA)
usef reversa analyze [dir]         # Pipeline de engenharia reversa com 8 agentes
usef reversa analyze --autonomous  # Execução autônoma sem pausas
usef reversa forward [dir]         # Evolução iterativa de BDD para código (TDD)
usef reversa soul [dir]            # Exibe o SOUL.md do projeto

# AUDITORIA M&A & DUE DILIGENCE (PILAR 3)
usef audit full [dir]              # Esteira completa: POG + Segredos + Licenças + Testes Reais + RTM
usef audit test [dir]              # Executa testes reais do alvo e grava stdout/stderr bruto
usef audit scan [dir]              # Scanner de 12 anti-padrões e AST Python com Commit Freeze
usef audit visual [dir]            # Regressão visual Playwright multi-viewport e WCAG 2.2
usef audit rtm [dir]               # Gera a Matriz de Rastreabilidade Bidirecional (ISO 29148)
```

---

## 7. Comandos Slash Conversacionais nos Chats (Cursor, Claude Code)

Disponíveis diretamente na janela de conversa da sua IDE:

* `/usef-reverse` (ou `/reversa`): Transforma código legado em especificações operacionais e `SOUL.md`.
* `/usef-new`: Conduz a criação de um projeto do zero com validação de produto e BDD.
* `/usef-forward`: Implementa a próxima especificação BDD com ciclo TDD (Red-Green-Refactor).
* `/usef-migrate`: Conduz modernização de stack com cenários de paridade estrita.
* `/usef-debugger`: Triagem causal de defeitos com exigência de teste reprodutor.
* `/usef-refactor`: Refatoração segura com preservação de comportamento.
* `/usef-pricing`: Sizing de esforço e estimativa financeira.
* `/usef-audit`: Auditoria técnica completa e geração da Matriz RTM.
* `/usef-docs`: Compilação do portal HTML interativo.
* `/usef-update`: Sincronização e atualização de regras, skills e contexto com o framework.
