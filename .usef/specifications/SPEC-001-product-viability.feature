# language: pt
# ==============================================================================
# SPEC-001: Validação de Viabilidade de Produto e Token Economics
# Rastreabilidade: REQ-001 -> DOMAIN-001 -> ARCH-001 -> TASK-001
# ==============================================================================

Funcionalidade: Validação Eliminatória de Produto e Simulação Econômica de Tokens
  Como um fundador ou product manager operando sob o USEF
  Eu quero avaliar os filtros da morte súbita e simular custos de tokens com alta precisão
  Para garantir que a solução é economicamente viável antes de alocar esforço de engenharia

  Contexto:
    Dado que o framework USEF está inicializado no projeto
    E o simulador de unit economics está disponível em "pillars/product/simulador_unit_economics.py"

  Cenário: Simulação bem-sucedida de Unit Economics com margem bruta viável
    Quando eu executo a simulação econômica com ticket de R$ 350.00 e modelo "deepseek-v3"
    Então o custo de tokens por cliente deve ser calculado em menos de R$ 5.00 por mês
    E a margem bruta calculada deve ser superior a 75%
    E o diagnóstico deve ser classificado como "VIÁVEL (Margem >= 75%)"
    E o número de clientes para break-even operacional deve ser menor que 10

  Cenário: Simulação de produto inviável por custo excessivo de modelo de ponta
    Quando eu executo a simulação econômica com ticket de R$ 50.00, modelo "deepseek-r1", 40 conversas por dia e sem cache
    Então a margem bruta resultante deve ser inferior a 50%
    E o diagnóstico deve ser classificado como "INVIÁVEL / ALTO RISCO (Margem < 75%)"

  Cenário: Avaliação dos 4 Filtros da Morte Súbita
    Dado uma ideia com os 4 filtros (Dor Real, Disposição a Pagar, Viabilidade Técnica, Defensabilidade) como CONFIRMED
    E cada filtro cita um trecho que existe na fonte
    Quando eu executo "usef product eval" com o ticket informado
    Então o veredito deve ser "GO" e o código de saída deve ser 0
    E com um dos filtros sem fonte o veredito não deve ser "GO"
