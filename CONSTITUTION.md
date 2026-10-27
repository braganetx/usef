# 🏛️ CONSTITUTION.md — Constituição de Engenharia USEF
## Princípios Invioláveis e Regras Não-Negociáveis para Agentes e Engenheiros

> **Versão:** 2.2.0  
> **Status:** Normativo / Mandatório  
> **Escopo:** Todo e qualquer projeto governado pelo **USEF (Universal Software Engineering Framework)**.  
> **Referência Científica:** Integrado com o modelo epistêmico de confiança e gaps do Reversa (Macedo & Costa, 2026 - arXiv:2605.18684v1). Princípio da Higiene de Sessão baseado em Liu et al. (Stanford/Berkeley, 2023) — *Lost in the Middle* — e pesquisas da Anthropic sobre degradação do Attention Budget em janelas de contexto longas.

---

## 1. Preâmbulo

Este documento estabelece a lei fundamental de engenharia para o desenvolvimento de software conduzido por humanos e agentes de inteligência artificial (LLMs). Qualquer plano, código, teste ou decisão que viole um princípio constitucional é considerado **nulo e inválido por definição**.

Nenhuma métrica de velocidade, pressão de prazo ou facilidade de geração por LLM sobrepõe-se a estes artigos.

---

## 2. Os Dez Artigos Fundamentais

### Artigo I — Princípio da Não-Ambiguidade
> **"Nenhum requisito ambíguo deve ser implementado sem registro formal de decisão."**
- É expressamente proibido a qualquer agente de IA assumir silenciosamente regras de negócio não especificadas.
- Toda suposição deve ser documentada como **Decisão Provisória** ou registrada formalmente como **GAP**, exigindo validação humana antes de atingir o estado de implementação.

### Artigo II — Princípio da Preservação de Comportamento e Análise de Impacto
> **"Nenhum comportamento existente deve ser modificado sem análise prévia de impacto e cenários de paridade."**
- Antes de alterar qualquer linha de código em sistemas existentes, deve-se gerar o *Specification Delta* e executar/documentar os cenários de paridade (`PARITY.feature`).
- O comportamento legado é a verdade operacional primária até que um requisito formal de negócio determine o contrário.

### Artigo III — Princípio da Racionalidade Arquitetural
> **"Nenhuma decisão estrutural relevante deve ser tomada sem um Architectural Decision Record (ADR)."**
- Alterações em padrões arquiteturais, topologia de dados, protocolos de comunicação ou fronteiras de módulos exigem um `ADR-XXX` aprovado.
- É vedada a introdução de frameworks ou bibliotecas sem justificação explícita de trade-offs.

### Artigo IV — Princípio da Engenharia Baseada em Evidências
> **"Nenhuma tarefa, requisito ou funcionalidade pode ser declarada concluída sem evidência verificável."**
- Afirmações narrativas de agentes ("o código está pronto", "a segurança está garantida") não têm valor de verdade.
- Um item só transita para `VERIFIED` mediante logs de testes automatizados (`PASS`), relatórios de análise estática (`SAST/DAST`), traces ou métricas computadas.

### Artigo V — Princípio da Integridade da Verificação
> **"É expressamente proibido remover, relaxar ou contornar testes para permitir aprovação de pipeline."**
- Falhas em suítes de teste denunciam quebras de regressão ou especificações desatualizadas.
- O teste só pode ser modificado se o requisito subjacente tiver mudado formalmente através do ciclo de evolução.

### Artigo VI — Princípio da Segurança e Privacidade por Design
> **"Nenhuma vulnerabilidade ou falha de conformidade pode ser ignorada sem registro formal de risco e exceção."**
- A conformidade com Zero-Trust, sanitização na borda, mascaramento de dados sensíveis e princípio do menor privilégio deve ser verificada em todas as camadas.
- Segredos de credenciais, chaves de API e PII (Informações Pessoais Identificáveis) nunca devem trafegar para prompts públicos ou repositórios desprotegidos.

