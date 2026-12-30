# language: pt
# ==============================================================================
# SPEC-005: Portões Honestos (Fail-Closed)
# Rastreabilidade: REQ-005 -> TASK-005 -> TEST-006 (tests/integration/test_honest_gates.js)
# ==============================================================================

Funcionalidade: Portões que só aprovam o que foi verificado
  Como responsável pela qualidade de um projeto
  Eu quero que cada portão reprove quando falha ou quando não consegue verificar
  Para que uma aprovação do USEF tenha valor de evidência

  Cenário: Commit com teste falhando
    Dado um projeto com o hook do USEF instalado e um teste que falha
    Quando eu tento fazer um commit
    Então o commit deve ser recusado

  Cenário: Suíte de fachada
    Dado um projeto vazio com o script de teste "exit 0"
    Quando eu executo "usef gate"
    Então o resultado deve ser GAP
    E o código de saída deve ser diferente de 0

  Cenário: Requisito com teste inexistente
    Dado uma matriz RTM que aponta para um arquivo de teste que não existe
    Quando eu executo "usef audit rtm . --verify"
    Então o requisito deve ser rebaixado para GAP
    E o comando declarado na matriz não deve ser executado

  Cenário: Script de teste que descarta a falha
    Dado um projeto com o script de teste "node --test || true"
    Quando eu executo "usef gate", "usef audit test" ou "usef audit rtm . --verify"
    Então o código de saída deve ser diferente de 0

  Cenário: Matriz sem evidência
    Dado uma matriz RTM com um requisito INFERRED e sem evidência
    Quando eu executo "usef audit rtm . --verify"
    Então o código de saída deve ser diferente de 0
    E a confiança geral da matriz não deve ser CONFIRMED

  Cenário: Ecossistema não verificado
    Dado um projeto Go, Rust ou Java com dependências declaradas
    Quando eu executo "usef audit deps ."
    Então o resultado deve ser NOT_VERIFIABLE
    E o código de saída deve ser diferente de 0

  Cenário: CVE não consultado
    Dado um projeto com dependências cuja base de CVE não foi consultada
    Quando eu executo o script "audit_run.sh"
    Então o resultado deve ser NOT_VERIFIABLE
    E o código de saída deve ser diferente de 0

  Cenário: Regra .env ausente do .gitignore
    Dado um .gitignore que contém ".env.local" e não contém ".env"
    Quando eu executo "usef enforce ."
    Então o Git deve ignorar ".env"
    E o arquivo ".env.example" deve continuar versionável

  Cenário: Dependência inventada
    Dado um manifesto com um pacote ausente do lockfile
    Quando eu executo "usef audit deps ."
    Então o código de saída deve ser diferente de 0

  Cenário: Dependência copyleft
    Dado um projeto MIT com uma dependência AGPL-3.0
    Quando eu executo "usef audit licenses ."
    Então o código de saída deve ser diferente de 0

  Cenário: Nome de pasta hostil
    Dado um projeto em uma pasta cujo nome contém "$(comando)"
    Quando eu executo qualquer auditoria sobre ela
    Então o comando não deve ser executado

  Cenário: Ideia sem evidência
    Dado uma ideia sem fonte para os quatro filtros
    Quando eu executo "usef product eval"
    Então o veredicto não deve ser GO
