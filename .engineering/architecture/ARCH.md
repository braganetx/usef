# 📐 ARCH.md — Arquitetura Hexagonal & Estrutura de Portas e Adaptadores do USEF
## Ports and Adapters Pattern (Hexagonal Architecture) do USEF OS

> **ID da Arquitetura:** `ARCH-001`  
> **Status:** `VERIFIED`  
> **Classificação Epistêmica:** `[CONFIRMED]`  
> **Padrão:** Hexagonal Architecture (Alistair Cockburn) + Clean Architecture + C4 Model  

---

## 1. Visão Geral da Arquitetura Hexagonal

O USEF é construído sobre o padrão **Ports and Adapters** (Arquitetura Hexagonal). A lógica central de governança, cálculo de viabilidade, regras de ciclo de vida e orçamentação de tokens é puramente desacoplada de interfaces de terminal, sistemas de arquivos operacionais ou APIs de modelos de linguagem.

```mermaid
graph TD
    subgraph Driving_Adapters ["Driving Adapters (Entrada / Primários)"]
        CLI_Console["Console CLI Adapter (cli/bin/usef)"]
        LLM_Agent["AI Coding Agent / Prompt Interface"]
        CI_Pipeline["CI/CD Runner (GitHub Actions / GitLab CI)"]
    end

    subgraph Driving_Ports ["Driving Ports (Portas de Entrada)"]
        Port_Cmd["CLICommandPort"]
        Port_Context["ContextInjectionPort"]
        Port_Audit["AuditOrchestrationPort"]
    end

    subgraph Application_Core ["Hexágono Central — Domínio & Aplicação"]
        subgraph Domain_Core ["Domínio Puro (USEF Core)"]
            EconomicsEngine["Token Economics & Break-even Engine"]
            FilterEvaluator["Lethal Filter Evaluator"]
            LifecycleManager["Lifecycle State Machine & Mode Selector"]
            TraceabilityGraph["Bidirectional Traceability Engine"]
            TokenBudgetCalculator["Token Budgeting & Context Pruning"]
        end
    end

    subgraph Driven_Ports ["Driven Ports (Portas de Saída)"]
        Port_FS["FileSystemPort"]
        Port_Subprocess["SubprocessExecutionPort"]
        Port_Report["AuditReportPort"]
    end

    subgraph Driven_Adapters ["Driven Adapters (Saída / Secundários)"]
        Adapter_NodeFS["Node.js Filesystem Adapter (fs/promises)"]
        Adapter_PythonRunner["Python Subprocess Runner (child_process)"]
        Adapter_ShellRunner["Bash Shell Runner (child_process)"]
        Adapter_JSONReport["JSON & Markdown Artifact Formatter"]
    end

    CLI_Console --> Port_Cmd
    LLM_Agent --> Port_Context
    CI_Pipeline --> Port_Audit

    Port_Cmd --> Domain_Core
    Port_Context --> Domain_Core
    Port_Audit --> Domain_Core

    Domain_Core --> Port_FS
    Domain_Core --> Port_Subprocess
    Domain_Core --> Port_Report

    Port_FS --> Adapter_NodeFS
    Port_Subprocess --> Adapter_PythonRunner
    Port_Subprocess --> Adapter_ShellRunner
    Port_Report --> Adapter_JSONReport
```

---

## 2. Especificação das Portas e Adaptadores

### 2.1. Driving Ports (Portas Primárias / de Entrada)
1. **`CLICommandPort`:**
   - Interface acionada pelo usuário ou agentes de terminal.
   - Métodos: `executeInit(targetPath)`, `executeProductEconomics(options)`, `executeDevPlan(mode)`, `executeAuditScan(targetPath)`.
2. **`ContextInjectionPort`:**
   - Interface cirúrgica de geração de contexto para LLMs.
   - Métodos: `buildContextPayload(phase, mode, taskName)`.
   - Invariante: O payload retornado nunca deve ultrapassar o limite rígido de tokens definido na tabela de orçamento (`TokenBudgetLimit`).
