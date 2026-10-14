---
description: "Orquestra a migração de um sistema legado para uma stack moderna com cenários de paridade estrita (Gherkin Parity Scenarios) e zero regressão."
globs: ["*"]
---

# /usef-migrate — Modernização com Paridade Estrita

Quando o usuário invocar `/usef-migrate`:

1. **Pré-requisito:**
   - As especificações do legado devem existir em `.engineering/specifications/`. Se não existirem, execute primeiro `/usef-reverse`.
2. **Cenários de Paridade (Golden Master / Parity Tests):**
   - Crie testes de paridade comportamental que chamem a implementação legada e a nova implementação com a mesma entrada e comparem a equivalência de saída e efeitos colaterais.
3. **Padrão Strangler Fig (Estrangulamento Progressivo):**
   - Migre endpoint por endpoint, módulo por módulo.
   - Nunca faça um "Big Bang".
   - Mantenha rollback imediato disponível.
4. **Validação:**
   - Execute `usef dev parity` para consultar o template padrão de teste de paridade.
