# ⚖️ ARCHITECTURE-SELECTION.md — Matriz Agnóstica de Decisão Arquitetural
## Guia de Seleção Estrutural Baseado em Trade-offs e Restrições Reais

> **Framework:** USEF (Universal Software Engineering Framework)  
> **Status:** Normativo  
> **Regra Anti-Dogma:** O USEF não impõe uma arquitetura universal (como impor DDD ou Microsserviços para tudo). A arquitetura correta é aquela cujos trade-offs resolvem os problemas mais críticos do projeto sem adicionar complexidade acidental.

---

## 1. O Toolbox Arquitetural

O engenheiro de software e os agentes de IA devem considerar as seguintes opções:

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                            ARCHITECTURAL TOOLBOX                            │
├─────────────────────┬───────────────────────────┬───────────────────────────┤
│     ESTILOS DDD     │     ARQUITETURAS LIMPAS   │   TOPOLOGIAS DE SISTEMA   │
│  - Bounded Contexts │  - Ports & Adapters (Hex) │  - Monólito Modular       │
│  - Strategic DDD    │  - Onion Architecture     │  - Microsserviços         │
│  - Tactical DDD     │  - Clean Architecture     │  - Event-Driven / Pub-Sub │
│  - Ubiquitous Lang  │  - Layered (3-Camadas)    │  - Serverless / FaaS      │
├─────────────────────┼───────────────────────────┼───────────────────────────┤
│    PARADIGMAS       │     PADRÕES DE DADOS      │    PADRÕES DE BORDA       │
│  - Orientado a Obj. │  - CQRS                   │  - API Gateway / BFF      │
│  - Funcional Puro   │  - Event Sourcing         │  - GraphQL Federation     │
│  - Procedural / Go  │  - Single Shared DB       │  - REST / OpenAPI 3.1     │
│  - Reativo / Async  │  - Database per Service   │  - gRPC / Protocol Buffers│
└─────────────────────┴───────────────────────────┴───────────────────────────┘
```

---

## 2. Matriz de Avaliação Multicritério

Avalie o projeto atribuindo uma pontuação ou cruzando as restrições abaixo:

| Critério / Variável | Monólito Modular | Ports & Adapters (Hex) | Microsserviços | Serverless (FaaS) | 3-Camadas Simples |
|---|---|---|---|---|---|
| **Complexidade de Domínio** | Média a Alta | Alta a Extrema | Alta (por serviço) | Baixa a Média | Baixa |
| **Tamanho da Equipe** | 1 a 20 devs | 2 a 30 devs | 25+ devs (times autônomos) | 1 a 10 devs | 1 a 5 devs |
| **Custo de Operação / Infra** | Baixo | Baixo | Alto a Muito Alto | Baixo no início | Muito Baixo |
| **Latência Crítica (IPC)** | Mínima (in-process)| Mínima (in-process)| Média (rede/serialização)| Média (cold starts) | Mínima |
| **Flexibilidade de Deploy** | Monolítico | Monolítico | Independente por serviço | Função a Função | Monolítico |
| **Overhead de Código (Boilerplate)**| Baixo | Médio a Alto | Alto | Baixo | Mínimo |
| **Reversibilidade de Decisão** | Alta | Alta | Baixa (custoso desfazer)| Média | Média |

---

## 3. Árvore de Decisão Rápida para Agentes de IA

Ao ser questionado sobre qual arquitetura adotar, o agente deve seguir a seguinte heurística:

```text
1. O domínio de negócio possui regras complexas, mutáveis e múltiplos atores?
   ├─► NÃO (CRUD, dashboard simples, pipeline de dados direto):
   │     Adote Layered simples (3-Camadas) ou Minimal API.
   │     Evite abstrações prematuras como Repositories genéricos e UseCases de 1 linha.
   │
   └─► SIM (Lógica rica, regras financeiras, fluxos com múltiplos estados):
         2. Há mais de 25 desenvolvedores distribuídos em squads distintas?
            ├─► SIM: Considere Microsserviços delimitados por Bounded Contexts.
            │
            └─► NÃO (Equipe pequena/média ou solo):
                  3. A tecnologia ou banco de dados externo pode mudar frequentemente?
                     ├─► SIM: Adote Ports & Adapters (Hexagonal) para isolar o domínio.
                     └─► NÃO: Adote Monólito Modular (Modular Monolith) com DDD Tático leve.
```

---

## 4. Anti-Patterns e Proibições Constitucionais

1. **Microsserviços Prematuros (Distributed Monolith):** Proibido dividir um sistema incipiente em múltiplos microsserviços se uma única equipe mantém todos os repositórios e compartilha o mesmo banco de dados.
2. **Camadas Inúteis (Pass-Through Layers):** Proibido criar interfaces e classes intermediárias (ex: Controller → Service → UseCase → Repository → DAO) quando cada camada apenas repassa argumentos sem validação, transformação ou agregação.
3. **Dogma do Framework:** Nunca force a estrutura de pastas do Spring, Django ou NestJS a moldar as entidades puras do domínio. A lógica central de negócio deve rodar independentemente de frameworks web.

---

## 5. Formalização Obrigatória em ADR

Toda escolha arquitetural deve ser registrada formalmente em `templates/architecture/ADR.md` contendo:
- **Contexto:** Necessidades de negócio e restrições técnicas.
- **Alternativas Consideradas:** No mínimo 2 arquiteturas avaliadas.
- **Decisão:** Arquitetura escolhida e estilo estrutural.
- **Consequências Positivas:** Ganhos em manutenibilidade, testabilidade ou velocidade.
- **Consequências Negativas (Trade-offs):** Complexidade adicional e custos aceitos conscientemente.
