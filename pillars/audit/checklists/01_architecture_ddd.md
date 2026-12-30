# 🏗️ Checklist — Arquitetura, DDD & Design

## 1. Domain-Driven Design (DDD)

### 1.1 Strategic Design
- [ ] **Bounded Contexts** mapeados e documentados (cada contexto tem responsabilidade única)
- [ ] **Context Map** publicado com relacionamentos explícitos (ACL, Shared Kernel, Customer-Supplier)
- [ ] **Ubiquitous Language** consistente entre código-fonte e documentação de produto
- [ ] Nenhum termo de domínio com significado duplo no mesmo contexto

### 1.2 Tactical Design
- [ ] **Aggregates** com root bem definidos (transações só cruzam aggregate via eventos)
- [ ] **Value Objects** imutáveis para conceitos sem identidade (Money, Email, TenantId)
- [ ] **Domain Events** publicados para mudanças de estado críticas
- [ ] **Repositories** isolam acesso ao banco — nenhuma query SQL direta na camada de domínio
- [ ] **Domain Services** para lógica que não pertence a nenhuma entidade específica

### 1.3 Anti-padrões a Verificar
- [ ] Sem **Anemic Domain Model** (entidades com apenas getters/setters, lógica na service layer)
- [ ] Sem **God Class** (classe com > 500 linhas e múltiplas responsabilidades)
- [ ] Sem **Feature Envy** (método que usa mais dados de outra classe do que da própria)
- [ ] Sem **Shotgun Surgery** (mudança de requisito exige alteração em > 5 arquivos)
- [ ] Sem **Data Clumps** (grupos de 3+ campos que sempre aparecem juntos, candidatos a Value Object)

---

## 2. Princípios SOLID

| Princípio | Validação |
|---|---|
| **S** — Single Responsibility | Cada classe/módulo tem exatamente 1 razão para mudar |
| **O** — Open/Closed | Extensível por herança/composição, não por modificação |
| **L** — Liskov Substitution | Subtipos substituíveis pelo tipo base sem quebrar o sistema |
| **I** — Interface Segregation | Interfaces pequenas e específicas, não "fat interfaces" |
| **D** — Dependency Inversion | Depende de abstrações (interfaces/ports), não de implementações |

---

## 3. Clean Architecture / Hexagonal

- [ ] **Ports & Adapters**: regras de negócio isoladas de banco de dados, UI e APIs externas
- [ ] Fluxo de dependência sempre de fora para dentro (Infrastructure → Application → Domain)
- [ ] **Domain layer** sem imports de bibliotecas de infra (Express, SQLite, Axios, etc.)
- [ ] Use cases (application services) orquestram o domínio sem conter lógica de negócio

---

## 4. Escalabilidade

- [ ] Arquitetura suporta escala horizontal (stateless processes — 12-factor #6)
- [ ] Cache layer documentada (quando usar, o que cachear, TTL)
- [ ] Identificado gargalo de escala atual e estimativa de capacidade para 10x de usuários
- [ ] Circuit breakers em integrações com serviços externos

---

## 5. Evidências Requeridas

```
docs/
├── architecture/
│   ├── context-map.md          ← Obrigatório
│   ├── bounded-contexts.md     ← Obrigatório
│   ├── adr/                    ← Architecture Decision Records
│   │   ├── ADR-001-database.md
│   │   └── ADR-002-auth.md
│   └── sequence-diagrams/      ← Fluxos críticos
```
