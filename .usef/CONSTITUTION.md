# 🏛️ CONSTITUTION.md — Constituição de Engenharia USEF
## Princípios Invioláveis e Regras Não-Negociáveis para Agentes e Engenheiros

> **Versão:** 1.0.0  
> **Status:** Normativo / Mandatório  
> **Escopo:** Todo e qualquer projeto governado pelo **USEF (Universal Software Engineering Framework)**.  
> **Referência Científica:** Integrado com o modelo epistêmico de confiança e gaps do Reversa (Macedo & Costa, 2026 - arXiv:2605.18684v1).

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
> **"Toda modificação no sistema deve atualizar imediatamente o Knowledge Base afetado em `.engineering/`."**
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

---

## 3. Cláusula Pétrea Epistêmica (Modelo de Confiança e Gaps)

Inspirado no framework científico Reversa, todo agente atuando sob o USEF é obrigado a categorizar suas declarações em três estados epistêmicos:

```text
               ┌──────────────────────────────────────────────┐
               │              DECLARAÇÃO DO AGENTE            │
               └──────────────────────┬───────────────────────┘
                                      │
            ┌─────────────────────────┼─────────────────────────┐
            ↓                         ↓                         ↓
     [ CONFIRMED ]             [ INFERRED ]                  [ GAP ]
  Evidência direta no       Padrões recorrentes,       Incerteza substancial,
  código ou artefatos        nomes e contexto           informação faltante
  (100% verificável)        (Probabilístico)           (Ação humana requerida)
```

1. **`CONFIRMED`:** A afirmação tem respaldo documental direto ou código auditável citado linha a linha.
2. **`INFERRED`:** A afirmação baseia-se em heurística, convenção de nomenclatura ou inferência contextual. **É obrigatório marcar o grau de incerteza.**
3. **`GAP`:** A informação é desconhecida, conflitante ou perigosa para assumir.
   - **Gaps Críticos (`Critical`):** Bloqueiam a transição para implementação até resolução formal.
   - **Gaps Moderados (`Moderate`):** Exigem mitigação documentada.
   - **Gaps Cosméticos (`Cosmetic`):** Podem ser tratados como itens residuais.

---

## 4. Conformidade e Sanções

Qualquer saída gerada por uma LLM que desrespeite estes artigos deve ser rejeitada pelo validador automático (`tools/validator/`) ou pelo agente **Reviewer**, retroagindo o fluxo para a fase de correção de especificação.
