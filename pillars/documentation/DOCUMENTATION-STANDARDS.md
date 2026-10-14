# 📚 PILAR 7: PADRÕES DE DOCUMENTAÇÃO (User / Dev / API / LGPD)

> **Versão:** 2.0.0 (Setembro 2026)
> **Aplicação:** Toda documentação técnica, funcional e legal dos projetos USEF

---

## 1. Tipos de Documentação e seus Públicos

| Tipo | Público | Objetivo | Formato |
|---|---|---|---|
| User Docs | Usuário final | Como usar o produto | Linguagem simples, screenshots, vídeos |
| Dev Docs | Desenvolvedor | Como contribuir/estender | Markdown técnico, diagramas, exemplos |
| API Docs | Desenvolvedor/Integrador | Como consumir a API | OpenAPI 3.1 + Exemplos interativos |
| Runbook | SRE/DevOps | Como operar e manter | Procedures step-by-step |
| LGPD/Legal | DPO/Jurídico/Usuário | Conformidade de dados | Linguagem clara + técnico quando necessário |

---

## 2. Documentação para o Usuário Final (User Docs)

### Princípios
- Falar na língua do usuário (zero jargão técnico)
- Orientado a TAREFAS, não a funcionalidades: "Como exportar um relatório" > "Botão de exportação"
- Screenshots atualizados a cada release relevante
- Searchable: estrutura com headings claros para SEO e busca interna

### Estrutura Mínima
```
docs/user/
├── GETTING-STARTED.md      — Primeiros passos (< 5 min de leitura)
├── faq/                    — Perguntas frequentes organizadas por tema
├── tutorials/              — Tutoriais passo a passo orientados a tarefas
│   ├── tutorial-01-criar-conta.md
│   └── tutorial-02-gerar-relatorio.md
└── troubleshooting/        — Como resolver problemas comuns
    └── erros-frequentes.md
```

---

## 3. Documentação para Desenvolvedores (Dev Docs)

### README.md Obrigatório — Estrutura Canônica
```markdown
# Nome do Projeto

> Descrição em 1 linha do que o projeto faz e para quem.

## 🚀 Quickstart (< 2 minutos para rodar localmente)
[comandos mínimos para rodar em qualquer máquina]

## 📋 Pré-requisitos
[versões mínimas de runtime, dependências do sistema]

## 🏗️ Arquitetura
[diagrama C4 nível 1 ou descrição textual de alto nível]

## 📁 Estrutura do Projeto
[árvore de diretórios com descrição de cada pasta]

## ⚙️ Configuração
[variáveis de ambiente necessárias (.env.example OBRIGATÓRIO)]

## 🧪 Rodando os Testes
[comandos para rodar unit, integration e e2e]

## 📦 Deploy
[como fazer deploy em cada ambiente]

## 🤝 Como Contribuir
[padrão de commit, branch, PR, code review]

## 📄 Licença
```

### .env.example — Obrigatório em Todo Projeto
```bash
# USEF — Todas as variáveis sensíveis devem ter exemplo aqui
# NUNCA commitar o .env real — apenas o .env.example

# === OBRIGATÓRIAS ===
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
SECRET_KEY=your-secret-key-here

# === OPCIONAIS ===
LOG_LEVEL=INFO
PORT=3000

# === EXTERNAS (APIs de terceiros) ===
EVOLUTION_API_KEY=your-key-here
OPENAI_API_KEY=sk-...
```

### CHANGELOG.md — Conventional Commits
```markdown
# Changelog

## [2.0.0] - 2026-09-25
### Added
- feat: novo endpoint de exportação de grupos
- feat: Hub de Grupos na interface (Tab "Grupos")

### Changed
- refactor: generalizar export_evolution_group.py

### Fixed
- fix: correção no cálculo de score quando comissão é 0

### Security
- security: remover API key hardcoded do script de exportação
```

---

## 4. Documentação de API (OpenAPI 3.1)

### Princípio Design-First
Escrever o contrato OpenAPI ANTES de implementar os endpoints.

### Estrutura Mínima do openapi.yaml
```yaml
openapi: "3.1.0"
info:
  title: "Nome da API"
  version: "1.0.0"
  description: "Descrição clara do propósito da API"
  contact:
    name: "Time responsável"
    email: "api@empresa.com"

servers:
  - url: "https://api.empresa.com/v1"
    description: "Produção"
  - url: "http://localhost:3000"
    description: "Desenvolvimento Local"

security:
  - ApiKeyAuth: []

paths:
  /health:
    get:
      summary: "Verificação de saúde da API"
      responses:
        "200":
          description: "API operacional"

components:
  securitySchemes:
    ApiKeyAuth:
      type: apiKey
      in: header
      name: X-API-Key
```

### Boas Práticas de API Docs
- Documentar TODOS os parâmetros com descrição + exemplo
- Documentar TODOS os códigos de resposta (200, 400, 401, 403, 404, 422, 500)
- Incluir exemplos de request e response para cada endpoint
- Versionar a API: /v1, /v2 — nunca quebrar contratos sem versão nova
- Rate limits documentados em cada endpoint sensível

---

## 5. Conformidade LGPD/GDPR — Checklist Mandatório

### Aviso de Coleta (Privacy Notice)
Todo sistema que coleta dados pessoais DEVE exibir:
- Quais dados são coletados e por quê (base legal)
- Por quanto tempo são armazenados
- Com quem são compartilhados
- Como o titular pode solicitar exclusão

### Bases Legais LGPD (Artigo 7)
| Base | Quando usar |
|---|---|
| Consentimento | Marketing, newsletters, cookies não-essenciais |
| Contrato | Dados necessários para executar o serviço contratado |
| Legítimo Interesse | Analytics de melhoria do produto (com avaliação de impacto) |
| Obrigação Legal | Dados fiscais, judiciais |

### Direitos do Titular (Implementar em Todo Sistema)
- [ ] Acesso: "Quais dados vocês têm sobre mim?" → Exportação em JSON/CSV em < 15 dias
- [ ] Correção: "Meu dado está errado" → Interface ou fluxo de correção
- [ ] Exclusão: "Quero que apaguem meus dados" → Processo documentado
- [ ] Portabilidade: "Quero meus dados em outro formato" → Exportação padronizada
- [ ] Revogação de Consentimento: Toggle de fácil acesso nas configurações

### Cookies — Categorias e Consentimento
```
Essenciais: Sem consentimento necessário (sessão, CSRF, preferências UI)
Analytics: Com consentimento (GA4, Mixpanel, Hotjar)
Marketing: Com consentimento explícito (Meta Pixel, TikTok Pixel)
Terceiros: Listar e obter consentimento individualizado
```

---

## 6. Zero Trust — Documentação de Segurança

### Princípios em Todo Projeto
1. **Nunca confiar, sempre verificar:** Toda requisição é autenticada, mesmo internas
2. **Menor privilégio:** Cada componente/usuário tem apenas as permissões mínimas
3. **Assume breach:** Projetar para limitar o blast radius de uma invasão

### Documentar em SECURITY.md
```markdown
# Política de Segurança

## Como Reportar uma Vulnerabilidade
[email/processo de responsible disclosure]

## Práticas de Segurança do Projeto
- Autenticação: [método usado]
- Autorização: [modelo RBAC/ABAC]
- Criptografia em repouso: [algoritmo e chaves]
- Criptografia em trânsito: TLS 1.3 mínimo
- Secrets: [como são gerenciados — nunca no código]
- Rate Limiting: [por endpoint]
- Input Validation: [biblioteca/padrão usado]

## Histórico de CVEs e Patches
[tabela de vulnerabilidades corrigidas]
```
