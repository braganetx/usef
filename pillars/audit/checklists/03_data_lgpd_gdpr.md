# ⚖️ Checklist — Dados, LGPD & GDPR (Privacy by Design)

> Referência: Lei 13.709/2018 (LGPD), GDPR (EU) 2016/679, ANPD Resolução CD/ANPD n. 4/2023

## 1. Mapeamento & Inventário de Dados

- [ ] **ROPA** (Records of Processing Activities) documentado e atualizado
- [ ] Mapeamento completo dos dados pessoais coletados (campos, tabelas, APIs)
- [ ] Finalidade documentada para cada dado coletado
- [ ] Controlador e operadores de dados identificados formalmente
- [ ] Fluxo de dados (data flow diagram) entre sistemas internos e externos publicado

## 2. Base Legal (LGPD Art. 7 / GDPR Art. 6)

| Dado | Base Legal | Documento |
|------|-----------|-----------|
| Email | Execução de contrato | TOS aceito pelo usuário |
| Nome | Execução de contrato | TOS aceito pelo usuário |
| IP (logs) | Legítimo interesse | DPIA realizado |
| Cookies analytics | Consentimento | Banner de cookies |

- [ ] Base legal definida para **cada** categoria de dado coletado
- [ ] Consentimento registrado com timestamp e versão da política aceita
- [ ] Retirada de consentimento implementada e funcional

## 3. Direitos dos Titulares (LGPD Cap. III)

- [ ] **Art. 18, I** — Confirmação de existência de tratamento: endpoint `GET /api/privacy/data`
- [ ] **Art. 18, II** — Acesso aos dados: exportação em formato legível (JSON/CSV)
- [ ] **Art. 18, III** — Correção: usuário pode editar seus próprios dados
- [ ] **Art. 18, IV** — Anonimização/Bloqueio: implementado
- [ ] **Art. 18, VI** — Portabilidade: exportação de dados em formato interoperável
- [ ] **Art. 18, VII** — Eliminação: soft-delete + processo de hard-delete documentado
- [ ] DSAR (Data Subject Access Request) respondido em até 15 dias úteis (ANPD)

## 4. Privacy by Design (7 Princípios)

- [ ] **Proativo**: DPIA realizado antes do desenvolvimento de novas features
- [ ] **Default privado**: configurações mais restritivas são o padrão
- [ ] **Embutido no design**: privacidade não é addon — é parte da arquitetura
- [ ] **Funcionalidade total**: privacidade não compromete usabilidade
- [ ] **Segurança fim-a-fim**: dados protegidos em todo o ciclo de vida
- [ ] **Visibilidade**: política de privacidade clara, acessível, em linguagem simples
- [ ] **Respeito ao usuário**: usuário no controle dos seus próprios dados

## 5. Retenção & Eliminação de Dados

- [ ] Política de retenção documentada (ex: logs por 90 dias, audit log por 5 anos)
- [ ] Processo automatizado de purge implementado e testado
- [ ] Dados de usuários deletados removidos ou anonimizados dentro do prazo legal
- [ ] Backups incluídos na política de retenção e eliminação

## 6. Transferência Internacional

- [ ] Dados de brasileiros armazenados no Brasil ou com salvaguardas adequadas (ANPD)
- [ ] Cláusulas contratuais padrão (SCCs) para transferências à UE se aplicável
- [ ] Lista de todos os provedores que processam dados pessoais (sub-operadores)
- [ ] DPA (Data Processing Agreement) assinado com todos os sub-operadores

## 7. Incidentes de Segurança (LGPD Art. 48)

- [ ] Processo de notificação à ANPD em 72h documentado
- [ ] Template de comunicação aos titulares afetados preparado
- [ ] Log de incidentes mantido com data, natureza, dados afetados e medidas

## 8. Configuração Técnica

- [ ] Sem PII (Personally Identifiable Information) em logs de aplicação
- [ ] Sem PII em URLs (query params, path params) — usar body/POST
- [ ] Dados pessoais mascarados em ambientes de dev/staging (não usar dados reais)
- [ ] Criptografia de campos sensíveis em repouso (cpf, email, telefone)
- [ ] Audit log imutável para operações sobre dados pessoais
