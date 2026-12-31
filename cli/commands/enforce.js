const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { migrateEngineeringToUsef, targetArg } = require("../utils/paths");
const { runInit } = require("./init");

function runEnforce(args) {
  const targetDir = path.resolve(targetArg(args));
  const usefDir = path.join(targetDir, ".usef");

  console.log("\n🛡️  [USEF Enforce] Padronização 100% USEF, Segurança Git & Plano de Sprints em: " + targetDir);

  migrateEngineeringToUsef(targetDir);

  if (!fs.existsSync(usefDir)) {
    console.log("   Inicializando estrutura canônica .usef/...");
    runInit(targetDir);
  }

  const gitignorePath = path.join(targetDir, ".gitignore");
  const ignoreRules = [
    "# USEF Security & Environment Rules",
    ".env",
    ".env.*",
    "!.env.example",
    "*.pem",
    "*.key",
    "*.p12",
    "*.cert",
    "id_rsa*",
    "credentials.json",
    "service-account*.json",
    ".usef/scratch/",
    ".usef/reports/temp_*"
  ];

  let gitignoreContent = "";
  if (fs.existsSync(gitignorePath)) {
    gitignoreContent = fs.readFileSync(gitignorePath, "utf-8");
  }

  // Compara linha a linha: `.env.local` ou um comentário citando .env não valem como a regra `.env`.
  // Em .gitignore vence a última regra, então a exceção do exemplo volta sempre que `.env.*` entra.
  const present = gitignoreContent.split("\n").map(line => line.trim());
  const unignored = (rule, pattern) => {
    const idx = present.lastIndexOf(rule);
    return idx === -1 || present.slice(idx + 1).some(l => l !== "!.env.example" && pattern.test(l));
  };
  const isMissing = rule => {
    if (rule === ".env") return unignored(".env", /^!(\*|\.env\*?)$/);
    if (rule === ".env.*") return unignored(".env.*", /^!(\*|\.env\.\*?|\.env\*)$/);
    return !present.includes(rule);
  };
  const toAdd = ignoreRules.filter(rule => isMissing(rule) || (rule === "!.env.example" && isMissing(".env.*")));
  if (toAdd.length > 0) {
    fs.appendFileSync(gitignorePath, "\n" + toAdd.join("\n") + "\n", "utf-8");
    console.log("   ✅ .gitignore reforçado com regras de segurança USEF.");
  } else {
    console.log("   ✅ .gitignore já em conformidade com as regras de segurança.");
  }

  const lsFiles = spawnSync("git", ["ls-files", "-z"], { cwd: targetDir, encoding: "utf-8" });
  if (lsFiles.status !== 0) {
    console.warn("   ⚠️ NOT_VERIFIABLE: sem repositório Git; não dá para saber se há .env rastreado.");
  } else {
    const trackedEnv = lsFiles.stdout.split("\0").filter(f => /(^|\/)([^/]*\.env|\.env\.[^/]+)$/.test(f) && !/\.(example|sample|template|dist)$/.test(f));
    if (trackedEnv.length > 0) {
      console.error("   ❌ [ALERTA DE SEGURANÇA]: Arquivos de ambiente rastreados no Git:\n" + trackedEnv.join("\n"));
      console.error("      Execute: git rm --cached <arquivo> e troque as credenciais expostas.");
      process.exitCode = 1;
    } else {
      console.log("   ✅ Nenhum .env rastreado no repositório Git.");
    }
  }

  const sprintPlanPath = path.join(usefDir, "PLANO_DE_CORRECAO_SPRINTS.md");
  if (!fs.existsSync(sprintPlanPath)) {
    const projectName = path.basename(targetDir);
    const sprintPlanContent = "# 🎯 Plano de Correção e Padronização em Sprints — " + projectName + "\n\n" +
"> **Metodologia:** USEF Sprint Planning & Atomic Task Framework\n" +
"> **Objetivo:** Elevar o ativo ao padrão **Enterprise M&A Grade (100% USEF Compliant)**\n" +
"> **Data:** " + new Date().toISOString().slice(0, 10) + "\n" +
"> **Lei de Higiene de Sessão (Art. XVII):** Execute **UMA SPRINT ATÔMICA POR SESSÃO** de LLM. Ao terminar, execute \`usef handoff create .\` para salvar o progresso.\n\n" +
"---\n\n" +
"## Resumo das Sprints de Padronização (Total: 18 Story Points)\n\n" +
"| Sprint | Foco Temático | Story Points (SP) | Complexidade | Meta / Entregável |\n" +
"|:------:|---------------|:-----------------:|:------------:|-------------------|\n" +
"| **Sprint 1** | 🔐 Higiene de Segurança & Git | 2 SP | Baixa | Zero segredos rastreados; \`.gitignore\` robusto; \`.env.example\` criado. |\n" +
"| **Sprint 2** | 📦 Hermeticidade de Dependências | 3 SP | Média | Lockfile hermético verificado; SBOM CycloneDX gerado; anti-slopsquatting NIST. |\n" +
"| **Sprint 3** | 🧭 Engenharia Reversa & RTM | 5 SP | Média | \`SOUL.md\`, requisitos \`REQ-XXX.md\`, specs BDD e Matriz RTM (ISO 29148). |\n" +
"| **Sprint 4** | 🛡️ Resiliência & Zero-OOM | 3 SP | Média | Quotas de memória/cgroups (Art. XX) e rotação de logs configuradas. |\n" +
"| **Sprint 5** | 🧪 Quality Gates & Testes Verdes | 5 SP | Alta | Suíte de testes automatizada verde; eliminação de POGs críticos; Handoff 100%. |\n";
    fs.writeFileSync(sprintPlanPath, sprintPlanContent, "utf-8");
    console.log("   ✅ Plano de Sprints gerado em: .usef/PLANO_DE_CORRECAO_SPRINTS.md");
  } else {
    console.log("   ✅ Plano de Sprints verificado em: .usef/PLANO_DE_CORRECAO_SPRINTS.md");
  }

  const handoffPath = path.join(usefDir, "HANDOFF.md");
  if (!fs.existsSync(handoffPath)) {
    const handoffTemplate = "# 🔄 USEF Handoff — Estado da Sprint\n\n" +
"> **Data:** " + new Date().toISOString() + "\n" +
"> **Status:** Inicializado\n\n" +
"## 🎯 PRÓXIMA TAREFA ATÔMICA\n" +
"- Executar auditoria completa: \`usef audit all .\`\n";
    fs.writeFileSync(handoffPath, handoffTemplate, "utf-8");
    console.log("   ✅ HANDOFF.md inicializado em: .usef/HANDOFF.md");
  }

  if (process.exitCode) {
    console.error("\n❌ [USEF Enforce] Estrutura criada, mas há pendência de segurança acima.\n");
    return;
  }
  console.log("\n🎉 [USEF Enforce] Padronização concluída com sucesso!\n");
}

module.exports = { runEnforce };
