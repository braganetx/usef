# 🛠️ REMEDIATION_PLAN.md — Plano de Remediação Pós-Auditoria (90 Dias)
## Correção Estruturada de Riscos e Não-Conformidades Técnicas

> **USEF — Pilar 3: Due Diligence & M&A**  
> **Status:** Vinculante após auditoria M&A  
> **Objetivo:** Estabelecer um cronograma quinzenal inegociável para elevar o score do projeto para o padrão Enterprise Grade ($\ge 90$ pts).

---

## 1. Visão Geral das Metas de Remediação

- **Score Atual na Auditoria:** _____ / 100 pontos
- **Score Alvo em 90 Dias:** $\ge 90$ / 100 pontos
- **Gaps Críticos Identificados:** _____ itens
- **Riscos Maiores Identificados:** _____ itens

---

## 2. Cronograma de Execução por Sprints

### Sprint 1 (Dias 1 a 15) — Segurança Crítica & Segredos
* **Foco:** Eliminação de todos os riscos `CRITICAL`.
* **Tarefas Obrigatórias:**
  - [ ] Rotacionar 100% dos segredos, tokens e chaves de API expostos.
  - [ ] Executar BFG Repo-Cleaner / git-filter-repo para expurgar credenciais do histórico Git.
  - [ ] Implementar injeção de segredos via Vault ou AWS Secrets Manager.
  - [ ] Reexecutar `secret_leak_scan.sh` com zero ocorrências.

### Sprint 2 (Dias 16 a 30) — LGPD, Dados e Criptografia
* **Foco:** Adequação regulatória de privacidade.
* **Tarefas Obrigatórias:**
  - [ ] Criptografia de dados sensíveis em repouso (banco de dados) e trânsito (TLS 1.3).
  - [ ] Implementar rotas e scripts para direito ao esquecimento (soft/hard delete).
  - [ ] Sanitização de logs (remover PII de logs de aplicação).

### Sprint 3 (Dias 31 a 60) — Arquitetura e Blindagem de Testes
* **Foco:** Eliminação de acoplamentos perigosos e débitos técnicos maiores.
* **Tarefas Obrigatórias:**
  - [ ] Isolar regras de negócio em camada pura de domínio (sem SQL ou HTTP misturados).
  - [ ] Construir suíte de testes unitários com cobertura mínima de 80% no core.
  - [ ] Eliminar gambiarras detectadas pelo `pog_scanner.py` (localStorage para dados de negócio, mocks em produção).

### Sprint 4 (Dias 61 a 90) — CI/CD, Observabilidade e Quality Gate
* **Foco:** Automação contínua e certificação final.
* **Tarefas Obrigatórias:**
  - [ ] Integrar scanners automáticos de SAST e dependências no pipeline de CI.
  - [ ] Rodar auditoria final completa via `audit_run.sh`.
  - [ ] Emissão do Relatório Final de Homologação.
