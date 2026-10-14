---
description: "Inicia um projeto do zero (Greenfield), conduzindo da ideia inicial e validação de produto até o PRD, DDD, arquitetura e testes."
globs: ["*"]
---

# /usef-new — Construção do Zero (Greenfield)

Quando o usuário invocar `/usef-new [ideia]`:

1. **Pilar 1 — Viabilidade e Filtro da Morte Súbita:**
   - Valide se a ideia passa pelos 4 testes eliminatórios (Anti-Thin Wrapper, Fator Humano, Tolerância à Alucinação, Margem Bruta > 75%).
   - Se for SaaS com IA, simule o custo de tokens via `usef product economics`.
2. **Pilar 2 — Especificação e Design Formal:**
   - Crie `.engineering/project.yaml` com stack definida.
   - Formalize os requisitos funcionais e não-funcionais em `.engineering/requirements/REQ-XXX.md`.
   - Modele o Domínio DDD em `.engineering/domain/DOMAIN.md`.
   - Registre as ADRs estruturais em `.engineering/decisions/`.
   - Crie as especificações BDD em `.engineering/specifications/SPEC-XXX.feature`.
3. **Engenharia:**
   - Inicie o desenvolvimento orientado a testes (TDD). Nenhuma feature é declarada pronta sem teste automatizado executado e passando.
