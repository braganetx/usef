# USEF — Framework Mestre de Engenharia de Software AI-Native
## Do conceito à operação com Engenharia Tradicional, Agentic SDLC (SASE), AI FinOps e LLMOps
Atualizado em 2026-12-16 · Evolução do USEF com pilares de Full Cycle, FIAP Multi-Agents, CESAR School, DSA, UFG e literatura científica (*Hassan et al., Agentic Software Engineering / SASE, arXiv:2509.06216*).

Tese: **LLM e dev falham onde a direção, o contrato ou o orçamento não estão escritos.** O USEF une rigor clássico de Engenharia de Software com **Agentic SDLC**, **AI FinOps** e **Evals de Trajetória**, calibrado por **Perfis de Rigor (Tier 1 / 2 / 3)** para não burocratizar projetos pequenos.

---

# PARTE I — PRINCÍPIOS INEGOCIÁVEIS
1. **Outcome antes de feature.** Todo trabalho liga a resultado mensurável ou redução de risco nomeada.
2. **Verdade do dado (Fail-closed).** Falhou integração, scraper, LLM ou fonte: erro explícito e log. Nunca dado simulado, stub em produção ou fallback silencioso.
3. **Segurança e privacidade desde o desenho** (NIST SSDF, OWASP ASVS L2 / LLM Top 10, Zero Trust).
4. **Lote pequeno, integração diária.** Microtarefa de até 1 dia com escopo fechado.
5. **Teste como prova (TDD/BDD).** Aceite sem teste executável visto falhar antes e evidência é opinião.
6. **Decisão registrada.** Arquitetura, stack e exceções viram ADR.
7. **Automação do repetível.** CI, lint, SAST, secret scan, evals e rollback são máquina.
8. **Operação é parte do produto.** SLO, observabilidade, dead-letter, restore e incidente entram no desenho.
9. **Descartar é engenharia.** Congelar absorvido e clone protege foco.
10. **Executor não decide rumo.** Faltou informação ou há contradição: parar e reportar (`CONFIRMED | INFERRED | GAP | NOT_VERIFIABLE`).
11. **AI FinOps & Cache Discipline.** Nenhum agente roda sem teto de custo/tentativas, roteamento por complexidade e preservação de *KV/Prompt Cache*.
12. **Rigor proporcional ao porte.** Aplicar Tier 1, 2 ou 3 conforme risco e escala do projeto.

---

# PARTE II — PERFIS DE RIGOR POR PORTE (ANTI-BUROCRACIA)

| Perfil | Quando usar | Obrigatório | Dispensável |
| :--- | :--- | :--- | :--- |
| **Tier 1 — Lean (CLI / MVP / n8n)** | Scripts, CLIs, automações, provas de conceito | TDD nos fluxos centrais, Fail-closed, `.env` protegido, allowlist de paths/inputs | C4 completo, BDD formal, SBOM, ADR extenso |
| **Tier 2 — Serviço (Microsserviço / API)** | APIs isoladas, workers, engines | Tudo do Tier 1 + Contrato OpenAPI/AsyncAPI, CI automático, logs estruturados, AI FinOps | RLS multi-tenant, pentest externo formal |
| **Tier 3 — Crítico (SaaS Multi-tenant / Billing)** | SaaS com dinheiro, PII, múltiplos tenants | Tudo do Tier 2 + Postgres RLS forçada, ASVS L2, HMAC/anti-replay, ADR, C4, BDD, Expand-Contract, SBOM, MRP | — |

---

# PARTE III — ARQUITETURA AGÊNTICA (SASE: ACE / AEE & MEMÓRIA EM 4 CAMADAS)

Baseado em *SASE (arXiv:2509.06216)*:
1. **Dualidade de Ambientes:**
   - **ACE (*Agent Command Environment*):** ambiente humano de orquestração (define *outcome*, aprova ADRs, revisa MRPs e gates externos como gasto/envio/deploy).
   - **AEE (*Agent Execution Environment*):** sandbox isolado onde o agente lê, edita, roda testes e coleta traces, com *callbacks* humanos obrigatórios em ambiguidade ou ação irreversível.
2. **Memória em 4 Camadas:**
   - *Camada 1 — Working Memory:* prompt ativo da microtarefa (mínimo necessário, sem arquivos inteiros).
   - *Camada 2 — Summaries / Handoff:* `.usef/HANDOFF.md` e `.usef/CONTEXT.md` (estado exato para evitar *Context Rot* entre sessões).
   - *Camada 3 — Artifacts:* código, testes, ADRs, `report.json`, diagramas versionados.
   - *Camada 4 — Long-term Rules:* `.clinerules` / `GEMINI.md` (regras estáveis de estilo, segurança e economia).
3. **Merge-Readiness Pack (MRP):** antes de fechar qualquer sprint/PR, o agente entrega pacote verificável contendo: (a) lista de arquivos alterados, (b) comandos + `exit code` dos testes, (c) resultado de lint/SAST/secret-scan, (d) estado epistêmico e GAPs abertos.

---

