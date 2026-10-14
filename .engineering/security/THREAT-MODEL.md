# 🔒 THREAT-MODEL.md — Modelagem de Ameaças STRIDE do USEF
## Análise Formal de Riscos, Superfície de Ataque e Controles de Segurança

> **ID da Ameaça:** `SEC-001`  
> **Status:** `VERIFIED`  
> **Classificação Epistêmica:** `[CONFIRMED]`  
> **Metodologia:** Microsoft STRIDE / OWASP SAMM  

---

## 1. Superfície de Ataque do Framework e CLI

A superfície de ataque do USEF compreende:
1. **Linha de Comando e Argumentos do CLI (`usef`):** Entradas fornecidas por humanos ou scripts externos (ex: caminhos de arquivo, flags numéricas, nomes de tarefas).
2. **Execução de Subprocessos Locais:** Chamada de interpretadores (`python3`, `bash`) para execução de scanners e simuladores.
3. **Injeção de Contexto em LLMs:** Geração de texto consumido diretamente por modelos de linguagem generativos.
4. **Manipulação do Sistema de Arquivos:** Leitura e escrita de manifestos e templates em `.engineering/`.

---

## 2. Matriz de Ameaças STRIDE e Controles Mitigatórios

| Categoria STRIDE | Ameaça Potencial | Vetor de Ataque | Controle Mitigatório Implementado (USEF) |
|---|---|---|---|
| **Spoofing** (Falsificação) | Impersonação de manifesto do projeto | Substituição maliciosa do `project.yaml` | Validação de integridade do manifesto e validação de schema JSON Draft-07. |
| **Tampering** (Adulteração) | Modificação arbitrária da base `.engineering/` | Injeção de regras frouxas ou remoção de artigos constitucionais | `CONSTITUTION.md` com artigos invioláveis; arquivos versionados no Git com commit assinado. |
| **Repudiation** (Repúdio) | Negação de autoria em decisões de arquitetura | Criação de ADRs sem registro de data ou decisores | Identificadores imutáveis (`ADR-XXX`) e histórico auditável no Git. |
| **Information Disclosure** (Vazamento) | Exposição de chaves de API e segredos nos relatórios | Commits com `.env` ou chaves privadas na pasta do projeto | `secret_leak_scan.sh` com 25+ padrões regex executado no quality gate de auditoria. |
| **Denial of Service** (Negação de Serviço) | Saturação de contexto e estol de tokens em LLMs | Injeção de prompts gigantescos levando ao efeito *Lost in the Middle* | Motor cirúrgico `Context-on-Demand` com orçamento estrito de tokens ($\le 5.000$ tokens). |
| **Elevation of Privilege** (Elevação de Privilégio) | *Command Injection* via argumentos do CLI | Passagem de caracteres especiais (`;`, `&&`, `|`) em parâmetros de caminho | Sanitização rigorosa de argumentos em `cli/commands/` e uso de arrays de argumentos em `spawn/execFile` quando aplicável. |

---

## 3. Diretrizes de Hardening para Ambientes Produtivos

1. **Execução com Privilégios Mínimos:** O CLI `usef` **nunca** deve requerer `sudo` ou privilégios de superusuário para operar.
2. **Isolamento de Scripts:** Os scripts em `pillars/audit/scripts/` e `pillars/product/` não realizam conexões de rede não solicitadas e não transmitem dados locais para servidores externos.
3. **Auditoria de Licenças:** O script `license_audit.py` garante que bibliotecas de terceiros com licenças virais ou desconhecidas sejam barradas antes do empacotamento de produção.
