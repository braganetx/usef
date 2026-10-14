---
description: "Executa a auditoria completa de Due Diligence técnica, varredura anti-POG, segredos, licenças OSS e matriz RTM para M&A."
globs: ["*"]
---

# /usef-audit — Auditoria Técnica M&A & Due Diligence

Quando o usuário invocar `/usef-audit [dir]`:

1. **Execução:**
   - Execute: `node <USEF_CLI_PATH> audit full [dir]`
   - Execute: `node <USEF_CLI_PATH> audit rtm [dir]`
2. **Critérios Avaliados:**
   - Detecção de 12 anti-padrões destrutivos (POG) via `pog_scanner.py`.
   - Varredura de credenciais, chaves e certificados expostos via `secret_leak_scan.sh`.
   - Conformidade de licenças de código aberto e contaminação de IP.
   - Commit & Environment Freeze com hash SHA-256 de lockfiles (SLSA Nível 2/3).
   - Matriz de Rastreabilidade Bidirecional formal (ISO/IEC/IEEE 29148).
3. **Protocolo Epistêmico:**
   - Classifique todos os achados sob o protocolo de 4 estados: `CONFIRMED`, `INFERRED`, `GAP`, `NOT_VERIFIABLE`.
