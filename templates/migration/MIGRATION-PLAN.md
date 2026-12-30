# MIGRATION-PLAN-XXX: Plano Estratégico de Migração e Paridade
## Sistema: [Nome do Sistema de Origem] ──► [Nome do Sistema de Destino]

---
id: MIGRATION-PLAN-XXX
version: 1.0.0
confidence: CONFIRMED
created_at: YYYY-MM-DD
updated_at: YYYY-MM-DD
owner: "[Agente de Arquitetura / Tech Lead]"
---

## 1. Contexto e Motivação da Migração
- **Sistema de Origem (Legado):** [Linguagem, framework, banco de dados, versão].
- **Sistema de Destino (Alvo):** [Nova tecnologia, padrões adotados].
- **Objetivos de Negócio:** [Ex: Redução de custos de licença, escalabilidade, segurança, facilidade de manutenção].

## 2. Contrato de Preservação de Comportamento
> **Regra Constitucional:** Nenhum comportamento existente pode ser quebrado sem um requisito formal explícito de mudança de negócio. O sistema de destino deve responder exatamente aos mesmos estímulos com os mesmos resultados funcionais.

## 3. Estratégia de Migração Selecionada
- [ ] **Strangler Fig Pattern (Estrangulamento Progressivo):** Rota por rota substituída gradualmente via Proxy/API Gateway.
- [ ] **Parallel Run (Execução Paralela):** Ambas as aplicações recebem o mesmo tráfego (Dark Launch); as saídas são comparadas automaticamente sem que o cliente perceba.
- [ ] **Big Bang (Virada Direta com Janela de Manutenção):** Apropriado apenas para sistemas isolados de pequeno porte.

## 4. Plano de Rollback e Contingência (Inviolável)
- **Critério de Acionamento de Rollback:** Se a taxa de discrepância entre o novo sistema e o legado ultrapassar 0.05% ou latência p99 > 500ms durante a janela de corte.
- **Procedimento Passo a Passo de Reversão:**
  1. Alterar chave de roteamento no API Gateway de volta para o sistema legado.
  2. Executar script de reconciliação de dados reversa (`migration_rollback_sync.sql`).
  3. Notificar equipe e congelar novas transações no cluster destino.

## 5. Matriz de Tarefas de Reconstrução

| ID Tarefa | Módulo Legado | Módulo Destino | Cenário de Paridade (SPEC) | Status | Evidência |
|---|---|---|---|---|---|
| `TASK-M01`| `LOGIN.cbl` | `auth_service.go` | `SPEC-PARITY-001` | `TESTED` | Parity test pass |
| `TASK-M02`| `CONTA.cbl` | `account_service.go` | `SPEC-PARITY-002` | `PLANNED` | - |
| `TASK-M03`| `EXTRATO.cbl` | `statement_service.go`| `SPEC-PARITY-003` | `PLANNED` | - |

## 6. Procedimento de Cutover (Virada de Chave)
- [ ] 1. Sincronização final da base de dados histórica.
- [ ] 2. Execução da suíte completa de `PARITY.feature` contra o ambiente homologado.
- [ ] 3. Validação do Quality Gate de Migração (`SPEC-QUALITY-GATE.md`).
- [ ] 4. Virada de tráfego (10% ──► 50% ──► 100%).
- [ ] 5. Monitoramento intensivo das primeiras 72 horas.