### Artigo VII — Princípio da Parcimônia de Dependências
> **"Nenhuma dependência externa deve ser introduzida sem avaliação explícita de necessidade, licença e segurança."**
- Agentes devem priorizar bibliotecas padrão ou utilitários existentes antes de adicionar pacotes de terceiros.
- Toda nova dependência deve passar por auditoria de vulnerabilidades (`audit/cve`) e verificação de licença.

### Artigo VIII — Princípio da Rastreabilidade Bidirecional
> **"Todo artefato deve possuir rastreabilidade bidirecional contínua de ponta a ponta."**
- Todo teste e código deve apontar para um requisito (`REQ-XXX`) ou especificação (`SPEC-XXX`).
- Todo requisito deve apontar para seus testes de validação (`TEST-XXX`).
- Código órfão (sem requisito associado) ou requisito órfão (sem teste associado) é considerado defeito de especificação.

### Artigo IX — Princípio da Especificação como Fonte Única da Verdade
> **"O código é o runtime; a especificação versionada é a verdade do sistema."**
- Divergências entre o código e a especificação exigem reconciliação imediata: ou o código está com bug, ou a especificação está defasada.
- Agentes de IA operam como intérpretes e executores da especificação, nunca como autoridades isoladas.

### Artigo X — Princípio da Preservação e Evolução do Conhecimento
> **"Toda modificação no sistema deve atualizar imediatamente o Knowledge Base afetado em `.usef/`."**
- O débito de documentação é tratado com a mesma severidade que débito técnico no código.
- Nenhuma pull request ou tarefa é concluída sem atualizar os schemas, matrizes de rastreabilidade e relatórios correspondentes.

### Artigo XI — Princípio da Viabilidade Econômica e Anti-Thin Wrapper
> **"Nenhum software de IA deve ser construído sem validação prévia de unit economics e barreiras reais de defesa."**
- É proibido investir esforço de engenharia em soluções classificadas como "Thin Wrapper" vulneráveis à obsolescência imediata por lançamentos de Big Techs.
- O custo total de inferência (COGS de tokens e APIs de terceiros) deve garantir margem bruta projetada igual ou superior a 75%.
- Nenhuma automação de IA pode ser implementada sem a devida análise do fator humano (GMUD) e controle estrito de alucinações (Human-in-the-Loop em fluxos críticos).

### Artigo XII — Princípio da Integridade Operacional e Tolerância Zero a POG
> **"Nenhuma gambiarra técnica (POG) ou atalho destrutivo é admissível em código de produção."**
- É estritamente proibido o uso de `localStorage` para armazenamento de dados de negócio ou dados sensíveis.
- É proibido manter rotas de produção retornando dados mockados ou atores (`userId`/`tenantId`) hardcoded.
- Toda dívida técnica assumida conscientemente deve possuir ticket rastreável e prazo de remediação documentado.

### Artigo XIII — Princípio do Gate de Design Obrigatório e Anti-Clichê de IA
> **"Nenhum código de interface visual pode ser gerado sem aprovação prévia de mockup e validação anti-clichê."**
- É expressamente proibido a qualquer agente implementar código de UI (HTML, CSS, Tailwind, JSX) diretamente sem antes:
  1. Conduzir e documentar pesquisa de referências reais do nicho de mercado.
  2. Aplicar o checklist Anti-Clichê de IA (proibição de paletas ciano/índigo genéricas e templates descartáveis).
  3. Gerar mockup visual/interativo para validação do usuário solicitante.
  4. Obter e registrar a aprovação formal em `.usef/design/DESIGN-APPROVAL.md` com status `APROVADO`.

### Artigo XIV — Princípio da Responsividade Mobile-First Mandatória
> **"Toda interface deve ser concebida e codificada primeiramente para telas mobile."**
- O CSS base deve estruturar o layout para smartphones (viewport a partir de 375px) sem dependência de media queries.
- Telas maiores (tablets 768px, desktops 1024px e monitores 1280px+) devem ser implementadas como aprimoramento progressivo via `@media (min-width: ...)`. É vedado o uso de `@media (max-width: ...)` como arquitetura primária.

