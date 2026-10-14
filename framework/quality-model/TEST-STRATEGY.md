# 🧪 TEST-STRATEGY.md — Estratégia Dinâmica de Testes e Validação
## Matriz Adaptativa de Qualidade de Software para Agentes e Engenheiros

> **Framework:** USEF (Universal Software Engineering Framework)  
> **Status:** Normativo  
> **Princípio Central:** O aparato de testes não deve ser uma receita fixa e dogmática, mas sim dimensionado dinamicamente de acordo com o risco, arquitetura e tipo de carga do sistema.

---

## 1. A Matriz Dinâmica de Estratégia de Testes

Toda especificação gerada por agentes de IA deve instanciar uma tabela adaptativa selecionando quais camadas de teste são obrigatórias para o projeto:

| Camada / Dimensão | Tipo de Teste | Critério de Obrigatoriedade | Ferramentas de Referência | Evidência Exigida |
|---|---|---|---|---|
| **Domínio / Núcleo** | Testes Unitários Puros | **Sempre Obrigatório (100% das regras)** | Jest, Pytest, Go testing, JUnit 5 | Test report (0 falhas) |
| **Integração / Contratos** | Testes de Contrato de API | Obrigatório se expõe/consome APIs | Pact, Spectral, Schemathesis | OpenAPI validation report |
| **Banco de Dados** | Integridade, Migrations e DDL | Obrigatório se persiste dados | Testcontainers, Embedded DB, Flyway | DB migration test logs |
| **Frontend / E2E** | Funcional Ponta a Ponta | Obrigatório se possui interface gráfica | Playwright, Cypress | Playwright traces / vídeos |
| **UX / IHC Visual** | Regressão Visual Pixel-a-Pixel | Obrigatório para interfaces públicas/críticas | Playwright Snapshots, Applitools | Diff visual (< 0.1% desvio) |
| **Acessibilidade** | Conformidade WCAG 2.1 AA | Obrigatório para aplicações públicas | axe-core, Pa11y, Lighthouse | Relatório zero violações graves |
| **Segurança Estática** | SAST e Secret Scanning | **Sempre Obrigatório** | Semgrep, SonarQube, Gitleaks | Scanner report (zero Critical/High)|
| **Segurança Dinâmica** | DAST e Teste de Penetração | Obrigatório para endpoints expostos | OWASP ZAP, DAST runners | Vulnerability report |
| **Performance / Carga** | Stress, Concorrência e SLOs | Obrigatório para tráfego alto/financeiro | k6, Gatling, Locust | Latência p95/p99 dentro do SLO |
| **Modelos de IA / LLM** | Regressão de Prompts e Evals | Obrigatório se o produto usa IA | Promptfoo, Ragas, DeepEval | Golden dataset accuracy score |
| **Infraestrutura** | IaC Validation e Drift | Obrigatório se há Terraform/CloudFormation | Checkov, Terratest, TFLint | IaC policy check pass |

---

## 2. Princípios de Isolamento e Zero-Trust na Suíte de Testes

### 2.1. Princípio do Estado Efêmero (Testcontainers)
- Testes de integração não devem depender de bancos de dados persistentes compartilhados ou instâncias "staging" mutáveis.
- Toda execução de teste que envolva banco de dados relacional, cache (Redis), mensageria (Kafka/RabbitMQ) deve instanciar contêineres Docker efêmeros locais via **Testcontainers** ou réplicas limpas in-memory.
- Ao término da suíte de testes, o contêiner deve ser destruído sem deixar efeitos colaterais.

### 2.2. Isolamento de Dependências de Terceiros (Zero External Leaks)
- É proibido que suítes de testes automatizados façam chamadas a gateways de pagamento, APIs bancárias ou serviços de terceiros em produção ou sandbox instável.
- Use **WireMock**, **Mock Service Worker (MSW)** ou stubs locais para simular cenários normais e degradados (HTTP 429 Rate Limit, HTTP 500, Timeouts de rede).

---

## 3. Seleção de Ferramental por Ecossistema Tecnológico

O framework é agnóstico à linguagem. Utilize as combinações canônicas de mercado:

```text
┌──────────────┬──────────────────┬──────────────────┬──────────────────┬──────────────────┐
│ Ecossistema  │ Testes Unitários │ Testes de Banco  │ E2E / Frontend   │ Segurança / SAST │
├──────────────┼──────────────────┼──────────────────┼──────────────────┼──────────────────┤
│ TypeScript   │ Vitest / Jest    │ Testcontainers-JS│ Playwright       │ Semgrep / ESLint │
│ Python       │ Pytest           │ Testcontainers-Py│ Playwright-Py    │ Bandit / Semgrep │
│ Go           │ go test / testify│ Testcontainers-Go│ Playwright-Go    │ Gosec / Staticcheck│
│ Java / Kotlin│ JUnit 5 / Mockito│ Testcontainers   │ Playwright-Java  │ SpotBugs / Sonar │
│ C# / .NET    │ xUnit / NUnit    │ Testcontainers-.NET Playwright-.NET │ Roslyn Analyzers │
│ Rust         │ cargo test       │ Testcontainers-rs│ Playwright CLI   │ Cargo-audit      │
└──────────────┴──────────────────┴──────────────────┴──────────────────┴──────────────────┘
```

---

## 4. O Test Loop: Outside-In (BDD + TDD)

O fluxo de desenvolvimento deve seguir o ciclo Outside-In:

```text
1. [ BDD Specification: FEATURE.feature / PARITY.feature ]
   │
   ▼
2. [ Teste E2E ou de Contrato (Playwright/API) ] ── (FALHA - RED)
   │
   ▼
3. [ Teste Unitário Tático no Domínio ] ── (FALHA - RED)
   │
   ▼
4. [ Implementa Código Mínimo no Domínio ] ── (PASSA - GREEN)
   │
   ▼
5. [ Implementa Adapters de Infra / UI ] ── (E2E PASSA - GREEN)
   │
   ▼
6. [ Refatora Mantendo Todos os Testes Verdes ] (REFACTOR)
```

---

## 5. Requisitos de Evidência Auditável

Um agente nunca deve declarar: *"Os testes foram executados com sucesso"*.
A saída deve apresentar o snippet bruto ou JSON estruturado com:
- Total de testes executados, aprovados e falhos.
- Tempo de execução total.
- Hash de commit ou identificador do ambiente de teste.
- Rastreabilidade explícita com os IDs (`TEST-001 -> REQ-001`).
