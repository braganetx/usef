# 🧹 Checklist — Qualidade de Código & Anti-POG

> POG = Programação Orientada a Gambiarras. Zero tolerância em código de produção.

## 1. Os 8 Pecados Capitais do Código (Zero Tolerância)

| Pecado | Descrição | Como Verificar |
|--------|-----------|----------------|
| **POG-1** | `localStorage` para dados persistentes de negócio | `grep -r "localStorage" --include="*.ts" \| grep -v test` |
| **POG-2** | Mock/fake data em rotas de produção | `grep -r "mock\|fake\|dummy" app/ --include="*.ts"` |
| **POG-3** | `actorId`/`userId` hardcoded (não extraído do JWT) | `grep -r "actorId = '"` |
| **POG-4** | TODO sem ticket rastreável (`// TODO` solto) | `grep -r "TODO\|FIXME\|HACK" src/ --include="*.ts"` |
| **POG-5** | `console.log` de debug em produção | `grep -r "console.log" src/ --include="*.ts"` |
| **POG-6** | Segredo hardcoded no código | `grep -r "password\|secret\|token" --include="*.ts" \| grep -v env` |
| **POG-7** | `any` TypeScript sem justificativa documentada | `grep -r ": any" src/ --include="*.ts"` |
| **POG-8** | Seed automático de dados em boot de produção | Revisar hooks/useEffect e event listeners de inicialização |

## 2. Clean Code — Regras Verificáveis

### Funções
- [ ] Máximo 30 linhas por função (regra de ouro — Robert C. Martin)
- [ ] Máximo 3 parâmetros por função (use objetos para mais)
- [ ] Nenhuma função com flag booleana como parâmetro de controle de fluxo
- [ ] Nomes de função descrevem ação + objeto (`getUserById`, não `process`)

### Classes e Módulos
- [ ] Máximo 200 linhas por classe (exceto value objects e schemas)
- [ ] Single Responsibility: uma razão para mudar
- [ ] Prefira composição sobre herança para compartilhar comportamento

### Naming
- [ ] Nomes revelam intenção (`userEmailAddress`, não `uea`)
- [ ] Sem abreviações não padrão (`org` ok; `u` para `user` não ok)
- [ ] Booleanos com prefixo is/has/can/should (`isLoading`, `hasPermission`)
- [ ] Constants em SCREAMING_SNAKE_CASE

### Comentários
- [ ] Código auto-documentado (sem comentários óbvios)
- [ ] Comentários explicam **por quê**, não **o quê**
- [ ] JSDoc/docstring em funções públicas de API
- [ ] Nenhum código comentado sem issue rastreável

## 3. Métricas de Qualidade (Targets)

| Métrica | Target | Ferramenta |
|---------|--------|------------|
| Cobertura de testes (domínio) | ≥ 80% | vitest/pytest coverage |
| Complexidade Ciclomática | ≤ 10 por função | ESLint/Radon |
| Duplicação de código | ≤ 5% | SonarQube/CPD |
| Tamanho médio de função | ≤ 20 linhas | ESLint |
| Profundidade máxima de aninhamento | ≤ 4 níveis | ESLint |
| Dependências diretas por módulo | ≤ 10 | Dependency Cruiser |

## 4. Dead Code & Imports

- [ ] Nenhum arquivo importado mas não utilizado
- [ ] Nenhuma função exportada mas não utilizada em nenhum consumer
- [ ] Nenhum branch de código morto (código após `return`, `throw`)
- [ ] Tree-shaking configurado no bundler

## 5. Verificação de TypeScript (para projetos TS)

- [ ] `strict: true` no `tsconfig.json`
- [ ] `noImplicitAny: true`
- [ ] `strictNullChecks: true`
- [ ] Nenhum `@ts-ignore` sem comentário explicativo e ticket
- [ ] Nenhum `@ts-nocheck` em arquivo de produção
- [ ] Tipos do domínio exportados de um ponto central (`types/index.ts`)

## 6. Verificação Python (para projetos Python)

- [ ] Type hints em todas as funções públicas
- [ ] Mypy configurado no CI (strict mode recomendado)
- [ ] Ruff ou Black para formatação consistente
- [ ] Nenhum `# type: ignore` sem justificativa
- [ ] Dependências gerenciadas com `uv` ou `poetry` (não pip global)

## 7. Script de Scan Rápido

```bash
# Execute: bash due-diligence/scripts/pog_scanner.py <caminho>
# Ou manualmente:

echo "=== POG-1: localStorage ==="
grep -rn "localStorage" src/ apps/ --include="*.ts" --include="*.tsx" | grep -v ".test." | grep -v ".spec."

echo "=== POG-2: Mocks em produção ==="
grep -rn "mock\|MOCK\|fake\|FAKE" src/ apps/ --include="*.ts" | grep -v ".test." | grep -v ".spec."

echo "=== POG-3: TODOs soltos ==="
grep -rn "TODO\|FIXME\|HACK\|XXX" src/ apps/ --include="*.ts" --include="*.py"

echo "=== POG-4: console.log ==="
grep -rn "console\.log" src/ apps/ --include="*.ts" --include="*.tsx" | grep -v ".test."
```