3. **`AuditOrchestrationPort`:**
   - Interface de execução de testes de conformidade M&A.
   - Métodos: `runAntiPOGScan(targetPath)`, `runLicenseAudit(targetPath)`, `runSecretScan(targetPath)`.

### 2.2. Driven Ports (Portas Secundárias / de Saída)
1. **`FileSystemPort`:**
   - Abstração de I/O para leitura e escrita na árvore do projeto e em `.engineering/`.
   - Métodos: `readFile(path)`, `writeFile(path, content)`, `directoryExists(path)`, `createDirectory(path)`.
2. **`SubprocessExecutionPort`:**
   - Abstração para disparar motores complementares (Python `simulador_unit_economics.py`, `pog_scanner.py`, `license_audit.py`, e scripts Bash).
   - Métodos: `runPythonScript(scriptPath, args)`, `runBashScript(scriptPath, args)`.
3. **`AuditReportPort`:**
   - Emissão de relatórios estruturados para humanos e máquinas.
   - Métodos: `renderMarkdownReport(data)`, `renderJsonSummary(data)`.

---

## 3. Diagrama de Componentes C4 (Container / Component Level)

```mermaid
C4Component
    title Diagrama de Componentes do USEF CLI

    Container_Boundary(b_cli, "USEF CLI (Node.js Modular Engine)") {
        Component(bin_usef, "CLI Entrypoint", "cli/bin/usef", "Recebe argv, roteia comandos e trata erros globais")
        Component(cmd_init, "Init Command Handler", "cli/commands/init.js", "Instancia árvore .engineering e manifestos iniciais")
        Component(cmd_product, "Product Command Handler", "cli/commands/product.js", "Invoca simuladores de viabilidade e unit economics")
        Component(cmd_dev, "Dev Command Handler", "cli/commands/dev.js", "Governa modos de ciclo de vida e paridade")
        Component(cmd_audit, "Audit Command Handler", "cli/commands/audit.js", "Dispara scanners de due diligence e agrega resultados")
        Component(cmd_context, "Context Command Handler", "cli/commands/context.js", "Monta payload cirúrgico de prompt para LLMs")
    }

    Container_Boundary(b_engines, "Engines Externas Especializadas") {
        Component(py_sim, "Unit Economics Simulator", "pillars/product/simulador_unit_economics.py", "Cálculo de tokens, RAG e break-even")
        Component(py_pog, "POG Scanner", "pillars/audit/scripts/pog_scanner.py", "Detecção estática de anti-padrões e gambiarras")
        Component(py_lic, "License Auditor", "pillars/audit/scripts/license_audit.py", "Auditoria de licenças OSS e contaminação viral")
        Component(sh_sec, "Secret Leak Scanner", "pillars/audit/scripts/secret_leak_scan.sh", "Varredura regex de tokens e chaves privadas")
    }

    Rel(bin_usef, cmd_init, "Roteia 'init'")
    Rel(bin_usef, cmd_product, "Roteia 'product'")
    Rel(bin_usef, cmd_dev, "Roteia 'dev'")
    Rel(bin_usef, cmd_audit, "Roteia 'audit'")
    Rel(bin_usef, cmd_context, "Roteia 'context'")

    Rel(cmd_product, py_sim, "Executa via child_process")
    Rel(cmd_audit, py_pog, "Executa via child_process")
    Rel(cmd_audit, py_lic, "Executa via child_process")
    Rel(cmd_audit, sh_sec, "Executa via child_process")
```

---

## 4. Diretrizes de Implementação e Desacoplamento

1. **Separação de Preocupações:** O binário `usef` não deve conter regras de negócio embutidas; ele apenas delega para os handlers de comando e orquestra a saída.
2. **Saída Dual (Humano / Agente):** Todos os adaptadores de auditoria e contexto devem suportar tanto saída formatada em Markdown com cores ANSI quanto saída determinística para agentes.
3. **Tratamento de Exceções:** Falhas em adaptadores acoplados (ex: ausência de interpretador Python ou permissão de arquivo) devem retornar erros tipados e códigos de saída (*exit codes*) sem provocar falhas catastróficas não tratadas (*unhandled promise rejections*).
