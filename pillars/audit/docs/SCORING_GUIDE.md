# 📊 SCORING_GUIDE.md — Guia de Pontuação Quantitativa de Due Diligence
## Critérios Objetivos de Pontuação (0 a 100 Pontos)

> **USEF — Pilar 3: Due Diligence & M&A**  
> **Status:** Normativo para avaliação de conformidade  
> **Escala:** 0 a 100 pontos distribuídos em 11 dimensões de engenharia.

---

## 1. Distribuição de Pesos por Dimensão

| Bloco | Dimensão Avaliada | Pontuação Máxima | Peso Relativo |
|---|---|---|---|
| **Bloco A** | Arquitetura & Design (DDD, Acoplamento, ADRs) | 10 pts | 10% |
| **Bloco B** | Segurança & Zero Trust (OWASP, RBAC, Segredos) | 20 pts | 20% |
| **Bloco C** | Dados, LGPD & Privacidade (DPIA, Criptografia) | 15 pts | 15% |
| **Bloco D** | Qualidade de Código & Anti-POG (Clean Code) | 15 pts | 15% |
| **Bloco E** | IA / LLM Guardrails (DLP, Caching, Token Budget) | 10 pts | 10% |
| **Bloco F** | DevOps, CI/CD & Infra (Docker, 12-Factor, IaC) | 10 pts | 10% |
| **Bloco G** | Banco de Dados & Integridade (Migrations, FKs) | 5 pts | 5% |
| **Bloco H** | Testes Automatizados (BDD, Cobertura, Unit/E2E) | 5 pts | 5% |
| **Bloco I** | UX, IHC & Acessibilidade (WCAG 2.1 AA) | 4 pts | 4% |
| **Bloco J** | Propriedade Intelectual & Licenças OSS | 3 pts | 3% |
| **Bloco K** | Capital Humano & Bus Factor (Onboarding, Docs) | 3 pts | 3% |
| **TOTAL** | **AVALIAÇÃO CONSOLIDADA** | **100 pts** | **100%** |

---

## 2. Tabela de Enquadramento e Veredito

| Faixa de Pontuação | Nível de Maturidade | Decisão de Negócio em M&A / Produção |
|---|---|---|
| **90 a 100 pts** | **Enterprise Grade** | ✅ **Aprovado sem restrições.** Sistema pronto para escala global, venda de equity ou integração corporativa. |
| **75 a 89 pts** | **Production Ready** | ⚠️ **Aprovado com ressalvas.** Permite investimento com plano de remediação de 90 dias para os gaps maiores. |
| **60 a 74 pts** | **MVP Grade** | ⚠️ **Seed apenas.** Não apto para clientes enterprise. Requer refatoração guiada por auditoria antes de rodadas maiores. |
| **Abaixo de 60 pts** | **Technical Debt Crítico** | 🔴 **Bloqueado.** Alto risco de litígio, colapso de escalabilidade ou vazamento de dados. Não recomendado para compra/deploy. |

---

## 3. Regras de Veto Sumário (Instant Kill Gates)
Independentemente da pontuação numérica total calculada, o projeto é **rebaixado imediatamente para o status BLOQUEADO** se:
1. Houver segredos de produção ativos gravados no histórico do Git.
2. Houver contaminação comprovada por licença viral (GPL/AGPL) em produto proprietário com distribuição.
3. Não existir nenhuma suíte de testes automatizados no núcleo de regras financeiras ou de domínio.
4. O sistema utilizar `localStorage` para armazenar senhas, dados de cartão de crédito ou registros de saúde.
