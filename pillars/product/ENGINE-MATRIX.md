# 🧩 ENGINE-MATRIX.md — Arquitetura de Seleção e Roteamento de Modelos
## Roteamento Dinâmico por Latência, Custo e Complexidade Cognitiva

> **USEF — Pilar 1: Produto & Viabilidade**  
> **Status:** Normativo  
> **Regra Anti-Desperdício:** Nunca utilize um modelo de raciocínio pesado de $3.00/1M tokens para uma tarefa que um modelo de $0.10/1M tokens resolve com menor latência.

---

## 1. Topologia de Roteamento em Camadas (Tiered Routing)

```text
                  ┌───────────────────────────────┐
                  │ ENTRADA: Solicitação / Mensagem│
                  └──────────────┬────────────────┘
                                 │
                                 ▼
      ┌──────────────────────────────────────────────────────┐
      │ CAMADA 1: Triagem, Extração e Conversação Rápida     │
      │ (Gemini 2.0 Flash / DeepSeek V3 / Qwen 2.5 Turbo)    │
      │ → Custo: ~$0.05 a $0.15 / 1M tokens                  │
      │ → Latência: < 600ms                                  │
      └──────────────┬────────────────────────┬──────────────┘
                     │                        │
      [Fluxo Comum / Agendamento]      [Caso Complexo / Raciocínio]
                     │                        │
                     ▼                        ▼
       ┌────────────────────────┐  ┌──────────────────────────────┐
       │ Executa Ação / Responde│  │ CAMADA 2: Raciocínio Pesado  │
       └────────────────────────┘  │ (DeepSeek R1 / o3-mini /     │
                                   │  Claude 3.7 Sonnet)          │
                                   │ → Análise lógica profunda    │
                                   │ → Custo: ~$0.55 a $2.50 / 1M │
                                   └──────────────┬───────────────┘
                                                  │
                                                  ▼
                                   ┌──────────────────────────────┐
                                   │ Resposta Estruturada / JSON  │
                                   └──────────────────────────────┘
```

---

## 2. Tabela Comparativa de Motores e Cenários

| Papel no Sistema | Modelos Recomendados | Custo Estimado (1M Tokens) | Cenários Recomendados de Aplicação |
|---|---|---|---|
| **Conversacional Rápido / Borda** | **Gemini 2.0 Flash**, **DeepSeek V3**, **Qwen 2.5 Turbo** | Entrada: ~$0.10<br>Saída: ~$0.30 | Atendimento de WhatsApp, classificação de intenção, triagem N1, extração de parâmetros simples. |
| **Raciocínio Lógico & Extração JSON** | **DeepSeek R1**, **OpenAI o3-mini**, **Claude 3.7 Sonnet** | Entrada: ~$0.55 a $1.50<br>Saída: ~$2.00 a $4.50 | Auditoria de prontuários, conciliação contábil, cálculos complexos, geração de código crítico. |
| **Contexto Gigante / RAG Direto** | **Gemini 2.0 Pro**, **Kimi K2/K3** | Entrada: ~$1.25<br>Saída: ~$5.00 | Leitura integral de manuais regulatórios extensos (500+ páginas), análise de contratos jurídicos sem fragmentação. |
| **Privacidade Estrita / On-Premise** | **Llama 3.3 (70B)**, **Qwen 2.5 72B Local** | Custo de Servidor GPU dedicado | Ambientes militares, hospitalares ou bancários com veto formal a tráfego internacional de dados. |

---

## 3. Diretrizes de Otimização de Custos (Cache & Compressão)

1. **Prompt Caching:** Em fluxos com instruções de sistema longas ou documentos de contexto de referência, ative o *Context Caching* da API (ex: Anthropic/Google). Isso reduz até 75% o custo dos tokens de entrada reutilizados.
2. **Compressão Estrutural:** Use formatos compactos (TOML, YAML enxuto ou JSON minificado) para injetar dados no prompt, evitando introduzir texto prolixo.
3. **Guardrails de Saída:** Fixe o parâmetro `max_tokens` para impedir que respostas descontroladas consumam a margem financeira da aplicação.
