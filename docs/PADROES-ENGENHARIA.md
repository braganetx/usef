# 📐 Padrões e Convenções de Engenharia USEF
## Normas de Especificação, BDD, Schemas JSON, Rastreabilidade e Git

> **Framework:** Universal Software Engineering Framework (USEF v1.0.0)  
> **Status:** Normativo / Padrão Obrigatório  
> **Aplicação:** Todos os projetos governados pela [CONSTITUTION.md](file:///home/adao/Dev/infra/engineering-framework/CONSTITUTION.md).

---

## 📑 Sumário
1. [Convenção de Nomenclatura de Arquivos e Pastas](#1-convenção-de-nomenclatura-de-arquivos-e-pastas)
2. [O Sistema Universal de Identificadores (Universal ID)](#2-o-sistema-universal-de-identificadores-universal-id)
3. [Especificações Executáveis BDD (Gherkin & Parity)](#3-especificações-executáveis-bdd-gherkin--parity)
4. [Registros Formais de Decisão Arquitetural (ADRs)](#4-registros-formais-de-decisão-arquitetural-adrs)
5. [Validação por JSON Schema (Draft-07)](#5-validação-por-json-schema-draft-07)
6. [Matriz de Rastreabilidade Bidirecional (`traceability.json`)](#6-matriz-de-rastreabilidade-bidirecional-traceabilityjson)
7. [Convenção de Commits Semânticos com IDs](#7-convenção-de-commits-semânticos-com-ids)

---

## 1. Convenção de Nomenclatura de Arquivos e Pastas

Dentro da pasta `.engineering/`, todos os artefatos devem seguir convenções rígidas:

```text
.engineering/
├── requirements/
│   ├── REQ-001-autenticacao-jwt.md
│   └── REQ-002-faturamento-recorrente.md
├── domain/
│   ├── DOMAIN-001-modelo-conceitual.md
│   └── ubiquo-glossario.md
├── architecture/
│   ├── ARCH-001-visao-geral-c4.md
│   └── diagramas/
├── decisions/
│   ├── ADR-001-adocao-postgresql.md
│   └── ADR-002-mensageria-rabbitmq.md
├── specifications/
│   ├── SPEC-001-login-usuario.feature
│   └── PARITY-001-migracao-legado.feature
└── test-strategy/
    ├── TEST-PLAN-core.md
    └── matriz-testes.md
```

---

## 2. O Sistema Universal de Identificadores (Universal ID)

Todo requisito, decisão, cenário ou teste deve possuir um prefixo identificador único:

| Prefixo | Domínio | Exemplo | Finalidade |
|---|---|---|---|
| `REQ-XXX` | Requisitos | `REQ-001` | Especifica um requisito funcional ou de sistema |
| `DOMAIN-XXX` | Modelo de Domínio | `DOMAIN-002` | Define uma entidade, agregado ou value object DDD |
| `ARCH-XXX` | Arquitetura | `ARCH-001` | Define uma fronteira de serviço ou componente |
| `ADR-XXX` | Decisão Técnica | `ADR-005` | Registro formal de decisão com trade-offs |
| `SPEC-XXX` | Cenário BDD | `SPEC-012` | Cenário Gherkin para aceitação de funcionalidade |
| `PARITY-XXX` | Paridade de Migração | `PARITY-003` | Cenário Gherkin de paridade entre stacks |
| `TASK-XXX` | Tarefa de Código | `TASK-042` | Unidade atômica de implementação |
| `TEST-XXX` | Teste Automatizado | `TEST-015` | Caso de teste de unidade ou integração |
| `E2E-XXX` | Teste de Ponta a Ponta | `E2E-004` | Fluxo completo de interface ou contrato |
| `SEC-XXX` | Controle de Segurança | `SEC-003` | Mitigação de ameaça identificada no STRIDE |
| `GAP-XXX` | Incerteza / Dúvida | `GAP-001` | Ponto de indefinição registrado em `gaps.md` |

---

## 3. Especificações Executáveis BDD (Gherkin & Parity)

O USEF adota Gherkin como ponte universal de comunicação entre humanos, LLMs e testes automatizados.

### 3.1. Cenário Funcional Padrão (`SPEC-XXX`)
```gherkin
# language: pt
Funcionalidade: [SPEC-001] Autenticação de Usuário via JWT
  Como usuário cadastrado
  Quero autenticar com meu e-mail e senha
  Para acessar o painel de faturamento

  Contexto:
    Dado que o serviço de autenticação está saudável
    E que o usuário "engenheiro@usef.dev" está cadastrado com senha válida

  Cenário: Login realizado com credenciais válidas
    Quando envio uma requisição POST para "/api/v1/auth/login" com payload:
      """json
      { "email": "engenheiro@usef.dev", "password": "SenhaForte#2026" }
      """
    Então o código de status da resposta deve ser 200
    E o payload deve conter o token JWT com expiração em 3600 segundos
    E o cabeçalho "Set-Cookie" deve conter o refresh token HttpOnly e Secure
```

### 3.2. Cenário de Paridade Estrita para Migrações (`PARITY-XXX`)
```gherkin
# language: pt
Funcionalidade: [PARITY-001] Paridade no Cálculo de Imposto de Faturamento
  Como auditor de migração de tecnologia
  Quero garantir que a nova stack (Go) replique o resultado da stack antiga (Java)
  Para evitar divergência contábil ou fiscal

  Esquema do Cenário: Paridade de cálculo sob diferentes alíquotas
    Dado um pedido com subtotal de <subtotal>
    E endereço fiscal no estado de "<estado>"
    Quando executo o cálculo na stack de origem (Java)
    E executo o mesmo cálculo na stack de destino (Go)
    Então ambos os resultados devem ser idênticos com precisão de 4 casas decimais

    Exemplos:
      | subtotal | estado |
      | 1500.00  | "SP"   |
      | 350.50   | "RJ"   |
      | 10000.00 | "MG"   |
```

---

## 4. Registros Formais de Decisão Arquitetural (ADRs)

Toda decisão arquitetural que envolva escolhas entre tecnologias ou padrões deve ser documentada sob o formato:

```markdown
# ADR-001: Adoção de PostgreSQL com Isolamento Multitenant por Schema

- **Status:** [APPROVED | DEPRECATED | SUPERSEDED]
- **Data:** 2026-09-23
- **Decisores:** Tech Lead, Arquiteto, Engenheiro de Dados
- **Contexto:** Necessidade de garantir conformidade LGPD e isolamento absoluto de dados entre clientes corporativos.
- **Decisão:** Adotar PostgreSQL utilizando um schema independente para cada tenant.
- **Consequências Positivas:**
  - Isolamento estrito de dados sem vazamento acidental em queries.
  - Backup e restauração independentes por cliente.
- **Consequências Negativas / Trade-offs:**
  - Overhead de conexões no pool (mitigado com PgBouncer).
  - Execução de migrations requer orquestração em lote.
```

---

## 5. Validação por JSON Schema (Draft-07)

O USEF disponibiliza esquemas formais em `schemas/` para validar programmaticamente os metadados do projeto:

- `schemas/requirement.schema.json`: Valida requisitos.
- `schemas/architecture.schema.json`: Valida decisões arquiteturais.
- `schemas/test.schema.json`: Valida suítes de testes.
- `schemas/traceability.schema.json`: Valida a matriz de rastreabilidade.
- `schemas/decision.schema.json`: Valida ADRs.

---

## 6. Matriz de Rastreabilidade Bidirecional (`traceability.json`)

Para auditorias de qualidade e M&A, o estado da rastreabilidade é consolidado em `.engineering/traceability.json`:

```json
{
  "$schema": "../schemas/traceability.schema.json",
  "project_id": "meu-projeto",
  "matrix": [
    {
      "requirement_id": "REQ-001",
      "status": "VERIFIED",
      "architecture_ids": ["ARCH-001", "ADR-001"],
      "specification_ids": ["SPEC-001"],
      "task_ids": ["TASK-001"],
      "test_ids": ["TEST-001"],
      "evidence": "CI Build #412 passou com 100% de sucesso"
    }
  ]
}
```

---

## 7. Convenção de Commits Semânticos com IDs

Todo commit deve associar a alteração a um identificador formal do USEF:

| Formato | Exemplo | Descrição |
|---|---|---|
| `feat(REQ-XXX): <mensagem>` | `feat(REQ-001): implementa geração e validação de tokens JWT` | Nova funcionalidade vinculada a requisito |
| `test(SPEC-XXX): <mensagem>` | `test(SPEC-001): adiciona casos de borda para expiração de token` | Adição ou alteração de suíte de testes |
| `fix(TASK-XXX): <mensagem>` | `fix(TASK-004): corrige verificação de assinatura no middleware` | Correção de bug em tarefa rastreada |
| `refactor(ARCH-XXX): <mensagem>` | `refactor(ARCH-002): extrai camada de repositório para pacote próprio` | Refatoração estrutural vinculada à arquitetura |
| `docs(ADR-XXX): <mensagem>` | `docs(ADR-003): formaliza escolha do Redis para controle de rate limit` | Documentação técnica ou decisões |
| `chore(AUDIT): <mensagem>` | `chore(AUDIT): resolve alerta de pacote não conforme no scanner M&A` | Ajustes de auditoria e dependências |
