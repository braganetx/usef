# 🤖 TEMPLATES DE AGENTES AUTÔNOMOS — USEF OS v1.0.0
## Catálogo Canônico de Padrões e Meta-Prompts para Equipes de IA

Localização: `/home/adao/Dev/infra/engineering-framework/templates/agents/`

Este diretório contém os padrões de arquitetura para construção de agentes de inteligência artificial em todo o ecossistema (`books`, `modosobrevivencia`, `adorchestra`, `cerebro_automacao` e novas aplicações).

---

### Catálogo de Templates Disponíveis

1. **[META_PROMPT_AGENT_CREATOR.md](./META_PROMPT_AGENT_CREATOR.md):**
   - **O Gerador Universal de Squads (Meta-Prompt).**
   - Ensina qualquer LLM (Claude, Gemini, GPT-4o, DeepSeek, Llama) a receber uma necessidade de negócio e compilar automaticamente um time completo de 4 agentes especializados com guardrails rígidos.

2. **[SQUAD_SPECIFICATION_TEMPLATE.md](./SQUAD_SPECIFICATION_TEMPLATE.md):**
   - **Template de Especificação Técnica de Squad (`SPEC-SQUAD-XXX`).**
   - Estrutura a topologia em 4 Camadas (Estratégia, Execução, Auditoria QA, Deploy/Growth) com contratos Pydantic v2 e testes BDD Gherkin.

3. **[SENTINEL_SPECIFICATION_TEMPLATE.md](./SENTINEL_SPECIFICATION_TEMPLATE.md):**
   - **Template de Sentinela Autônomo de Inteligência (`SPEC-SENT-XXX`).**
   - Padrão ASPP para monitoramento, raspagem de dados, transcrição Whisper e geração de feeds RSS com token privado.
