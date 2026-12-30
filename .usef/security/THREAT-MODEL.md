# 🔒 THREAT-MODEL.md — Modelagem de Ameaças do USEF
## Análise Formal de Riscos, Superfície de Ataque e Controles de Segurança

> **ID da Ameaça:** `SEC-001`  
> **Status:** `VERIFIED`  
> **Classificação Epistêmica:** `[CONFIRMED]`  
> **Metodologia:** Microsoft STRIDE / OWASP Top 10 for Agentic Applications 2026  

---

## 1. Superfície de Ataque do Framework e CLI

A superfície de ataque do USEF compreende:
1. **Linha de Comando e Argumentos do CLI (`usef`):** Entradas fornecidas por humanos ou scripts externos (ex: caminhos de arquivo, flags numéricas, nomes de tarefas).
2. **Execução de Subprocessos Locais:** Chamada de interpretadores (`python3`, `bash`) para execução de scanners e simuladores.
3. **Injeção de Contexto em LLMs:** Geração de texto consumido diretamente por modelos de linguagem generativos.
4. **Manipulação do Sistema de Arquivos:** Leitura e escrita de manifestos e templates em `.usef/`.

---

## 2. Riscos e Controles (STRIDE e OWASP Agentic)

O `usef gate` e o `usef audit full` leem esta tabela; o formato está em `templates/threat-model/THREAT-MODEL.md`. ASI01 a ASI10 vêm do [OWASP Top 10 for Agentic Applications 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/). O teste citado prova o controle descrito na linha; que ele cobre toda a ameaça é `NOT_VERIFIABLE`.

| Risco | Ameaça | Controle | Prova |
|---|---|---|---|
| Spoofing | A LLM registra em nome do usuário uma decisão que ele não tomou | Nenhum controle automático; o usuário revisa o commit | Risco aceito pelo usuário: decisão de 2026-12-28; vale até a Sprint 4 (evidência assinada) |
| Tampering | Regras geradas para as LLMs editadas à mão ou apagadas | `usef compile --check` e `usef update --check` reprovam arquivo diferente da fonte única | `tests/integration/test_single_source.js#Arquivo gerado editado à mão` |
| Repudiation | Requisito declarado `VERIFIED` sem execução que o prove | `audit rtm --verify` executa o comando da evidência e rebaixa para `GAP` | `tests/integration/test_honest_gates.js#VERIFIED sem evidência ou com zero testes vira GAP` |
| Information Disclosure | Segredo gravado em arquivo do projeto ou repetido no relatório | `audit secrets` reprova padrões conhecidos de segredo e não imprime o valor de chaves e tokens | `tests/integration/test_honest_gates.js#segredo é achado em qualquer pasta, sem ser impresso` |
| Denial of Service | Contexto grande demais satura a LLM | `usef context task` gera menos de 3.500 tokens estimados | `tests/unit/test_context_engine.js#Geração de contexto atômico para implementação de Tarefa deve injetar restrições Anti-POG` |
| Elevation of Privilege | Comando injetado por nome de pasta ou argumento da CLI | Subprocessos recebem lista de argumentos, sem shell | `tests/integration/test_honest_gates.js#Nome de pasta hostil` |
| ASI01 — Agent Goal Hijack | Skill adulterada muda o objetivo do agente | `usef update --check` reprova skill diferente da original | `tests/integration/test_single_source.js#skill editada à mão é reprovada` |
| ASI01 — Agent Goal Hijack | Instrução maliciosa em conteúdo que a LLM lê desvia o objetivo dela | Nenhum no USEF; depende da ferramenta de LLM usada | Risco aceito pelo usuário: decisão de 2026-12-28; o USEF não controla o que a LLM lê |
| ASI02 — Tool Misuse and Exploitation | O agente usa `git commit --no-verify` para pular o hook | O CI executa a mesma verificação sobre os commits | `tests/integration/test_phases.js#Hook ignorado com --no-verify` |
| ASI03 — Identity and Privilege Abuse | O agente age com todas as permissões do usuário na máquina | Nenhum no USEF; depende das permissões da ferramenta de LLM | Risco aceito pelo usuário: decisão de 2026-12-28; o USEF não controla as permissões do ambiente |
| ASI04 — Agentic Supply Chain Vulnerabilities | A LLM inclui pacote inventado ou sem integridade registrada | `audit deps` exige o pacote no lockfile com integridade | `tests/integration/test_honest_gates.js#Dependência inventada` |
| ASI05 — Unexpected Code Execution (RCE) | Comando arbitrário escrito na matriz é executado pela auditoria | `audit rtm --verify` só executa comandos permitidos, sem shell | `tests/integration/test_honest_gates.js#comando arbitrário do JSON não é executado` |
| ASI05 — Unexpected Code Execution (RCE) | O `gate` executa a suíte do projeto, que é código arbitrário, com as permissões do usuário | Nenhum isolamento; usar só em projeto confiável | Risco aceito pelo usuário: decisão de 2026-12-28; executar a suíte é necessário para provar os testes |
| ASI06 — Memory & Context Poisoning | Fato inventado entra na análise de viabilidade e orienta as próximas sessões | O trecho citado precisa existir na fonte versionada | `tests/integration/test_phases.js#Trecho de viabilidade inventado` |
| ASI06 — Memory & Context Poisoning | `HANDOFF.md` adulterado leva contexto falso à próxima sessão | Nenhum controle automático; o usuário revisa o commit | Risco aceito pelo usuário: decisão de 2026-12-28; vale até a Sprint 4 (handoff alterado passa a ser recusado) |
| ASI07 — Insecure Inter-Agent Communication | — | — | Não se aplica: o USEF não troca mensagens entre agentes em execução; a passagem por `HANDOFF.md` está em ASI06 |
| ASI08 — Cascading Failures | Erro em uma fase segue para as seguintes | O `gate` bloqueia código com fase anterior não cumprida | `tests/integration/test_phases.js#Fase pulada no commit` |
| ASI09 — Human-Agent Trust Exploitation | A LLM enfraquece o teste e declara pronto um código errado | `MRP Final` vira `GAP` quando nenhum teste prova o código | `tests/integration/test_phases.js#Código errado com teste enfraquecido` |
| ASI09 — Human-Agent Trust Exploitation | Código muda depois de aprovado na revisão e entra com a aprovação antiga | A revisão registra a impressão digital do código e dos testes, e o `gate` a recalcula | `tests/integration/test_phases.js#Código ou teste alterado depois da revisão` |
| ASI10 — Rogue Agents | O agente escreve código que ninguém pediu | O `gate` bloqueia código que não pertence a um requisito | `tests/integration/test_phases.js#código sem requisito é bloqueado e nada é gravado` |

---

## 3. Diretrizes de Hardening para Ambientes Produtivos

1. **Execução com Privilégios Mínimos:** O CLI `usef` **nunca** deve requerer `sudo` ou privilégios de superusuário para operar.
2. **Isolamento de Scripts:** Os scripts em `pillars/audit/scripts/` e `pillars/product/` não realizam conexões de rede não solicitadas e não transmitem dados locais para servidores externos.
3. **Auditoria de Licenças:** O script `license_audit.py` garante que bibliotecas de terceiros com licenças virais ou desconhecidas sejam barradas antes do empacotamento de produção.
