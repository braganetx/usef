# 🤖 SPEC-SQUAD-XXX: [Nome do Squad Multi-Agente Autônomo]
## Especificação Técnica Canônica baseada no ASP (Autonomous Squad Pattern — USEF OS v1.0.0)

> **ID da Especificação:** `SPEC-SQUAD-XXX`  
> **Domínio / Projeto Alvo:** `[books / modosobrevivencia / adorchestra / novo_projeto]`  
> **Padrão Arquitetural:** 4-Layer Autonomous Squad (Estratégia -> Execução -> Auditoria -> Deploy)  
> **Status:** PROPOSED | APPROVED | IMPLEMENTED | VERIFIED  
> **Framework:** USEF OS v1.0.0  
> **Localização:** `/home/adao/Dev/infra/engineering-framework/templates/agents/SQUAD_SPECIFICATION_TEMPLATE.md`

---

## 1. DECLARAÇÃO DE ESCOPO & TOPOLOGIA DO SQUAD

| Parâmetro | Definição | Exemplo no Projeto |
| :--- | :--- | :--- |
| **Identificador do Squad** | `squad-[nome-do-projeto]` | `squad-editorial-books` / `squad-shopee-viral` / `squad-b2b-capi` |
| **Objetivo Central** | Missão de negócio primária do time | Automação editorial com padrão zero erros e tração de lançamento |
| **Gargalo / Risco Principal** | O que o time deve prevenir a todo custo | Alucinação factual, quebra de contratos de API ou gastos de tokens |
| **Modo de Operação** | Pipeline determinístico / Subagentes IDE / CLI | Antigravity Subagents + CLI Python autônoma |

---

## 2. MATRIZ DE AGENTES POR CAMADA FUNCIONAL

```
[Demanda / Input]
       │
       ▼
┌────────────────────────────────────────────────────────┐
│ CAMADA 1: ESTRATEGISTA (Lead / Arquitetura)            │
│ ID: AGENT-01-STRAT                                     │
│ Saída: Briefing Executivo com critérios de DoD         │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ CAMADA 2: EXECUTOR (Worker / Produção)                 │
│ ID: AGENT-02-EXEC                                      │
│ Saída: Artefato construído integralmente               │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ CAMADA 3: AUDITOR QA (Reviewer / Evaluator-Optimizer)  │
│ ID: AGENT-03-QA                                        │
│ Saída: Laudo de Homologação (Aprovado / Reprovado)     │
└──────────────────────────┬─────────────────────────────┘
                           │ (Se Aprovado)
                           ▼
┌────────────────────────────────────────────────────────┐
│ CAMADA 4: DISTRIBUIDOR (Deploy / Growth & Conversão)   │
│ ID: AGENT-04-GROWTH                                    │
│ Saída: Pacote publicado, scripts de tráfego, anúncios  │
└────────────────────────────────────────────────────────┘
```

---

## 3. CONTRATO DE COMUNICAÇÃO ENTRE AGENTES (PYDANTIC V2)

Toda troca de dados entre os agentes do Squad deve ser envelopada pelo schema canônico abaixo:

```python
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field

class SquadTaskEnvelope(BaseModel):
    task_id: str = Field(description="Identificador único da tarefa no ciclo")
    project_slug: str = Field(description="Slug do projeto de destino (ex: books, adorchestra)")
    current_layer: Literal["1_STRATEGY", "2_EXECUTION", "3_AUDIT_QA", "4_DEPLOY_GROWTH"]
    input_payload: Dict[str, Any] = Field(description="Dados brutos e contexto da demanda")

class SquadAuditDecision(BaseModel):
    is_approved: bool = Field(description="True se o artefato foi 100% homologado pela Camada 3")
    score_quality: float = Field(ge=0.0, le=10.0, description="Nota de aderência aos requisitos (0 a 10)")
    identified_defects: List[str] = Field(default_factory=list, description="Lista de bugs, desvios ou erros")
    corrective_actions: List[str] = Field(default_factory=list, description="Instruções obrigatórias para o Executor")
    human_intervention_required: bool = Field(default=False, description="Exige aprovação do usuário humano")
```

---

## 4. ESPECIFICAÇÃO INDIVIDUAL DOS AGENTES

### 4.1 AGENTE 01: O Estrategista (`AGENT-01-STRAT`)
* **Papel:** Líder Técnico & Arquiteto de Negócio.
* **Hard Stops:** NUNCA iniciar produção sem definir critérios de aceitação; NUNCA autorizar tarefas sem estimativa de impacto.
* **Definition of Done:** Briefing entregue contendo escopo, formato do entregável e restrições críticas.

### 4.2 AGENTE 02: O Executor (`AGENT-02-EXEC`)
* **Papel:** Construtor Especialista (Dev / Redator / Designer).
* **Hard Stops:** NUNCA entregar código incompleto com `// TODO`; NUNCA gerar texto com clichês de autoajuda vazia.
* **Definition of Done:** Artefato 100% funcional ou texto completo com densidade técnica.

### 4.3 AGENTE 03: O Auditor QA (`AGENT-03-QA`)
* **Papel:** Revisor Cego de Qualidade & Testador.
* **Hard Stops:** NUNCA aprovar artefato com testes falhando ou erros gramaticais; NUNCA reescrever por conta própria (deve devolver com feedback pontual).
* **Definition of Done:** Laudo emitido com lista de desvios e status final (Aprovado / Reprovado).

### 4.4 AGENTE 04: O Distribuidor / Growth (`AGENT-04-GROWTH`)
* **Papel:** Engenheiro de Deploy & Estrategista de Conversão.
* **Hard Stops:** NUNCA fazer deploy sem aprovação da Camada 3; NUNCA subir campanhas sem checar links de destino.
* **Definition of Done:** Arquivos compilados (EPUB, Docker, APIs), peças de marketing entregues e métricas configuradas.

---

## 5. ESPECIFICAÇÃO DE TESTES (BDD GHERKIN)

Arquivo obrigatório: `tests/features/SPEC-SQUAD-XXX.feature`

```gherkin
Funcionalidade: Orquestração do Squad Autônomo [Nome do Squad]
  Como líder técnico do projeto
  Quero que a esteira multi-agente execute demandas de forma sequencial e auditada
  Para que nenhum produto seja distribuído com falhas de negócio ou técnicas

  Cenário: Execução com sucesso da esteira de 4 camadas
    Dado que uma nova demanda de negócio é injetada na Camada 1
    Quando o Estrategista gerar o briefing com os critérios de aceite
    E o Executor construir o artefato correspondente
    E o Auditor QA homologar o material com status de aprovação
    Então o Distribuidor deve compilar e publicar o pacote final com as peças de conversão
```
