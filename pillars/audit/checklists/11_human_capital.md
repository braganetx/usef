# 👥 Checklist — Capital Humano, Documentação & Onboarding

## 1. Bus Factor & Conhecimento

> **Bus Factor**: número mínimo de pessoas que, se saíssem, paralisariam o projeto

- [ ] Bus factor > 1 em **todos** os sistemas críticos
- [ ] Mapa de conhecimento: quem sabe o quê documentado
- [ ] Sessões de knowledge transfer gravadas ou documentadas
- [ ] Processo de offboarding documentado (o que revogar, o que transferir)

## 2. Documentação Técnica

- [ ] **README.md** na raiz: propósito, setup em < 30 min, links para docs
- [ ] **CONTRIBUTING.md**: como contribuir, padrões de código, processo de PR
- [ ] **CHANGELOG.md**: histórico de mudanças por versão
- [ ] **SECURITY.md**: como reportar vulnerabilidades
- [ ] **ADR/** (Architecture Decision Records): decisões importantes documentadas

## 3. Onboarding de Desenvolvedores

- [ ] Novo desenvolvedor consegue rodar o projeto localmente em < 30 minutos
- [ ] `docker-compose up` inicia todos os serviços necessários (banco, cache, etc.)
- [ ] Script de seed de dados para desenvolvimento documentado
- [ ] Guia de Debug para os 5 erros mais comuns documentado

## 4. Runbook de Operações

- [ ] **Deploy**: passo a passo para fazer deploy em produção
- [ ] **Rollback**: passo a passo para reverter um deploy ruim
- [ ] **Incident Response**: quem acionar, como isolar, como comunicar usuários
- [ ] **Backup/Restore**: como restaurar o banco de dados a partir de backup
- [ ] **Scaling**: como aumentar capacidade manualmente em pico

## 5. Processo de Desenvolvimento

- [ ] Code review obrigatório (mínimo 1 revisor antes do merge)
- [ ] Pull Request template com checklist de qualidade
- [ ] Definition of Done (DoD) documentada e seguida
- [ ] Sprint/Kanban com tickets rastreáveis para cada mudança

## 6. Template de PR (recomendado)

```markdown
## O que foi feito?
<!-- Descrição concisa da mudança -->

## Por que foi feito?
<!-- Motivação, problema que resolve, ticket relacionado -->
Refs: #TICKET-123

## Como testar?
1. ...
2. ...

## Checklist
- [ ] Testes adicionados/atualizados
- [ ] Documentação atualizada
- [ ] Sem `console.log` de debug
- [ ] Sem `localStorage` para dados persistentes
- [ ] Sem TODO sem ticket
- [ ] Rotas novas têm RBAC implementado
```
