# ✅ Master Checklist — Due Diligence Técnico & Auditoria de Entrega
> **Use antes de:** qualquer release, processo de investimento, auditoria M&A ou entrega corporativa  
> **Instruções:** Marque ✅ (aprovado), ⚠️ (aprovado com ressalvas), ❌ (reprovado) ou ⬜ (não avaliado)  
> **Alinhamento Normativo Internacional (Padrão 2026):**  
> • **ISO/IEC/IEEE 29148:2018:** Engenharia de Requisitos no Ciclo de Vida e Rastreabilidade Bidirecional (RTM)  
> • **ISO/IEC 25010:2023:** Modelo de Qualidade de Produto de Software (Confiabilidade, Segurança, Manutenibilidade)  
> • **NASA IV&V Facility:** Verificação e Validação Independentes baseadas em evidências executáveis  
> • **SLSA v1.0 (sem nível declarado até haver procedência assinada):** Commit freeze e integridade da cadeia de construção e build  
> • **NIST SSDF SP 800-218 & OWASP ASVS v5.0:** Desenvolvimento Seguro e Verificação de Aplicações Web

---

## BLOCO A — Arquitetura & Design (max 10 pts)

| # | Item | Status | Evidência | Pontos |
|---|------|--------|-----------|--------|
| A1 | O projeto segue DDD com bounded contexts explícitos | ⬜ | | 0/1 |
| A2 | Ubiquitous Language consistente entre código e documentação | ⬜ | | 0/1 |
| A3 | Sem "God Classes" ou "God Services" (>500 linhas de responsabilidade única) | ⬜ | | 0/1 |
| A4 | Separação clara de camadas (domain / application / infrastructure / presentation) | ⬜ | | 0/1 |
| A5 | Sem dependência circular entre módulos | ⬜ | | 0/1 |
| A6 | Anti-Corruption Layer (ACL) implementado entre bounded contexts | ⬜ | | 0/1 |
| A7 | Context Map documentado (relações entre serviços/módulos) | ⬜ | | 0/1 |
| A8 | Capacidade de escalar 10x sem re-arquitetura | ⬜ | | 0/1 |
| A9 | Sem Single Point of Failure crítico | ⬜ | | 0/1 |
| A10 | ADR (Architecture Decision Records) documentados para decisões críticas | ⬜ | | 0/1 |

**SUBTOTAL A: __ / 10**

---

## BLOCO B — Segurança & Zero Trust (max 20 pts)

| # | Item | Status | Evidência | Pontos |
|---|------|--------|-----------|--------|
| B1 | Autenticação implementada (JWT/OAuth/OIDC — **não** Basic Auth em prod) | ⬜ | | 0/2 |
| B2 | MFA disponível e configurável por tenant | ⬜ | | 0/1 |
| B3 | RBAC granular com mínimo de 3 roles (viewer/editor/admin) | ⬜ | | 0/2 |
| B4 | Rate limiting por rota/IP em todas as APIs públicas | ⬜ | | 0/1 |
| B5 | CSP (Content Security Policy) com nonce dinâmico | ⬜ | | 0/1 |
| B6 | Sem segredos hardcoded em código (tokens, passwords, keys) | ⬜ | | 0/2 |
| B7 | Todas as variáveis de ambiente documentadas em `.env.example` | ⬜ | | 0/1 |
| B8 | SSRF protection em toda requisição a URLs externas | ⬜ | | 0/1 |
| B9 | Validação de input com schema (Zod/Joi/Pydantic) em todas as APIs | ⬜ | | 0/2 |
| B10 | Headers de segurança HTTP (X-Frame, X-Content-Type, HSTS) | ⬜ | | 0/1 |
| B11 | Proteção contra timing attacks em comparações de segredos | ⬜ | | 0/1 |
| B12 | Sessões com TTL definido e mecanismo de revogação | ⬜ | | 0/1 |
| B13 | Plano de Incident Response documentado | ⬜ | | 0/1 |
| B14 | Dependências sem CVE crítico (CVSS ≥ 9.0) | ⬜ | | 0/2 |
| B15 | Tenant isolation (multi-tenant sem vazamento entre tenants) | ⬜ | | 0/1 |

**SUBTOTAL B: __ / 20**

---

## BLOCO C — Dados, LGPD & Privacidade (max 15 pts)

