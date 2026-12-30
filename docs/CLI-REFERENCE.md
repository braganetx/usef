# 💻 Referência Completa da CLI `usef`
## Manual Técnico de Comandos, Flags, Orçamento de Tokens e Integração CI/CD

> **Versão da CLI:** veja `usef --version` (origem única: `package.json`)  
> **Runtime:** Node.js $\ge$ 18.x com Python 3.9+ para scripts auxiliares  
> **Executável:** `cli/bin/usef` (ou comando global `usef`)  
> **Repositório:** [https://github.com/braganetx/usef](https://github.com/braganetx/usef)

---

## 📑 Índice
1. [Instalação e Modos de Execução](#1-instalação-e-modos-de-execução)
2. [Inicialização de Memória Viva (`usef init`)](#2-inicialização-de-memória-viva-usef-init)
   - 2.1 [Atualização e Sincronização (`usef update`)](#21-atualização-e-sincronização-usef-update)
3. [Pilar 1: Produto & Viabilidade (`usef product`)](#3-pilar-1-produto--viabilidade-usef-product)
4. [Pilar 2: Engenharia de Software (`usef dev`)](#4-pilar-2-engenharia-de-software-usef-dev)
5. [Pilar 3: Due Diligence & Anti-POG (`usef audit`)](#5-pilar-3-due-diligence--anti-pog-usef-audit)
6. [Motor Cirúrgico de Contexto para LLMs (`usef context`)](#6-motor-cirúrgico-de-contexto-para-llms-usef-context)
7. [Tabela de Códigos de Saída (Exit Codes)](#7-tabela-de-códigos-de-saída-exit-codes)
8. [Integração Contínua (CI/CD GitHub Actions)](#8-integração-contínua-cicd-github-actions)

---

## 1. Instalação e Modos de Execução

Você pode executar o `usef` diretamente pelo repositório ou instalá-lo globalmente no seu ambiente:

### Modo 1: Instalação Global via NPM Link (Recomendado)
```bash
cd /caminho/do/usef
npm link
# Agora disponível em qualquer diretório do terminal:
usef --help
```

### Modo 2: Execução Direta
```bash
# A partir da raiz do repositório usef
./cli/bin/usef --help
```

### Modo 3: Invocação via Node.js
```bash
node /caminho/do/usef/cli/bin/usef <comando>
```

---

## 2. Inicialização de Memória Viva (`usef init`)

Inicializa o diretório padronizado `.usef/` no projeto alvo, criando a estrutura de memória viva para agentes e humanos.

### Sintaxe
```bash
./cli/bin/usef init [caminho_do_projeto]
```

### Argumentos
| Argumento | Tipo | Padrão | Descrição |
|---|---|---|---|
| `caminho_do_projeto` | String (opcional) | `.` (diretório atual) | Diretório onde a pasta `.usef/` será instanciada |

### O que o comando cria:
- `.usef/project.yaml`: Manifesto de identidade, estilo arquitetural e quality gates do projeto.
- `.usef/CONSTITUTION.md`: Cópia local dos princípios invioláveis de engenharia.
- `.usef/reports/gaps.md`: Tabela estruturada para catálogo e triagem de incertezas (`GAP-XXX`).
- `.usef/reports/questions.md`: Log de alinhamento com Product Owners e Tech Leads.
- **11 Diretórios Operacionais:**
  - `discovery/`, `requirements/`, `domain/`, `architecture/`, `decisions/`, `specifications/`, `test-strategy/`, `security/`, `operations/`, `migrations/`, `reports/`.

### Exemplo
```bash
# Inicializar a memória viva em um novo microsserviço
./cli/bin/usef init /home/usuario/Dev/billing-service
```

---

## 2.1 Atualização e Sincronização (`usef update`)

Mantém projetos sincronizados com as atualizações mais recentes do framework USEF, atualizando artefatos de contexto epistêmico (`.usef/`), skills de IDE (`.claude/skills/`, `.agents/skills/`), regras (`.cursorrules`, `CLAUDE.md`, `.github/copilot-instructions.md`) e a constituição, sem sobrescrever o código do projeto ou os arquivos de negócio em `.usef/`.

Também permite atualizar o próprio framework via Git (`usef update --self`).

### Sintaxe
```bash
./cli/bin/usef update [caminho_do_projeto] [flags]
./cli/bin/usef update --self [flags]
```

### Argumentos e Flags
| Flag / Opção | Tipo | Descrição |
|---|---|---|
| `[caminho_do_projeto]` | String (opcional) | Diretório do projeto alvo (padrão: `.`) |
| `--check` | Flag | Apenas verifica se há atualizações pendentes sem modificar arquivos no disco |
| `--dry-run` | Flag | Simula a atualização e lista todos os arquivos que seriam criados/alterados |
| `--force` | Flag | Mantida por compatibilidade: o `update` já substitui arquivos editados e guarda a versão anterior em `.usef/backups/` |
| `--self` ou `--framework` | Flag | Atualiza o próprio repositório Git do USEF via `git pull` |

### Exemplos
```bash
# Atualizar artefatos do projeto atual
./cli/bin/usef update

# Verificar se o projeto está defasado em relação à versão instalada
./cli/bin/usef update --check

# Simular atualização e inspecionar delta
./cli/bin/usef update --dry-run

# Atualizar o framework USEF a partir do repositório Git upstream
./cli/bin/usef update --self
```

---

## 3. Pilar 1: Produto & Viabilidade (`usef product`)

Comandos para garantir que nenhum produto de IA seja construído sem comprovação matemática de margem bruta e viabilidade de negócio.

### 3.1. `usef product validate`
Exibe os 4 Filtros da Morte Súbita (*Thin Wrapper*, Resistência Humana/GMUD, Risco de Alucinação Fatal e *Unit Economics Proibitivo*).
```bash
./cli/bin/usef product validate
```

### 3.2. `usef product economics`
Simula o COGS mensal, custo de tokens de entrada/saída, chamadas RAG, economia por Semantic Caching e ponto de equilíbrio (*break-even*).

```bash
./cli/bin/usef product economics [FLAGS]
```

#### Flags Disponíveis
| Flag | Tipo | Padrão | Descrição |
|---|---|---|---|
| `--ticket <valor>` | Float | `199.0` | Valor cobrado do cliente em R$/mês |
| `--modelo <id>` | String | `gemini-2.0-flash` | Modelo de IA a ser simulado (veja lista abaixo) |
| `--mensagens <n>` | Inteiro | `1200` | Média de mensagens/interações por usuário/mês |
| `--tokens-in <n>` | Inteiro | `800` | Tokens médios de entrada por interação |
| `--tokens-out <n>` | Inteiro | `300` | Tokens médios de saída por interação |
| `--caching` | Flag booleana | `false` | Aplica 60% de taxa de acerto de cache de contexto |
| `--rag` | Flag booleana | `false` | Inclui custos de embedding e busca vetorial ($0.05 / 1k queries) |
| `--taxa-cambio <usd>` | Float | `5.80` | Cotação do Dólar para cálculo em Reais |
| `--json` | Flag booleana | `false` | Exporta a análise em JSON estruturado para pipelines |

#### Modelos Pré-Configurados
- `gemini-2.0-flash` (Padrão: $0.10 in / $0.40 out por 1M tokens)
- `deepseek-v3` ($0.14 in / $0.28 out por 1M tokens)
- `deepseek-r1` ($0.55 in / $2.19 out por 1M tokens)
- `gpt-4o-mini` ($0.15 in / $0.60 out por 1M tokens)
- `gpt-4o` ($2.50 in / $10.00 out por 1M tokens)
- `claude-3-5-sonnet` ($3.00 in / $15.00 out por 1M tokens)
- `claude-3-5-haiku` ($0.80 in / $4.00 out por 1M tokens)

#### Exemplos
```bash
# Simular DeepSeek-V3 com ticket R$ 350
./cli/bin/usef product economics --ticket 350 --modelo deepseek-v3

# Simular Gemini 2.0 Flash com RAG e Caching ativados
./cli/bin/usef product economics --ticket 290 --modelo gemini-2.0-flash --caching --rag

# Exportar JSON de viabilidade para CI ou documentação
./cli/bin/usef product economics --ticket 497 --modelo deepseek-v3 --json > viabilidade.json
```

### 3.3. `usef product matrix`
Exibe a matriz de seleção dinâmica de modelos (Flash vs Reasoning vs Frontier) baseada na complexidade da tarefa.
```bash
./cli/bin/usef product matrix
```

---

## 4. Pilar 2: Engenharia de Software (`usef dev`)

Comandos para governança do ciclo de vida, paridade funcional e integridade de artefatos.

### 4.1. `usef dev plan <modo>`
Exibe o fluxo formal de execução passo a passo para o modo selecionado.

```bash
./cli/bin/usef dev plan <greenfield | existing | evolution | migration | bugfix | modernization>
```

#### Modos Suportados
- `greenfield`: Da ideia à arquitetura limpa em projetos do zero.
- `existing`: Engenharia reversa para repositórios legados sem documentação.
- `evolution`: Adição de nova funcionalidade com análise prévia de impacto.
- `migration`: Troca de linguagem/framework com paridade estrita de comportamento.
- `bugfix`: Resolução cirúrgica de defeitos orientada por teste de regressão.
- `modernization`: Refatoração estrutural com isolamento de domínios.

### 4.2. `usef dev parity`
Exibe a especificação e o template padrão de **Parity Scenarios BDD (Gherkin)** para garantir paridade 1:1 em migrações.
```bash
./cli/bin/usef dev parity
```

### 4.3. `usef dev check`
Confere se a pasta `.usef/` do diretório atual tem os itens essenciais. Sai com 1 se a pasta ou algum item faltar.
```bash
./cli/bin/usef dev check
```

---

## 5. Pilar 3: Due Diligence & Anti-POG (`usef audit`)

Comandos de auditoria automatizada padrão investidor para eliminar gambiarras técnicas, credenciais vazadas e violações de propriedade intelectual antes de qualquer entrega ou rodada de M&A.

### 5.1. `usef audit scan [diretorio]`
Executa o scanner automatizado de anti-padrões e POG (*Programação Orientada a Gambiarra*), pontuando a base de código de 0 a 100.

```bash
./cli/bin/usef audit scan /caminho/do/projeto
```

#### Anti-Padrões Verificados
- `POG-001`: Dados de autenticação ou chaves privadas salvos em `localStorage` ou `sessionStorage`.
- `POG-002`: Mocks ou stubs ativos fora de diretórios de teste.
- `POG-003`: Tratamento de erro silencioso (`catch (e) {}` vazio).
- `POG-004`: `sleep()` / `setTimeout()` utilizados para sincronizar chamadas assíncronas.
- `POG-005`: Comentários `TODO`/`FIXME` contendo palavras-chave críticas ("gambiarra", "temporario", "hack").
- `POG-006`: `console.log()` ou `print()` soltos em código de produção.
- `POG-007`: Injeção de HTML crua e vulnerável a XSS (`innerHTML`, `dangerouslySetInnerHTML`).
- `POG-008`: Desativação forçada de checagem de tipos (`@ts-ignore`, `eslint-disable`).
- `POG-009`: Credenciais, chaves ou tokens hardcoded em código fonte.
- `POG-010`: Conexões e queries diretas de banco de dados no frontend.

### 5.2. `usef audit secrets [diretorio]`
Varre recursivamente o diretório em busca de chaves privadas (`BEGIN RSA PRIVATE KEY`), chaves de API (`AKIA...`, `sk-ant-...`, `ghp_...`) e tokens de nuvem.
```bash
./cli/bin/usef audit secrets /caminho/do/projeto
```

### 5.3. `usef audit licenses [diretorio]`
Analisa manifestos de dependências (`package.json`, etc.) e cataloga todas as bibliotecas de terceiros, emitindo alerta para licenças com risco de contaminação viral (GPL/AGPL em código proprietário).
```bash
./cli/bin/usef audit licenses /caminho/do/projeto
```

### 5.4. `usef audit coverage [diretorio]`
Localiza relatórios de cobertura de testes (`coverage/lcov.info`, `.coverage`, etc.) e emite sumário de cobertura de código.
```bash
./cli/bin/usef audit coverage /caminho/do/projeto
```

### 5.5. `usef audit rtm [diretorio]`
Gera a **Matriz de Rastreabilidade de Requisitos (RTM)** em conformidade com as normas **ISO/IEC/IEEE 29148:2018** e os padrões de **NASA IV&V**. Compila os requisitos, especificações BDD, código fonte, testes/E2E, estado epistêmico (`CONFIRMED`, `INFERRED`, `GAP`, `NOT_VERIFIABLE`) e exporta o relatório formatado em `.usef/reports/RTM_MATRIX.md`.
```bash
# Visualizar no terminal e exportar para .usef/reports/RTM_MATRIX.md
./cli/bin/usef audit rtm /caminho/do/projeto

# Exportar para arquivo customizado
./cli/bin/usef audit rtm /caminho/do/projeto --output /caminho/relatorio_rtm.md
```

### 5.6. `usef audit deps [diretorio]`
Varredura anti-alucinação de pacotes (**Anti-Slopsquatting Defense**) em conformidade com a norma **NIST SP 800-218A**. Compara as dependências declaradas em `package.json` ou `requirements.txt` contra o lockfile hermético oficial (`package-lock.json`, `yarn.lock`, `poetry.lock`) para prevenir injeção de malware por bibliotecas alucinadas. Só confere npm, pnpm, yarn, bun e Python: dependências de Go, Rust, Java e outros saem com código 2 (`NOT_VERIFIABLE`).
```bash
./cli/bin/usef audit deps /caminho/do/projeto
```

### 5.7. `usef audit sbom [diretorio]`
Gera o **Software Bill of Materials (SBOM)** no formato padrão **CycloneDX JSON v1.4**, atendendo às exigências da **SLSA Nível 3/4** e da ordem executiva americana para segurança da cadeia de suprimentos de software (**NIST SP 800-218**).
```bash
# Salva automaticamente em .usef/reports/sbom.json
./cli/bin/usef audit sbom /caminho/do/projeto
```

### 5.8. `usef audit orphan [diretorio]`
Varredura estrita de **Código Órfão e Dead Code** conforme **DO-178C Nível A** e **NASA IV&V**. Compara recursivamente todos os arquivos de código-fonte de implementação contra os requisitos e especificações mapeados na RTM (`.usef/reports/traceability.json`). Código sem rastreabilidade bidirecional é reprovado.
```bash
# Modo relatório
./cli/bin/usef audit orphan /caminho/do/projeto

# Modo estrito para CI/CD (retorna exit code 1 se houver código órfão)
./cli/bin/usef audit orphan /caminho/do/projeto --strict

# Exportar para JSON
./cli/bin/usef audit orphan /caminho/do/projeto --json
```

### 5.9. `usef audit full [diretorio]`
Executa a esteira integrada completa de 8 etapas para Due Diligence M&A, Auditoria Militar e Zero-Trust:
1. Scan Anti-POG e Anti-Patterns (Commit Freeze SLSA)
2. Scan de Segredos Vazados (chaves, tokens, JWTs)
3. Auditoria de Licenças OSS (contaminação GPL/AGPL)
4. Verificação Real de Build, Lint & Testes (NASA IV&V)
5. Anti-Slopsquatting & Validação de Lockfiles (NIST SP 800-218A)
6. Matriz de Rastreabilidade Bidirecional (ISO 29148)
7. Checagem de Código Órfão e Dead Code (DO-178C Nível A)
```bash
./cli/bin/usef audit full /caminho/do/projeto
```

---

## 5.10. Protocolo de Sprint Handoff (`usef handoff`)
### Prevenção de Context Rot e Lost-in-the-Middle (Stanford / Berkeley / Anthropic)

Implementação nativa do Artigo XVII da Constituição USEF. Garante que cada sessão de chat com LLM seja restrita a uma sprint atômica, salvando o estado no disco e gerando o comando enxuto para passagem de bastão limpa para a próxima sessão.

```bash
# Exibe o status da última sprint e próxima tarefa atômica
./cli/bin/usef handoff status [diretorio]

# Gera o bloco de prompt cirúrgico para colar em nova sessão
./cli/bin/usef handoff next [diretorio]

# Cria .usef/HANDOFF.md com o template; se já existir, a versão anterior vai para .usef/backups/
./cli/bin/usef handoff create [diretorio]
```

---

## 6. Motor Cirúrgico de Contexto para LLMs (`usef context`)

> [!IMPORTANT]
> **O Problema do "Lost in the Middle":** Modelos de linguagem perdem drasticamente a precisão quando inundados com documentações monolíticas de 30.000 tokens.
> O comando `usef context` resolve isso gerando **payloads cirúrgicos e mínimos** estritamente delimitados para cada fase operacional.

### 6.1. `usef context product` (~3.5k tokens)
Monta o prompt para avaliação de produto: `CONSTITUTION.md` + `FILTRO-MORTE-SUBITA.md` + `SCORECARD-PRODUTO.md`.
```bash
# Visualizar no terminal
./cli/bin/usef context product

# Redirecionar para arquivo de prompt
./cli/bin/usef context product > prompt_validacao.md

# Copiar direto para a área de transferência (Linux/macOS)
./cli/bin/usef context product | xclip -selection clipboard   # Linux
./cli/bin/usef context product | pbcopy                       # macOS
```

### 6.2. `usef context plan [modo]` (~4.5k tokens)
Monta o prompt para arquitetos e planejadores: `CONSTITUTION.md` + `framework/AGENT-PROTOCOL.md` + `workflows/<modo>/WORKFLOW.md`.
```bash
# Planejamento de projeto novo (Greenfield)
./cli/bin/usef context plan greenfield > prompt_planejamento.md

# Planejamento de engenharia reversa de legado (Existing)
./cli/bin/usef context plan existing > prompt_legado.md

# Planejamento de migração de tecnologia (Migration)
./cli/bin/usef context plan migration > prompt_migracao.md
```

### 6.3. `usef context task "<nome da tarefa>"` (~2.8k tokens)
Gera o payload atômico e ultra-focado para codificação de uma tarefa pontual, blindado com as 4 regras invioláveis de TDD e Anti-POG.
```bash
./cli/bin/usef context task "Criar Auth JWT com Refresh Token" > prompt_tarefa.md
```

### 6.4. `usef context audit` (~4.5k tokens)
Monta o prompt para auditoria e due diligence: `SCORING_GUIDE.md` e `00_MASTER_CHECKLIST.md` inteiros, e da `CONSTITUTION.md` os artigos IV, V, VI, VIII e XII e os quatro estados. A saída avisa quais artigos ficaram de fora.
```bash
./cli/bin/usef context audit > prompt_auditoria.md
```

---

## 7. Tabela de Códigos de Saída (Exit Codes)

O CLI segue os padrões POSIX de exit code para integração segura em pipelines e scripts de automação:

| Código | Significado | Exemplo de Ocorrência |
|---|---|---|
| `0` | Sucesso / Aprovação | Scan POG sem falhas críticas, licenças conformes, context gerado |
| `1` | Violação de Política / Erro | Alerta crítico de POG encontrado, segredo vazado, comando inválido |
| `2` | Erro de Sintaxe ou Parâmetro | Parâmetro desconhecido ou flag inválida informada |

---

## 8. Integração Contínua (CI/CD GitHub Actions)

Exemplo de workflow pronto para `.github/workflows/usef-audit.yml` para bloquear PRs que contenham gambiarras ou segredos vazados:

```yaml
name: USEF Quality Gate & Security Audit

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  audit:
    name: USEF Anti-POG & M&A Scan
    runs-on: ubuntu-latest

    steps:
      - name: Checkout do Código
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'

      - name: Executar Auditoria Anti-POG
        run: |
          ./cli/bin/usef audit scan .

      - name: Executar Auditoria de Licenças OSS
        run: |
          ./cli/bin/usef audit licenses .

      - name: Varredura de Segredos Vazados
        run: |
          ./cli/bin/usef audit secrets .

      - name: Geração da Matriz de Rastreabilidade (RTM ISO 29148)
        run: |
          ./cli/bin/usef audit rtm .
```

---

### 8.1. Fases obrigatórias (`usef gate`)

```bash
usef gate .                # pasta de trabalho; não examina as fases
usef gate . --staged       # conteúdo que entra no commit (é o que o hook roda)
usef gate . --base REF     # tudo o que HEAD acrescentou desde REF (é o que o CI roda)
```

Sem `--tier`, vale o `usef_tier` de `.usef/project.yaml`; sem ele, Tier 1. O hook é instalado por `usef compile . --install-hook`, e o CI modelo está em `templates/llmops/usef-gate.yml`.

Cada requisito indica em `.usef/reports/traceability.json` a evidência das fases:

| Fase | Evidência exigida |
|---|---|
| Escopo | `.usef/requirements/REQ-XXX.md` com critério de aceite e `specifications` com cenário |
| Viabilidade | arquivo em `phases.viabilidade` com os quatro filtros |
| Arquitetura | `architecture`; Tier 2 exige `adr`; Tier 3 exige também `security` |
| Sprint | `tasks` e arquivo em `phases.sprint` que cite o requisito ou a tarefa |
| Código | todo arquivo de produção alterado listado em `code_files` |
| QA | `tests` existentes e suíte verde |
| Documentação | arquivo em `phases.documentacao` alterado com uma linha nova que cite o requisito |
| Entrega | commit no ramo principal ou CI; antes disso a documentação aparece como `GAP` pendente |

```json
"phases": { "viabilidade": ".usef/discovery/VIABILIDADE.md", "sprint": ".usef/SPRINTS.md", "documentacao": ["CHANGELOG.md"] }
```

Formato dos filtros de viabilidade, uma linha para cada (Dor Real, Disposição a Pagar, Viabilidade Técnica, Defensabilidade):

```markdown
- Dor Real: CONFIRMED — entrevistas.md — "trecho literal que existe na fonte"
- Defensabilidade: NOT_VERIFIABLE — motivo
- Decisão do usuário: GO — motivo
```

A última linha só é exigida quando há filtro `NOT_VERIFIABLE`. O gate confere se o trecho existe na fonte, não se a fonte é verdadeira. Limites em `.usef/requirements/REQ-007.md`.

---

## 9. Engenharia Reversa de Especificações (`usef reversa`)
### Paridade e Superação da Metodologia Reversa (Macedo & Costa, 2026)

Converte projetos legados e sem documentação em especificações formais, diagramas C4 e contratos operacionais executáveis.

```bash
# Executa a pipeline completa (Scout → Archaeologist → Detective → Architect → Writer → Reviewer)
./cli/bin/usef reversa analyze [diretorio]

# Executa em modo autônomo sem pausas intermediárias
./cli/bin/usef reversa analyze [diretorio] --autonomous

# Evolução iterativa de especificações para código (TDD / Red-Green-Refactor)
./cli/bin/usef reversa forward [diretorio]

# Consulta de checkpoints e estado da pipeline
./cli/bin/usef reversa status [diretorio]

# Exibe o documento fundamental SOUL.md
./cli/bin/usef reversa soul [diretorio]

# Lista os 8 agentes especializados de escavação
./cli/bin/usef reversa agents
```

---

## 10. Sizing, Pricing & Estimativa de Esforço (`usef dev pricing`)

Analisa o footprint do código (SLOC, ramificações lógicas, endpoints, queries) e modela custos e prazos de desenvolvimento:

```bash
./cli/bin/usef dev pricing [diretorio] [--rate=VALOR_HORA_USD]
```

- **Entregável:** `.usef/reports/PRICING_ESTIMATE.md`.
- **Cenários Comparados:** Equipe Humana Tradicional vs. Equipe Aumentada por Agentes USEF (~3.8x mais rápida).

---

## 11. Motor Causal de Debugging (`usef dev debug`)

Triagem causal e resolução de defeitos ancorada na Matriz RTM:

```bash
# Inicia triagem causal e gera ticket BUG-XXX
./cli/bin/usef dev debug triage "<descrição do erro>" --severity=CRITICAL

# Lista defeitos cadastrados
./cli/bin/usef dev debug list

# Roda a suíte e só encerra se um teste com o ID do bug no nome (ex.: "BUG-001 token expirado") passar.
# Sem isso sai com 1 e o defeito continua aberto. Não confere se o teste falhava antes da correção.
./cli/bin/usef dev debug fix BUG-001
```

---

## 12. Portal Executivo e Documentação HTML (`usef dev docs`)

Compila todas as especificações, matriz RTM, diagramas C4/Mermaid, SOUL e gaps em um portal HTML interativo autocontido:

```bash
./cli/bin/usef dev docs [diretorio]
```

- **Entregável:** `.usef/reports/portal.html` (abertura direta no navegador via `file://`).

---

## 13. Refatoração Segura & Modernização (`usef dev refactor`)

```bash
# Analisa oportunidades de modularização, desacoplamento e poda de código morto
./cli/bin/usef dev refactor analyze [diretorio]

# Validação constitucional de testes prévios ativos antes de refatorar
./cli/bin/usef dev refactor verify [diretorio]
```

---

## 14. Comandos Slash Conversacionais para IDEs

Ao rodar `usef init`, são instaladas skills prontas em `.claude/skills/` e `.agents/skills/`:

| Comando de Chat | Ação Executada |
|---|---|
| `/usef-reverse` (ou `/reversa`) | Pipeline de Engenharia Reversa de Legado |
| `/usef-new` | Greenfield completo da ideia ao código |
| `/usef-forward` | Evolução iterativa de BDD para código |
| `/usef-migrate` | Modernização com Parity Scenarios estritos |
| `/usef-debugger` | Triagem causal de defeitos e teste de regressão |
| `/usef-refactor` | Refatoração e modernização segura |
| `/usef-pricing` | Sizing de Story Points e estimativa de custos |
| `/usef-audit` | Auditoria técnica e Due Diligence M&A |
| `/usef-docs` | Compilação do Portal HTML interativo |

