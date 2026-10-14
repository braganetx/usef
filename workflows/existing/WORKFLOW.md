# 🟡 WORKFLOW: Existing (Reverse Documentation Engineering & Code Forward)
## Protocolo Científico de Recuperação de Legado e Fechamento em Ciclo Fechado

> **Modo:** `EXISTING`  
> **Gatilho:** Código existente, legado sem especificações, ou sistema opaco em produção.  
> **Referência Científica:** Pipeline Reversa (Macedo & Costa, 2026 - arXiv:2605.18684v1).  
> **Objetivo:** Transformar código opaco em especificações operacionais auditadas com modelo de confiança e alimentar o ciclo de evolução contínua (Code Forward).

---

## 1. Diagrama de Fluxo (Closed Loop)

```text
REPOSITÓRIO LEGADO
       │
       ▼
[ 1. RECONNAISSANCE ] ──► Inventário, stacks, entry points (Scout)
       │
       ▼
[ 2. EXCAVATION ]     ──► Queries SQL, regras implícitas, módulos (Archaeologist)
       │
       ▼
[ 3. RECONSTRUCTION ] ──► Síntese de domínio e arquitetura real (Detective & Architect)
       │
       ▼
[ 4. CURRENT SPEC ]   ──► Especificações operacionais unitárias com evidência (Writer)
       │
       ▼
[ 5. AUDIT & REVIEW ] ──► Classificação CONFIRMED/INFERRED/GAP + Índice (Reviewer)
       │
       ▼
[ 6. CODE FORWARD ]   ──► Transição para o ciclo contínuo de evolução e modernização
```

---

## 2. Passo a Passo Sequencial de Execução

### Passo 1: Reconhecimento da Superfície (Reconnaissance)
*   **Agente:** `agents/discovery/AGENT.md` (Scout)
*   **Ação:**
    1. Criar `.engineering/` no repositório.
    2. Realizar inventário de arquivos de código, configurações, arquivos `.sql` e dependências.
    3. Identificar pontos de entrada (Entry Points, rotas HTTP, comandos CLI, batch jobs).
    4. Gerar `.engineering/discovery/LEGACY-INVENTORY.md`.

### Passo 2: Escavação Técnica de Regras Implícitas (Excavation)
*   **Agente:** `agents/domain/AGENT.md` (Archaeologist)
*   **Ação:**
    1. Analisar os arquivos de negócio módulo por módulo.
    2. Extrair esquemas de banco de dados implícitos e regras de validação codificadas diretamente em controllers ou procedures.
    3. Citar o arquivo e número de linhas para cada comportamento identificado.

### Passo 3: Reconstrução de Domínio e Arquitetura (Reconstruction)
*   **Agentes:** `agents/requirements/AGENT.md` (Detective) e `agents/architecture/AGENT.md` (Architect)
*   **Ação:**
    1. Reconstruir a Linguagem Ubíqua real praticada pelo código em `.engineering/domain/DOMAIN.md`.
    2. Identificar a arquitetura "como ela é" (As-Is Architecture) em `.engineering/architecture/CURRENT-ARCH.md`.
    3. Mapear dívidas técnicas estruturais e acoplamentos fortes.

### Passo 4: Redação da Especificação Operacional (Current Specification)
*   **Agente:** `agents/documentation/AGENT.md` (Writer)
*   **Ação:**
    1. Redigir `.engineering/specifications/CURRENT-SPEC.md`.
    2. Para cada módulo ou caso de uso, produzir cenários de preservação em `.engineering/specifications/PARITY-XXX.feature`.
    3. Marcar explicitamente claims suportados por código com referências e omitir certezas onde houver ambiguidade.

### Passo 5: Auditoria Epistêmica de Confiança e Gaps (Audit & Review)
*   **Agente:** `agents/reviewer/AGENT.md` (Reviewer)
*   **Ação:**
    1. Reler o código original para validar claims frágeis.
    2. Classificar 100% das afirmações como `[CONFIRMED]`, `[INFERRED]` ou `[GAP]`.
    3. Calcular o Índice de Confiança Interno (Meta: $\ge 90\%$).
    4. Compilar `.engineering/reports/confidence-report.md`.
    5. Catalogar lacunas por severidade (`Critical`, `Moderate`, `Cosmetic`, `Out of Scope`) em `.engineering/reports/gaps.md`.
    6. Formular dúvidas para os mantenedores humanos em `.engineering/reports/questions.md`.

### Passo 6: Fechamento em Ciclo Fechado (Transição Code Forward)
*   **Ação:**
    1. Com a `CURRENT-SPEC.md` homologada e os gaps críticos resolvidos, o repositório deixa de ser um "legado opaco".
    2. O projeto torna-se governado pelo USEF. Qualquer nova modificação funcional segue agora o **Modo EVOLUTION** (`workflows/evolution/WORKFLOW.md`), reutilizando o conhecimento extraído sem risco de regressão.

---

## ⚠️ ADENDO v2.0.0 — Gate de Design para Adições de Interface

Toda nova tela ou componente visual em projetos existentes:
1. Requer pesquisa de referências (mínimo 15 minutos de pesquisa real)
2. Requer mockup antes de implementação
3. Requer aprovação registrada em `.engineering/design/DESIGN-APPROVAL.md`