| # | Item | Status | Evidência | Pontos |
|---|------|--------|-----------|--------|
| C1 | DPIA (Data Protection Impact Assessment) realizado | ⬜ | | 0/2 |
| C2 | Mapeamento de dados pessoais (ROPA) documentado | ⬜ | | 0/2 |
| C3 | Base legal definida para cada tipo de dado coletado | ⬜ | | 0/2 |
| C4 | Política de retenção de dados implementada (TTL + purge) | ⬜ | | 0/1 |
| C5 | Soft-delete + hard-delete (LGPD §18 — direito ao esquecimento) | ⬜ | | 0/1 |
| C6 | Dados em repouso criptografados (AES-256 ou equivalente) | ⬜ | | 0/2 |
| C7 | Dados em trânsito criptografados (TLS 1.2+ obrigatório) | ⬜ | | 0/1 |
| C8 | Consentimento do usuário registrado e auditável | ⬜ | | 0/1 |
| C9 | API de portabilidade de dados (export) implementada | ⬜ | | 0/1 |
| C10 | DPO (Data Protection Officer) designado ou contratado | ⬜ | | 0/1 |
| C11 | Sem PII nos logs de aplicação | ⬜ | | 0/1 |

**SUBTOTAL C: __ / 15**

---

## BLOCO D — Qualidade de Código & Anti-POG (max 15 pts)

| # | Item | Status | Evidência | Pontos |
|---|------|--------|-----------|--------|
| D1 | Nenhum `localStorage` para dados persistentes de negócio | ⬜ | | 0/2 |
| D2 | Nenhum dado mock/fake em rotas de produção | ⬜ | | 0/2 |
| D3 | Nenhum `actorId`/`userId` hardcoded — sempre extraído do JWT/sessão | ⬜ | | 0/2 |
| D4 | Nenhum TODO sem referência a ticket/issue rastreável | ⬜ | | 0/1 |
| D5 | Funções com máximo 30 linhas (regra de ouro do Clean Code) | ⬜ | | 0/1 |
| D6 | Naming consistente com Ubiquitous Language do domínio | ⬜ | | 0/1 |
| D7 | Nenhum `console.log` de debug em código de produção | ⬜ | | 0/1 |
| D8 | Duplicação de código < 5% (medido por CPD/SonarQube) | ⬜ | | 0/1 |
| D9 | Complexidade ciclomática média < 10 por função | ⬜ | | 0/1 |
| D10 | Dead code eliminado (funções/arquivos não utilizados) | ⬜ | | 0/1 |
| D11 | Imports organizados e sem circular dependencies | ⬜ | | 0/1 |
| D12 | Sem `any` TypeScript sem justificativa documentada | ⬜ | | 0/1 |

**SUBTOTAL D: __ / 15**

---

## BLOCO E — IA / LLM Guardrails (max 10 pts)

| # | Item | Status | Evidência | Pontos |
|---|------|--------|-----------|--------|
| E1 | Prompts versionados em código (não hardcoded inline) | ⬜ | | 0/1 |
| E2 | DLP (Data Loss Prevention) — nenhum dado sensível enviado ao LLM | ⬜ | | 0/2 |
| E3 | Semantic cache implementado (evita re-processamento de queries iguais) | ⬜ | | 0/1 |
| E4 | Token budget por request definido e limitado | ⬜ | | 0/1 |
| E5 | Output schema validation (estrutura de resposta validada com Zod/Pydantic) | ⬜ | | 0/1 |
| E6 | Fallback para erro de LLM (não expõe erro bruto ao usuário) | ⬜ | | 0/1 |
| E7 | Prompt injection protection implementada | ⬜ | | 0/1 |
| E8 | Cost ledger de uso de tokens por tenant registrado | ⬜ | | 0/1 |
| E9 | Inventory de modelos, versões e dependências de API de IA | ⬜ | | 0/1 |

**SUBTOTAL E: __ / 10**

---

## BLOCO F — DevOps, CI/CD & Versionamento (max 10 pts)

| # | Item | Status | Evidência | Pontos |
|---|------|--------|-----------|--------|
| F1 | Git com conventional commits e changelog automatizado | ⬜ | | 0/1 |
| F2 | Branching strategy definida (GitFlow / Trunk-based) | ⬜ | | 0/1 |
| F3 | CI pipeline com linting, testes e build antes do merge | ⬜ | | 0/2 |
| F4 | CD com deploy automatizado para staging e produção | ⬜ | | 0/1 |
| F5 | Dockerfile com imagem mínima (alpine/distroless), não como root | ⬜ | | 0/1 |
| F6 | Health check endpoint (`/health` ou `/api/health`) implementado | ⬜ | | 0/1 |
| F7 | 12-Factor App compliance (config via env, stateless processes) | ⬜ | | 0/1 |
| F8 | Rollback documentado e testado | ⬜ | | 0/1 |
| F9 | Observability: logs estruturados (JSON), métricas e tracing | ⬜ | | 0/1 |

**SUBTOTAL F: __ / 10**

---

## BLOCO G — Banco de Dados & Integridade (max 10 pts)

