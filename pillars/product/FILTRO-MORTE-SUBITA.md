# 🛑 FILTRO-MORTE-SUBITA.md — Os Quatro Filtros Eliminatórios de Negócio
## Validação Crítica de Viabilidade de Produtos e Startups de IA

> **USEF — Pilar 1: Produto & Viabilidade**  
> **Status:** Mandatório para novas ideias  
> **Tempo Máximo de Avaliação:** 30 minutos  
> **Regra Constitucional:** Antes de abrir o editor de código, provisionar banco de dados ou criar branches no Git, a ideia deve ser submetida a estes 4 filtros eliminatórios.

---

## 1. O Modelo Epistêmico de Validação de Produto

Toda resposta a estes filtros deve declarar rigorosamente seu estado de certeza:
* **`[CONFIRMED]`:** Apoiado em dados fáticos auditáveis (ex: contratos assinados, extratos bancários de PIX, conversas gravadas com decisores).
* **`[INFERRED]`:** Deduzido a partir de benchmarking de mercado, dados de concorrentes ou pesquisas públicas.
* **`[GAP]`:** Suposição não testada. Requer validação de campo imediata. Se houver um gap crítico em qualquer filtro, a codificação é bloqueada.

---

## 2. Os Quatro Filtros Eliminatórios

### Filtro 1: O Teste do "Thin Wrapper" (Risco de Plataforma)
* **Pergunta Eliminatória:**  
  > *"Se a OpenAI, Google, Apple ou Meta adicionarem esse recurso como um botão nativo no próximo trimestre, o produto perde o sentido de existir?"*
* **Veredito de Morte Súbita:** Se a resposta for **SIM**, **descarte ou pivote imediatamente**.
* **Barreiras Reais de Defesa (Moats):**
  1. **Integração com Sistemas Legados Locais:** ERPs proprietários, CRMs legados on-premise, bancos relacionais internos. Big Techs não prestam suporte customizado de integração de API para clínicas ou indústrias locais.
  2. **Workflows Burocráticos Complexos:** Fluxos multi-etapas que exigem validação e aprovações humanas combinadas.
  3. **Dados Proprietários Exclusivos:** Bases históricas inacessíveis a modelos públicos.

---

### Filtro 2: O Teste GMUD (Fator Humano & Gestão da Mudança)
* **Pergunta Eliminatória:**  
  > *"Quem assina o cheque é quem realmente usa a ferramenta diariamente? Quem usa sente sua função ameaçada ou sobrecarregada pela IA?"*
* **A Armadilha Clássica:** Em 90% das vendas B2B, o executivo/diretor compra entusiasmado, mas a secretária, atendente ou analista operacional é quem precisa operar a ferramenta.
* **O Risco da Sabotagem Oculta:** Se o operador achar que a IA veio para roubar seu emprego ou se o sistema gerar retrabalho de conferência, ele sabotará o produto e dirá ao chefe que "a IA não funciona".
* **Critério de Aprovação:** O produto deve ser explicitamente desenhado como o **"melhor amigo do operador"** (elimina a parte chata e repetitiva do dia a dia, preservando a autonomia humana).

---

### Filtro 3: Tolerância à Alucinação & Risco Jurídico
* **Pergunta Eliminatória:**  
  > *"Se a LLM alucinar ou fornecer uma resposta errada, qual é a consequência máxima para o cliente e para a sua empresa?"*
* **Classificação de Risco:**
  * **Risco Extremo / Crítico (Saúde, Finanças, Jurídico):** Pode gerar mortes, litígios ou perdas patrimoniais.
    * *Exigência Técnica Inviolável:* Arquitetura **Human-in-the-Loop** (a IA apenas rascunha; um humano qualificado clica obrigatoriamente para autorizar), RAG com fontes citadas linha a linha e logs auditáveis WORM.
  * **Risco Moderado / Baixo (Prospecção B2B, Suporte N1, Agendamentos, Resumos):** Erros são resolvidos com uma mensagem de correção. Zona ideal para validação ágil em 7 dias.

---

### Filtro 4: Unit Economics dos Tokens (COGS vs. Margem Bruta)
* **Pergunta Eliminatória:**  
  > *"O custo total de inferência (tokens de entrada/saída + embeddings + APIs) garante uma margem bruta superior a 75%?"*
* **A Matemática da Sobrevivência:**
  * Se o plano cobra R$ 250/mês de um cliente e consome R$ 120 em tokens e infraestrutura de IA, o negócio é natimorto (os custos de aquisição/CAC e suporte destruirão a operação).
  * O custo total de IA por cliente ativo deve representar **menos de 10% a 15% do ticket mensal cobrado**.

---

## 3. Matriz de Decisão do Filtro da Morte Súbita

| Filtro | Status Avaliado | Estado Epistêmico | Veredito |
|---|---|---|---|
| 1. Thin Wrapper | [Aprovado / Reprovado] | `[CONFIRMED / INFERRED / GAP]` | Prosseguir / Pivotar |
| 2. Fator Humano (GMUD)| [Aprovado / Reprovado] | `[CONFIRMED / INFERRED / GAP]` | Prosseguir / Ajustar UX |
| 3. Tolerância a Erro | [Risco Baixo / Crítico]| `[CONFIRMED / INFERRED / GAP]` | Human-in-the-Loop Obrigatório |
| 4. Unit Economics | [Margem > 75% / < 75%] | `[CONFIRMED / INFERRED / GAP]` | Viável / Inviável |

> **Gate de Saída:** Se houver reprovação em qualquer um dos 4 filtros, a passagem para a fase de Especificação e Engenharia é **sumariamente vetada**.

---

## 4. Evidência Obrigatória no `usef product eval` e no Gate (`REQ-001` / `REQ-007`)

Para que a avaliação automática (`usef product eval <ideia.md> --ticket <R$>`) e o gate (`usef_phases.py`) aprovem o avanço (`GO`), o arquivo de viabilidade deve declarar as **4 linhas de evidência** com citação literal existente na fonte:

- `- Dor Real: CONFIRMED — <arquivo> — "<trecho literal>"`
- `- Disposição a Pagar: CONFIRMED — <arquivo> — "<trecho literal>"`
- `- Viabilidade Técnica: CONFIRMED — <arquivo> — "<trecho literal>"`
- `- Defensabilidade: CONFIRMED — <arquivo> — "<trecho literal>"`

Além das 4 linhas de evidência acima, o `usef product eval` avalia diretamente no texto e no `--ticket` (em R$) os 4 critérios da Morte Súbita da Seção 2 (**Thin Wrapper**, **GMUD**, **Tolerância à Alucinação** e **Unit Economics >= 75%**).