### Artigo XV — Princípio da Documentação Canônica e Integridade de Release
> **"Nenhum item de backlog é considerado 'Done' sem sua documentação canônica atualizada."**
- É mandatório que toda entrega inclua atualização do `README.md` canônico (8 seções), arquivo `.env.example`, conformidade de privacidade/LGPD e especificação OpenAPI/contrato de API para rotas novas ou modificadas.

### Artigo XVI — Princípio do Testing Trophy e Confiabilidade Moderna
> **"A estratégia de testes deve refletir a arquitetura Testing Trophy para máxima confiança e baixo acoplamento."**
- Em aplicações web modernas, a suíte deve priorizar testes de integração nas fronteiras de módulos e testes unitários de lógica de domínio puro.
- Testes ponta-a-ponta (E2E) devem ser restritos a jornadas de negócio críticas e implementar seletores acessíveis resistentes a flakiness.

---

## 3. Cláusula Pétrea Epistêmica (Modelo de Confiança e Quatro Estados IV&V)

Inspirado no framework científico Reversa e na metodologia IV&V da NASA, todo agente atuando sob o USEF é obrigado a categorizar suas declarações e avaliações em quatro estados epistêmicos estritos:

```text
               ┌─────────────────────────────────────────────────────────────┐
               │                     DECLARAÇÃO DO AGENTE                    │
               └──────────────────────────────┬──────────────────────────────┘
                                              │
         ┌──────────────────┬─────────────────┴─────────────────┬──────────────────┐
         ↓                  ↓                                   ↓                  ↓
  [ CONFIRMED ]      [ INFERRED ]                            [ GAP ]      [ NOT_VERIFIABLE ]
Evidência direta no Padrões recorrentes,              Incerteza/Lacuna     Impossibilidade de prova
código ou execução  nomes e contexto                  de Informação        (falta de ambiente/acesso)
(100% verificável)  (Probabilístico/Incerteza citada) (Ação requerida)     (Taxonomia IV&V)
```

1. **`CONFIRMED`:** A afirmação ou requisito tem respaldo factual direto: código auditável citado linha a linha, logs de execução real de teste (`PASS`) ou atestado determinístico de build.
2. **`INFERRED`:** A afirmação baseia-se em heurística, convenção de nomenclatura ou inferência contextual. **É mandatório registrar formalmente o grau de incerteza.**
3. **`GAP`:** A informação é ambígua, conflitante, não especificada ou perigosa para assumir.
   - **Gaps Críticos (`Critical`):** Bloqueiam a transição para implementação até resolução formal humana.
   - **Gaps Moderados (`Moderate`):** Exigem mitigação e registro de decisão provisória documentada.
   - **Gaps Cosméticos (`Cosmetic`):** Podem ser tratados como itens residuais em backlog.
4. **`NOT_VERIFIABLE`:** A verificação independente é impossibilitada por ausência de ambiente limpo, dependências proprietárias de terceiros sem sandbox, hardware específico ou credenciais externas indisponíveis.
   - **Regra de Ouro IV&V:** É terminantemente proibido converter um estado `NOT_VERIFIABLE` em "Aprovado" ou "Concluído". O relatório de auditoria deve registrar a cobertura ausente e o risco residual aceito.

### Artigo XVII — Princípio da Higiene de Sessão e Handoff Obrigatório
> **"É expressamente proibido ao agente acumular múltiplos ciclos de implementação no mesmo chat sem emitir um Handoff formal."**

Fundamentação científica (Liu et al., Stanford/Berkeley, 2023 — *Lost in the Middle*; Anthropic Research, 2024):
- Sessões prolongadas acumulam **Context Rot**: logs de erro, tentativas descartadas, histórico obsoleto e conversas informais que diluem o *attention budget* das camadas de atenção do Transformer.
- Mesmo modelos com janelas de 200k–1M tokens sofrem queda drástica na adesão a regras constitucionais após 30k–50k tokens de histórico conversacional.
- Uma sessão limpa a cada objetivo atômico devolve 100% da nitidez de atenção ao modelo.