| # | Item | Status | Evidência | Pontos |
|---|------|--------|-----------|--------|
| G1 | Migrações versionadas e idempotentes (sem DDL manual) | ⬜ | | 0/2 |
| G2 | RLS (Row Level Security) implementado para multi-tenant | ⬜ | | 0/2 |
| G3 | Soft-delete com `deleted_at` em todas as tabelas críticas | ⬜ | | 0/1 |
| G4 | Audit log de todas as operações sensíveis (INSERT/UPDATE/DELETE) | ⬜ | | 0/1 |
| G5 | Sem `SELECT *` em queries de produção | ⬜ | | 0/1 |
| G6 | Índices criados para todas as colunas de filtro frequente | ⬜ | | 0/1 |
| G7 | Backup automatizado com RTO/RPO definidos | ⬜ | | 0/1 |
| G8 | Foreign keys com constraints explícitas (ON DELETE CASCADE/RESTRICT) | ⬜ | | 0/1 |

**SUBTOTAL G: __ / 10**

---

## BLOCO H — Testes (max 10 pts)

| # | Item | Status | Evidência | Pontos |
|---|------|--------|-----------|--------|
| H1 | Cobertura de testes unitários ≥ 80% no core/domain | ⬜ | | 0/2 |
| H2 | Testes BDD com cenários `.feature` (Given/When/Then) | ⬜ | | 0/2 |
| H3 | Property-Based Testing (PBT/Fuzzing) em funções críticas | ⬜ | | 0/1 |
| H4 | Testes de integração nas rotas críticas de API | ⬜ | | 0/1 |
| H5 | Testes E2E com Playwright/Cypress cobrindo fluxo principal | ⬜ | | 0/1 |
| H6 | Testes rodam em CI sem depender de ambiente externo | ⬜ | | 0/1 |
| H7 | Mutation testing aplicado em funções de negócio críticas | ⬜ | | 0/1 |
| H8 | Performance testing com baselines definidos | ⬜ | | 0/1 |

**SUBTOTAL H: __ / 10**

---

## BLOCO I — IP, Legal & Licenças OSS (max 5 pts)

| # | Item | Status | Evidência | Pontos |
|---|------|--------|-----------|--------|
| I1 | SBOM (Software Bill of Materials) gerado e documentado | ⬜ | | 0/1 |
| I2 | Nenhuma licença GPL/AGPL contaminando código proprietário | ⬜ | | 0/2 |
| I3 | Chain-of-title do código verificada (todo código autoral ou licenciado) | ⬜ | | 0/1 |
| I4 | Sem patentes de terceiros violadas (análise realizada) | ⬜ | | 0/1 |

**SUBTOTAL I: __ / 5**

---

## BLOCO J — Capital Humano & Documentação (max 5 pts)

| # | Item | Status | Evidência | Pontos |
|---|------|--------|-----------|--------|
| J1 | README de onboarding: novo dev rodando em < 30 min | ⬜ | | 0/1 |
| J2 | Bus factor > 1 (todo sistema crítico documentado por ≥ 2 pessoas) | ⬜ | | 0/1 |
| J3 | Runbook de operações documentado (deploy, rollback, incident) | ⬜ | | 0/1 |
| J4 | Glossário de domínio (termos de negócio) publicado | ⬜ | | 0/1 |
| J5 | Code review process definido (mínimo 1 reviewer antes do merge) | ⬜ | | 0/1 |

**SUBTOTAL J: __ / 5**

---

## 📊 PONTUAÇÃO FINAL

| Bloco | Máx | Score | % |
|-------|-----|-------|---|
| A — Arquitetura & DDD | 10 | __ | _% |
| B — Segurança & Zero Trust | 20 | __ | _% |
| C — Dados, LGPD & Privacidade | 15 | __ | _% |
| D — Qualidade & Anti-POG | 15 | __ | _% |
| E — IA / LLM Guardrails | 10 | __ | _% |
| F — DevOps & CI/CD | 10 | __ | _% |
| G — Banco de Dados | 10 | __ | _% |
| H — Testes | 10 | __ | _% |
| I — IP & Legal | 5 | __ | _% |
| J — Capital Humano | 5 | __ | _% |
| **TOTAL** | **110** | **__** | **__%** |

> **Nota:** Score normalizado para 100: `(total / 110) * 100`

### Veredicto Final
- [ ] ✅ **Enterprise Grade (90-100)** — Aprovado para M&A sem restrições
- [ ] ⚠️ **Production Ready (75-89)** — Aprovado com plano de remediação 90 dias
- [ ] ⚠️ **MVP Grade (60-74)** — Seed apenas; auditoria completa obrigatória
- [ ] 🔴 **Technical Debt (<60)** — Bloqueado; remediação antes de qualquer processo

---

**Auditado por:** ___________________  
**Data:** ___________________________  
**Assinatura:** _____________________
