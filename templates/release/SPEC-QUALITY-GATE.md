# 🚦 SPEC-QUALITY-GATE.md — Protocolo de Avaliação de Especificações
## Critérios Formais e Métricas Científicas de Homologação de Artefatos

> **Framework:** USEF (Universal Software Engineering Framework)  
> **Fundamentação:** Métricas de Avaliação Formal de Especificações Reversa (Macedo & Costa, 2026 - arXiv:2605.18684v1).  
> **Objetivo:** Estabelecer limiares objetivos e quantificáveis para determinar se a especificação de um sistema possui maturidade suficiente para autorizar a implementação ou migração por agentes de IA.

---

## 1. As Sete Métricas Científicas do Gate

| Métrica | Definição Operacional | Fórmula de Cálculo | Limiar Mínimo para Aprovação |
|---|---|---|---|
| **1. File Coverage** | Proporção de arquivos de código relevantes cobertos por especificação formal. | $\frac{|\text{Arquivos com Spec}|}{|\text{Total Arquivos Relevantes}|} \times 100$ | **$\ge 95\%$** do escopo ativo |
| **2. Unit Coverage** | Proporção de módulos, controllers, endpoints ou entidades com especificação unitária própria. | $\frac{|\text{Unidades Especificadas}|}{|\text{Total Unidades de Domínio}|} \times 100$ | **$100\%$** das entidades e casos de uso |
| **3. Traceability Density** | Média de referências de evidência direta por requisito ou tarefa. | $\frac{\sum \text{Evidências de Código}}{\text{Total de REQs e Tarefas}}$ | **$\ge 1.5$** evidências por item |
| **4. Confidence Index** | Distribuição ponderada da confiança nos claims gerados por agentes. | $\frac{\sum (\text{Conf} \times 1.0) + (\text{Inf} \times 0.5)}{\text{Total Claims}} \times 100$ | **$\ge 90\%$** |
| **5. Blocking Gaps** | Número de lacunas pendentes que impedem implementação segura. | $\sum \text{Gaps com severidade Critical}$ | **ZERO (0)** gaps críticos pendentes |
| **6. Expert Precision** | Percentual de claims técnicos validados por revisão humana especializada. | $\frac{|\text{Claims Aprovados pelo Humano}|}{|\text{Amostra de Claims Auditados}|} \times 100$ | **$\ge 95\%$** de precisão factual |
| **7. Multi-Agent Parity** | Percentual de cenários BDD/Parity que passaram em ambas as pontas. | $\frac{|\text{Cenários Parity PASS}|}{|\text{Total Cenários Parity}|} \times 100$ | **$100\%$** de paridade funcional |

---

## 2. Formulário de Auditoria de Quality Gate (Preenchimento pelo Reviewer)

### Dados da Avaliação
- **Projeto / Módulo Avaliado:** ____________________
- **Data da Auditoria:** YYYY-MM-DD
- **Avaliador Responsável:** Agente Reviewer (`ROLE-REVIEWER`) + Revisor Humano

### Apuração das Métricas

```text
[ ] File Coverage Calculado:         ______ %   (Requerido: >= 95%)
[ ] Unit Coverage Calculado:         ______ %   (Requerido: 100%)
[ ] Traceability Density Calculada:  ______ ev/item (Requerido: >= 1.5)
[ ] Índice de Confiança Interno:    ______ %   (Requerido: >= 90%)
[ ] Quantidade de Gaps Críticos:     ______     (Requerido: ZERO)
[ ] Expert Precision (Amostra):     ______ %   (Requerido: >= 95%)
```

---

## 3. Veredito Final de Homologação

- [ ] **APROVADO (GO):** Todas as métricas satisfazem os limiares mínimos. A implementação ou migração está autorizada a prosseguir.
- [ ] **CONDICIONAL COM MITIGAÇÃO:** Gaps moderados existentes com planos de mitigação documentados e assinados pelo tech lead.
- [ ] **REJEITADO (NO-GO):** Presença de ao menos um Gap Crítico não resolvido ou Índice de Confiança abaixo de 90%. O fluxo deve retroceder imediatamente para a fase de especificação/extração.
