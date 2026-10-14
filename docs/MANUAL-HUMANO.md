# 👤 Manual Operacional do USEF para Humanos
## Guia Prático para Engenheiros, Tech Leads, Product Owners e Auditores

> **Framework:** Universal Software Engineering Framework (USEF v1.0.0)  
> **Objetivo:** Orientar humanos na condução disciplinada do ciclo de vida de software assistido por IA, eliminando retrabalho, alucinações de prontidão e código de baixa qualidade.

---

## 📑 Sumário
1. [A Nova Função do Engenheiro no Ecossistema de IA](#1-a-nova-função-do-engenheiro-no-ecossistema-de-ia)
2. [Fluxo 1: Validando a Viabilidade de um Produto de IA (Antes de Codificar)](#2-fluxo-1-validando-a-viabilidade-de-um-produto-de-ia-antes-de-codificar)
3. [Fluxo 2: Inicializando e Governando a Memória Viva (`.engineering/`)](#3-fluxo-2-inicializando-e-governando-a-memória-viva-engineering)
4. [Fluxo 3: Orquestrando Agentes de IA com Injeção Cirúrgica de Contexto](#4-fluxo-3-orquestrando-agentes-de-ia-com-injeção-cirúrgica-de-contexto)
5. [Fluxo 4: Engenharia Reversa e Migração com Paridade Estrita](#5-fluxo-4-engenharia-reversa-e-migração-com-paridade-estrita)
6. [Fluxo 5: Conduzindo Auditorias Técnicas e Due Diligence M&A](#6-fluxo-5-conduzindo-auditorias-técnicas-e-due-diligence-ma)
7. [Boas Práticas e Perguntas Frequentes (FAQ)](#7-boas-práticas-e-perguntas-frequentes-faq)

---

## 1. A Nova Função do Engenheiro no Ecossistema de IA

No paradigma do USEF, o engenheiro de software humano **não deve gastar horas digitando código boilerplate repetitivo**. 

Sua função eleva-se para a de um **Auditor de Domínio e Arquiteto de Sistemas**:
- **Você define a especificação:** Redige requisitos claros (`REQ-XXX`) e modelos de domínio (`DOMAIN-XXX`).
- **Você arbitra decisões de negócio:** Resolve gaps e incertezas (`GAP-XXX`) que a IA não pode adivinhar.
- **Você fiscaliza a conformidade:** Garante que o código gerado possua testes, siga a [CONSTITUTION.md](file:///home/adao/Dev/infra/engineering-framework/CONSTITUTION.md) e atinja nota máxima no scanner anti-gambiarras.

---

## 2. Fluxo 1: Validando a Viabilidade de um Produto de IA (Antes de Codificar)

Antes de escrever uma única linha de código para um produto baseado em IA, todo engenheiro ou PO deve submeter a ideia a um crivo rigoroso de produto e finanças:

```text
Ideia ──► Filtro Morte Súbita ──► Engine Matrix ──► Unit Economics (>75%) ──► Pretótipo 7 Dias
```

### Passo 1.1: Aplicar o Filtro da Morte Súbita
Consulte os critérios eliminatórios do framework:
```bash
./cli/bin/usef product validate
```
Verifique se a sua solução incorre em alguma das 4 armadilhas mortais:
1. **Thin Wrapper:** É apenas uma casca sobre a OpenAI que pode ser engolida por um update de plataforma?
2. **Resistência Humana / GMUD:** Exige que usuários mudem hábitos profundamente arraigados sem incentivo claro?
3. **Alucinação Fatal:** Uma taxa de erro de 2% no modelo causa prejuízo financeiro irreversível ou risco de vida?
4. **Unit Economics Proibitivo:** O custo de inferência por cliente ultrapassa 25% da mensalidade cobrada?

### Passo 1.2: Simular o Custo de Tokens e Margem Bruta
Simule o custo real de COGS da sua aplicação antes de assinar contratos de nuvem ou APIs:
```bash
# Simulação com ticket de R$ 350 usando DeepSeek-V3
./cli/bin/usef product economics --ticket 350 --modelo deepseek-v3

# Simulação com ticket de R$ 290 usando Gemini 2.0 Flash com RAG e Caching
./cli/bin/usef product economics --ticket 290 --modelo gemini-2.0-flash --rag --caching
```

> [!IMPORTANT]
> **Regra Constitucional Artigo XII:** Produtos de software de IA desenvolvidos sob o USEF **devem ter margem bruta projetada superior a 75%** após dedução dos custos diretos de inferência, embeddings e computação. Se o simulador acusar margem menor, ajuste o modelo ou o modelo de cobrança antes de avançar.

---

## 3. Fluxo 2: Inicializando e Governando a Memória Viva (`.engineering/`)

O USEF não armazena documentação em wikis externas abandonadas. Toda a memória técnica do projeto reside dentro do repositório, na pasta `.engineering/`.

### Passo 2.1: Inicializar a Estrutura no Projeto
```bash
# Inicializar em um projeto existente ou recém-criado
./cli/bin/usef init /caminho/do/projeto
```

Isso gera automaticamente:
```text
.engineering/
├── CONSTITUTION.md         # Leis invioláveis do projeto
├── project.yaml            # Metadados e limites de qualidade
├── discovery/              # Problema e hipóteses de valor
├── requirements/           # Arquivos REQ-XXX.md formais
├── domain/                 # Modelo conceitual e entidades DDD
├── architecture/           # Visão arquitetural e diagramas C4
├── decisions/              # ADRs (Architectural Decision Records)
├── specifications/         # Cenários BDD Gherkin (.feature)
├── test-strategy/          # Matriz dinâmica de testes
├── security/               # Threat Model (STRIDE) e Zero-Trust
├── operations/             # SLOs, métricas e runbooks
├── migrations/             # Planos de transição e paridade
└── reports/
    ├── gaps.md             # Incertezas catalogadas
    └── questions.md        # Dúvidas abertas para validação humana
```

### Passo 2.2: O Ciclo de Gestão de Gaps (`reports/gaps.md`)
Quando um agente de IA estiver trabalhando, ele nunca deve "adivinhar" regras faltantes. Ele registrará incertezas em `.engineering/reports/gaps.md`:

| ID Gap | Módulo | Severidade | Descrição | Ação Humana |
|---|---|---|---|---|
| `GAP-001` | Auth | **Critical** | O login aceita login social (Google) ou apenas e-mail/senha? | **Você define:** "Apenas e-mail corporativo". |
| `GAP-002` | Billing | **Moderate** | Qual o comportamento se o webhook do gateway falhar 3x? | **Você define:** "Reprovar e notificar via Slack". |

> [!CAUTION]
> Gaps marcados como **Critical** paralisam imediatamente a geração de código até que você, humano, insira a resposta no arquivo!

---

## 4. Fluxo 3: Orquestrando Agentes de IA com Injeção Cirúrgica de Contexto

Para evitar o efeito "Lost in the Middle" (onde LLMs ignoram instruções quando sobrecarregadas com prompts gigantescos), utilize o comando `usef context`:

```text
Engenheiro ──► usef context <fase> ──► Copia Payload Mínimo ──► LLM (Cursor / Claude / GPT) ──► Código Preciso
```

### Passo 3.1: Gerando o Contexto de Planejamento (~4.5k tokens)
Ao iniciar um épico ou funcionalidade:
```bash
./cli/bin/usef context plan greenfield > prompt_planejamento.md
```
Abra o chat da sua LLM (Claude, ChatGPT, Cursor Composer, etc.) e cole o conteúdo gerado junto com a sua demanda de negócio. A IA responderá respeitando a [CONSTITUTION.md](file:///home/adao/Dev/infra/engineering-framework/CONSTITUTION.md) e o formato formal de especificação.

### Passo 3.2: Gerando o Contexto Atômico de Codificação (~2.8k tokens)
Quando o plano estiver aprovado e você for implementar uma tarefa específica:
```bash
./cli/bin/usef context task "Criar endpoint POST /auth/login com JWT" > prompt_tarefa.md
```
O payload injetará na IA as regras estritas de:
- Especificar o teste de integração antes do código funcional (TDD).
- Proibição absoluta de credenciais hardcoded e dados sensíveis em `localStorage`.
- Formato de evidência técnica auditável.

---

## 5. Fluxo 4: Engenharia Reversa e Migração com Paridade Estrita

Se você foi alocado em um repositório legado sem documentação, ou precisa migrar um monolito antigo para uma nova stack moderna:

### Passo 4.1: Consultar o Workflow de Migração
```bash
./cli/bin/usef dev plan migration
```

### Passo 4.2: Especificar Parity Scenarios (BDD Gherkin)
Nunca migre código tentando "adivinhar" o que a versão antiga fazia. Gere o template de paridade:
```bash
./cli/bin/usef dev parity
```
Salve cenários em `.engineering/specifications/PARITY.feature` mapeando o comportamento de ponta a ponta. A migração só é considerada concluída quando o mesmo teste passa com 100% de sucesso na stack antiga e na nova.

---

## 6. Fluxo 5: Conduzindo Auditorias Técnicas e Due Diligence M&A

Antes de entregar uma release para homologação ou preparar um projeto para captação de investimento / auditoria de M&A:

### Passo 6.1: Executar o Scanner Anti-Gambiarras (Anti-POG)
```bash
./cli/bin/usef audit scan /caminho/do/projeto
```
O scanner varre o projeto contra 10 anti-padrões fatais (`POG-001` a `POG-010`) e emite uma nota de 0 a 100:
- **90 a 100:** Enterprise Grade (Pronto para auditoria externa).
- **75 a 89:** Bom (Pequenos ajustes cosméticos necessários).
- **Menor que 75:** Reprovado. Risco crítico de segurança ou manutenibilidade.

### Passo 6.2: Auditar Licenças de Terceiros e Propriedade Intelectual
```bash
./cli/bin/usef audit licenses /caminho/do/projeto
```
Garante que nenhuma biblioteca com licença viral agressiva (GPLv3 / AGPLv3) foi acidentalmente introduzida no seu código proprietário, o que anularia o valor da empresa em um processo de M&A.

### Passo 6.3: Executar a Auditoria Completa Integrada
```bash
./cli/bin/usef audit full /caminho/do/projeto
```

---

## 7. Boas Práticas e Perguntas Frequentes (FAQ)

### P: Devo comitar a pasta `.engineering/` no Git?
**R: Sim, impreterivelmente.** A pasta `.engineering/` é parte essencial do repositório, exatamente como os testes e o código-fonte. Ela garante que qualquer novo engenheiro ou agente de IA que clone o projeto já saiba toda a história e regras do sistema.

### P: A LLM começou a gerar código sem testes. O que faço?
**R:** Rejeite a resposta imediatamente invocando o Artigo VII da Constituição:
> *"Rejeito a implementação. Segundo o Artigo VII da CONSTITUTION.md do USEF, nenhuma linha de código de produção é aceita sem o respectivo teste automatizado especificado. Forneça o teste correspondente primeiro."*

### P: Como integrar o USEF ao meu editor (VS Code, Cursor, Windsurf)?
**R:** Instale a CLI globalmente via `npm link` dentro de `cli/`. Em seguida, você pode configurar tarefas de terminal (`tasks.json`) para rodar `usef audit scan` ou executar os comandos diretamente no terminal integrado.
