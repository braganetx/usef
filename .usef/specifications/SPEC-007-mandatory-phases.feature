# language: pt
# ==============================================================================
# SPEC-007: Fases Obrigatórias
# Rastreabilidade: REQ-007 -> TASK-007 -> TEST-008 (tests/integration/test_phases.js)
# ==============================================================================

Funcionalidade: Fases obrigatórias no hook e no CI
  Como responsável por projetos escritos com LLMs
  Eu quero que nenhum código entre com fase pulada
  Para que a engenharia de software seja seguida do começo ao fim

  Cenário: Fase pulada no commit
    Dado um requisito sem análise de viabilidade
    Quando eu faço commit do código dele
    Então o hook bloqueia e cita a fase "viabilidade"

  Cenário: Hook ignorado com --no-verify
    Dado um commit com fase pulada feito com "--no-verify"
    Quando o CI executa "usef gate . --base REF"
    Então a verificação reprova com a mesma mensagem do hook

  Cenário: Pasta de trabalho diferente do commit
    Dado código quebrado no índice do Git e corrigido só na pasta
    Quando eu faço commit
    Então o commit é bloqueado

  Cenário: Entrega sem documentação
    Dado código com todas as outras fases cumpridas
    Quando ele chega ao ramo principal sem documento que cite o requisito
    Então a entrega é bloqueada

  Cenário: Trecho de viabilidade inventado
    Dado um filtro que cita um trecho ausente da fonte
    Quando o gate é executado
    Então a fase "viabilidade" não é aceita

  Cenário: Teste que não prova o código
    Dado um teste que passa mesmo sem o código novo
    Quando o gate é executado
    Então o resultado é GAP nos Tiers 1 e 2 e bloqueio no Tier 3
    E o "MRP Final" não é CONFIRMED

  Cenário: Código errado com teste enfraquecido
    Dado um código errado e um teste alterado para aceitá-lo
    Quando o gate é executado no Tier 1
    Então o "MRP Final" é GAP e o gate avisa para não declarar pronto

  Cenário: Requisito sem evidência
    Dado um requisito com código e sem teste em "evidence_links"
    Quando o commit altera o código dele
    Então o gate bloqueia, como o "audit full"

  Cenário: Cenário cumprido
    Dado um cenário cujo teste tem o mesmo título, rodou e passou
    E a matriz guarda a impressão digital dos passos atuais
    Quando o gate e o "audit full" são executados
    Então os dois aprovam os cenários

  Cenário: Cenário quebrado
    Dado um cenário sem teste de mesmo título, ou com esse teste vermelho ou pulado
    Quando o commit altera o código do requisito
    Então o gate bloqueia, como o "audit full"
    E o "MRP Final" não é CONFIRMED

  Cenário: Texto do cenário alterado
    Dado um cenário ligado a um teste aprovado
    Quando o commit muda ou apaga só a especificação
    Então o gate bloqueia até a ligação ser revista

  Cenário: Cenário quebrado fora do commit
    Dado um cenário quebrado de um requisito que o commit não toca
    Quando o gate é executado
    Então o resultado é GAP e o "MRP Final" não é CONFIRMED
    E o "audit full" reprova

  Cenário: E2E cumprido
    Dado um requisito que cita em "e2e" um teste, como "arquivo#nome do teste"
    E esse teste rodou e passou no script "test" ou no "test:e2e"
    Quando o gate e o "audit full" são executados
    Então os dois aprovam o E2E

  Cenário: E2E quebrado
    Dado um requisito com código e sem E2E, ou com E2E inexistente, não executado, pulado ou vermelho
    Quando o commit altera o código do requisito
    Então o gate bloqueia, como o "audit full"
    E o "MRP Final" não é CONFIRMED

  Cenário: Só o teste E2E alterado
    Dado um E2E citado, executado e aprovado
    Quando o commit quebra ou apaga só o arquivo desse teste
    Então o gate bloqueia

  Cenário: E2E quebrado fora do commit
    Dado um requisito sem E2E que o commit não toca
    Quando o gate é executado
    Então o resultado é GAP e o "MRP Final" não é CONFIRMED
    E o "audit full" reprova

  Cenário: Modelo de ameaças completo
    Dado um requisito que cita em "security" um modelo com os 6 riscos STRIDE e os 10 do OWASP Agentic
    E cada controle cita um teste que rodou e passou, ou a linha diz por que o risco não se aplica
    Quando o gate e o "audit full" são executados
    Então os dois aprovam o modelo de ameaças

  Cenário: Modelo de ameaças quebrado
    Dado um requisito com código e sem modelo, com risco faltando, linha não preenchida ou teste que não passou
    Quando o commit altera o código do requisito
    Então o gate bloqueia, como o "audit full"
    E o "MRP Final" não é CONFIRMED

  Cenário: Risco aceito pelo usuário
    Dado um risco sem teste, com a decisão do usuário e o motivo na linha
    Quando o gate e o "audit full" são executados
    Então os dois aprovam e mostram qual risco foi aceito

  Cenário: Só o modelo de ameaças alterado
    Dado um modelo de ameaças completo
    Quando o commit quebra ou apaga só o modelo
    Então o gate bloqueia

  Cenário: Modelo de ameaças quebrado fora do commit
    Dado um modelo quebrado de um requisito que o commit não toca
    Quando o gate é executado
    Então o resultado é GAP e o "MRP Final" não é CONFIRMED
    E o "audit full" reprova

  Cenário: Revisão registrada
    Dado um requisito que cita em "review" uma revisão aprovada por outra sessão ou por uma pessoa
    E a revisão aponta o que foi conferido e traz a impressão digital do código e dos testes atuais
    Quando o gate e o "audit full" são executados
    Então os dois aprovam a revisão e declaram que a identidade do revisor é NOT_VERIFIABLE

  Cenário: Revisão ausente ou inválida
    Dado um requisito com código e sem revisão, ou com revisão incompleta, não aprovada ou feita pelo próprio autor
    Quando o commit altera o código do requisito
    Então o gate bloqueia, como o "audit full"
    E o "MRP Final" não é CONFIRMED

  Cenário: Código ou teste alterado depois da revisão
    Dado uma revisão aprovada
    Quando o commit altera o código, um teste ou um E2E do requisito
    Então o gate bloqueia até a revisão ser refeita

  Cenário: Só a revisão alterada
    Dado uma revisão aprovada
    Quando o commit muda o veredito ou apaga só a revisão
    Então o gate bloqueia

  Cenário: Revisão ausente fora do commit
    Dado um requisito sem revisão que o commit não toca
    Quando o gate é executado
    Então o resultado é GAP e o "MRP Final" não é CONFIRMED
    E o "audit full" reprova
