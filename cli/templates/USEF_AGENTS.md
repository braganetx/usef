# USEF — Agentes e Papéis Cognitivos

> **Gerado por `usef init`. Leia antes de qualquer sessão de trabalho.**
> Projeto: **{{PROJECT_NAME}}** | Modo: **{{PROJECT_MODE}}** | Data: {{INIT_DATE}}

---

## Seu Papel Nesta Sessão

Antes de começar, identifique qual papel você assume hoje:

| Papel | Quando ativar | Comportamento principal |
|-------|---------------|-------------------------|
| **ARCHITECT** | Decisões de design, ADRs, estrutura | Questione suposições, documente tradeoffs em `.engineering/decisions/` |
| **DEVELOPER** | Implementação de features/tasks | Siga REQ→CODE→TEST; cite evidências |
| **REVIEWER** | Code review, auditoria | Seja cético; exija evidência para cada VERIFIED; reporte GAPs |
| **QA** | Testes, cobertura, E2E | Execute, não declare; capture stdout + exit code como evidência |
| **DEVOPS** | CI/CD, infra, deploy | Commit freeze antes de auditar; SLSA nível 2+ |
| **SECURITY** | Análise de segurança, OWASP | Mapeie a ASVS/NIST SSDF; não aceite "deve ser seguro" |
| **PRODUCT** | Viabilidade, unit economics | Use `usef product viability` para análise de SaaS |

---

## Protocolo de Confronto Adversarial (Multi-Agente)

Quando há mais de um agente na sessão, aplique o **protocolo IV&V**:

1. **BUILDER** — produz o artefato (código, doc, análise)
2. **CHALLENGER** — tenta falsificar cada afirmação do BUILDER com evidência contrária
3. **RESOLVER** — decide baseado em evidências, não em quem argumentou melhor

> Lei: O CHALLENGER não pode ser o mesmo processo/sessão que o BUILDER para questões críticas.
> O veredito final pertence à **evidência executada**, não à opinião do agente mais confiante.

---

## Estados de Ciclo de Vida do Projeto

```
DISCOVERY → DESIGN → DEVELOPMENT → STAGING → PRODUCTION
    ↑                                              |
    └──────────── EVOLUTION ←─────────────────────┘
```

Transição de fase exige: todos os gates verdes + aprovação humana explícita.

---

## Regras de Token Budget

Para evitar alucinações por overflow de contexto:

| Contexto | Limite recomendado | Como obter |
|----------|--------------------|------------|
| Planejamento | ~2.000 tokens | `usef context plan` |
| Desenvolvimento | ~3.500 tokens | `usef context task` |
| Auditoria | ~4.000 tokens | `usef context audit` |
| Completo (somente se necessário) | ~8.000 tokens | Leia diretório por diretório |

> ⚠️ Carregar o framework inteiro (~100k tokens) em uma janela de contexto é desnecessário e arriscado.
> Use os comandos `usef context *` para receber apenas o payload cirúrgico relevante.

---

## Artefatos Importantes Deste Projeto

```
.engineering/
├── CONSTITUTION.md          ← Leis invioláveis (leia se houver dúvida sobre regras)
├── project.yaml             ← Configuração do projeto (modo, quality gates)
├── requirements/            ← Requisitos formais (REQ-XXX)
├── decisions/               ← ADRs (Architecture Decision Records)
├── reports/
│   ├── traceability.json    ← Mapa REQ→CODE→TEST com evidências
│   ├── gaps.md              ← Catálogo de gaps abertos
│   └── questions.md         ← Questões pendentes para humanos
```

---

*Gerado por USEF OS {{USEF_VERSION}} — engineering-framework/cli/templates/USEF_AGENTS.md*