**Leis derivadas:**
1. **Sprint Atômica Obrigatória (SRP — Single Responsibility Prompting):** Cada sessão de LLM deve ter exatamente **uma** tarefa verificável como objetivo. Pedir múltiplas implementações simultâneas viola este artigo.
2. **Externalização de Estado em Disco:** Nenhuma decisão arquitetural ou progresso deve residir apenas no histórico do chat. Todo estado deve ser persistido em `.usef/HANDOFF.md` antes de encerrar a sessão.
3. **Handoff Formal Mandatório:** Ao concluir uma tarefa atômica com testes passando (exit code 0), o agente é **obrigado** a:
   a. Atualizar `.usef/HANDOFF.md` com a evidência de conclusão e a próxima tarefa atômica.
   b. Emitir na última mensagem o bloco de handoff padrão (ver abaixo).
   c. **Não encorajar o usuário a continuar no mesmo chat** após a conclusão.
4. **Token Budget Cirúrgico:** Injetar no prompt apenas a fração de contexto estritamente necessária para a tarefa ativa (~2k–4k tokens). Injeção de documentação genérica além deste limite viola este artigo.

**Bloco de Handoff Padrão (emitir ao concluir tarefa atômica):**
```
═══════════════════════════════════════════════════════════════
🔄 USEF HANDOFF — TAREFA ATÔMICA CONCLUÍDA COM SUCESSO
═══════════════════════════════════════════════════════════════
Para manter máxima precisão e evitar Context Rot, ABRA UMA NOVA
SESSÃO/CHAT e execute o comando abaixo:

👉 Copie e cole na nova sessão:
---
/usef-forward .usef/HANDOFF.md
Execute a próxima tarefa atômica especificada no handoff, com TDD.
---
═══════════════════════════════════════════════════════════════
```

### Artigo XVIII — Princípio dos Guardrails Militares e Zero-Trust para Software Gerado por IA
> **"Todo software produzido por agentes de IA deve aderir aos padrões de auditoria de nível aeroespacial, governamental e de defesa."**

Para que o software construído sob o USEF seja aceito em auditorias bancárias, governamentais, aeroespaciais (FAA/EASA) e de defesa (DoD), são obrigatórios:

1. **Rastreabilidade Bidirecional Estrita (DO-178C Nível A / NASA IV&V):**
   - Cada linha de código deve rastrear até um Requisito (`REQ-XXX`) e um Teste automatizado com cobertura total de ramos (MC/DC).
   - Código sem rastreabilidade é classificado como **código morto** e reprovado na auditoria.

2. **Proteção contra Package Hallucination / Slopsquatting (NIST SP 800-218A):**
   - O agente NUNCA deve sugerir pacotes não verificados sem cruzar contra o lockfile oficial.
   - Toda nova dependência exige verificação de checksum SHA-256 e presença no lockfile hermético (`npm ci`, `poetry lock`).
   - O scanner `usef audit deps` deve ser executado antes de qualquer commit com nova dependência.

3. **SBOM Automático (SLSA Level 3/4 + CycloneDX/SPDX):**
   - Todo projeto USEF deve ser capaz de gerar um Software Bill of Materials via `usef audit sbom`.
   - O SBOM deve ser persistido em `.usef/reports/sbom.json`.

4. **Zero-Trust Runtime:**
   - O agente NUNCA executa com permissões de root.
   - NENHUMA chave secreta no código ou commits (nem histórico).
   - Segredos injetados via KMS/Vault ou variáveis de ambiente efêmeras.

5. **Conformidade NIST SP 800-218 (SSDF for AI/LLM):**
   - Exige governança formal: validação de proveniência de prompts, ausência de injeção de prompt indireta, separação estrita de ambientes e avaliação contínua de vulnerabilidades.

---

### Artigo XIX — Unificação Canônica em `.usef/` e Regra de Validação de Primeira Interação
> **"A pasta canônica única de governança e conhecimento em qualquer projeto é `.usef/`. É terminantemente proibido manter estruturas fragmentadas em múltiplas pastas ocultas."**

