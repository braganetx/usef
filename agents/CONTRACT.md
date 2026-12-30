# Contrato padrão de agent e skill (USEF-S2)
Status: normativo. Todo agent e toda skill do USEF declara, sem exceção:
1. **Objetivo** em uma frase verificável.
2. **Entradas obrigatórias** com caminho ou artefato; faltou entrada, registrar GAP e parar.
3. **Saídas** com artefato nomeado e onde fica.
4. **Ferramentas permitidas**; ferramenta nova exige ADR.
5. **Proibições** específicas do papel, incluindo não inventar fato, regra, número ou aceite.
6. **Gate que assina** em framework/lifecycle/GATES.md.
7. **Evidência que entrega**, com estado de confiança CONFIRMED, INFERRED, GAP ou NOT_VERIFIABLE.
Agent ou skill sem esse contrato é prompt solto: volta para revisão e não executa em projeto governado.
## Agents vigentes
architecture, backend, database, devops, discovery, documentation, domain, frontend, performance, qa, requirements, reviewer, security, ux, product-owner, stakeholder, privacy, data, ai-llm, sre.
