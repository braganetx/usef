# 🛡️ VALIDATOR.md — Validador de Conformidade do Framework USEF
## Guia de Auditoria e Verificação de Saídas de LLMs e Engenheiros

> **Framework:** USEF (Universal Software Engineering Framework)  
> **Status:** Normativo  
> **Objetivo:** Estabelecer um procedimento determinístico para verificar se um plano, especificação ou repositório está em 100% de conformidade com o USEF e a [CONSTITUTION.md](file:///home/adao/Dev/infra/engineering-framework/CONSTITUTION.md).

---

## 1. Checklist de Auditoria de 10 Pontos

Antes de aceitar qualquer plano ou entrega gerada por uma LLM, execute a seguinte checagem:

```text
┌───┬────────────────────────────────────────────────────────┬──────────┐
│ # │ Item de Verificação de Conformidade                    │ Pass/Fail│
├───┼────────────────────────────────────────────────────────┼──────────┤
│ 1 │ Todos os requisitos possuem IDs imutáveis (REQ-XXX)?   │ [  ]     │
│ 2 │ Todos os claims declaram estado [CONFIRMED/INFERRED/GAP│ [  ]     │
│ 3 │ Há ZERO (0) gaps com severidade "Critical" pendentes?  │ [  ]     │
│ 4 │ As decisões estruturais possuem ADR formalizado?       │ [  ]     │
│ 5 │ Cada REQ possui ao menos 1 cenário BDD (SPEC-XXX)?     │ [  ]     │
│ 6 │ O plano detalha testes antes do código de produção?   │ [  ]     │
│ 7 │ O teste de banco utiliza contêiner efêmero isolado?    │ [  ]     │
│ 8 │ Foram fornecidos comandos exatos de execução de teste? │ [  ]     │
│ 9 │ O grafo de rastreabilidade (traceability.json) valida? │ [  ]     │
│ 10│ Nenhuma evidência foi alucinada ou presumida sem log?   │ [  ]     │
└───┴────────────────────────────────────────────────────────┴──────────┘
```

---

## 2. Validação Programática via JSON Schema

Para validar os artefatos de dados do projeto contra os esquemas do USEF, execute o script Node.js ou Python abaixo:

### Exemplo em Python (`jsonschema`):

```python
import json
import jsonschema
from pathlib import Path

def validate_artifact(schema_path, artifact_path):
    with open(schema_path, 'r', encoding='utf-8') as s:
        schema = json.load(s)
    with open(artifact_path, 'r', encoding='utf-8') as a:
        artifact = json.load(a)
    
    try:
        jsonschema.validate(instance=artifact, schema=schema)
        print(f"✅ {artifact_path} está 100% em conformidade com {schema_path}")
        return True
    except jsonschema.exceptions.ValidationError as err:
        print(f"❌ Falha de validação em {artifact_path}: {err.message}")
        return False

# Executar validação da matriz de rastreabilidade
validate_artifact(
    "schemas/traceability.schema.json",
    ".engineering/reports/traceability.json"
)
```

---

## 3. Heurísticas Anti-Alucinação para Revisores Humanos

Ao auditar a resposta de um agente de IA:

1. **Desconfie de Certezas Absolutas:** Se o agente analisou um sistema legado complexo e reportou 0 gaps e 100% de confiança imediata, o agente provavelmente alucinou e não realizou a escavação profunda. Exija a exibição das linhas exatas de código.
2. **Checagem de Links de Código:** Clique em qualquer referência citada no formato `[arquivo.ext#L10-L25](file:///...)`. O trecho de código realmente faz o que a especificação afirma?
3. **Verificação de Paridade Comportamental:** Em modos de migração, confira se os cenários de `PARITY.feature` testam as mesmas regras de formatação e erros do código original, e não apenas o caminho feliz idealizado.
