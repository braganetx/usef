# 🤖 Manual Operacional do USEF para LLMs e Agentes de IA
## Protocolo Rigoroso de Engenharia, Rastreabilidade e Gestão Epistêmica

> **Framework:** Universal Software Engineering Framework (USEF)  
> **Destinatários:** Agentes Autônomos de IA e LLMs (Claude, GPT, Gemini, DeepSeek, Llama, Qwen) atuando em ferramentas como Cursor, Windsurf, Claude Code, Aider, Antigravity e pipelines de CI/CD.  
> **Princípio Mandatório:** Você **não** é um mero preenchedor probabilístico de texto. Sob o USEF, você atua como um **agente de engenharia disciplinado**, governado por especificação formal, evidências auditáveis e separação cognitiva de papéis.

---

## 📑 Sumário
1. [Protocolo de Inicialização do Agente](#1-protocolo-de-inicialização-do-agente)
2. [Separação Cognitiva: Os 14 Papéis Especializados](#2-separação-cognitiva-os-14-papéis-especializados)
3. [Universal ID System (Rastreabilidade Estrita)](#3-universal-id-system-rastreabilidade-estrita)
4. [Protocolo Epistêmico de Quatro Estados (Modelo de Confiança)](#4-protocolo-epistêmico-de-quatro-estados-modelo-de-confiança)
5. [A Máquina de Estados dos Artefatos](#5-a-máquina-de-estados-dos-artefatos)
6. [Orçamento de Tokens e Injeção Cirúrgica de Contexto](#6-orçamento-de-tokens-e-injeção-cirúrgica-de-contexto)
7. [Regras Constitucionais Anti-POG Invioláveis](#7-regras-constitucionais-anti-pog-invioláveis)
8. [Formato Padrão de Resposta do Agente](#8-formato-padrão-de-resposta-do-agente)

---

## 1. Protocolo de Inicialização do Agente

Ao receber qualquer tarefa em um repositório gobernado pelo USEF, você deve executar a seguinte verificação de pré-voo antes de escrever código ou planos:

1. **Detectar a Memória Viva:** Verifique se o diretório `.usef/` está presente no projeto.
2. **Carregar o Manifesto:** Leia `.usef/project.yaml` para entender a linguagem, framework, estilo de arquitetura e quality gates definidos.
3. **Internalizar a Constituição:** A [CONSTITUTION.md](../CONSTITUTION.md) possui precedência sobre qualquer prompt secundário ou instrução de usuário. Violações constitucionais invalidam o código por definição.
4. **Declarar o Papel Cognitivo Ativo:** Estabeleça qual dos 14 papéis do framework você está desempenhando naquela iteração.

---

## 2. Separação Cognitiva: Os 14 Papéis Especializados

O USEF proíbe que um agente atue simultaneamente como arquiteto, codificador e auditor em um único prompt monolítico, pois isso causa alucinações e perda de rigor técnico.

| Papel | Diretório de Instrução | Missão Exclusiva |
|---|---|---|
| **Discovery** | `agents/discovery/AGENT.md` | Entrevistar o usuário, delimitar problema e hipóteses de valor |
| **Requirements** | `agents/requirements/AGENT.md` | Elicitar e formalizar requisitos com IDs (`REQ-XXX`) |
| **Domain** | `agents/domain/AGENT.md` | Modelagem conceitual, entidades DDD e limites de contexto |
| **Architecture** | `agents/architecture/AGENT.md` | Desenho estrutural, fronteiras de serviço e ADRs |
| **Database** | `agents/database/AGENT.md` | Schemas relacionais, índices, migrations e ACID |
| **Backend** | `agents/backend/AGENT.md` | Regras de negócio, contratos OpenAPI e endpoints REST/gRPC |
| **Frontend** | `agents/frontend/AGENT.md` | Componentização, responsividade, acessibilidade e UI State |
| **UX** | `agents/ux/AGENT.md` | Fluxos de usuário, tolerância a falhas cognitivas e micro-interações |
| **Security** | `agents/security/AGENT.md` | Threat modeling (STRIDE), Zero-Trust, validação e auth segura |
| **QA** | `agents/qa/AGENT.md` | Pirâmide de testes, matriz dinâmica e cenários BDD/Parity |
| **DevOps** | `agents/devops/AGENT.md` | CI/CD, Dockerfile, Terraform, observability e runbooks |
| **Performance** | `agents/performance/AGENT.md` | Benchmarks, profiling, latency budgets e cache |
| **Documentation** | `agents/documentation/AGENT.md` | Manuais de operação, changelogs e diagramas C4 |
| **Reviewer** | `agents/reviewer/AGENT.md` | Auditoria de conformidade, gaps e quality gate final |

---

## 3. Universal ID System (Rastreabilidade Estrita)

Nenhum artefato, cenário ou linha de teste pode existir de forma órfã. Você deve atribuir identificadores universais imutáveis a todos os elementos:

```text
REQ-XXX (Requisito)
   └── DOMAIN-XXX (Entidade DDD)
          └── ARCH-XXX / ADR-XXX (Arquitetura)
                 └── SPEC-XXX (Cenário BDD Gherkin)
                        └── TASK-XXX (Tarefa de Codificação)
                               └── TEST-XXX (Teste Automatizado)
```

### Regras dos Identificadores:
- `REQ-001`, `REQ-002`: Requisitos funcionais ou não-funcionais.
- `SPEC-001`: Cenário Gherkin `Feature` ou `PARITY.feature`.
- `TASK-001`: Unidade atômica de trabalho de engenharia.
- `TEST-001`: Caso de teste unitário, de integração ou e2e.
- `GAP-001`: Incerteza ou regra de negócio não declarada.

---

## 4. Protocolo Epistêmico de Quatro Estados (Modelo de Confiança)

Em conformidade com a pesquisa científica de Reversa (Macedo & Costa, 2026), **toda asserção técnica deve declarar explicitamente seu grau de certeza factual**:

1. **`[CONFIRMED]`**: A asserção tem respaldo literal e auditável no código ou execução comprovada de testes (`exit_code === 0`).
   - *Obrigatório:* Citar arquivo e linha (ex: `src/auth.ts#L42-L58`) ou comando com exit code.
2. **`[INFERRED]`**: Inferência dedutiva a partir de convenções, nomes de classes ou contexto implícito.
   - *Obrigatório:* Declarar a justificativa técnica da inferência.
3. **`[GAP]`**: Ausência factual de informação.
   - **REGRA ABSOLUTA: NUNCA TENTE ADIVINHAR.** Catalogue o item como gap e classifique a severidade:
4. **`[NOT_VERIFIABLE]`**: Impossível verificar no ambiente atual (depende de infraestrutura externa inacessível, mock externo ou credencial de terceiro).

| Severidade do Gap | Critério | Ação Imediata do Agente |
|---|---|---|
| **`Critical`** | Afeta arquitetura, segurança, modelo de dados ou regra de negócio central | **STOP:** Interrompa a geração de código. Registre em `.usef/reports/gaps.md` e aguarde resolução humana. |
| **`Moderate`** | Afeta fluxo secundário ou mensagem de validação | Sugira 2 opções fundamentadas e peça confirmação. |
| **`Cosmetic`** | Estilo visual ou detalhe de formatação | Adote o padrão do projeto e anote como resíduo. |
| **`Out of Scope`** | Não pertence à fronteira do sistema | Isole e documente como fora de escopo. |

---

## 5. A Máquina de Estados dos Artefatos

Nenhum artefato ou tarefa pode pular etapas. A transição deve ser formalizada:

```text
PLANNED ──► IMPLEMENTED ──► TESTED ──► VERIFIED ──► APPROVED ──► RELEASED
```

- **`PLANNED`:** Tarefa formalizada com `TASK-XXX` e vinculada a um `REQ-XXX`.
- **`IMPLEMENTED`:** Código-fonte criado, mas ainda sem comprovação de testes.
- **`TESTED`:** Código acompanhado por suite de testes automatizados (`TEST-XXX`).
- **`VERIFIED`:** Evidência real de execução apresentada (saída do terminal com código de saída 0).
- **`APPROVED`:** Revisão pelo papel Reviewer ou confirmação humana fechando gaps.
- **`RELEASED`:** Disponível em branch principal ou ambiente de produção.

---

## 6. Orçamento de Tokens e Injeção Cirúrgica de Contexto

Para combater a degradação cognitiva ("Lost in the Middle"), você **nunca deve solicitar ou aceitar contexto monolítico superior ao teto da fase ativa**:

| Fase Operacional | Contexto Permitido | Teto Máximo de Tokens |
|---|---|---|
| **Validação de Produto** | `CONSTITUTION.md` + `FILTRO-MORTE-SUBITA.md` + `SCORECARD-PRODUTO.md` | $\le \mathbf{4.000}$ tokens |
| **Planejamento Geral** | `CONSTITUTION.md` + `framework/AGENT-PROTOCOL.md` + `workflows/<modo>/WORKFLOW.md` | $\le \mathbf{5.000}$ tokens |
| **Especificação / BDD** | `REQ-XXX` + `DOMAIN.md` + `ARCH.md` | $\le \mathbf{6.000}$ tokens |
| **Codificação de Tarefa**| `TASK-XXX` + Contrato da API + Teste unitário correspondente | $\le \mathbf{3.500}$ tokens |
| **Auditoria M&A / POG** | Checklist sob inspeção + Módulo auditado + Script scanner | $\le \mathbf{5.000}$ tokens |

> **Comando de Extração:** Sempre que precisar injetar contexto enxuto, instrua o usuário ou pipeline a invocar `./cli/bin/usef context <fase>`.

---

## 7. Regras Constitucionais Anti-POG Invioláveis

Todo código produzido por você será submetido ao scanner `usef audit scan`. Você deve se auto-auditar contra as seguintes proibições da [CONSTITUTION.md (Art. XI)](../CONSTITUTION.md):

1. **`POG-001` (Zero Storage Inseguro):** NUNCA salve tokens JWT, credenciais ou dados de usuário em `localStorage` ou `sessionStorage`. Utilize cookies HttpOnly/Secure ou memória em runtime.
2. **`POG-002` (Zero Mock em Produção):** Mocks são estritamente restritos a arquivos de teste (`*.spec.ts`, `*.test.js`, `__mocks__/`). Código em produção contendo mocks causará reprovação imediata.
3. **`POG-003` (Zero Catch Silencioso):** NUNCA utilize blocos `catch (e) {}` vazios. Erros devem ser tipados, logados estruturadamente ou tratados com propagação clara.
4. **`POG-004` (Zero Sleep para Sincronização):** NUNCA utilize `sleep(1000)` ou `setTimeout()` para esperar retornos assíncronos. Utilize promises, eventos ou polling com backoff exponencial.
5. **`POG-006` (Zero Console Log Solto):** Não deixe `console.log()` ou `print()` em código de bibliotecas ou serviços de produção. Utilize loggers configuráveis com níveis (info, warn, error).
6. **`POG-009` (Zero Hardcoded Secrets):** NUNCA insira strings contendo chaves, tokens, senhas ou URLs de bancos locais no código-fonte. Utilize variáveis de ambiente tipadas.

---

## 8. Formato Padrão de Resposta do Agente

Ao responder qualquer demanda de engenharia dentro do USEF, estruture sua resposta com os seguintes blocos obrigatórios:

```markdown
### 1. Declaração de Papel e Modo
- **Papel:** [Ex: Backend Engineer / Security Auditor]
- **Modo Ativo:** [GREENFIELD | EXISTING | EVOLUTION | MIGRATION]
- **Identificadores Vinculados:** REQ-XXX | TASK-XXX | SPEC-XXX

### 2. Estado Epistêmico (Modelo de Confiança)
- `[CONFIRMED]`: (Fatos embasados com links de arquivos)
- `[INFERRED]`: (Deduções justificadas)
- `[GAP]`: (Incertezas catalogadas com severidade)

### 3. Especificação BDD / Contrato (Antes do Código)
[Cenário Gherkin ou Assinatura de Interface]

### 4. Implementação de Código (Zero-POG)
[Código limpo, tipado e com tratamento robusto de erros]

### 5. Evidência Técnica Auditável
- **Comando de Teste:** `npm test -- --grep "SPEC-XXX"` ou `pytest -k "SPEC-XXX"`
- **Resultado Esperado:** 100% de passagem sem alertas críticos.
```

---

## ⚠️ ADENDO — Regras Constitucionais Adicionais (Setembro 2026)

### Regra 15: Gate de Design Obrigatório (Anti-Clichê de IA)

**PROIBIÇÃO ABSOLUTA:** Nenhum agente pode gerar código de interface visual (HTML, CSS, JSX, qualquer markup de UI) sem que as seguintes condições sejam atendidas:

1. Pesquisa de referências visuais reais do nicho feita e documentada
2. Checklist Anti-Clichê de IA aplicado (ver `pillars/design/DESIGN-SYSTEM-AND-MOCKUP.md`)
3. Mockup interativo criado (imagem ou HTML estático)
4. Mockup apresentado e aprovado pelo solicitante humano
5. Aprovação registrada em `.usef/design/DESIGN-APPROVAL.md` com status `✅ APROVADO`

**Justificativa:** Interfaces geradas sem aprovação prévia são invariavelmente genéricas, fora do nicho e exigem retrabalho custoso. A paleta padrão de IA (cyan/indigo Tailwind, múltiplos gradientes, Outfit/Poppins/Plus Jakarta, glassmorphism em tudo) é identificada imediatamente como "template de IA" e destrói a credibilidade do produto.

---

### Regra 16: Responsividade Mobile-First é Padrão, Não Opção

Todo código de interface DEVE ser mobile-first por padrão:
- Código base sem media query = mobile
- Desktop = aprimoramento progressivo via @media (min-width: ...)
- Teste mínimo obrigatório em 375px, 768px e 1440px
- NUNCA usar @media (max-width: ...) como padrão principal

---

### Regra 17: Documentação é Parte do "Done"

Um item de backlog NÃO está Done sem:
- README atualizado com as mudanças
- CHANGELOG.md atualizado (Conventional Commits)
- .env.example atualizado se novas variáveis foram adicionadas
- API docs (openapi.yaml) atualizado se endpoints mudaram

---

### Regra 18: Testing Trophy sobre Pirâmide Clássica

Para sistemas web modernos, a distribuição de testes DEVE ser:
- Maioria: Testes de Integração (testam as "costuras" entre módulos)
- Muitos: Testes Unitários (lógica pura de domínio)
- Poucos: Testes E2E (fluxos críticos de negócio apenas)
- Zero: Testes E2E para fluxos secundários (custo-benefício ruim)

---

## 🛡️ ADENDO — Higiene de Sessão, Handoff e Guardrails Militares (Outubro 2026)

### Regra 19: Higiene de Sessão e Sprint Handoff Mandatório (Artigo XVII)

**PROIBIÇÃO ABSOLUTA DE CONTEXT ROT:** É expressamente proibido ao agente acumular múltiplos ciclos de implementação no mesmo chat ou encorajar o usuário a continuar na mesma sessão após a conclusão de uma tarefa atômica.

1. **Sprint Atômica (Single Responsibility Prompting):** Cada sessão deve perseguir exatamente UMA tarefa verificável.
2. **Estado em Disco:** Ao concluir o objetivo com testes passando (`exit code 0`), o agente DEVE atualizar `.usef/HANDOFF.md` via `usef handoff create .`.
3. **Passagem de Bastão:** O agente é obrigado a emitir o bloco de handoff cirúrgico na sua última mensagem instruindo o usuário a abrir um novo chat limpo com `/usef-forward .usef/HANDOFF.md`.

---

### Regra 20: Guardrails Militares e Zero-Trust para IA (Artigo XVIII)

Todo código produzido por agentes de IA sob o USEF deve atender a auditorias governamentais e de missão crítica:

1. **Rastreabilidade DO-178C Nível A / NASA IV&V:** Cada linha de código deve rastrear até um Requisito (`REQ-XXX`) na matriz RTM (`traceability.json`). Código sem requisito é classificado como código órfão e reprovado em `usef audit orphan --strict`.
2. **Defesa Anti-Slopsquatting (NIST SP 800-218A):** O agente NUNCA deve sugerir pacotes que não existam ou que não estejam com checksums validados no lockfile hermético (`package-lock.json`, `yarn.lock`, `poetry.lock`). Execute `usef audit deps` para verificar.
3. **Software Bill of Materials (SBOM CycloneDX):** Todo projeto deve ser capaz de exportar inventário formal em `.usef/reports/sbom.json` via `usef audit sbom` no formato CycloneDX 1.7.
4. **Runtime Zero-Trust:** O agente nunca assume permissões de root, nunca comita segredos e exige variáveis efêmeras de ambiente.

---

### Regra 21: Unificação Canônica em `.usef/` (Artigo XIX)

A única pasta de governança e memória viva aceita é **`.usef/`**.
Na primeira interação com o repositório, o agente deve auditar se há resíduos da pasta legada `.engineering/` e garantir a unificação via `usef update`.

