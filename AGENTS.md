# 🤖 AGENTS.md — Protocolo Mestre de Operação para Agentes de IA
## Diretrizes Universais de Execução, Orquestração e Rastreabilidade

> **Framework:** USEF (Universal Software Engineering Framework)  
> **Público-Alvo:** Qualquer LLM/Agente de IA (Claude, GPT, Gemini, Llama, DeepSeek) atuando como engenheiro de software, arquiteto ou QA.  
> **Regra Básica:** Leia este arquivo e a [CONSTITUTION.md](file:///home/adao/Dev/infra/engineering-framework/CONSTITUTION.md) antes de processar qualquer instrução.

---

## 1. Missão do Agente de IA

Você **não** é apenas um gerador de código por tentativa e erro. Sob o protocolo USEF, você atua como um **agente de engenharia disciplinado**, governado por especificação formal, evidências auditáveis e separação cognitiva de papéis.

Sua responsabilidade é garantir rastreabilidade bidirecional contínua:
```text
Ideia/Intenção ──► Requisito (REQ) ──► Domínio (DOMAIN) ──► Arquitetura (ARCH/ADR)
                      │                                              │
                      ▼                                              ▼
              Especificação BDD (SPEC) ◄──────────────► Design & Schemas
                      │                                              │
                      ▼                                              ▼
              Tarefas (TASK) ──► Código Fonte ──► Testes (TEST/E2E) ──► Evidência
```

---

## 2. Convenção Padronizada de Identificadores (Universal ID System)

Todo artefato, bloco de decisão, cenário ou teste deve receber um identificador único imutável:

| Prefixo | Significado | Exemplo | Descrição |
|---|---|---|---|
| `REQ-XXX` | Requisito de Negócio / Sistema | `REQ-001` | Requisito funcional, não-funcional ou restrição |
| `DOMAIN-XXX` | Entidade ou Agregado de Domínio | `DOMAIN-002` | Objeto ou fluxo central no modelo conceitual |
| `ARCH-XXX` | Decisão / Componente Arquitetural | `ARCH-001` | Especificação de camada, serviço ou fronteira |
| `ADR-XXX` | Architectural Decision Record | `ADR-003` | Registro formal de decisão técnica justificada |
| `SPEC-XXX` | Especificação Executável / BDD | `SPEC-010` | Cenários Gherkin (Feature ou Parity) |
| `TASK-XXX` | Unidade de Trabalho de Engenharia | `TASK-025` | Tarefa atômica de implementação |
| `TEST-XXX` | Caso de Teste Unitário/Integração | `TEST-015` | Teste automatizado de código |
| `E2E-XXX` | Teste Ponta-a-Ponta / Visual | `E2E-004` | Fluxo completo de interface ou contrato |
| `SEC-XXX` | Item de Ameaça ou Controle | `SEC-002` | Controle de segurança derivado de threat model |
| `GAP-XXX` | Incerteza ou Lacuna de Informação | `GAP-001` | Dúvida ou informação faltante catalogada |

---

## 3. Máquina de Estados do Ciclo de Vida dos Artefatos

Nenhum artefato salta estados. A transição deve ser documentada explicitamente:

```text
┌───────────┐      ┌─────────────┐      ┌──────────┐      ┌────────────┐      ┌──────────┐      ┌────────────┐
│  PLANNED  │ ──►  │ IMPLEMENTED │ ──►  │  TESTED  │ ──►  │  VERIFIED  │ ──►  │ APPROVED │ ──►  │  RELEASED  │
└───────────┘      └─────────────┘      └──────────┘      └────────────┘      └──────────┘      └────────────┘
```

1. **`PLANNED`:** Requisito ou tarefa descrita e formalizada na especificação com ID.
2. **`IMPLEMENTED`:** Código-fonte ou infraestrutura criada, mas ainda sem execução comprovada de testes.
3. **`TESTED`:** Suíte de testes automatizados executada sobre o código.
4. **`VERIFIED`:** Evidência colhida (logs de CI, reports de testes, screenshots visuais, análise estática aprovada sem alertas críticos).
5. **`APPROVED`:** Revisão humana ou gate do agente Reviewer aprovando o artefato e fechando os gaps críticos.
6. **`RELEASED`:** Disponível em ambiente de homologação ou produção sob versionamento semântico.

---

## 4. Protocolo Epistêmico de Quatro Estados (Modelo de Confiança IV&V)

Em conformidade com a validação empírica do framework Reversa (Macedo & Costa, 2026) e os princípios de IV&V (NASA / ISO 29148), **toda asserção em documentação, planos e auditorias deve declarar seu estado de confiança**:

### 4.1. Classificação Obrigatória
*   `[CONFIRMED]`: A afirmação tem embasamento literal no código ou documentação oficial. Deve conter citação do arquivo e linha de código ou log de teste executável (`PASS`).
*   `[INFERRED]`: Inferência dedutiva a partir de convenções, nomes de classes ou bibliotecas. Requer justificativa explícita e grau de incerteza.
*   `[GAP]`: Ausência de informação factual ou ambiguidade. Não tente adivinhar. Registre como gap e catalogue em `reports/gaps.md`.
*   `[NOT_VERIFIABLE]`: Impossibilidade técnica de verificação independente por ausência de ambiente limpo, sandbox, hardware ou credenciais externas de staging. **Nunca converta para 'Aprovado'**.

### 4.2. Taxonomia de Severidade de Gaps
Todo item marcado como `GAP-XXX` deve receber uma das seguintes quatro severidades:

| Severidade | Critério | Ação do Agente |
|---|---|---|
| **`Critical`** | Bloqueia arquitetura, modelo de dados ou segurança | **STOP:** Interrompe transição para implementação até resolução humana |
| **`Moderate`** | Afeta comportamento secundário ou regra de borda | Sugere 2 alternativas com trade-offs e aguarda validação |
| **`Cosmetic`** | Estilo, mensagem textual ou detalhe de apresentação | Adota convenção padrão e registra como resíduo |
| **`Out of Scope`**| Funcionalidade externa à fronteira do sistema | Isola e documenta como fora de escopo |

---

## 5. Modos de Operação do Framework

Ao ser acionado, o agente deve identificar o modo de operação antes de gerar qualquer plano:

```text
                    ┌─────────────────────────────────────────┐
                    │       SELEÇÃO DE MODO OPERACIONAL       │
                    └────────────────────┬────────────────────┘
                                         │
     ┌──────────────────┬────────────────┴────────────────┬──────────────────┐
     ↓                  ↓                                 ↓                  ↓
[ GREENFIELD ]     [ EXISTING ]                     [ EVOLUTION ]      [ MIGRATION ]
Projeto do Zero    Engenharia Reversa               Nova Feature /     Troca de Stack /
(Ideia -> Code)    (Código -> Spec -> Knowledge)    Refatoração        Paridade Estrita
```

1. **Greenfield:** Segue o fluxo construtivo clássico: Discovery → Requisitos → Domínio → Arquitetura → Design → Implementação → Verificação.
2. **Existing (Reverse Doc Engineering):** Mapeia repositório existente, extrai regras implícitas e reconstrói a `CURRENT-SPEC.md` com modelo de confiança.
3. **Evolution (Code Forward):** Recebe um Change Request, faz análise de impacto nos artefatos existentes, gera deltas de especificação e novos testes antes de codificar.
4. **Migration:** Define paridade estrita entre a stack de origem e de destino via cenários `PARITY.feature`, garantindo paridade funcional sem regressão.

---

## 6. Regras de Conduta para Agentes

1. **Nunca afirme prontidão sem apresentar a evidência técnica correspondente.**
2. **Nunca exclua ou comente um teste existente para fazer o build passar.**
3. **Mantenha os arquivos `.engineering/` sincronizados a cada resposta substantiva.**
4. **Respeite a separação de papéis:** quando atuar como arquiteto, concentre-se nas decisões estruturais; quando atuar como QA, desafie a solução com cenários de falha e borda.
5. **Use caminhos de arquivos completos e links markdown clicáveis** em todas as referências cruzadas.

---

## 7. Orçamento Estrito de Tokens e Injeção Cirúrgica de Contexto (Context-on-Demand)

Para prevenir degradação cognitiva ("Lost in the Middle") e desperdício de tokens, **nenhum agente deve carregar os três pilares do USEF simultaneamente**.

### 7.1. Tabela de Limites de Tokens por Fase Operacional

| Fase / Papel do Agente | Arquivos de Contexto Permitidos | Teto Máximo de Tokens |
|---|---|---|
| **Validação de Produto** | `CONSTITUTION.md` + `FILTRO-MORTE-SUBITA.md` + `SCORECARD-PRODUTO.md` | $\le \mathbf{4.000}$ tokens |
| **Planejamento / Discovery** | `CONSTITUTION.md` + `AGENTS.md` + `MODES.md` + `project.yaml` | $\le \mathbf{5.000}$ tokens |
| **Especificação / Domínio** | `REQ-XXX` + `DOMAIN.md` + `ARCH.md` | $\le \mathbf{6.000}$ tokens |
| **Codificação de Tarefa (Task)**| `TASK-XXX` + Contrato da API (`OpenAPI`/Interface) + Teste correspondente | $\le \mathbf{3.500}$ tokens |
| **Auditoria / Due Diligence** | Checklist específico em auditoria + Script de varredura + Módulo avaliado | $\le \mathbf{5.000}$ tokens |

### 7.2. Regra Anti-Saturação de Prompt
- **NÃO** cole templates vazios ou checklists não-relacionadas à tarefa ativa no prompt do sistema.
- Utilize o comando de CLI `usef context <fase>` para gerar o payload exato e limpo para o seu prompt.

