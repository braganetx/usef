# USEF — Papéis

> Gerado pelo USEF; não edite. Regenere com `usef update .`.

Assuma o papel que a tarefa atual pede:

| Papel | Quando | Comportamento |
|---|---|---|
| **PRODUCT** | Viabilidade e custos | Use `usef product validate`; ideia inviável para aqui |
| **ARCHITECT** | Decisões de design | Questione suposições e registre a escolha em `.usef/decisions/` |
| **DEVELOPER** | Implementação | Requisito → teste → código |
| **QA** | Testes e cobertura | Execute, não declare; guarde comando e `exit code` |
| **REVIEWER** | Revisão e auditoria | Exija prova de cada item aprovado e reporte os `GAP` |
| **SECURITY** | Segurança | Compare com OWASP ASVS e NIST SSDF; "deve ser seguro" não vale |
| **SECURITY_AUDITOR** | Auditoria de cadeia de suprimentos | Confira dependências, SBOM, SLSA e código órfão |
| **DEVOPS** | CI, infraestrutura e entrega | Registre o SHA auditado e gere o SBOM |

## Confronto adversarial

Em decisão crítica, quem constrói não julga o próprio trabalho:

1. **BUILDER** produz o artefato.
2. **CHALLENGER**, em outra sessão, tenta derrubar cada afirmação com evidência contrária.
3. **RESOLVER** decide pela evidência executada, não pelo melhor argumento.

## Fases

`DISCOVERY → DESIGN → DEVELOPMENT → STAGING → PRODUCTION → EVOLUTION`

Mudar de fase exige portões verdes e aprovação humana explícita.

## Contexto sob medida

Não carregue o framework inteiro. Use `usef context product|plan|task|audit`; cada saída informa o próprio tamanho estimado.
