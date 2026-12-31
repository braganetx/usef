# Piloto completo do USEF — 2026-12-31

**Commit do USEF medido:** `c6facf5` (Tier 1, `usef v2.3.0`).
**Execução:** 4 braços (2×2) em pasta temporária de artefatos (`scratch/piloto-s6/`), executados pelo mesmo modelo (Gemini Hydrogen Medium) na mesma sessão.
**Amostra:** 2 softwares pequenos em Python (stdlib), 1 requisito por braço, 1 LLM. Resultados não permitem generalização estatística para projetos grandes ou equipes humanas.

## Cenários medidos
1. **Projeto novo (greenfield):** Parser, comparador e verificador de faixas SemVer 2.0.0 + CLI (`semver_tool.py`).
   - **1A (`novo-sem-usef`):** implementação direta + testes unitários + README.
   - **1B (`novo-com-usef`):** mesma funcionalidade sob `usef init`, artefatos de fase (`VIABILIDADE.md`, `REQ-001.md`, `SPEC-001.feature`, `THREAT_MODEL.md`, `ARCH.md`, `SPRINTS.md`, `traceability.json`, `reviews/REQ-001.md`), teste E2E em subprocesso, `usef gate --tier 1 --staged` e `usef audit full`.
2. **Projeto existente (brownfield):** Evolução de um ledger de despesas (`ledger.py`) corrigindo validação de entrada (`amount <= 0` / descrição vazia) e adicionando `--export-csv` com proteção contra formula injection.
   - **2A (`existente-sem-usef`):** correção + feature + testes unitários + README.
   - **2B (`existente-com-usef`):** mesma evolução sob `usef init`, artefatos de fase, teste E2E em subprocesso, `usef gate --tier 1 --staged` e `usef audit full`.

## Comparativo de sucesso, custo e retrabalho

| Métrica | 1A Novo sem USEF | 1B Novo com USEF | 2A Existente sem USEF | 2B Existente com USEF |
|---|---|---|---|---|
| **Sucesso funcional** | `5/5` testes (`0.004s`), exit 0 | `6/6` testes, gate `14/14` (`CONFIRMED`), audit `8/8` | `3/3` testes (`0.001s`), exit 0 | `4/4` testes, gate `14/14` (`CONFIRMED`), audit `8/8` |
| **Cobertura de QA adicional** | Sem E2E em subprocesso, sem BDD, sem modelo de ameaças | E2E em subprocesso + 2 cenários BDD + STRIDE/ASI01..10 + revisão | Sem E2E em subprocesso, sem BDD, sem modelo de ameaças | E2E em subprocesso + 2 cenários BDD + STRIDE/ASI01..10 + revisão |
| **Tempo de relógio (aprox.)** | ~14s (`14:24:02`–`14:24:16`) | ~2m24s (`14:24:20`–`14:26:44`) | ~25s (`14:27:06`–`14:27:31`) | ~42s (`14:27:35`–`14:28:17`) |
| **Tempo de máquina USEF** | `0s` | `init` `0.08s`; `gate` `0.44s–0.53s`; `audit full` `0.94s` | `0s` | `init` `0.08s`; `gate` `0.41s`; `audit full` `0.67s` |
| **Volume escrito (linhas)** | `177` (`122` código, `53` teste, `2` doc) | `314` (`122` código, `67` teste, `6` doc, `119` artefatos USEF) | `51` inserções / `5` remoções (`3` arquivos) | `229` totais (`57` código, `50` teste, `6` doc, `116` artefatos USEF) |
| **Retrabalho (rejeições do gate)** | `0` (sem gate) | `5` rodadas de correção no gate (`7/14` → `8/14` → `11/14` → `13/14` → `13/14` → `14/14`) | `0` (sem gate) | `1` rodada de correção no gate (`12/14` → `14/14`) |

## Observações medidas
1. **Custo de entrada vs. curva de aprendizado:** no primeiro uso (1B), o tempo foi ~10× maior que sem USEF (~2m24s vs ~14s) por causa de 5 rejeições de formato/schema (`traceability.json`, checkboxes em `REQ-001.md`, formato sem negrito em `VIABILIDADE.md`, sintaxe `arquivo#teste` no `THREAT_MODEL.md`, campo `tasks`). No segundo projeto (2B), já com o formato conhecido, o retrabalho caiu de 5 rodadas para 1 (apenas hashes de cenário e impressão digital após o primeiro `gate`) e o tempo extra caiu para +17s (~42s vs ~25s).
2. **Tempo de máquina baixo:** `usef init` (`0.08s`), `usef gate` (`0.41s–0.53s`) e `usef audit full` (`0.67s–0.94s`) não foram gargalo.
3. **Ganho de qualidade verificável:** os dois braços com USEF forçaram teste E2E real em subprocesso, matriz de ameaças STRIDE + OWASP Agentic Top 10 e rastreabilidade DO-178C (100% dos arquivos rastreados, 0 órfãos).
4. **Limites (`NOT_VERIFIABLE` / `GAP`):**
   - Custo em dólares/tokens de API não foi medido diretamente pela plataforma (`NOT_VERIFIABLE`); foi medido indiretamente por tempo de relógio, linhas escritas e rodadas de retrabalho.
   - Em 1B e 2B, a revisão separada teve o arquivo preenchido na mesma sessão (`NOT_VERIFIABLE` quanto à independência real do revisor, como já documentado no gate).
   - Em 1B, `usef gate` com caminho absoluto externo falhou ao buscar evidência relativa em `VIABILIDADE.md` (`evidência não encontrada: semver_tool.py`), exigindo uso de `NOT_VERIFIABLE` na linha de Viabilidade Técnica.
