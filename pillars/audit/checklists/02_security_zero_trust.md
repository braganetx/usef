# 🔐 Checklist — Segurança & Zero Trust

> Baseado em: OWASP SAMM v2, OWASP Top 10 2025, NIST Zero Trust Architecture SP 800-207

## 1. Autenticação & Sessão

- [ ] Autenticação com padrão moderno: JWT RS256/ES256, OAuth 2.0 ou OIDC
- [ ] **Nunca** Basic Auth ou API Key sem expiração em produção
- [ ] Sessões com TTL máximo de 4-8h + refresh token de 30 dias
- [ ] Revogação de sessão implementada (JWT blocklist ou session DB)
- [ ] MFA (TOTP/WebAuthn) disponível para todos os usuários admin
- [ ] Rate limiting em endpoint de login (5 tentativas / 15 min por IP)
- [ ] Account lockout após falhas repetidas com notificação ao usuário

## 2. Autorização & RBAC

- [ ] RBAC granular (mínimo: SUPER_ADMIN / TENANT_ADMIN / EDITOR / VIEWER)
- [ ] Verificação de role em **cada** rota sensível (não apenas no middleware global)
- [ ] Principio de Least Privilege: usuário tem apenas as permissões necessárias
- [ ] Tenant isolation verificada: usuário A não pode acessar dados do tenant B
- [ ] ABAC (Attribute-Based) para permissões granulares onde necessário

## 3. Proteção de API

- [ ] Rate limiting por rota + por IP (diferentes limites para rotas críticas)
- [ ] Input validation com schema estrito (Zod/Pydantic/Joi) em TODAS as rotas
- [ ] Output sanitization — sem dados sensíveis em respostas de erro
- [ ] CORS configurado com allowlist explícita (sem `*` em produção)
- [ ] SSRF protection: URLs externas validadas contra lista de CIDRs privados bloqueados
- [ ] SQL Injection impossível: apenas prepared statements / ORM parametrizado

## 4. Headers HTTP de Segurança

```
Content-Security-Policy: default-src 'self'; script-src 'nonce-{dynamic}'
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

- [ ] Todos os headers acima implementados
- [ ] CSP com nonce dinâmico por request (não hash estático)
- [ ] HSTS com preload e includeSubDomains

## 5. Gerenciamento de Segredos

- [ ] Nenhuma senha/token/key no código-fonte (incluindo commits antigos — use `git secrets`)
- [ ] `.env.example` documentado com **todas** as variáveis necessárias (sem valores reais)
- [ ] `.env` e `.env.local` no `.gitignore`
- [ ] Segredos gerenciados via Vault, Secret Manager ou equivalente em produção
- [ ] Rotação de segredos documentada e testada
- [ ] Comparação de segredos com timing-safe equality (não `===`)

## 6. Criptografia

- [ ] TLS 1.2+ obrigatório (TLS 1.0/1.1 desabilitados)
- [ ] Dados sensíveis em repouso criptografados (AES-256-GCM ou ChaCha20-Poly1305)
- [ ] Hashing de senhas com bcrypt (cost ≥ 12), Argon2id ou scrypt
- [ ] Nunca MD5 ou SHA1 para dados de segurança
- [ ] Chaves de criptografia rotacionadas e armazenadas separadamente dos dados

## 7. Dependências & Supply Chain

- [ ] `npm audit` / `pip audit` / `cargo audit` sem CVE crítico (CVSS ≥ 9.0)
- [ ] `dependabot` ou `renovate` configurado para atualizações automáticas
- [ ] SBOM (Software Bill of Materials) gerado (CycloneDX ou SPDX)
- [ ] Licenças OSS auditadas (sem GPL contaminando código proprietário)
- [ ] Lock files commitados (`package-lock.json`, `poetry.lock`, `uv.lock`)

## 8. Incident Response

- [ ] Plano de Incident Response documentado (quem aciona, como isolar, como notificar)
- [ ] Contatos de emergência da equipe de segurança publicados internamente
- [ ] Processo de disclosure de vulnerabilidades (`SECURITY.md`) na raiz do projeto
- [ ] Postmortem template disponível

## 9. OWASP Top 10 2025 — Verificação Específica

| # | Risco | Status |
|---|-------|--------|
| A01 | Broken Access Control | ⬜ |
| A02 | Cryptographic Failures | ⬜ |
| A03 | Injection (SQL, NoSQL, Command) | ⬜ |
| A04 | Insecure Design | ⬜ |
| A05 | Security Misconfiguration | ⬜ |
| A06 | Vulnerable & Outdated Components | ⬜ |
| A07 | Identification & Authentication Failures | ⬜ |
| A08 | Software & Data Integrity Failures | ⬜ |
| A09 | Security Logging & Monitoring Failures | ⬜ |
| A10 | Server-Side Request Forgery (SSRF) | ⬜ |
