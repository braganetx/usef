# 🚀 Checklist — DevOps, CI/CD, Procedência (SLSA) & Versionamento

> **Referências Normativas:** SLSA v1.0 (Nível 2/3 - Supply-chain Levels for Software Artifacts), NIST SSDF SP 800-218, 12-Factor App, DORA Metrics, CIS Benchmarks

## 1. Versionamento & Procedência de Artefatos (Git & SLSA)

- [ ] **Commit Freeze & Imutabilidade:** Toda release e auditoria é vinculada ao hash Git exato (`git rev-parse HEAD`), com árvore limpa (`git status --porcelain`)
- [ ] **Lockfile Imutável:** Dependências estritamente congeladas via lockfile (`package-lock.json`, `poetry.lock`, `Cargo.lock`) com integridade SHA-256
- [ ] **SLSA Build Provenance:** Geração e arquivamento de atestados de procedência dos artefatos de build
- [ ] Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`
- [ ] Branching strategy documentada e seguida (GitFlow ou Trunk-based)
- [ ] `main`/`master` protegida: PR obrigatório, mínimo 1 reviewer
- [ ] Nenhum commit direto em `main` por nenhum membro (incluindo owner)
- [ ] CHANGELOG.md atualizado a cada release (gerado automaticamente via conventional commits)
- [ ] Tags de versão semântica (SemVer): `v1.2.3`

## 2. CI Pipeline (Continuous Integration)

- [ ] **Lint** roda em todo PR (ESLint/Ruff/Clippy conforme linguagem)
- [ ] **Type check** roda em todo PR (tsc/mypy)
- [ ] **Testes unitários** rodam em todo PR
- [ ] **Testes de integração** rodam em staging antes do deploy
- [ ] **Security scan** (Snyk/npm audit/Dependabot) integrado ao CI
- [ ] **Build** valida que o projeto compila sem erros antes do merge
- [ ] PR bloqueado automaticamente se qualquer etapa falha
- [ ] CI roda em < 10 minutos (feedback rápido)

## 3. CD Pipeline (Continuous Deployment)

- [ ] Deploy automático para **staging** em merge para `develop`/`main`
- [ ] Deploy para **produção** via tag ou aprovação manual (nunca automático sem gate)
- [ ] Zero-downtime deployment (rolling update, blue/green ou canary)
- [ ] Rollback em < 5 minutos documentado e testado
- [ ] Smoke tests automáticos pós-deploy (health check + fluxo crítico)

## 4. Docker & Containers

- [ ] `Dockerfile` usa imagem mínima (alpine, distroless, slim)
- [ ] Container **não roda como root** (`USER nonroot` ou equivalente)
- [ ] Multi-stage build: imagem final sem ferramentas de desenvolvimento
- [ ] `.dockerignore` configurado (sem `node_modules`, `.git`, `.env`)
- [ ] Imagens escaneadas com Trivy ou Grype antes do push

## 5. 12-Factor App Compliance

| # | Fator | Status |
|---|-------|--------|
| 1 | Codebase: um repositório, múltiplos deploys | ⬜ |
| 2 | Dependencies: declaradas e isoladas | ⬜ |
| 3 | Config: armazenada em variáveis de ambiente | ⬜ |
| 4 | Backing services: tratados como recursos anexados | ⬜ |
| 5 | Build/release/run: separação estrita das etapas | ⬜ |
| 6 | Processes: stateless, sem dados locais | ⬜ |
| 7 | Port binding: exporta via porta, não servidor embedado | ⬜ |
| 8 | Concurrency: escala por processos | ⬜ |
| 9 | Disposability: startup rápido (<5s), graceful shutdown | ⬜ |
| 10 | Dev/prod parity: ambientes o mais similares possível | ⬜ |
| 11 | Logs: tratados como stream de eventos (stdout/stderr) | ⬜ |
| 12 | Admin processes: rodam no mesmo ambiente do app | ⬜ |

## 6. Observability (3 Pilares)

- [ ] **Logs**: estruturados em JSON (não texto livre), com request_id rastreável
- [ ] **Métricas**: latência p50/p95/p99, error rate, throughput por rota
- [ ] **Tracing**: distributed tracing com correlation IDs entre serviços
- [ ] SLOs (Service Level Objectives) definidos e monitorados
- [ ] Alertas configurados para violação de SLO (< 99.9% disponibilidade)
- [ ] Runbook de resposta a alertas documentado

## 7. DORA Metrics (Elite Performers)

| Métrica | Target Elite | Atual |
|---------|-------------|-------|
| Deployment Frequency | Múltiplos/dia | __ |
| Lead Time for Changes | < 1 hora | __ |
| Change Failure Rate | < 5% | __ |
| Time to Restore Service | < 1 hora | __ |
