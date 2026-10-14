# 🧪 Checklist — Testes, BDD & Property-Based Testing

> Referência: Testing Trophy (Kent C. Dodds), BDD (Dan North), PBT (Hypothesis/fast-check)

## 1. Pirâmide de Testes

```
         /\
        /E2E\          ← Playwright/Cypress (fluxos críticos)
       /──────\
      /  Integr. \     ← Supertest/pytest-httpx (APIs)
     /────────────\
    /    Unitários  \  ← Vitest/pytest (domínio + use cases)
   /──────────────────\
  /    BDD + PBT       \  ← Cenários de negócio + propriedades
 ────────────────────────
```

- [ ] Cobertura de testes **unitários** no domínio: ≥ 80%
- [ ] Testes de **integração** em todas as rotas de API críticas
- [ ] Testes **E2E** cobrindo o happy path do fluxo principal do produto
- [ ] Testes de **segurança**: tentativas de acesso não autorizado retornam 401/403

## 2. BDD — Behavior-Driven Development

- [ ] Cenários `.feature` escritos em Gherkin (Given/When/Then)
- [ ] Cenários revisados com stakeholders não-técnicos antes da implementação
- [ ] Cada user story tem pelo menos 1 cenário de sucesso e 1 de falha
- [ ] Nomenclatura de testes descreve comportamento do domínio, não implementação
- [ ] Estrutura recomendada:
```
tests/
├── e2e/
│   └── features/
│       ├── auth.feature
│       ├── content_generation.feature
│       └── tenant_isolation.feature
└── unit/
    └── domain/
        └── ...
```

## 3. Property-Based Testing (PBT / Fuzzing)

Aplicar em funções com:
- [ ] Parsing de dados externos (JSON, CSV, URL)
- [ ] Funções matemáticas/financeiras (MRR, comissões, tokens)
- [ ] Funções de comparação e hash (segurança)
- [ ] Serializações/deserializações

Ferramentas:
- TypeScript: `fast-check`
- Python: `hypothesis`
- Rust: `proptest`

Propriedades a testar:
- [ ] **Idempotência**: `f(f(x)) === f(x)` para operações idempotentes
- [ ] **Inversibilidade**: `decode(encode(x)) === x`
- [ ] **Invariantes**: `sort(x).length === x.length`
- [ ] **Comutatividade**: `add(a, b) === add(b, a)`

## 4. Testes de Segurança

- [ ] Teste de autenticação: rotas protegidas retornam 401 sem sessão
- [ ] Teste de autorização: usuário sem role retorna 403
- [ ] Teste de isolamento: tenant A não vê dados do tenant B
- [ ] Teste de rate limit: > N requisições retornam 429
- [ ] Teste de input inválido: SQL injection, XSS, path traversal não causam erro 500
- [ ] Teste de SSRF: URLs de redes privadas são bloqueadas

## 5. Qualidade dos Testes

- [ ] Testes são determinísticos (não dependem de ordem de execução)
- [ ] Testes não dependem de ambiente externo (sem chamadas reais a APIs em testes unitários)
- [ ] Testes rodam em ambiente CI sem variáveis de ambiente de produção
- [ ] Cada teste tem exatamente 1 assertion de comportamento central
- [ ] Nomes de testes no padrão: `should [comportamento] when [condição]`
- [ ] Test doubles (mocks) usados apenas para isolamento em unitários, não como gambiarra

## 6. Mutation Testing

- [ ] Mutation testing aplicado no core do domínio (ex: Stryker para JS/TS, mutmut para Python)
- [ ] Mutation score ≥ 70% nas funções críticas de negócio
- [ ] Testes sobreviventes documentados com justificativa

## 7. Performance Testing

- [ ] Load test com k6/Locust: simular N usuários simultâneos
- [ ] Baselines definidos: p95 < 500ms para endpoints críticos
- [ ] Stress test: comportamento com 10x a carga esperada documentado
