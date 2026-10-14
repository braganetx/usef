# 🗄️ Checklist — Banco de Dados & Integridade

## 1. Schema & Migrações

- [ ] Migrações versionadas e idempotentes (nunca DDL manual direto em produção)
- [ ] Sistema de migração com controle de versão aplicada (ex: `schema_migrations` table)
- [ ] Migrações testadas em staging antes de produção
- [ ] Rollback de migração documentado (up/down ou instrução de restauração)
- [ ] Nenhum `DROP TABLE` ou `DROP COLUMN` sem plano de migração blue/green
- [ ] Mudanças backwards-compatible (adicionar colunas nullable, não remover direto)

## 2. Multi-tenant & Row Level Security

- [ ] **RLS ativo** em todas as tabelas com dados de tenants
- [ ] `tenant_id` em **todas** as tabelas de dados de negócio (não opcional)
- [ ] Queries **sempre** incluem filtro de `tenant_id` (não depender só do RLS)
- [ ] Tenant context propagado via `SET LOCAL app.current_tenant_id` (PostgreSQL)
- [ ] Testes de cross-tenant isolation: usuário A tentando acessar dados do B → 0 resultados

## 3. Soft Delete & Auditoria

- [ ] `deleted_at TIMESTAMP NULL` em todas as tabelas críticas
- [ ] Soft delete padrão: `UPDATE SET deleted_at = NOW()` (não `DELETE`)
- [ ] Queries de listagem sempre filtram `WHERE deleted_at IS NULL`
- [ ] API de recuperação de registros deletados (admin only)
- [ ] **Audit log** imutável: toda operação INSERT/UPDATE/DELETE registrada
- [ ] Audit log contém: `table_name`, `record_id`, `actor_id`, `tenant_id`, `action`, `old_value`, `new_value`, `timestamp`

## 4. Integridade Referencial

- [ ] Foreign keys com constraints explícitas em **todas** as relações
- [ ] `ON DELETE CASCADE` para dados filhos sem uso próprio
- [ ] `ON DELETE RESTRICT` para dados que não devem ser deletados se referenciados
- [ ] Nenhuma FK "implícita" (coluna `user_id` sem constraint de FK)
- [ ] Índices criados para **todas** as colunas usadas em JOIN e WHERE frequentes

## 5. Performance

- [ ] Sem `SELECT *` em código de produção (sempre selecionar colunas necessárias)
- [ ] EXPLAIN ANALYZE rodado nas queries mais frequentes
- [ ] Índices compostos para queries com múltiplos filtros
- [ ] Connection pooling configurado (PgBouncer, HikariCP ou equivalente)
- [ ] Query timeout definido para prevenir long-running queries em produção

## 6. Backup & Recuperação

- [ ] Backup automatizado diário com retenção mínima de 30 dias
- [ ] RTO (Recovery Time Objective) definido: quanto tempo para restaurar
- [ ] RPO (Recovery Point Objective) definido: quanto de dados posso perder
- [ ] Restore testado pelo menos uma vez por quarter
- [ ] Point-in-time recovery configurado (WAL archiving no PostgreSQL)

## 7. Convenções de Nomenclatura

- [ ] Tabelas em `snake_case` plural (`cockpit_posts`, `brand_voices`)
- [ ] Colunas em `snake_case` (`created_at`, `tenant_id`, `deleted_at`)
- [ ] PKs sempre como `id TEXT PRIMARY KEY` (UUID) ou `id BIGSERIAL`
- [ ] Datas sempre em `DATETIME`/`TIMESTAMPTZ` (não `TEXT`)
- [ ] Booleanos como `INTEGER` (SQLite) ou `BOOLEAN` (PostgreSQL), nunca `TEXT`

## 8. Ambiente de Desenvolvimento

- [ ] Dados reais de produção **nunca** usados em dev/staging
- [ ] Fixtures/seeds de desenvolvimento claramente separadas do código de produção
- [ ] Banco de dev inicializado via `db:seed` script documentado
