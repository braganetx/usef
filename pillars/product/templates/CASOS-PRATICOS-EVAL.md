# 📚 CASOS-PRATICOS-EVAL.md — Biblioteca de Avaliação de Casos Reais
## Exemplos Práticos de Aplicação do Filtro da Morte Súbita e Esteira de 7 Dias

> **USEF — Pilar 1: Produto & Viabilidade**  
> **Objetivo:** Fornecer referências concretas de diagnósticos realizados para orientar avaliações de novas ideias.

---

### Caso 1: Chatbot de Agendamento Médico no WhatsApp
* **Proposta:** IA conectada ao WhatsApp para responder dúvidas e agendar consultas em clínicas particulares.
* **Avaliação do Filtro:**
  * **Thin Wrapper:** Aprovado. A OpenAI não faz integração com o software de prontuário legado da clínica. A barreira está no conector local.
  * **Fator Humano (GMUD):** Crítico. Se a secretária achar que o bot vai roubar seu emprego, ela finge que o bot está travado.
    * *Solução Adotada:* O bot apenas faz a triagem inicial e preenche o cartão de agendamento preliminar; a secretária clica para confirmar. O trabalho chato sumiu, mas ela manteve o controle.
  * **Alucinação:** Risco médio. O bot nunca receita medicamentos; apenas lista horários e valores.
  * **Unit Economics:** Aprovado. Ticket R$ 350/mês, custo de tokens Gemini 2.0 Flash ~R$ 3,50/mês. Margem bruta > 90%.
* **Veredito:** **APROVADO para Engenharia.**

---

### Caso 2: Gerador de Petições Iniciais Jurídicas via Prompt
* **Proposta:** Plataforma onde o advogado digita fatos e a LLM gera a petição inicial completa.
* **Avaliação do Filtro:**
  * **Thin Wrapper:** **REPROVADO.** O ChatGPT Plus, Claude ou Copilot já fazem isso diretamente na interface do navegador com upload de arquivos.
  * **Alucinação:** **Risco Crítico.** Citação de jurisprudência falsa ou artigos revogados acarreta advertência na OAB e processo ético contra o advogado.
  * **Fator Humano:** Advogados seniores não confiam em minutas cegas de estagiários, muito menos de IA sem fontes primárias.
* **Veredito:** **REJEITADO (Morte Súbita).**

---

### Caso 3: Auditor de Prontuários e Glosas Hospitalares
* **Proposta:** Leitura automatizada de contas médicas para identificar divergências entre procedimentos realizados e tabelas de planos de saúde.
* **Avaliação do Filtro:**
  * **Thin Wrapper:** Aprovado. Exige leitura de padrões TISS/TUSS em XML e PDFs hospitalares caóticos.
  * **Fator Humano (GMUD):** Aprovado. Os analistas de faturamento hospitalar trabalham sobrecarregados; a ferramenta aponta onde estão os erros de glosa antes do envio.
  * **Unit Economics:** Aprovado. Cobrança de percentual sobre glosas recuperadas (modelo de sucesso) com ticket enterprise.
* **Veredito:** **APROVADO para Engenharia.**
