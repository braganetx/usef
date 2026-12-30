# GATES.md — Gates de saída por fase (USEF-S1)
Status: normativo. Nenhuma fase avança sem artefato, gate e assinatura. Gate sem evidência é opinião e não abre a próxima fase.

## Projeto novo
| Fase | Artefato obrigatório | Gate de saída | Assina |
|---|---|---|---|
| 0 Chegada/alinhamento | ata, mapa de stakeholders, outcome, fora-de-escopo | outcome mensurável e fora-de-escopo escritos | dono |
| 1 Descoberta/análise | especificação curta, glossário, regras numeradas, BDD crítico | exemplo concreto validado por quem opera | dono + analista |
| 2 Domínio/arquitetura | bounded contexts, C4 1–2, ERD, contratos, ADR, threat model | ADR e contratos aceitos antes da primeira feature | arquiteto |
| 3 Fundação | repo, CI, walking skeleton, backup/rollback provados | deploy controlado e volta provada | devops/SRE |
| 4 Construção | incremento por sprint com teste e evidência | Definition of Done cumprida e demonstrável | revisor |
| 5 Release | SBOM, scans, changelog, canary/flag, rollback | evidência de release completa | revisor + dono |
| 6 Operação | SLO, orçamento de erro, runbook, postmortem | orçamento estourado congela feature | SRE + dono |

## Correção, melhoria e legado
| Fase | Artefato obrigatório | Gate de saída | Assina |
|---|---|---|---|
| 0 Estancar dano | lista de credencial/auth/dado fabricado/PII tratados | nenhum dano ativo conhecido aberto | segurança |
| 1 Auditoria/linha de base | inventário, provenance, testes registrados, destino por parte | destino escrito para cada parte | arquiteto |
| 2 Alinhamento de destino | prioridade por receita/risco, fora-de-escopo, gate de demanda | dono assina destino e ordem | dono |
| 3 Caracterização/corte | teste de caracterização, seam, plano strangler | comportamento atual fixado por teste | QA |
| 4 Correção | microtarefa com regressão antes do conserto | Definition of Done cumprida | revisor |
| 5 Prova/release/congelar | regressão, isolamento, contrato, E2E, tag de congelamento | evidência completa e absorvido congelado | revisor + dono |

## Definition of Ready
Outcome ligado; regra com exemplo e contraexemplo; arquivos e contratos citados existem; dependências prontas; aceite verificável escrito; risco e revisão definidos.
## Definition of Done
Teste primeiro visto falhar e passar; CI verde com scans; aceite item a item; evidência anexada; changelog, contrato e documentação atualizados; sem segredo/PII; demonstrável ao dono.
## Regra do executor
Faltou artefato, gate ou assinatura: parar e reportar a lacuna. Nunca completar com imaginação.
