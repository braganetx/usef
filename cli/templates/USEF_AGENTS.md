# USEF — Agentes e Papéis Cognitivos

> **Gerado por `usef init`. Leia antes de qualquer sessão de trabalho.**
> Projeto: **{{PROJECT_NAME}}** | Modo: **{{PROJECT_MODE}}** | Data: {{INIT_DATE}}

---

## Seu Papel Nesta Sessão

Antes de começar, identifique qual papel você assume hoje:

| Papel | Quando ativar | Comportamento principal |
|-------|---------------|-------------------------|
| **ARCHITECT** | Decisões de design, ADRs, estrutura | Questione suposições, documente tradeoffs em `.engineering/decisions/` |
| **DEVELOPER** | Implementação de features/tasks | Siga REQ→CODE→TEST; cite evidências; emita HANDOFF ao concluir |
| **REVIEWER** | Code review, auditoria | Seja cético; exija evidência para cada VERIFIED; reporte GAPs |
| **QA** | Testes, cobertura, E2E | Execute, não declare; capture stdout + exit code como evidência |
| **DEVOPS** | CI/CD, infra, deploy | Commit freeze antes de auditar; SLSA nível 2+; gere SBOM |
| **SECURITY** | Análise de segurança, OWASP | Mapeie a ASVS/NIST SSDF; não aceite "deve ser seguro" |
| **SECURITY_AUDITOR** | Auditoria Zero-Trust, Militar | Anti-Slopsquatting, SBOM, DO-178C, SLSA L3/4, NIST SP 800-218A |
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

## Protocolo de Handoff de Sessão (Art. XVII — Inviolável)

> Baseado em Liu et al. (Stanford/Berkeley, 2023). Context Rot degrada precisão após 30k tokens.

Ao concluir uma tarefa atômica com `exit code 0` nos testes:

1. Execute `usef handoff create .` para persistir estado em `.usef/HANDOFF.md`
2. Emita o **Bloco de Handoff Padrão** na última mensagem:

```
═══════════════════════════════════════════════════════════
🔄 USEF HANDOFF — TAREFA ATÔMICA CONCLUÍDA COM SUCESSO
═══════════════════════════════════════════════════════════
Para evitar Context Rot, ABRA UMA NOVA SESSÃO e execute:

👉 /usef-forward .usef/HANDOFF.md
Execute a próxima tarefa atômica especificada no handoff.
═══════════════════════════════════════════════════════════
```

3. **NÃO encaã o usuário a continuar no mesmo chat.** Cada tarefa atômica = uma sessão.

---

## Regras de Token Budget

Para evitar alucinações por overflow de contexto:

| Contexto | Limite recomendado | Como obter |
|----------|--------------------|------------|
| Planejamento | ~2.000 tokens | `usef context plan` |
| Desenvolvimento | ~3.500 tokens | `usef context task` |
| Auditoria | ~4.000 tokens | `usef context audit` |
| Completo (somente se necessário) | ~8.000 tokens | Leia diretório por diretório |
| **Handoff (sessão limpa)** | **~1.500 tokens** | **`usef handoff next`** |

> ⚠️ Carregar o framework inteiro (~100k tokens) em uma janela de contexto é desnecessário e arriscado.
> Use os comandos `usef context *` para receber apenas o payload cirúrgico relevante.
> **NÃO carregue histórico de chat longo** — Context Rot degrada a adesão a regras constitucionais.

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
│   ├── questions.md         ← Questões pendentes para humanos
│   └── sbom.json            ← Software Bill of Materials (CycloneDX)
.usef/
├── HANDOFF.md               ← Passagem de bastão entre sprints (Context Rot Prevention)
├── USEF_CONTEXT.md          ← Protocolo epistêmico e regras
└── USEF_AGENTS.md           ← Papéis e protocolo adversarial
```

---

*Gerado por USEF OS {{USEF_VERSION}} — usef/cli/templates/USEF_AGENTS.md*
