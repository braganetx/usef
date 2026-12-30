# USEF — Como Trabalhar Neste Projeto

> Gerado pelo USEF; não edite. Regenere com `usef update .`.
> As regras curtas estão no arquivo do seu LLM (`CLAUDE.md`, `AGENTS.md`, `.clinerules`…). Aqui está só o que elas não detalham.

## 1. Estados de evidência

| Estado | Quando usar | Obrigação |
|---|---|---|
| `CONFIRMED` | Você viu a prova | Cite `arquivo:linha` ou `comando → exit code` |
| `INFERRED` | Dedução sem prova direta | Diga que é inferência |
| `GAP` | Falta requisito, teste ou evidência | Registre; se for crítico, não avance |
| `NOT_VERIFIABLE` | Depende de acesso ou ferramenta indisponível | Registre; nunca converta em `CONFIRMED` |

## 2. Modo do projeto

O campo `mode` de `.usef/project.yaml` define o comportamento:

- **greenfield:** construa; o critério de pronto é a seção 4.
- **existing:** audite com `usef audit full .` antes de mudar.
- **evolution:** toda mudança exige rastreabilidade requisito → código → teste.
- **migration:** não quebre compatibilidade sem aprovação humana.

## 3. Antes de codar

1. Encontre o requisito em `.usef/requirements/`; se não existir, crie-o.
2. Encontre ou escreva o cenário BDD em `.usef/specifications/`. Dê ao teste o título exato do cenário e registre a impressão digital dos passos em `scenarios`, na matriz; `usef audit test .` mostra o valor. Se o texto do cenário mudar, revise o teste antes de registrar o novo valor.
3. Inclua os arquivos de código em `.usef/reports/traceability.json`. `evidence_links` com caminho, comando e `exit_code` é evidência; uma contagem não é.
4. Cite em `e2e`, na matriz, ao menos um teste de ponta a ponta por requisito com código, como `arquivo#nome do teste`. Ele usa a entrada real do produto: comando em processo próprio (CLI), requisição HTTP ao servidor no ar (API) ou navegador (tela). O gate roda `test` e, se existir, `test:e2e`; o executor precisa mostrar o nome de cada teste (no Playwright, `--reporter=list`).
5. Cite em `security`, na matriz, o modelo de ameaças (`.usef/security/THREAT-MODEL.md`), criado a partir de `templates/threat-model/THREAT-MODEL.md`: uma linha para cada risco STRIDE e para ASI01 a ASI10, com ameaça, controle e prova. A prova é um teste aprovado (`arquivo#nome do teste`), `Não se aplica: motivo` ou `Risco aceito pelo usuário: motivo`. Só o usuário aceita risco; pergunte antes de registrar.
6. Peça a revisão a quem não escreveu o código: outra sessão, no papel REVIEWER, ou uma pessoa. Quem revisa grava `.usef/reviews/REQ-XXX.md`, citado em `review` na matriz, no formato de `agents/reviewer/AGENT.md`, seção 4. Código, teste ou E2E alterado depois da revisão exige revisar de novo; `usef audit test .` mostra a impressão digital atual. Nunca registre uma revisão que não aconteceu.

## 4. Definição de pronto

- [ ] Teste escrito, executado e verde, com a saída registrada.
- [ ] `usef gate` do tier do projeto aprovado.
- [ ] `usef audit orphan .` sem código órfão.
- [ ] Todo `GAP` e `NOT_VERIFIABLE` declarado na conclusão.
- [ ] `.usef/HANDOFF.md` atualizado.

## 5. Peça aprovação humana antes de

- mudar schema de banco em produção;
- remover teste existente;
- alterar contrato de API pública;
- alterar autenticação, CORS, HTTPS ou outra configuração de segurança;
- fazer merge na branch principal com algum portão reprovado.
