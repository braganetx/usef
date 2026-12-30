# 🗃️ Data Room Checklist — M&A / Processo de Investimento

> Lista de documentos técnicos exigidos por investidores e compradores.
> Organize em pasta compartilhada (Google Drive, SharePoint, Datasite) antes de iniciar due diligence.

---

## PASTA 1 — Produto & Arquitetura

- [ ] `README.md` principal do repositório
- [ ] Diagrama de arquitetura de alto nível (PNG/PDF)
- [ ] Context Map (bounded contexts e relações)
- [ ] Diagrama de sequência dos fluxos críticos
- [ ] Technology Stack — lista completa com versões
- [ ] Architecture Decision Records (ADRs)
- [ ] Roadmap técnico dos próximos 12 meses

## PASTA 2 — Código & Qualidade

- [ ] Acesso somente-leitura ao repositório (GitHub/GitLab)
- [ ] Relatório de cobertura de testes (HTML gerado pelo framework)
- [ ] Relatório do SonarQube ou equivalente (última execução)
- [ ] SBOM — Software Bill of Materials (formato CycloneDX JSON)
- [ ] Relatório de auditoria de dependências (`npm audit` / `pip audit`)
- [ ] Resultado do POG Scanner (este framework)

## PASTA 3 — Segurança

- [ ] SECURITY.md (política de disclosure de vulnerabilidades)
- [ ] Resultado de pentest mais recente (se disponível)
- [ ] Relatório de auditoria de licenças OSS
- [ ] Certificados SSL/TLS e configuração de TLS
- [ ] Resultado do secret_leak_scan.sh (este framework)
- [ ] Plano de Incident Response
- [ ] Histórico de incidentes de segurança (com postmortems)

## PASTA 4 — Conformidade & Legal

- [ ] Política de Privacidade (vigente e publicada)
- [ ] Terms of Service / EULA
- [ ] ROPA (Records of Processing Activities)
- [ ] DPIA dos sistemas de maior risco
- [ ] Contratos de cessão de IP (funcionários e freelancers)
- [ ] DPAs com sub-operadores de dados
- [ ] Evidências de consentimento de usuários
- [ ] Histórico de DSARs atendidos

## PASTA 5 — Infraestrutura & DevOps

- [ ] `docker-compose.yml` ou manifests Kubernetes
- [ ] CI/CD pipeline definition (GitHub Actions / GitLab CI / etc.)
- [ ] Inventário de infraestrutura (cloud provider, regiões, serviços)
- [ ] Política de backup e resultados de teste de restore
- [ ] SLA definido (disponibilidade, latência)
- [ ] Dashboard de observability (screenshot ou acesso somente leitura)
- [ ] Histórico de disponibilidade (uptime) dos últimos 12 meses

## PASTA 6 — Banco de Dados

- [ ] Diagrama ER (Entity-Relationship) do banco de dados
- [ ] Lista de migrações com versões e datas
- [ ] Política de retenção de dados
- [ ] Evidência de backup automatizado (logs de backup)
- [ ] Configuração de RLS (se multi-tenant)

## PASTA 7 — Produto & Negócio

- [ ] Documentação de produto (features, casos de uso)
- [ ] Métricas de produto (DAU, MAU, churn, MRR)
- [ ] Roadmap de produto
- [ ] Pesquisas de usuário / NPS

## PASTA 8 — Time & Capital Humano

- [ ] Organograma da equipe técnica
- [ ] Contratos de trabalho tipo (sem dados pessoais)
- [ ] Plano de retenção de talentos-chave
- [ ] Mapa de conhecimento (quem sabe o quê)
- [ ] Processo de onboarding de novos devs

---

> **Nota para auditores externos:** Todo acesso ao data room deve ser registrado com:
> - Nome do auditor e empresa
> - Data e hora de acesso
> - NDA assinado antes do acesso
> - Relatório de uso ao final do processo
