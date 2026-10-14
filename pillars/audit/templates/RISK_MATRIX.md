# ⚠️ RISK_MATRIX.md — Matriz de Riscos de Due Diligence Técnica
## Classificação de Riscos Críticos, Maiores e Menores para Investidores e M&A

> **USEF — Pilar 3: Due Diligence & M&A**  
> **Status:** Mandatório para relatórios de auditoria técnica  
> **Objetivo:** Quantificar o impacto financeiro, operacional e jurídico dos problemas detectados no repositório.

---

## 1. Critérios de Severidade

| Nível de Risco | Definição / Critério de Enquadramento | Ação Exigida em M&A |
|---|---|---|
| **CRITICAL (Crítico)** | Vazamento de credenciais, vulnerabilidade de execução remota (RCE), contaminação por licença GPL em SaaS proprietário, violação grave de LGPD com dados médicos/bancários desprotegidos, ausência total de backup testado. | **Deal Breaker (Bloqueia o investimento)** ou exige retenção em escrow até remediação total. |
| **MAJOR (Maior)** | Acoplamento extremo ("God Classes" >1.500 linhas), dívida técnica severa, ausência de testes unitários no domínio, complexidade ciclomática média > 25, falta de MFA para contas administrativas. | Exige desconto de valuation ou plano formal de remediação de 90 dias. |
| **MINOR (Menor)** | Avisos de linter, duplicação cosmética de CSS/HTML, `console.log` residuais, inconsistências menores de documentação. | Registrado como dívida técnica aceitável sem impacto no valuation. |

---

## 2. Matriz Consolidada de Riscos do Projeto

| ID Risco | Categoria | Descrição do Problema | Impacto | Probabilidade | Severidade | Esforço de Correção | Responsável |
|---|---|---|---|---|---|---|---|
| `RSK-001` | Segurança | Segredo de produção hardcoded no histórico Git | Alto | Alta | **CRITICAL** | 2 dias (rotate + purge) | Tech Lead |
| `RSK-002` | LGPD | Ausência de purge automático de dados de usuários cancelados | Alto | Média | **MAJOR** | 5 dias | Backend Dev |
| `RSK-003` | Arquitetura | Monólito sem testes no cálculo de juros/multas | Alto | Alta | **MAJOR** | 10 dias (TDD harness) | QA / Arquiteto |
| `RSK-004` | Qualidade | 12 ocorrências de `any` em tipagens de pagamento | Baixo | Média | **MINOR** | 1 dia | Frontend Dev |

---

## 3. Conclusão e Exposição Financeira Estimada
- **Passivo Técnico Estimado para Remediação:** R$ [Valor estimado em horas de engenharia]
- **Recomendação para o Comitê de Investimento:** [APROVAR / APROVAR COM RETENÇÃO / REPROVAR]
