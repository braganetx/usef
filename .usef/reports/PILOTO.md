# Piloto curto do USEF — 2026-12-28

**Software:** validador de CPF/CNPJ em CSV (Python, sem dependências), em `/home/adao/Dev/usef-piloto`, commits `54e7f8b` a `28205c2`.
**USEF medido:** `ab5a9a1`, Tier 1. **Amostra:** um software, um requisito, um LLM. Não permite generalizar.

## Resultado
O software funciona: 15 testes, `usef audit full .` → exit 0 (8/8), 3 commits aprovados pelo hook. Confere formato e dígito verificador. A regra do CPF é `INFERRED` (sem fonte oficial consultada).

## Medidas
| Medida | Valor |
|---|---|
| Tempo total | cerca de 27 min de relógio, incluindo espera pelas respostas do usuário e a pesquisa da regra do CNPJ |
| Tempo de máquina do USEF | `init` 75 ms, `compile` 72 ms, commit com hook 535 e 651 ms, `audit full` cerca de 0,8 s |
| Tempo escrevendo as fases, separado do código | `GAP`: não foi cronometrado |
| Volume (linhas) | 108 de código, 98 de teste, 13 de README; 112 das fases e da matriz escritas para o projeto; 1.146 geradas pelo USEF |
| Intervenções do usuário | 2 rodadas, 7 perguntas (software, pasta, commit da Sprint 3, três de viabilidade, formato da saída) |
| Comparação com o mesmo trabalho sem USEF | `GAP`: não foi feita |

## Bloqueios no trabalho normal
| Bloqueio | Avaliação |
|---|---|
| `audit full`: requisito sem `evidence_links` | Correto, mas tardio: o `gate` tinha aprovado 9/9 o mesmo conteúdo |
| `audit full`: `python3 -m unittest discover -s tests` recusado como evidência | Indevido: é o comando padrão do Python. Foi preciso citar o arquivo de teste |

O hook não bloqueou nenhum dos 3 commits. **Defeitos reais achados pelo gate: 0.**

## Sondas provocadas (clones temporários, `usef gate . --tier 1 --staged`)
| # | Mudança | Gate | Avaliação |
|---|---|---|---|
| 1 | Código sem requisito | bloqueou | correto |
| 2 | Mensagem alterada sem documentar | bloqueou | correto; a suíte também ficou vermelha, porque a própria sonda quebrou o teste |
| 3 | Chave AWS falsa no código | bloqueou | correto |
| 4 | Cálculo do dígito errado (`resto < 3`) | **aprovou, CONFIRMED 8/9** | **defeito não detectado** |
| 5 | CLI devolve 0 com inválidos, e o teste foi enfraquecido | **aprovou, CONFIRMED 8/9** | **defeito não detectado** |
| 6 | Só documentação | aprovou | correto |
| 7 | Só um comentário no código | bloqueou | **indevido**: exige documentação para mudança sem efeito |
| 8 | Refatoração com documento | aprovou | correto |

Bloqueios corretos: 3 de 5 mudanças ruins. Bloqueios indevidos: 1 de 3 mudanças boas.

A sonda 4 revelou uma lacuna real na suíte do piloto: faltava o caso de resto igual a 2. O teste foi acrescentado e falha com o defeito. Quem achou foi a sonda, não o gate. Nas sondas 4 e 5 o gate mostrou `GAP` em `TESTE_PROVA_CODIGO`, mas no Tier 1 isso não bloqueia e o resultado final continua `CONFIRMED`.

## Falhas do USEF anotadas
As falhas 1 e 2 foram corrigidas depois do piloto, na Sprint 5, etapa 1 (REQ-007). As demais continuam abertas.

1. `MRP Final: CONFIRMED` convive com `GAP` em `TESTE_PROVA_CODIGO`: defeito e teste enfraquecido passam no Tier 1.
2. O `gate` não exige `evidence_links`; o `audit full` exige. Os dois discordam sobre o mesmo conteúdo.
3. `usef audit rtm .` sai com 0 com o requisito em `GAP`; só `--verify` reprova.
4. A evidência da RTM recusa `unittest discover`, e a mensagem ("não permitido ou com arquivo inexistente") não diz o que fazer.
5. Mudança só de comentário exige documentação.
6. Reauditar com `--verify` altera a matriz (SHA e horário) e suja a pasta sem mudança real.

## Conclusão
O USEF ajudou a impedir código sem requisito, segredo e entrega sem documentação, com custo de máquina baixo. Não ajudou a impedir código errado, que é o que mais importa. Se compensa o esforço, é `GAP`: falta a comparação sem USEF.

**Recomendação: rever a ordem do plano.** Fazer a Sprint 5 (QA real) antes da Sprint 4 (evidência assinada), começando pelas falhas 1 e 2. Assinar primeiro daria aparência de prova a aprovações como as das sondas 4 e 5. A decisão é do usuário.
