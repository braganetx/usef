# ⏱️ ESTEIRA-7-DIAS.md — Validação Prática em Uma Semana
## Do Conceito ao Primeiro Pagamento (Pretótipo ao Pix)

> **USEF — Pilar 1: Produto & Viabilidade**  
> **Status:** Operacional  
> **Filosofia:** Validar o apetite comercial e a aceitação humana antes de construir a arquitetura definitiva de software.

---

## 1. Cronograma Sequencial de Validação (7 Dias)

```text
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  DIAS 1 e 2  │ ──► │  DIAS 3 e 4  │ ──► │  DIAS 5 e 6  │ ──► │    DIA 7     │
│  Pretótipo   │     │  10 Decisores│     │  Teste GMUD  │     │   Decisão    │
│  Funcional   │     │  Frios       │     │  na Ponta    │     │   Go / No-Go │
└──────────────┘     └──────────────┘     └──────────────┘     └──────────────┘
```

---

## 2. Detalhamento dos Dias de Execução

### Dias 1 e 2 — O Pretótipo Funcional (No-Code / Concierge)
* **Objetivo:** Fazer a solução funcionar para 1 usuário real, mesmo que com processos manuais nos bastidores (*Mágico de Oz*).
* **Stack Permitida:**
  * Python (FastAPI simples) ou Node.js webhook.
  * Integração com WhatsApp (Evolution API / Meta Cloud) ou e-mail.
  * Chamada direta para modelo econômico (Gemini 2.0 Flash ou DeepSeek V3).
* **O que é ESTRITAMENTE PROIBIDO nestes 2 dias:**
  * Criar tela de cadastro multi-tenant.
  * Criar recuperação de senha.
  * Criar painel dashboard com gráficos bonitos.
  * Integrar gateway de pagamento automático.

### Dias 3 e 4 — O Teste do Contato Real (10 Decisores Frios)
* **Objetivo:** Abordar diretamente 10 potenciais clientes pagadores (médicos, gestores, advogados, donos de pequenas empresas).
* **Script Canônico de Abordagem sem Atrito:**
  > *"Olá, Dr. [Nome] / Gestor [Nome], tudo bem? Desenvolvemos uma automação com IA específica para [nicho do cliente] focada em [resolver a dor exata, ex: reduzir o não-comparecimento de pacientes em 40%]. Estamos selecionando 3 clínicas para um piloto prático nesta semana. Posso plugar na sua clínica a partir de quinta-feira, por 5 dias sem custo, em troca de 15 minutos do seu feedback sincero na semana que vem?"*

### Dias 5 e 6 — O Teste GMUD na Trincheira (O Fator Humano)
* **Objetivo:** Observar quem realmente opera a ferramenta no dia a dia.
* **Perguntas Obrigatórias de Campo:**
  1. A operadora/secretária usou a IA com naturalidade ou tentou contorná-la com planilhas antigas?
  2. A IA gerou alguma resposta imprecisa que causou constrangimento com o cliente final?
  3. O operador sentiu que seu trabalho foi facilitado ou sentiu medo de substituição?

### Dia 7 — A Decisão Fria (Go / No-Go / Pix)
* **A Pergunta de Fechamento:**
  > *"O teste gratuito encerrou hoje. Para mantermos o sistema ativo na sua empresa, o valor é de R$ [Valor]/mês. Posso emitir a chave Pix/fatura para continuarmos?"*
* **Métrica Binária de Sucesso:**
  * **GO (Aprovado):** Pelo menos 1 a 2 clientes pagaram o Pix ou assinaram termo de compromisso. O projeto avança para a **Fase de Engenharia USEF** (`pillars/engineering/`).
  * **NO-GO (Reprovado):** Elogiaram muito, mas ninguém quis pagar. A ideia deve ser descartada ou pivotada. **NÃO escreva código definitivo para quem não quer pagar.**
