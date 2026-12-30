# 🛡️ DEV_OPS_RESILIENCE.md — Guia Canônico de Resiliência e Defesa de Infraestrutura
## Arquitetura de Produção Zero-OOM, Quotas de Recursos e Alta Disponibilidade (USEF Art. XX)

> **Versão:** 1.0.0  
> **Status:** Normativo / Mandatório  
> **Governança:** Universal Software Engineering Framework (USEF) — Artigo XX  
> **Alvo:** VPS Hetzner / Contabo / AWS / Dokploy / Traefik / Docker Compose  

---

## 1. Visão Geral: Por que Servidores Sofrem Colapso?

Servidores de aplicação e VPS de pequeno/médio porte (2 a 4 vCPUs / 4 a 8 GB RAM) geralmente entram em colapso devido a três vetores clássicos:

1. **Build Concorrente Desgovernado:** Executar compilação paralela de múltiplos containers (`pnpm install`, TypeScript, Turbopack, gcc/rust) satura 100% da CPU e transborda a RAM para Swap em disco (*Swap Thrashing*). O kernel congela o subsistema de I/O e a máquina para de responder.
2. **Vazamento de Memória sem cgroup:** Um único container sem teto de memória (`limits.memory`) cresce até que o **OOM Killer** do Linux intervenha e mate arbitrariamente os processos do sistema (geralmente o banco de dados PostgreSQL ou o proxy Traefik).
3. **Esgotamento de Disco por Logs:** Containers sem rotação de logs geram arquivos `*-json.log` que chegam a dezenas de gigabytes, lotando a partição raiz (`/`) e corrompendo as transações do banco de dados.

O **Artigo XX da Constituição USEF** extingue definitivamente esses três vetores por imposição de arquitetura.

---

## 2. As Cinco Camadas de Defesa Implementadas

```
                           ┌───────────────────────────────┐
                           │    Tráfego Externo (HTTPS)   │
                           └───────────────┬───────────────┘
                                           │
  [CAMADA 1: BORDA & TRAEFIK]              │
  • Rate Limiting (100 req/s, burst 50)    ▼
  • Circuit Breaker (Fail-Fast)      [Traefik v3.1]
  • Dynamic Healthcheck Polling            │
                                           ├────────────────────────┐
                                           │                        │
  [CAMADA 2: CGROUPS v2 (LIMITS)]          ▼                        ▼
  • Teto Rígido de Memória (512MB)  [app-web]                [app-api]
  • Reserva Mínima Garantida (128MB) (cgroup: 512M)          (cgroup: 768M)
                                           │                        │
  [CAMADA 3: RUNTIME HEAP MANAGEMENT]      ▼                        ▼
  • Node.js Heap Limit (384MB)      V8 Engine GC             FastAPI Workers
  • Python Worker Sizing (2 workers) (heap: 384MB)           (concurrency: 100)
                                           │                        │
  [CAMADA 4: LOG ROTATION DRIVER]          ▼                        ▼
  • 10MB x 3 arquivos máximos       Log Driver: json-file   Log Driver: json-file
                                           │                        │
  [CAMADA 5: INFRAESTRUTURA ISOLADA]       ▼                        ▼
  • PostgreSQL + Redis Protegidos   [infra_postgres]         [infra_redis]
```

---

## 3. Especificação das Camadas

### Camada 1: Defesa de Borda e Load Balancing (Traefik)
* **Healthchecks Ativos:** Traefik interroga periodicamente `/api/health` em intervalos de 15 segundos. Se um container travar, o tráfego é interrompido imediatamente para ele, evitando que erros 502/504 cheguem ao usuário.
* **Rate Limiting:** Protege contra brute-force, web scrapers e DDoS leve na aplicação com `ratelimit.average=100` e `ratelimit.burst=50`.
* **Zero-Downtime Rolling Deployment:** Ao atualizar um container, a instância antiga só é removida após a nova responder com HTTP 200 no healthcheck.

### Camada 2: Quotas Rígidas de Recursos (cgroups v2)
No arquivo `docker-compose.prod.yml`, **nenhum serviço opera sem quotas**:

| Tipo de Serviço | CPU Limit | RAM Limit | RAM Reservation | Política de Reinício |
|---|---|---|---|---|
| **Frontend Web (SSR/Next.js)** | 1.0 vCPU | 512 MB | 128 MB | on-failure: max 5 / 60s |
| **API Backend (Python/Node)** | 1.5 vCPU | 768 MB | 256 MB | on-failure: max 5 / 60s |
| **Micro-Workers / Scripts** | 0.5 vCPU | 256 MB | 64 MB | on-failure: max 5 / 60s |
| **Documentação Estática (Nginx)** | 0.5 vCPU | 256 MB | 64 MB | always |

> **Garantia de Isolamento:** Se um serviço sofrer vazamento de memória, ele é abatido e reiniciado isoladamente pelo Docker quando atinge o limite do cgroup. Os bancos de dados e o proxy continuam operando normalmente.

### Camada 3: Governança de Heap de Runtime
* **Node.js (Next.js / Express):** Configurado com `NODE_OPTIONS="--max-old-space-size=384"`. O Garbage Collector do V8 é forçado a coletar memória ao atingir ~384 MB, impedindo que o container atinja o teto de 512 MB do cgroup.
* **Python (FastAPI / Uvicorn):** Configurado com `--workers 2 --limit-concurrency 100 --timeout-keep-alive 30`. Impede a criação indiscriminada de threads e o travamento do event loop do asyncio.

### Camada 4: Rotação de Logs
Todos os serviços utilizam o template padronizado:
```yaml
logging:
  driver: "json-file"
  options:
    max-size: "10m"
    max-file: "3"
```
Mesmo em operação ininterrupta por meses, nenhum container consome mais de 30 MB de logs em disco.

---

## 4. O Padrão de Compilação Zero-OOM (Build Isolation)

Para nunca sobrecarregar a VPS durante o deploy:

### Regra de Ouro 1: Serialização Obrigatória
Se o Dokploy compilar localmente na VPS, os builds devem ser configurados como **sequenciais (1 serviço por vez)**, nunca paralelos:
```bash
# CORRETO: Compilação sequencial com profile
docker compose -f docker-compose.yml -f docker-compose.prod.yml build app-web
docker compose -f docker-compose.yml -f docker-compose.prod.yml build app-api
```

### Regra de Ouro 2: Container Registry Externo (Recomendado para Produção)
O GitHub Actions constrói as imagens em runners dedicados com 16GB de RAM na nuvem e publica no GitHub Container Registry (`ghcr.io/empresa/app-*`). A VPS de produção apenas executa:
```bash
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
```
Impacto de CPU na VPS durante o deploy: **menos de 2%**. Tempo de transição: **menos de 15 segundos**.

---

## 5. Checklist de Verificação de Resiliência (USEF Art. XX)

Antes de considerar uma entrega apta a produção:
- [x] Todos os serviços possuem `limits.memory` e `limits.cpus` no compose de produção.
- [x] Todos os serviços possuem `reservations.memory` para garantir alocação inicial sem starvation.
- [x] Node.js possui `NODE_OPTIONS="--max-old-space-size=384"` ou correspondente a 75% da RAM alocada.
- [x] Python FastAPI possui limites de workers e `--limit-concurrency`.
- [x] Logs configurados com `max-size: 10m` e `max-file: 3`.
- [x] Healthcheck configurado em cada container e integrado ao Traefik.
- [x] Rate limiting ativo nos pontos de entrada públicos.
