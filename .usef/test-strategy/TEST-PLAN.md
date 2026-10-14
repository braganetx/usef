# 🎯 TEST-PLAN.md — Estratégia de Testes e Quality Gates do USEF
## Pirâmide de Testes Adaptativa, Automação TDD/BDD e Critérios de Aceite

> **ID do Plano:** `TEST-PLAN-001`  
> **Status:** `VERIFIED`  
> **Classificação Epistêmica:** `[CONFIRMED]`  
> **Alvo:** Repositório `engineering-framework` (Dogfooding)  

---

## 1. Pirâmide de Testes do USEF

```text
               / \
              /   \
             / E2E \       ← Testes Ponta a Ponta do CLI e Workflows
            /-------\
           /   BDD   \     ← Validação dos Cenários Gherkin (SPEC-001 a 004)
          /-----------\
         / Integração  \   ← Handlers do CLI + Subprocessos Python/Bash
        /---------------\
       /    Unidade      \ ← Testes Unitários de Métodos, Cálculos e Scanners
      /-------------------\
     /  Análise Estática   \← Py_compile, bash -n, node --check, POG Scanner
    /-----------------------\
```

---

## 2. Matriz de Cobertura e Suítes Automatizadas

| Nível de Teste | Arquivo de Teste | Escopo / Módulo Avaliado | Ferramenta / Runner |
|---|---|---|---|
| **Unidade (Python)** | `tests/unit/test_unit_economics.py` | `simulador_unit_economics.py` | Python `unittest` |
| **Unidade (Python)** | `tests/unit/test_pog_scanner.py` | `pog_scanner.py` | Python `unittest` |
| **Unidade (Python)** | `tests/unit/test_license_audit.py` | `license_audit.py` | Python `unittest` |
| **Unidade (Node.js)** | `tests/unit/test_context_engine.js` | `cli/commands/context.js` | `node:test` (nativo) |
| **Integração (Node)** | `tests/integration/test_cli_integration.js` | `cli/bin/usef` (comandos reais) | `node:test` (nativo) |
| **BDD / Especificação**| `tests/bdd/test_bdd_specs.js` | Validação de `SPEC-001` a `SPEC-004` | `node:test` (nativo) |
| **Análise Estática** | Execução de scanners de conformidade | Todo o código do framework | `pog_scanner.py`, `license_audit.py` |

---

## 3. Quality Gates Invioláveis (Artigo VII da Constituição)

Para que qualquer alteração seja promovida aos estados `VERIFIED` ou `RELEASED`, ela deve passar pelos seguintes portões:

1. **Gate 1 — Compilação e Sintaxe:**
   * 100% dos scripts Python devem compilar sem erro (`python3 -m py_compile`).
   * 100% dos scripts Bash devem validar sem erro de sintaxe (`bash -n`).
   * 100% dos arquivos JavaScript do CLI devem passar em `node --check`.
2. **Gate 2 — Suíte de Testes Automatizados:**
   * Taxa de sucesso de 100% em todos os testes unitários e de integração (`0 failures, 0 errors`).
3. **Gate 3 — POG Scanner Score:**
   * Pontuação estrita de 100/100 (zero ocorrências CRITICAL, HIGH, MEDIUM ou LOW).
4. **Gate 4 — Auditoria de Licenças:**
   * Zero dependências contaminadas por licenças copyleft virais incompatíveis com o manifesto do projeto.
5. **Gate 5 — Orçamento de Tokens:**
   * O motor cirúrgico de contexto não pode exceder o teto estipulado para cada comando.
