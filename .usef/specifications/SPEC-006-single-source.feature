# language: pt
# ==============================================================================
# SPEC-006: Fonte Única de Regras e Versão
# Rastreabilidade: REQ-006 -> TASK-006 -> TEST-007 (tests/integration/test_single_source.js)
# ==============================================================================

Funcionalidade: Regras e versão com uma só origem
  Como responsável por projetos que usam vários LLMs
  Eu quero que todos recebam as mesmas regras, na mesma versão
  Para que nenhum deles siga uma cópia velha ou alterada

  Cenário: Arquivo gerado editado à mão
    Dado um projeto inicializado com o USEF
    Quando eu altero o "CLAUDE.md" à mão e executo "usef update --check"
    Então o código de saída deve ser 1
    E o arquivo divergente deve ser citado sem ser alterado

  Cenário: Versão divergente
    Dado um projeto inicializado com o USEF
    Quando um arquivo gerado declara outra versão
    Então "usef compile --check" deve sair com 1

  Cenário: Atualização de arquivo alterado
    Dado um "CLAUDE.md" alterado à mão
    Quando eu executo "usef update"
    Então o arquivo volta ao texto da origem
    E o texto anterior fica em ".usef/backups/"

  Cenário: Tier preservado
    Dado um projeto compilado com "--tier 3"
    Quando eu executo "usef update"
    Então as regras continuam no Tier 3
