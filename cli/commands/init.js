const fs = require('fs');
const path = require('path');
const { migrateEngineeringToUsef } = require('../utils/paths');

// Lê versão do package.json do framework
const pkgPath = path.resolve(__dirname, '../../package.json');
const USEF_VERSION = fs.existsSync(pkgPath)
  ? (JSON.parse(fs.readFileSync(pkgPath, 'utf-8')).version || '2.1.0')
  : '2.1.0';

/**
 * Substitui placeholders nos templates gerados.
 */
function renderTemplate(templatePath, vars) {
  let content = fs.readFileSync(templatePath, 'utf-8');
  for (const [key, value] of Object.entries(vars)) {
    content = content.replaceAll(`{{${key}}}`, value);
  }
  return content;
}

/**
 * Cria o arquivo apenas se não existir (ou se force=true).
 */
function writeIfAbsent(destPath, content, force = false) {
  if (!fs.existsSync(destPath) || force) {
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, content, 'utf-8');
    return true;
  }
  return false;
}

function runInit(targetDir = '.', opts = {}) {
  const { refreshContext = false } = opts;
  const resolvedTarget = path.resolve(targetDir);
  const engDir = path.join(resolvedTarget, '.engineering');
  const usefDir = path.join(resolvedTarget, '.usef');
  const projectName = path.basename(resolvedTarget);
  const initDate = new Date().toISOString().slice(0, 10);

  console.log(`\n🚀 [USEF] Inicializando Knowledge Base em: ${resolvedTarget}`);

  // Se houver pasta .engineering legada, migra para .usef sem perda de dados
  if (fs.existsSync(engDir)) {
    console.log(`📦 [USEF Migration] Migrando documentação legada de .engineering/ para .usef/...`);
    migrateEngineeringToUsef(resolvedTarget);
  }

  // ── 1. Diretórios Canônicos em .usef/ ───────────────────────────────────────
  const subdirs = [
    'discovery', 'design', 'requirements', 'domain',
    'architecture', 'decisions', 'specifications',
    'test-strategy', 'security', 'operations', 'migrations', 'reports', 'bugs'
  ];

  if (!fs.existsSync(usefDir)) fs.mkdirSync(usefDir, { recursive: true });
  subdirs.forEach(sd => {
    const dirPath = path.join(usefDir, sd);
    if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
  });

  // ── 2. Copiar CONSTITUTION.md ────────────────────────────────────────────────
  const frameworkRoot = path.resolve(__dirname, '../..');
  const constitutionSrc = path.join(frameworkRoot, 'CONSTITUTION.md');
  const constitutionDest = path.join(usefDir, 'CONSTITUTION.md');
  if (fs.existsSync(constitutionSrc) && !fs.existsSync(constitutionDest)) {
    fs.copyFileSync(constitutionSrc, constitutionDest);
  }

  // ── 3. project.yaml ──────────────────────────────────────────────────────────
  const projectYamlPath = path.join(usefDir, 'project.yaml');
  if (!fs.existsSync(projectYamlPath)) {
    fs.writeFileSync(projectYamlPath, `# USEF Project Manifest
id: "${projectName}"
name: "${projectName}"
version: "1.0.0"
mode: "greenfield" # greenfield | existing | evolution | migration
usef_version: "${USEF_VERSION}"
technology_profile:
  language: "typescript"
  runtime: "node"
  architecture_style: "modular-monolith"
quality_gates:
  min_requirement_coverage: 100
  min_confidence_index: 90.0
`, 'utf-8');
  }

  // ── 4. reports iniciais ──────────────────────────────────────────────────────
  const gapsPath = path.join(usefDir, 'reports', 'gaps.md');
  writeIfAbsent(gapsPath,
    `# Catálogo de Gaps e Incertezas\n\n| ID Gap | Módulo | Severidade | Descrição | Ação | Status |\n|---|---|---|---|---|---|\n`
  );

  const questionsPath = path.join(usefDir, 'reports', 'questions.md');
  writeIfAbsent(questionsPath,
    `# Questões para Validação Humana\n\n1. [PO]: \n2. [Dev]: \n`
  );

  // ── 5. Detectar modo do projeto via project.yaml ─────────────────────────────
  let projectMode = 'GREENFIELD';
  try {
    const yaml = fs.readFileSync(projectYamlPath, 'utf-8');
    const modeMatch = yaml.match(/^mode:\s*"?(\w+)"?/m);
    if (modeMatch) projectMode = modeMatch[1].toUpperCase();
  } catch {}

  // ── 6. AUTO-INJEÇÃO DE CONTEXTO — pasta .usef/ ───────────────────────────────
  const templatesDir = path.join(frameworkRoot, 'cli', 'templates');
  const templateVars = {
    USEF_VERSION,
    PROJECT_NAME: projectName,
    PROJECT_MODE: projectMode,
    INIT_DATE: initDate,
  };

  // USEF_CONTEXT.md — protocolo epistêmico, fluxo, anti-padrões
  const contextSrc = path.join(templatesDir, 'USEF_CONTEXT.md');
  const contextDest = path.join(usefDir, 'USEF_CONTEXT.md');
  if (fs.existsSync(contextSrc)) {
    const created = writeIfAbsent(contextDest, renderTemplate(contextSrc, templateVars), refreshContext);
    if (created) console.log(`  📄 .usef/USEF_CONTEXT.md criado (contexto epistêmico auto-injetável)`);
    else console.log(`  ℹ️  .usef/USEF_CONTEXT.md já existe (use --refresh-context para sobrescrever)`);
  }

  // USEF_AGENTS.md — papéis cognitivos, protocolo adversarial
  const agentsSrc = path.join(templatesDir, 'USEF_AGENTS.md');
  const agentsDest = path.join(usefDir, 'USEF_AGENTS.md');
  if (fs.existsSync(agentsSrc)) {
    const created = writeIfAbsent(agentsDest, renderTemplate(agentsSrc, templateVars), refreshContext);
    if (created) console.log(`  📄 .usef/USEF_AGENTS.md criado (papéis e protocolo adversarial)`);
  }

  // ── 7. CURSORRULES / CLAUDE.md — lidos automaticamente por IDEs/assistentes ──
  const cursorSrc = path.join(templatesDir, 'CURSORRULES_TEMPLATE');
  if (fs.existsSync(cursorSrc)) {
    const renderedCursor = renderTemplate(cursorSrc, templateVars);

    // .cursorrules → lido pelo Cursor IDE
    writeIfAbsent(
      path.join(resolvedTarget, '.cursorrules'),
      renderedCursor,
      refreshContext
    );
    console.log(`  📄 .cursorrules criado (lido automaticamente pelo Cursor IDE)`);

    // CLAUDE.md → lido pelo Claude/Claude Code
    writeIfAbsent(
      path.join(resolvedTarget, 'CLAUDE.md'),
      renderedCursor,
      refreshContext
    );
    console.log(`  📄 CLAUDE.md criado (lido automaticamente pelo Claude Code)`);

    // .github/copilot-instructions.md → lido pelo GitHub Copilot
    writeIfAbsent(
      path.join(resolvedTarget, '.github', 'copilot-instructions.md'),
      renderedCursor,
      refreshContext
    );
    console.log(`  📄 .github/copilot-instructions.md criado (lido pelo GitHub Copilot)`);
  }

  // ── 8. SKILLS CONVERSACIONAIS PARA AGENTES (.claude/skills & .agents/skills) ─
  const skillsTemplateDir = path.join(templatesDir, 'skills');
  let installedSkillsCount = 0;

  if (fs.existsSync(skillsTemplateDir)) {
    const skillFiles = fs.readdirSync(skillsTemplateDir).filter(f => f.endsWith('.md'));
    const cliPath = path.join(frameworkRoot, 'cli', 'bin', 'usef');

    const claudeSkillsDir = path.join(resolvedTarget, '.claude', 'skills');
    const agentSkillsDir = path.join(resolvedTarget, '.agents', 'skills');

    skillFiles.forEach(sf => {
      const srcFile = path.join(skillsTemplateDir, sf);
      let skillContent = fs.readFileSync(srcFile, 'utf-8');
      skillContent = skillContent.replaceAll('<USEF_CLI_PATH>', cliPath);

      // Instalar em .claude/skills/ (Claude Code)
      writeIfAbsent(path.join(claudeSkillsDir, sf), skillContent, refreshContext);
      // Instalar em .agents/skills/ (Cursor / Windsurf / Antigravity / Cline)
      writeIfAbsent(path.join(agentSkillsDir, sf), skillContent, refreshContext);
      installedSkillsCount++;
    });

    console.log(`  🤖 ${installedSkillsCount} Skills conversacionais instaladas em .claude/skills/ e .agents/skills/`);
  }

  // ── 9. HANDOFF.md — Protocolo de Passagem de Bastão (Context Rot Prevention) ─
  const handoffDest = path.join(usefDir, 'HANDOFF.md');
  const handoffPlaceholder = `# 🔄 USEF HANDOFF — Passagem de Bastão de Sprint

> **Projeto:** ${projectName}
> **Status:** Aguardando primeira sprint atômica
> **Protocolo:** USEF Sprint Handoff v2.1.0 (Art. XVII — Context Rot Prevention)
> **Inicializado em:** ${initDate}

---

## ℹ️ Como Usar o Protocolo de Handoff

Este arquivo é a **memória persistente entre sessões de LLM**. Baseado em Liu et al.
(Stanford/Berkeley, 2023) — *Lost in the Middle* — sessões longas degradam a precisão
do modelo. **Uma tarefa atômica por sessão** é a regra de ouro.

**Ciclo de Handoff:**
1. Conclua uma tarefa atômica com testes passando (exit code 0)
2. Execute: usef handoff create .
3. Preencha os campos no HANDOFF.md gerado
4. Execute: usef handoff next -> Copie o prompt gerado
5. ABRA UMA NOVA SESSÃO e cole o prompt

---

## 🎯 PRÓXIMA TAREFA ATÔMICA

**Primeira tarefa recomendada:** Executar engenharia reversa ou iniciar especificação de requisitos.

Execute no terminal:
  usef reversa analyze .   # Se for projeto existente
  usef product validate    # Se for projeto novo (Greenfield)

---

*Execute 'usef handoff create .' após concluir sua primeira sprint para preencher este arquivo.*
`;
  const handoffCreated = writeIfAbsent(handoffDest, handoffPlaceholder, refreshContext);
  if (handoffCreated) console.log(`  📄 .usef/HANDOFF.md criado (protocolo de passagem de bastão entre sprints)`);

  // ── 10. Sumário final ────────────────────────────────────────────────────────
  console.log(`\n✅ Estrutura .usef/ criada com sucesso.`);
  console.log(`📁 ${subdirs.length} diretórios operacionais configurados em .usef/.`);
  console.log(`📄 project.yaml e CONSTITUTION.md v2.1.0 instanciados.`);
  console.log(`\n🤖 Auto-injeção e Comandos Slash configurados:`);
  console.log(`   • .usef/USEF_CONTEXT.md  → protocolo epistêmico (4 estados)`);
  console.log(`   • .usef/USEF_AGENTS.md   → papéis e protocolo adversarial`);
  console.log(`   • .usef/HANDOFF.md       → passagem de bastão entre sprints (Art. XVII)`);
  console.log(`   • .cursorrules           → contexto e regras para Cursor IDE`);
  console.log(`   • CLAUDE.md              → contexto e regras para Claude Code`);
  console.log(`   • .github/copilot-instructions.md → contexto para GitHub Copilot`);
  console.log(`   • Comandos de Chat:      → /usef-reverse, /usef-new, /usef-forward, /usef-migrate,`);
  console.log(`                              /usef-debugger, /usef-refactor, /usef-pricing, /usef-audit,`);
  console.log(`                              /usef-docs, /usef-update, /usef-handoff`);
  console.log(`\n💡 Qualquer LLM que abrir este projeto executará o USEF nativamente.`);
  console.log(`   Sem precisar mandar o usuário "leia o framework" a cada sessão.`);
  console.log(`\n⚠️  LEI DE HIGIENE DE SESSÃO (Art. XVII): Ao concluir uma tarefa atômica,`);
  console.log(`   execute 'usef handoff create' e abra UMA NOVA SESSÃO com o prompt gerado.`);
  console.log(`   Uma sessão limpa = 100% de nitidez de atenção do modelo.`);
  console.log(`\n👉 Próximos passos recomendados:`);
  console.log(`   1. Se for legado: execute 'usef reversa analyze .' ou digite /usef-reverse`);
  console.log(`   2. Se for novo:   execute 'usef product validate' ou digite /usef-new`);
  console.log(`   3. Para sizing:   execute 'usef dev pricing .' ou digite /usef-pricing`);
}

module.exports = { runInit };
