# 📑 ADR-002: Arquitetura Hexagonal do CLI e Motor Cirúrgico de Injeção de Contexto
## Architectural Decision Record (ADR)

> **ID:** `ADR-002`  
> **Status:** `APPROVED`  
> **Data:** 2026-09-23  
> **Decisores:** Time de Arquitetura & Fundadores do USEF  
> **Rastreabilidade:** `REQ-002`, `REQ-004`, `ARCH-001`  

---

## 1. Contexto e Declaração do Problema
O repositório consolidado do USEF contém mais de 90 arquivos e centenas de diretrizes. Ao submeter agentes de IA a prompts gerais como *"leia a pasta toda e implemente X"*, foram observados três fenômenos empíricos indesejáveis:
1. **Lost in the Middle:** Degradação da aderência a instruções constitucionais cruciais quando o prompt ultrapassa 15.000 tokens.
2. **Custo e Latência Excessivos:** Consumo desnecessário de dezenas de milhares de tokens para tarefas atômicas de codificação.
3. **Alucinação de Parâmetros:** Mistura de conceitos de produto, auditoria e engenharia em momentos inadequados.

---

## 2. Decisão Arquitetural
Decidimos implementar o utilitário CLI `usef` em **Node.js sob Arquitetura Hexagonal (Ports & Adapters)**, dotado de um **Motor Cirúrgico de Injeção de Contexto (`Context-on-Demand`)**.

Em vez de carregar toda a base de conhecimento, o CLI expõe o comando `usef context <fase>`, que compõe determinística e cirurgicamente o prompt com teto estrito:

| Comando | Escopo Injetado | Teto Máximo de Tokens |
|---|---|---|
| `usef context product` | `CONSTITUTION` + `FILTRO-MORTE-SUBITA` + `SCORECARD` | $\le 3.500$ tokens |
| `usef context plan [modo]` | `CONSTITUTION` + `AGENTS` + Workflow específico do modo | $\le 4.500$ tokens |
| `usef context task <nome>` | Perfil do `project.yaml` + Regras TDD / Anti-POG da tarefa | $\le 2.800$ tokens |
| `usef context audit` | `CONSTITUTION` + `SCORING-GUIDE` + `00_MASTER_CHECKLIST` | $\le 4.500$ tokens |

---

## 3. Consequências e Trade-offs

### Consequências Positivas:
* **Precisão Extrema das LLMs:** Prompts enxutos e focados resultam em código limpo, sem alucinações e em conformidade estrita com o Artigo XI (Anti-POG).
* **Economia Brutal de Tokens:** Redução de mais de 80% no consumo de tokens por ciclo de desenvolvimento.
* **Portabilidade:** CLI empacotado em Node.js com execução instantânea sem necessidade de builds complexos.

### Consequências Negativas / Mitigações:
* **Dependência do Ambiente Node.js:** O desenvolvedor ou container CI precisa ter `node >= 18` instalado.
  * *Mitigação:* Node.js é onipresente em ambientes modernos de desenvolvimento e CI/CD.
