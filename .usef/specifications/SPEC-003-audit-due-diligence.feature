# language: pt
# ==============================================================================
# SPEC-003: Due Diligence Técnica, Auditoria M&A e Scanner Anti-POG
# Rastreabilidade: REQ-003 -> DOMAIN-003 -> ARCH-001 -> ADR-001 -> TASK-003
# ==============================================================================

Funcionalidade: Auditoria M&A, Detecção de Gambiarras (POG) e Conformidade de Licenças
  Como um auditor técnico de M&A ou líder de engenharia
  Eu quero escanear automaticamente a base de código em busca de anti-padrões, segredos e licenças virais
  Para certificar que o software atinge o grau Enterprise Grade com pontuação 100/100

  Contexto:
    Dado que os scripts de auditoria em "pillars/audit/scripts/" estão com permissão de execução

  Cenário: Execução do Scanner Anti-POG com pontuação perfeita
    Dado um código que segue estritamente as boas práticas do USEF
    Quando eu executo o scanner anti-POG via "usef audit scan ."
    Então nenhuma ocorrência CRITICAL, HIGH, MEDIUM ou LOW deve ser detectada
    E a pontuação final (POG Score) deve ser exatamente 100/100
    E o veredito deve ser "Enterprise Grade — Aprovado para M&A"

  Cenário: Detecção de credenciais expostas pelo scanner de segredos
    Dado um arquivo contendo uma chave de API ou token hardcoded
    Quando o scanner "secret_leak_scan.sh" é executado sobre o diretório
    Então o scanner deve reportar a linha exata e o arquivo com a violação
    E o processo de auditoria deve falhar com código de saída diferente de 0

  Cenário: Auditoria de licenças de software livre (IP & Compliance)
    Dado um projeto com dependências sob licenças permissivas (MIT, Apache 2.0, BSD)
    Quando eu executo o auditor de licenças via "usef audit licenses ."
    Então a conformidade de propriedade intelectual deve ser aprovada com código de saída 0
    E a saída deve informar quantas dependências foram verificadas
    E uma dependência copyleft no mesmo projeto deve reprovar
