# language: pt
# ==============================================================================
# SPEC-004: Utilitário de Linha de Comando USEF (CLI Engine)
# Rastreabilidade: REQ-004 -> DOMAIN-004 -> ARCH-001 -> ADR-002 -> TASK-004
# ==============================================================================

Funcionalidade: CLI Unificado e Interface de Linha de Comando (usef)
  Como um desenvolvedor ou agente de automação em pipeline CI/CD
  Eu quero invocar o comando "usef" com subcomandos estruturados
  Para inicializar bases de conhecimento, simular economics, rodar auditorias e injetar contexto

  Contexto:
    Dado que o binário "cli/bin/usef" é executável e possui dependências resolvidas

  Cenário: Exibição do menu principal de ajuda
    Quando eu executo "./cli/bin/usef --help"
    Então o terminal deve listar os comandos categorizados em Inicialização, Pilar 1, Pilar 2, Pilar 3 e Motor de Contexto
    E o código de saída (exit code) deve ser 0

  Cenário: Inicialização de novo projeto com a estrutura .engineering/
    Dado um diretório temporário vazio "/tmp/test-dogfood-init"
    Quando eu executo "./cli/bin/usef init /tmp/test-dogfood-init"
    Então o diretório "/tmp/test-dogfood-init/.engineering" deve ser criado
    E os arquivos "project.yaml" e "CONSTITUTION.md" devem estar presentes na pasta de destino
    E o subdiretório "requirements/" e "reports/" devem estar configurados
    E o código de saída deve ser 0

  Cenário: Execução do comando de simulação econômica via CLI
    Quando eu executo "./cli/bin/usef product economics --ticket 500 --modelo deepseek-v3"
    Então a saída deve conter a tabela com ticket de R$ 500.00
    E a margem bruta calculada deve ser apresentada
    E o código de saída deve ser 0

  Cenário: Tratamento de subcomando inválido ou inexistente
    Quando eu executo "./cli/bin/usef comando-inexistente"
    Então o CLI deve exibir uma mensagem clara de erro informando o comando desconhecido
    E o código de saída deve ser 1