# PARTE IV — AI FINOPS, ROTEAMENTO E CACHE DISCIPLINE

1. **Tiered Model Routing (Roteamento por Papel):**
   - **Arquiteto (`Plan Mode`):** modelos de raciocínio/fronteira apenas para desenho, contratos, RLS, segurança e revisão de diff.
   - **Coder (`Act Mode`):** modelos especializados em código / open-weight de contexto longo (≥ 100k tokens e suporte a `tools`) para implementação e testes.
   - **Rápido / Grátis (`n8n` / Triagem):** modelos *Flash* / *Lite* / gratuitos para webhooks, extração JSON, classificação e resumos.
   - **Compatibilidade de Payload:** modelos com teto baixo de TPM (ex.: 7k–8k TPM) **nunca** entram em fluxos de agente IDE com prompts grandes (>15k tokens); ficam restritos a automações curtas.
2. **Prompt Caching & Cache Breakpoints:**
   - **Prefixo estático no topo:** instruções, regras e schemas de `tools` vêm sempre primeiro e inalterados. Nunca injetar timestamps, UUIDs ou variáveis dinâmicas no início do prompt (quebra o KV Cache).
   - **Cache Local / Semântico no Proxy:** habilitar cache local com TTL controlado para chamadas idênticas (testes repetidos, classificações, dev).
   - **Anti-Cache Rot:** sessões curtas (1 microtarefa = 1 conversa). Pausas >30–60 min exigem novo chat usando `.usef/HANDOFF.md`.
3. **Token Budgeting & Circuit Breaker:**
   - Toda microtarefa tem teto implícito de iterações: travou no mesmo erro por **2 tentativas seguidas** ou excedeu o orçamento → parar, registrar `GAP` e reportar ao ACE.

---

# PARTE V — LLMOPS, TRAJECTORY EVALS & RAG AVANÇADO

1. **Observabilidade de Trajetória (Trace-Level):**
   - Toda chamada de IA em produção deve registrar (sem PII/segredos): `model`, `provider`, `ttft_ms`, `latency_ms`, `cache_hit`, `prompt_tokens`, `completion_tokens`, `cost_usd` e `status`.
2. **Avaliação em 3 Níveis (Evals):**
   - **Schema & Determinismo:** validação estrita (Pydantic / JSON Schema / `ast.parse`) — falhou = erro explícito, nunca texto solto.
   - **Trajectory-Level Eval:** avaliar se o agente chamou as `tools` certas na ordem segura (e não apenas a resposta final).
   - **Golden Dataset + LLM-as-a-Judge:** suíte fixa de casos reais rodada antes de trocar de modelo em produção para garantir zero regressão.
3. **Engenharia de Dados & RAG:**
   - **Retrieval Híbrido:** combinar busca lexical (BM25) + vetorial + *reranking*, sempre filtrando por `tenant_id` **antes** da geração.
   - **Versionamento de Embeddings:** toda coleção vetorial registra `embedding_model` e `dimensions` em metadado. Troca de modelo exige índice paralelo + migração *expand-migrate-contract* (nunca misturar dimensões na mesma coleção).
   - **Métricas de Qualidade:** medir *Recall@k*, *Faithfulness* (fidelidade ao contexto recuperado) e taxa de "não sei" honesta.

---

# PARTE VI — CICLO DE VIDA (PROJETO NOVO & LEGADO) & DISCIPLINAS CLÁSSICAS
*(Mantém integralmente as Fases 0–6 de Projeto Novo, Fases 0–5 de Legado, DDD/C4/ADR, TDD/BDD, Banco Postgres/RLS, API OpenAPI/HMAC/SSRF, Segurança SSDF/ASVS L2/LGPD e SRE/DORA do USEF, calibradas pelo Perfil Tier 1/2/3 da Parte II).*

---

# PARTE VII — PROTOCOLO DE AUTO-TESTE DO USEF (SELF-AUDIT GATE)

O próprio USEF deve passar nos 6 verificadores abaixo (`GAP`: ainda sem script que os execute) para ser considerado válido (`CONFIRMED`):
1. **Completude Estrutural:** presença obrigatória das Partes I a VII e de todos os 5 novos pilares (Tier 1/2/3, SASE ACE/AEE + MRP, AI FinOps + Cache Breakpoints, LLMOps + Trajectory Evals, RAG Versioning).
2. **Consistência Epistêmica:** definição explícita dos 4 estados (`CONFIRMED`, `INFERRED`, `GAP`, `NOT_VERIFIABLE`).
3. **Regras Anti-Alucinação & Fail-Closed:** proibição explícita de dados fabricados, stubs em produção e fallback silencioso.
4. **Higiene de Segurança:** nenhuma credencial, token ou segredo real presente no documento.
5. **Acionabilidade de Roteamento:** separação explícita entre `Arquiteto`, `Coder` e `Rápido/Grátis` com regra de compatibilidade de TPM/contexto.
6. **Geração de MRP:** emissão automática do *Merge-Readiness Pack* em JSON + Markdown provando os checks acima.
