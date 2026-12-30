# 🤖 Checklist — IA / LLM Guardrails & Token Economy

> Referência: OWASP LLM Top 10 2025, EU AI Act (2024), Google Secure AI Framework (SAIF)

## 1. Governança de Modelos

- [ ] Inventário de todos os modelos em uso (nome, versão, provedor, endpoint)
- [ ] Política de atualização de modelos documentada (como e quando fazer upgrade)
- [ ] Fallback chain definida: modelo primário → modelo secundário → resposta degradada
- [ ] Custo por modelo monitorado e com budget alert configurado

## 2. Segurança de Prompts (OWASP LLM01 - Prompt Injection)

- [ ] Inputs do usuário nunca inseridos diretamente em prompts de sistema
- [ ] Separação clara entre prompt de sistema (privado) e input do usuário
- [ ] Validação e sanitização de input antes de enviar ao LLM
- [ ] Proteção contra jailbreak e prompt injection testada
- [ ] Output do LLM nunca executado como código sem sandbox e validação

## 3. DLP — Data Loss Prevention (OWASP LLM02 - Sensitive Information Disclosure)

- [ ] Nenhum dado pessoal (PII) enviado ao LLM sem pseudonimização
- [ ] Nenhum segredo (API keys, passwords) presente no contexto do prompt
- [ ] Filtro de DLP implementado no pipeline antes de enviar ao modelo
- [ ] Dados de clientes não usados para treino/fine-tuning sem consentimento explícito

## 4. Token Economy & FinOps

- [ ] Token budget por request definido e aplicado (ex: max 8.192 tokens)
- [ ] Token budget por tenant/dia definido com throttling
- [ ] Cost ledger: custo por request registrado no banco (tenant_id, tokens, custo_usd)
- [ ] Alertas de gasto configurados (ex: > 80% do budget mensal)
- [ ] Semantic cache implementado: queries similares reutilizam resposta sem chamada extra
- [ ] Estratégia de chunking de documentos longos para minimizar tokens

## 5. Qualidade de Output

- [ ] Output schema validation com Zod/Pydantic em todas as respostas do LLM
- [ ] Structured output (JSON mode) para respostas que serão processadas por código
- [ ] Fallback de parsing: se LLM retorna formato inesperado, erro controlado (não crash)
- [ ] Temperatura (temperature) definida por caso de uso (0.0 para classificação, 0.7 para criação)
- [ ] Nenhum output de LLM renderizado como HTML sem sanitização (XSS via LLM)

## 6. Versionamento de Prompts

- [ ] Prompts armazenados em arquivos versionados (não hardcoded inline no código)
- [ ] Estrutura recomendada:
```
prompts/
├── system/
│   ├── v1_content_generator.md
│   └── v2_content_generator.md   ← nova versão
├── user/
│   └── ...
└── CHANGELOG.md
```
- [ ] Changelog de prompts mantido (o que mudou e por quê)
- [ ] A/B testing de prompts documentado com métricas de comparação

## 7. Conformidade EU AI Act & ANPD

- [ ] Sistema classificado quanto ao nível de risco (minimal/limited/high-risk)
- [ ] Para sistemas de alto risco: documentação técnica conforme Anexo IV do EU AI Act
- [ ] Transparência ao usuário: indicação de que está interagindo com IA quando relevante
- [ ] Registro de logs de todas as interações com IA por 30+ dias (auditabilidade)

## 8. OWASP LLM Top 10 2025 — Verificação

| # | Risco | Status |
|---|-------|--------|
| LLM01 | Prompt Injection | ⬜ |
| LLM02 | Sensitive Information Disclosure | ⬜ |
| LLM03 | Supply Chain Risks (modelos terceiros) | ⬜ |
| LLM04 | Data and Model Poisoning | ⬜ |
| LLM05 | Improper Output Handling | ⬜ |
| LLM06 | Excessive Agency (LLM executando ações não supervisionadas) | ⬜ |
| LLM07 | System Prompt Leakage | ⬜ |
| LLM08 | Vector and Embedding Weaknesses | ⬜ |
| LLM09 | Misinformation | ⬜ |
| LLM10 | Unbounded Consumption (sem rate limit de tokens) | ⬜ |
