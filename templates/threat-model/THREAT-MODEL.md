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

## 2. Matriz de Ameaças STRIDE e Controles

| ID Controle | Categoria STRIDE | Descrição da Ameaça Potencial | Impacto | Probabilidade | Controle de Mitigação Obrigatório | Status de Verificação |
|---|---|---|---|---|---|---|
| `SEC-001` | **S**poofing | Falsificação de token JWT de usuário | Alto | Média | Assinatura com chave assimétrica RSA256 rotacionada no KMS | `VERIFIED` |
| `SEC-002` | **T**ampering | Modificação maliciosa de payload no trânsito | Crítico | Baixa | mTLS obrigatório entre serviços internos + HSTS | `VERIFIED` |
| `SEC-003` | **R**epudiation | Usuário nega ter efetuado transferência financeira | Alto | Média | Log de auditoria WORM (Write Once, Read Many) assinado | `PLANNED` |
| `SEC-004` | **I**nformation Disc.| Vazamento de dados em mensagens de erro HTTP | Alto | Alta | Sanitização estrita em camada global de exceção | `VERIFIED` |
| `SEC-005` | **D**enial of Service| Ataque de força bruta ou flood em endpoint de login | Alto | Alta | Rate Limiter distribuído (Redis) limitando 5 req/min por IP | `VERIFIED` |
| `SEC-006` | **E**levation of Priv.| IDOR permitindo consultar dados de outra conta | Crítico | Alta | Validação explícita de posse de recurso em nível de domínio | `TESTED` |

## 3. Gestão de Segredos e Isolamento de Dados
- **Armazenamento de Segredos:** [Vault / AWS Secrets Manager / Variáveis de Ambiente Injetadas]. É estritamente vedado commitar segredos no git.
- **Mascaramento de Logs:** Campos sensíveis (`senha`, `token`, `numero_cartao`, `cpf`) devem ser mascarados com regex antes do logger.
