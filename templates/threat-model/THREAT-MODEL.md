# SEC-THREAT-XXX: Modelo de Ameaças (STRIDE Threat Model)
## Componente / Fluxo: [Nome do Componente ou Domínio]

---
id: SEC-THREAT-XXX
version: 1.0.0
confidence: CONFIRMED
created_at: YYYY-MM-DD
updated_at: YYYY-MM-DD
owner: "[Agente de Segurança / AppSec]"
---

## 1. Diagrama de Fluxo de Dados e Fronteiras de Confiança (Trust Boundaries)
[Descreva o fluxo de dados em formato textual ou diagrama Mermaid, demarcando fronteiras entre internet pública, DMZ, VPC privada e banco de dados.]

```mermaid
graph TD
    Client[Cliente / Navegador] -->|HTTPS / Internet Pública| Gateway[API Gateway / Borda]
    subgraph VPC Privada
        Gateway -->|mTLS| Service[Serviço de Aplicação]
        Service -->|Conexão Segura Segregada| DB[(Banco de Dados)]
    end
```

## 2. Riscos e Controles (STRIDE e OWASP Agentic)

O `usef gate` e o `usef audit full` leem esta tabela. Cada risco precisa de ao menos uma linha, com 4 colunas; repita a linha se houver mais de uma ameaça. ASI01 a ASI10 vêm do [OWASP Top 10 for Agentic Applications 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/).

A coluna **Prova** aceita só uma destas formas:
- um ou mais testes que rodam e passam, cada um entre crases, separados por vírgula: `tests/login.test.js#Senha errada é recusada`;
- `Não se aplica: motivo`, quando o risco não existe no projeto;
- `Risco aceito pelo usuário: motivo`, só depois de o usuário decidir. A LLM nunca aceita risco por ele.

| Risco | Ameaça | Controle | Prova |
|---|---|---|---|
| Spoofing | [ameaça] | [controle] | [prova] |
| Tampering | [ameaça] | [controle] | [prova] |
| Repudiation | [ameaça] | [controle] | [prova] |
| Information Disclosure | [ameaça] | [controle] | [prova] |
| Denial of Service | [ameaça] | [controle] | [prova] |
| Elevation of Privilege | [ameaça] | [controle] | [prova] |
| ASI01 — Agent Goal Hijack | [ameaça] | [controle] | [prova] |
| ASI02 — Tool Misuse and Exploitation | [ameaça] | [controle] | [prova] |
| ASI03 — Identity and Privilege Abuse | [ameaça] | [controle] | [prova] |
| ASI04 — Agentic Supply Chain Vulnerabilities | [ameaça] | [controle] | [prova] |
| ASI05 — Unexpected Code Execution (RCE) | [ameaça] | [controle] | [prova] |
| ASI06 — Memory & Context Poisoning | [ameaça] | [controle] | [prova] |
| ASI07 — Insecure Inter-Agent Communication | [ameaça] | [controle] | [prova] |
| ASI08 — Cascading Failures | [ameaça] | [controle] | [prova] |
| ASI09 — Human-Agent Trust Exploitation | [ameaça] | [controle] | [prova] |
| ASI10 — Rogue Agents | [ameaça] | [controle] | [prova] |

## 3. Gestão de Segredos e Isolamento de Dados
- **Armazenamento de Segredos:** [Vault / AWS Secrets Manager / Variáveis de Ambiente Injetadas]. É estritamente vedado commitar segredos no git.
- **Mascaramento de Logs:** Campos sensíveis (`senha`, `token`, `numero_cartao`, `cpf`) devem ser mascarados com regex antes do logger.
