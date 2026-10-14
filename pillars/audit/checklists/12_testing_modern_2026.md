# 🧪 CHECKLIST 12: TESTING MODERNO 2026 (Testing Trophy, E2E, Contract, Mutation)

> **Versão:** 2.0.0 (Setembro 2026)
> **Referência:** Testing Trophy (Kent C. Dodds), Playwright Best Practices 2026, Vitest

---

## 1. A Testing Trophy (2026 — Substituindo a Pirâmide Clássica)

A pirâmide tradicional (muitos testes unitários, poucos E2E) ainda é válida para backends puros.
Para sistemas web modernos, adotar a Testing Trophy:

```
        ╔═══════════════╗
        ║    E2E Tests  ║  (Poucos — fluxos críticos de negócio)
        ╠═══════════════╣
        ║  Integration  ║  (A MAIORIA — testam as "costuras" entre partes)
        ╠═══════════════╣
        ║  Unit Tests   ║  (Muitos — lógica pura, funções, algoritmos)
        ╠═══════════════╣
        ║ Static/Lint   ║  (Automático — TypeScript, ESLint, Prettier)
        ╚═══════════════╝
```

**Quando usar qual:**
- **Static:** Sempre. TypeScript + ESLint eliminam uma classe inteira de bugs antes de rodar.
- **Unit:** Lógica de domínio pura (scorers, calculators, parsers). Sem I/O.
- **Integration:** Endpoints completos com DB real (Testcontainers), módulos combinados.
- **E2E:** Fluxos críticos de negócio (signup, checkout, login, geração de conteúdo).

---

## 2. Testes Unitários — Boas Práticas 2026

### Regras Obrigatórias
- [ ] Um teste = uma asserção principal (múltiplas são OK se relacionadas)
- [ ] Nome descritivo: `deve_rejeitar_produto_com_comissao_abaixo_de_4_reais`
- [ ] Arrange → Act → Assert (AAA pattern) sempre
- [ ] Zero dependências externas (HTTP, DB, filesystem) — usar mocks
- [ ] Testes devem ser determinísticos (sem randomness, sem datas hardcoded)
- [ ] Tempo de execução: toda a suite unitária < 5 segundos

### Padrão de Nomenclatura
```python
# Python — padrão descritivo
def test_product_scorer_should_reject_when_commission_below_minimum():
    ...

# JavaScript/TypeScript — padrão BDD
describe('ProductScorer', () => {
  it('should reject products with commission below R$ 4.00', () => {
    ...
  })
})
```

---

## 3. Testes de Integração — Padrão USEF

### Princípios
- Usar **Testcontainers** (Docker efêmero) para banco de dados real em testes
- Seed de dados via fixtures, não via UI
- Testar a interface pública dos módulos, não os internos
- Isolar por transação (rollback após cada teste)

### Checklist de Integração
- [ ] Banco de dados real (não mock) em ambiente de teste
- [ ] Fixtures de dados declarativas e reutilizáveis
- [ ] Teste de contratos de API: request/response conforme OpenAPI
- [ ] Teste de migrações de banco (migration up + down)
- [ ] Teste de mensageria (se houver filas: enqueue + consume)

---

## 4. Testes E2E com Playwright — Padrão 2026

### Configuração Mínima (playwright.config.ts)
```typescript
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,  // Retry no CI, não localmente
  use: {
    baseURL: 'http://localhost:5000',
    trace: 'on-first-retry',          // Trace para debug de falhas
    screenshot: 'only-on-failure',
  },
});
```

### Regras Anti-Flakiness (Obrigatórias)
- [ ] NUNCA usar `waitForTimeout()` — usar web-first assertions
- [ ] Localizar elementos por: `getByRole()`, `getByLabel()`, `getByTestId()`
- [ ] NUNCA usar CSS selectors frágeis (`.class > div:nth-child(3)`)
- [ ] Cada teste é 100% independente (sem dependência de ordem de execução)
- [ ] Setup via API (seed de dados via HTTP, não via UI)
- [ ] Usar `test.beforeEach` para state compartilhado mínimo

### Exemplo Padrão USEF
```typescript
test('deve processar produto e gerar 4 criativos', async ({ page }) => {
  // Arrange — setup via API
  await request.post('/api/reset-test-data');
  
  // Act
  await page.goto('/interface');
  await page.getByLabel('Título do Anúncio').fill('Selador Térmico');
  await page.getByLabel('Comissão (%)').fill('20');
  await page.getByRole('button', { name: 'Processar Produto' }).click();
  
  // Assert — web-first assertions
  await expect(page.getByText('4 criativos gerados')).toBeVisible();
  await expect(page.getByTestId('creative-pas')).toContainText('Selador');
});
```

---

## 5. Testes de Contrato (Contract Testing)

Para sistemas com múltiplos serviços ou integrações externas:

### Quando Usar
- Múltiplos serviços que se comunicam via API
- Integração com APIs de terceiros (Evolution API, Shopee, etc.)
- Prevenção de "breaking changes" silenciosos

### Ferramentas
- **Pact:** Para contratos Consumer-Driven
- **Schemathesis:** Fuzzing automático baseado no OpenAPI spec
- **JSON Schema Validation:** Para validar payloads de entrada/saída

---

## 6. Testes de Mutação (Mutation Testing)

Garante que os testes são realmente eficazes (não apenas coverage de linha).

### Como Funciona
1. Ferramenta injeta "mutações" no código (inverte condições, troca operadores)
2. Roda os testes — se os testes passam com o código mutado, eles são fracos
3. Meta: Mutation Score > 80% (indica que os testes detectam falhas reais)

### Ferramentas
- **Python:** mutmut (`pip install mutmut`)
- **JavaScript/TypeScript:** Stryker (`npm install @stryker-mutator/core`)

---

## 7. Testes de Performance e Carga

### Quando Aplicar
- Antes de todo release de feature que afeta endpoints de alta frequência
- Validação de SLOs (Service Level Objectives)

### Ferramentas
- **k6:** Script em JavaScript, métricas em tempo real, free
- **Locust:** Python-first, excelente para testes complexos
- **Artillery:** YAML-first, fácil de configurar

### SLOs Mínimos USEF para Apps Web
- P50 (mediana) de latência: < 200ms
- P95: < 500ms
- P99: < 1000ms
- Taxa de erro: < 0.1%
- Disponibilidade: > 99.5%

---

## 8. Cobertura de Testes — Metas Realistas

| Tipo de Projeto | Meta de Cobertura | Observação |
|---|---|---|
| Lógica de domínio (scorers, parsers) | > 95% | Crítico — deve ser alto |
| Serviços e use cases | > 80% | Integração cobre o resto |
| Controllers/Endpoints | > 70% | E2E cobre fluxos completos |
| Utilitários/Helpers | > 85% | Fácil de testar, deve ser alto |
| Código de UI/Frontend | > 60% | E2E + visual regression compensam |

**Regra:** Cobertura é lagging indicator. Mutation Score é o indicador real de qualidade.
