# 📑 ADR-001: Unificação Tripartite em um Único Sistema Operacional de Engenharia
## Architectural Decision Record (ADR)

> **ID:** `ADR-001`  
> **Status:** `APPROVED`  
> **Data:** 2026-09-23  
> **Decisores:** Time de Arquitetura & Fundadores do USEF  
> **Rastreabilidade:** `REQ-001`, `REQ-002`, `REQ-003`, `ARCH-001`  

---

## 1. Contexto e Declaração do Problema
Anteriormente, o ecossistema estava fragmentado em três repositórios independentes:
1. `engineering-framework` (Core de engenharia, agentes e BDD);
2. `framework-validacao-ia` (Validação de produto, filtros eliminatórios e unit economics);
3. `due-diligence` (Checklists de auditoria M&A, POG scanner e scanners de segurança).

Essa dispersão gerava três problemas graves:
* **Falta de governança integrada:** O código era escrito sem saber se o produto era economicamente viável (Pilar 1 desconectado do Pilar 2).
* **Ausência de auditoria contínua:** A auditoria técnica só era pensada no momento do M&A, gerando alto passivo técnico e gambiarras não detectadas durante a fase construtiva.
* **Degradação de contexto em LLMs:** Agentes de IA tinham que navegar em múltiplos repositórios e branches, estourando janelas de contexto e alucinando dependências.

---

## 2. Decisão Arquitetural
Decidimos **unificar os três ecossistemas em um único repositório e framework tripartite (USEF OS)**, estruturado em:
* `pillars/product/`: Pilar 1 — Viabilidade de Produto & Token Economics.
* `framework/` e `agents/`: Pilar 2 — Engenharia Core, BDD e Ciclo de Vida.
* `pillars/audit/`: Pilar 3 — Due Diligence M&A e Scanners Anti-POG.
* `cli/`: Utilitário unificado de orquestração.
* `.engineering/`: Memória viva compartilhada versionada no Git.

---

## 3. Consequências e Trade-offs

### Consequências Positivas:
* **Visão Ponta a Ponta:** Um projeto governado pelo USEF possui viabilidade econômica comprovada antes da primeira linha de código e auditoria contínua durante todo o desenvolvimento.
* **Dogfooding Genuíno:** O próprio framework usa sua estrutura tripartite para se auto-governar.
* **Rastreabilidade Universal:** Todo requisito de negócio (`REQ`) se conecta ao teste (`TEST`), à decisão arquitetural (`ADR`) e ao checklist de auditoria (`AUDIT`).

### Consequências Negativas / Mitigações:
* **Risco de Prompt Bloat:** O repositório unificado possui milhares de linhas de especificação. Se uma LLM carregar tudo, sofre o efeito *Lost in the Middle*.
  * *Mitigação:* Criação do comando `usef context <fase>` com limites rígidos de 2.8k a 4.5k tokens (ver `ADR-002`).
