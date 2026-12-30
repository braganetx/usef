# ADR-003: Fases calculadas a partir do conteúdo do commit

> **Status:** `APPROVED` (desenho apresentado ao usuário em 2026-12-28)
> **Rastreabilidade:** `REQ-007`

## Contexto
Fase gravada num arquivo de estado pode ser adiantada à mão. Verificar a pasta de trabalho aprova um commit diferente do que foi testado.

## Decisão
1. A fase atual não é gravada. `tools/usef_phases.py` a calcula, por requisito, com a evidência contida no commit.
2. O hook (`usef gate --staged`) e o CI (`usef gate --base REF`) usam o mesmo código sobre uma cópia temporária do conteúdo do Git.
3. Entrega é commit no ramo principal ou execução do CI; ela exige documentação alterada que cite o requisito.
4. Para saber se o teste prova o código, a suíte roda com o código anterior e os testes novos: precisa falhar. A ordem de escrita não é demonstrável e fica como `GAP`.
5. `MRP Final: CONFIRMED` exige todas as verificações em `PASS`. Com `GAP` e sem `FAIL`, o resultado é `GAP` com exit 0: o commit entra, mas não pode ser declarado pronto (decisão do usuário em 2026-12-28).
6. Requisito sem evidência de teste ligada é `FAIL` se o commit mexe no código dele e `GAP` nos demais casos.
7. O modelo de ameaças é obrigatório em todos os Tiers e lido linha a linha: 6 riscos STRIDE e 10 do OWASP Agentic, cada um com teste aprovado, motivo de não se aplicar ou aceite do usuário (decisão do usuário em 2026-12-28).
8. A revisão separada é obrigatória em todos os Tiers e fica num arquivo versionado, preso ao conteúdo por impressão digital: `tools/usef_review.py` a recalcula e recusa revisão de outro código (decisão do usuário em 2026-12-29).

| Tier | Além das 8 fases |
|---|---|
| 1 | modelo de ameaças completo e revisão separada |
| 2 | o do Tier 1 e ADR |
| 3 | o do Tier 2 e teste que comprovadamente falha sem o código |

## Consequências
- A suíte roda duas vezes quando código e teste mudam juntos.
- Dependências instaladas são ligadas por atalho; pacotes locais de monorepo podem apontar para a pasta de trabalho.
- Arquivo de código ou teste ligado a vários requisitos, quando muda, vence a revisão de todos eles.
- Alternativa recusada: bloquear todo `GAP` nos Tiers 1 e 2, porque barraria refatoração correta.
- Alternativa recusada: `git stash` no hook, porque mexe na pasta do usuário.
