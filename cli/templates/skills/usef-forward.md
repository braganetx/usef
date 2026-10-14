---
description: "Evolui o sistema iterativamente implementando uma funcionalidade de cada vez a partir das especificações BDD, com garantia de não-regressão."
globs: ["*"]
---

# /usef-forward — Evolução de Especificações para Código

Quando o usuário invocar `/usef-forward [TASK-ID ou SPEC-ID]`:

1. **Leitura de Contexto Invariante:**
   - Leia `.engineering/discovery/SOUL.md` para respeitar as regras inegociáveis do sistema.
   - Leia a especificação `.engineering/specifications/SPEC-XXX.feature` e o requisito `.engineering/requirements/REQ-XXX.md`.
2. **Ciclo TDD Mandatório (Red-Green-Refactor):**
   - Escreva o teste automatizado cobrindo o cenário BDD.
   - Execute o teste e confirme que ele falha (RED).
   - Implemente o código mínimo necessário para fazer o teste passar.
   - Execute a suíte de testes e confirme que tudo está verde (GREEN).
3. **Fechamento de Rastreabilidade:**
   - Atualize `.engineering/reports/traceability.json` associando o código e o arquivo de teste ao requisito.
   - Execute `usef audit scan .` para garantir que nenhum anti-padrão foi introduzido.