1. **Pasta Única Canônica:** Toda a base de engenharia (requisitos, BDDs, decisões, arquitetura, relatórios, rastreabilidade e contexto) reside exclusivamente sob `.usef/`. A pasta legada `.usef/` foi descontinuada e migrada.
2. **Mandato de Primeira Interação:** Na **primeira interação** de qualquer LLM ou agente autônomo com o projeto, o agente é constitucionalmente obrigado a:
   - Auditar a existência e integridade dos artefatos em `.usef/`.
   - Varrer o `README.md`, `docs/`, scripts locais e arquivos de configuração em busca de referências obsoletas a `.usef/`.
   - Atualizar imediatamente todas essas referências para `.usef/`.
   - Notificar o operador com o relatório de conformidade da unificação.
3. **Imutabilidade e Não-Regressão na Migração:** Toda migração deve ser estritamente aditiva e preservativa: nenhum requisito, cenário BDD ou relatório histórico pode ser sobrescrito ou apagado durante a transição.

---

### Artigo XX — Princípio da Resiliência Operacional, Quotas de Recursos e Defesa de Infraestrutura
> **"Nenhum serviço ou rotina de compilação pode ser executado sem confinamento estrito de recursos e proteção contra esgotamento da infraestrutura (Zero-OOM)."**

Para garantir que uma aplicação nunca cause instabilidade, congelamento de host ou colapso em servidores de produção (VPS, clusters ou bare metal), são regras mandatórias e invioláveis:

1. **Quotas Rígidas de Recursos (cgroups v2 & Container Limits):**
   - É expressamente proibido subir containers em ambiente de produção sem a declaração obrigatória de limites de CPU (`limits.cpus`) e memória RAM (`limits.memory`), além de reservas mínimas (`reservations.memory`).
   - Um vazamento de memória (*memory leak*) ou rajada de processamento em um microsserviço deve ser contido em seu próprio cgroup, impedindo o acionamento do OOM Killer do kernel contra serviços vitais (PostgreSQL, Redis, Traefik).

2. **Isolamento de Compilação e Fila Serializada (Zero-OOM Build Isolation):**
   - Em servidores de hospedagem e ambientes locais compartilhados, é terminantemente proibido disparar compilações simultâneas de múltiplos serviços sem serialização de fila (`max_concurrency: 1`).
   - Em ambientes de produção de alta maturidade, a compilação deve ser desacoplada da VPS (executada em CI/CD externo e distribuída via Container Registry privado), reservando a VPS exclusivamente para execução (`docker compose pull && docker compose up -d`).

3. **Governança de Heap de Runtime e Concorrência de Workers:**
   - Serviços Node.js executando sob cgroups devem ter a variável `NODE_OPTIONS="--max-old-space-size=X"` configurada para 70%–75% do teto de memória do container, garantindo a execução do Garbage Collector antes do abate pelo Docker.
   - Serviços Python (FastAPI/Uvicorn) devem ter o número de workers dimensionado estritamente à cota de CPU alocada (`workers = max(1, allocated_cpus)`), com limites de conexões simultâneas (`--limit-concurrency`) para prevenir saturação do event loop.

4. **Proteção de Armazenamento e Rotação de Logs (Log Quota Enforcement):**
   - Todo container deve obrigatoriamente possuir driver de log configurado com retenção máxima finita (`max-size: 10m`, `max-file: 3`). Logs desgovernados que esgotam o disco da VPS são classificados como falha crítica de segurança e integridade.

5. **Defesa de Borda, Balanceamento e Circuit Breakers (Reverse Proxy Protection):**
   - O tráfego de entrada deve transitar por proxy reverso com Load Balancing ativo, verificação periódica de integridade (`healthcheck`), limitação de taxa por IP (*Rate Limiting*) e Circuit Breakers para degradação graciosa em caso de sobrecarga.

---

## 4. Conformidade e Sanções

Qualquer saída gerada por uma LLM que desrespeite estes artigos deve ser rejeitada pelo validador automático (`tools/validator/`) ou pelo agente **Reviewer**, retroagindo o fluxo para a fase de correção de especificação.

Violações ao Artigo XVII (Higiene de Sessão) são registradas automaticamente pelo comando `usef handoff` e resultam na obrigação de reiniciar a sessão com estado limpo antes de prosseguir.

