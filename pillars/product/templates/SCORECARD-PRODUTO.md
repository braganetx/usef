# SCORECARD-PRODUTO-XXX: Avaliação Formal de Ideia & Viabilidade
## Projeto / Iniciativa: [Nome da Proposta]

---
id: BIZ-EVAL-XXX
date: YYYY-MM-DD
evaluator: "[Nome do Avaliador / Agente de Produto]"
status: PROPOSED | VALIDATED | REJECTED | PIVOTED
---

## 1. O Filtro da Morte Súbita (Avaliação Eliminatória)

| Critério Eliminatório | Avaliação Realizada | Estado de Confiança | Veredito |
|---|---|---|---|
| **1. Risco de Thin Wrapper** | [A solução depende só de um prompt ou integra sistemas locais?] | `[CONFIRMED / INFERRED / GAP]` | [ ] Pass / [ ] Fail |
| **2. Fator Humano (GMUD)** | [O operador de ponta ganha alívio de trabalho ou sente ameaça?] | `[CONFIRMED / INFERRED / GAP]` | [ ] Pass / [ ] Fail |
| **3. Risco de Alucinação** | [Se a IA errar, exige Human-in-the-Loop ou é baixo impacto?] | `[CONFIRMED / INFERRED / GAP]` | [ ] Pass / [ ] Fail |
| **4. Unit Economics (Margem)**| [A margem bruta estimada supera 75% com modelo econômico?] | `[CONFIRMED / INFERRED / GAP]` | [ ] Pass / [ ] Fail |

---

## 2. Métricas de Validação de Campo (Esteira de 7 Dias)

- **Decisores Frios Contatados:** [Número de pessoas abordadas]
- **Pilotos Práticos Instalados:** [Número de clientes em teste]
- **Taxa de Aceitação do Operador de Ponta:** [Alta / Média / Rejeitado]
- **Clientes que Pagaram / Assinaram (Pix Test):** [Quantidade de pagantes reais]

---

## 3. Modelo Econômico e Margem de Tokens

```text
[ ] Modelo de IA Recomendado:   [ex: Gemini 2.0 Flash / DeepSeek V3]
[ ] Ticket Médio Cobrado:       R$ ____________ / mês
[ ] Custo Estimado de Tokens:   R$ ____________ / mês / cliente
[ ] Margem Bruta Apurada:       ____________ % (Mínimo Constitucional: 75%)
[ ] Clientes para Break-Even:   ____________ clientes
```

---

## 4. Veredito e Handoff para Engenharia

- [ ] **APROVADO:** Aprovado em todos os 4 filtros e com clientes pagantes reais.
  - *Ação:* Iniciar **Modo Greenfield** no USEF e gerar `.engineering/discovery/DISCOVERY.md`.
- [ ] **PIVOT:** Ideia tem interesse, mas o modelo econômico ou GMUD exigem redesenho.
- [ ] **REJEITADO:** Reprovado no Filtro da Morte Súbita. Proibida a alocação de esforço de engenharia.
