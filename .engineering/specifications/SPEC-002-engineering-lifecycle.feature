# language: pt
# ==============================================================================
# SPEC-002: Ciclo de Vida de Engenharia e Injeção Cirúrgica de Contexto
# Rastreabilidade: REQ-002 -> DOMAIN-002 -> ARCH-001 -> ADR-002 -> TASK-002
# ==============================================================================

Funcionalidade: Modos de Ciclo de Vida e Orçamento Cirúrgico de Contexto
  Como um agente autônomo de IA ou engenheiro de software
  Eu quero receber apenas o contexto estritamente necessário para cada fase
  Para evitar degradação de atenção (Lost in the Middle) e manter o código aderente aos princípios

  Contexto:
    Dado que a base de conhecimento ".engineering/" está instanciada
    E o arquivo "CONSTITUTION.md" contém os princípios invioláveis

  Cenário: Geração de contexto para fase de Produto
    Quando eu solicito o contexto para a fase "product" via comando "usef context product"
    Então o payload gerado deve conter a CONSTITUTION.md
    E o payload deve conter o FILTRO-MORTE-SUBITA.md e o SCORECARD-PRODUTO.md
    E o tamanho total do contexto não deve ultrapassar 4.000 tokens

  Cenário: Geração de contexto para fase de Planejamento Greenfield
    Quando eu solicito o contexto para o modo "greenfield" via comando "usef context plan greenfield"
    Então o payload gerado deve conter as diretrizes de AGENTS.md
    E o payload deve conter o workflow "WORKFLOW-GREENFIELD.md"
    E o tamanho total do contexto não deve ultrapassar 5.000 tokens

  Cenário: Geração de contexto atômico para implementação de Tarefa (Task)
    Quando eu solicito o contexto para a tarefa "Criar Auth JWT" via "usef context task"
    Então o payload gerado deve injetar as restrições anti-POG do Artigo XI
    E o payload deve exigir TDD conforme o Artigo VII da CONSTITUTION
    E o tamanho total do contexto deve ser mantido abaixo de 3.500 tokens

  Cenário: Transição formal da máquina de estados do artefato
    Dado um requisito em estado "PLANNED"
    Quando o código-fonte correspondente é implementado
    E a suíte de testes unitários automatizados é executada com 100% de sucesso
    Então o estado do artefato deve transicionar formalmente de "IMPLEMENTED" para "TESTED" e "VERIFIED"
