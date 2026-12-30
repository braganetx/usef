# RELEASE-CHECKLIST-vX.Y.Z: Checklist Formal de Entrada em Produção
## Versão Alvo: [vX.Y.Z]

---
id: RELEASE-CHECKLIST-vX.Y.Z
date: YYYY-MM-DD
release_manager: "[Nome / Agente DevOps]"
verdict: APPROVED | BLOCKED
---

## 1. Verificações Pré-Release

### 1.1. Qualidade e Testes Automatizados
- [ ] Todos os testes unitários da suíte passam com 100% de sucesso (`PASS`).
- [ ] Testes de integração de banco de dados (Testcontainers) executados e aprovados.
- [ ] Testes E2E de ponta a ponta (Playwright Headless) aprovados sem falhas.
- [ ] Regressão visual validada sem quebras não autorizadas em layout e ícones.
- [ ] Requirement Coverage = 100% para os requisitos desta versão.

### 1.2. Segurança e Conformidade
- [ ] Varredura SAST limpa (zero vulnerabilidades Críticas ou Altas).
- [ ] Auditoria de dependências (SCA) sem CVEs críticas sem mitigação documentada.
- [ ] Varredura de segredos (Gitleaks) aprovada (zero credenciais em repositório).
- [ ] Controles do Threat Model (`SEC-XXX`) devidamente testados.

### 1.3. Banco de Dados e Migrações
- [ ] Scripts de migração testados em ambiente de homologação.
- [ ] Script de rollback (`down`) testado com sucesso.
- [ ] Backup de segurança da base de dados realizado antes do deploy.

---

## 2. Verificações Operacionais e Deploy
- [ ] Imagem Docker construída, tagueada com hash imutável e verificada contra vulnerabilidades de SO.
- [ ] Variáveis de ambiente e segredos devidamente configurados no gerenciador de segredos.
- [ ] Alertas e dashboards de telemetria configurados e ativos.
- [ ] Plano de rollback acionável e documentado no runbook operacional.

---

## 3. Verificações Pós-Deploy (Smoke Tests)
- [ ] Health check de aplicação (`/healthz` ou `/ready`) respondendo HTTP 200.
- [ ] Fluxo transacional crítico executado com sucesso no ambiente produtivo.
- [ ] Taxa de erros HTTP 5xx mantida abaixo de 0.01% nos primeiros 30 minutos.
- [ ] Métricas de latência p95 dentro do SLO acordado.
