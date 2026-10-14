# SPEC-XXX
# REQ: REQ-XXX
# DOMAIN: DOMAIN-XXX
# CONFIDENCE: CONFIRMED
# TYPE: FEATURE
Feature: [Nome da Funcionalidade / Comportamento]
  Como um [tipo de usuário / persona / ator do sistema]
  Eu quero [executar determinada ação ou operação]
  Para que [eu alcance um benefício ou valor de negócio específico]

  Background:
    Given que [precondição compartilhada por todos os cenários deste arquivo]

  @happy-path @smoke
  Scenario: [Caminho Feliz - Execução bem-sucedida do fluxo principal]
    Given que [estado inicial do sistema]
    When o usuário executa [ação primária com parâmetros válidos]
    Then o sistema deve [retornar resultado observável de sucesso]
    And o estado interno deve ser persistido como [valor esperado]
    And deve disparar o evento de domínio "[NomeDoEvento]"

  @alternate-path
  Scenario: [Caminho Alternativo - Variação válida de fluxo]
    Given que [condição secundária válida]
    When o usuário seleciona [opção alternativa]
    Then o sistema deve processar por [via secundária]
    And apresentar [resultado adaptado]

  @edge-case @validation
  Scenario Outline: [Exceções e Validação de Limites de Borda]
    Given que o usuário fornece "<campo>" com valor "<valor_invalido>"
    When a solicitação é processada
    Then a operação deve ser rejeitada com código "<codigo_erro>"
    And a mensagem exibida deve ser "<mensagem_esperada>"

    Examples:
      | campo    | valor_invalido | codigo_erro    | mensagem_esperada                 |
      | valor    | -10.00         | VAL_VALOR_NEG  | O valor deve ser positivo.        |
      | email    | usuario@@dom   | VAL_EMAIL_FMT  | Formato de e-mail inválido.       |
      | limite   | 999999999      | VAL_LIM_EXCED  | O valor excede o limite permitido.|
