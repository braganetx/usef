# SPEC-PARITY-XXX
# REQ: REQ-XXX
# LEGACY-SOURCE: [Caminho do arquivo legado e linhas, ex: src/legacy/payroll.cbl#L120-L180]
# TARGET-MODULE: [Caminho do novo módulo equivalente, ex: src/core/payroll_service.go]
# CONFIDENCE: CONFIRMED
# TYPE: PARITY
Feature: Paridade Operacional de [Nome do Módulo ou Fluxo Legado]
  Garante que a nova implementação na tecnologia de destino
  reproduz com fidelidade estrita o comportamento e as regras
  observadas no sistema original, sem introduzir desvios funcionais.

  Background:
    Given que os dados de teste replicam o estado de banco legado para o registro "[ID_REGISTRO]"

  @parity @regression
  Scenario: Equivalência exata em cálculo ou processamento central
    Given que a entrada legada possui os seguintes parâmetros:
      | campo         | valor        |
      | parametro_a   | 100          |
      | parametro_b   | 25.50        |
    When o novo módulo processa a entrada
    Then o resultado computado deve ser rigorosamente igual a "[VALOR_ORIGINAL_COMPROVADO]"
    And as regras de arredondamento monetário devem seguir a norma legada "[REGRA_ARREDONDAMENTO]"
    And nenhum efeito colateral não-previsto deve ocorrer

  @parity @boundary
  Scenario: Preservação de tratamento de caso de borda do legado
    Given que a entrada ativa a condição de borda histórica "[CONDICAO_ESPECIAL]"
    When o novo módulo processa a requisição
    Then o comportamento deve emitir o código de retorno legado "[CODIGO_STATUS]"
    And a mensagem correspondente deve ser "[MENSAGEM_LEGADA]"
