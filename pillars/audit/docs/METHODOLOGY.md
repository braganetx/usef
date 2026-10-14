# 📚 Metodologia — Due Diligence Framework v2.0

## Embasamento Técnico e Científico

Este framework é baseado nas seguintes referências de classe mundial:

### Segurança
| Referência | Aplicação |
|-----------|-----------|
| OWASP SAMM v2.0 | Modelo de maturidade de segurança de software |
| OWASP Top 10 2025 | Riscos mais críticos em aplicações web |
| OWASP LLM Top 10 2025 | Riscos específicos de sistemas com IA/LLM |
| NIST SP 800-207 (Zero Trust) | Arquitetura Zero Trust |
| NIST SP 800-53 | Controles de segurança e privacidade |
| CIS Controls v8 | Controles críticos de cybersegurança |
| Google SAIF (Secure AI Framework) | Framework de segurança para sistemas de IA |

### Privacidade & Compliance
| Referência | Aplicação |
|-----------|-----------|
| Lei 13.709/2018 (LGPD) | Proteção de dados pessoais no Brasil |
| GDPR (EU) 2016/679 | Regulação europeia de dados |
| ANPD Resolução CD/ANPD n. 4/2023 | Regras de segurança e sigilo (ANPD) |
| ISO 29101:2018 | Privacy architecture framework |

### Qualidade de Software
| Referência | Aplicação |
|-----------|-----------|
| ISO/IEC 25010:2023 (SQuaRE) | Modelo de qualidade de produto de software |
| "Clean Code" — Robert C. Martin | Princípios de código limpo |
| "Domain-Driven Design" — Eric Evans | Arquitetura orientada a domínio |
| "Building Microservices" — Sam Newman | Bounded contexts e serviços |
| 12-Factor App (Heroku) | Princípios para apps cloud-native |
| DORA Metrics (Google/DORA) | Métricas de performance de DevOps |

### IA & LLM
| Referência | Aplicação |
|-----------|-----------|
| EU AI Act (2024) | Classificação de risco e conformidade de IA |
| Google SAIF | Framework de segurança para IA |
| MITRE ATLAS | Táticas adversariais contra sistemas de IA |

### M&A & Investimento
| Referência | Aplicação |
|-----------|-----------|
| "Technical Due Diligence" — Deloitte/McKinsey | Metodologia de auditoria para M&A |
| ISO/IEC 42001:2023 | Gestão de sistemas de IA |
| SOC 2 Type II | Confiança em sistemas de serviço |

---

## Sistema de Pontuação

### Categorias e Pesos
A pontuação é calculada em 110 pontos máximos, normalizados para 100:

```
Score Final = (pontos_obtidos / 110) * 100
```

### Penalidades do POG Scanner
```
CRITICAL: -10 pontos cada
HIGH:     -5 pontos cada
MEDIUM:   -2 pontos cada
LOW:      -1 ponto cada
```

### Nível de Aprovação M&A
```
≥ 90: Enterprise Grade  → Due diligence técnica aprovada sem condições
75-89: Production Ready → Aprovada com plano de remediação (90 dias)
60-74: MVP Grade        → Aprovada condicionalmente (auditoria externa recomendada)
< 60:  Technical Debt   → Não recomendada sem reestruturação significativa
```

---

## Frequência de Auditoria Recomendada

| Evento | Tipo de Auditoria |
|--------|------------------|
| Novo projeto iniciado | Checklist preventivo completo |
| A cada sprint/release | POG Scanner automático (CI) |
| A cada trimestre | Revisão dos checklists 01-11 |
| Antes de qualquer M&A | Auditoria completa + Data Room |
| Após incidente de segurança | Checklists 02, 03, 07 |
| Nova feature com IA/LLM | Checklist 05 completo |

---

## Como Instruir uma IA/LLM a Auditar

Para que uma IA (Claude, ChatGPT, Gemini) execute uma auditoria rigorosa usando este framework:

```markdown
Você é um auditor técnico sênior de software, especializado em due diligence para M&A.
Sua tarefa é auditar o projeto em [CAMINHO] linha a linha usando o framework em 
/home/adao/Dev/infra/due-diligence/.

REGRAS ABSOLUTAS (Zero Tolerância):
1. Qualquer localStorage para dados persistentes = BLOQUEANTE
2. Qualquer mock/fake em código de produção (não em testes) = BLOQUEANTE  
3. Qualquer actorId/userId hardcoded = BLOQUEANTE (privilege escalation)
4. Qualquer segredo no código = BLOQUEANTE
5. TODO sem ticket rastreável = ALTO RISCO
6. console.log em produção = MÉDIO RISCO

Para cada achado:
- Informe o arquivo e número de linha
- Classifique como CRITICAL/HIGH/MEDIUM/LOW
- Explique por que é um problema para investidores
- Sugira a correção específica

Ao final, gere o score final usando o template em:
/home/adao/Dev/infra/due-diligence/templates/REPORT_TEMPLATE.md
```
