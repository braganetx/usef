# 🥒 BDD-GUIDE.md — Guia Canônico de BDD e Cenários de Paridade
## Especificação Executável com Sintaxe Gherkin para Engenharia Humana e Agentes

> **Framework:** USEF (Universal Software Engineering Framework)  
> **Status:** Normativo  
> **Regra Chave:** Cenários BDD não são apenas testes de software; são especificações operacionais legíveis por humanos e executáveis por máquinas e agentes.

---

## 1. Dois Tipos Fundamentais de Arquivos `.feature`

O USEF divide as especificações comportamentais em duas categorias essenciais:

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1. FEATURE.feature (Novas Funcionalidades / Modo Greenfield & Evolution)    │
│ Descreve o comportamento desejado de uma funcionalidade a ser construída.    │
├─────────────────────────────────────────────────────────────────────────────┤
│ 2. PARITY.feature (Preservação de Comportamento / Modo Existing & Migration)│
│ Documenta o comportamento do sistema existente para garantir equivalência    │
│ exata na reimplementação ou refatoração (Conceito validado no Reversa).     │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Anatomia Padrão de um Cenário Gherkin

Todo arquivo `.feature` deve conter no topo metadados de rastreabilidade explícitos:

```gherkin
# SPEC-015
# REQ: REQ-003
# DOMAIN: DOMAIN-002
# CONFIDENCE: CONFIRMED
Feature: Autenticação de Usuário e Controle de Sessão
  Como um cliente cadastrado no portal
  Eu quero realizar login informando e-mail e senha
  Para que eu possa acessar minhas contas bancárias com segurança

  Background:
    Given que a base de dados possui um usuário "joao@exemplo.com" com senha "SenhaForte123!"

  @happy-path @smoke
  Scenario: Login realizado com credenciais válidas
    Given que o usuário está na tela de login
    When ele preenche o campo "email" com "joao@exemplo.com"
    And ele preenche o campo "senha" com "SenhaForte123!"
    And ele clica no botão "Entrar"
    Then o sistema deve redirecionar para a rota "/dashboard"
    And deve emitir um token JWT com expiração de 15 minutos
    And o nome "João" deve ser visível no cabeçalho

  @alternate-path
  Scenario: Bloqueio temporário após 3 tentativas inválidas consecutivas
    Given que o usuário errou a senha 2 vezes nas últimas 1 hora
    When ele preenche a senha incorretamente pela terceira vez
    And clica no botão "Entrar"
    Then o sistema deve bloquear a conta por 30 minutos
    And deve exibir a mensagem "Conta bloqueada temporariamente. Tente em 30 minutos."
    And um evento de segurança "USER_LOCKED" deve ser registrado no log de auditoria

  @edge-case @validation
  Scenario Outline: Validação de formato inválido de e-mail na borda
    Given que o usuário preenche o campo "email" com "<entrada>"
    When ele tenta submeter o formulário
    Then o sistema deve impedir o envio
    And deve exibir o alerta de validação "<mensagem>"

    Examples:
      | entrada         | mensagem                     |
      | semarroba.com   | Insira um e-mail válido.     |
      | @semusuario.com | Insira um e-mail válido.     |
      |                 | O campo e-mail é obrigatório.|
```

---

## 3. Diretrizes de Qualidade para Cenários BDD

1. **Foco no Comportamento, não em Detalhes de Implementação Frágeis:**
   - Evite: `When clica na div com classe css ".btn-x92-blue"`.
   - Prefira: `When clica no botão "Confirmar Pagamento"`.
2. **Independência e Isolamento:**
   - Cada cenário deve ser autônomo. O resultado do Cenário B nunca deve depender do Cenário A ter rodado antes.
3. **Regra dos Três Caminhos Obrigatórios:**
   Todo `REQ-XXX` complexo deve ter pelo menos:
   - 1 Cenário de **Caminho Feliz** (Happy Path)
   - 1 Cenário de **Caminho Alternativo** (Alternate Flow)
   - 1 Cenário de **Exceção / Erro de Validação** (Exception / Boundary)

---

## 4. O Cenário de Paridade (`PARITY.feature`)

Nos modos `existing` e `migration`, o objetivo é blindar o sistema legado contra quebras funcionais.

### Exemplo: Paridade de Migração COBOL → Go (Baseado no Case ATM)
```gherkin
# SPEC-PARITY-042
# LEGACY-MODULE: CONTA.CBL (linhas 150-210)
# TARGET: account_service.go
# CONFIDENCE: CONFIRMED
Feature: Paridade Operacional de Saque em Conta Corrente
  Garante que a reimplementação moderna em Go replica rigorosamente
  as regras de limite de cédulas e validação de saldo do legado COBOL.

  Scenario: Saque com saldo suficiente e valor múltiplo de 20
    Given que a conta possui saldo de R$ 500,00
    And o caixa eletrônico possui cédulas disponíveis de 20, 50 e 100
    When o cliente solicita um saque de R$ 140,00
    Then o sistema deve debitar exatamente R$ 140,00 da conta
    And o novo saldo registrado deve ser R$ 360,00
    And deve dispensar 1 cédula de 100 e 2 cédulas de 20
    And deve imprimir comprovante com timestamp no formato "DD/MM/YYYY HH:MM:SS"

  Scenario: Tentativa de saque com valor não divisível pelas cédulas disponíveis
    Given que a conta possui saldo de R$ 500,00
    When o cliente solicita um saque de R$ 75,00
    Then a operação deve ser rejeitada com código "ERR-CEDULA-INDISPONIVEL"
    And o saldo da conta deve permanecer inalterado em R$ 500,00
```
