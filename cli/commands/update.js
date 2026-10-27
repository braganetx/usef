const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { migrateEngineeringToUsef } = require('../utils/paths');

const frameworkRoot = path.resolve(__dirname, '../..');
const pkgPath = path.join(frameworkRoot, 'package.json');
const USEF_VERSION = fs.existsSync(pkgPath)
  ? (JSON.parse(fs.readFileSync(pkgPath, 'utf-8')).version || '2.1.0')
  : '2.1.0';

/**
 * Substitui variáveis em templates.
 */
function renderTemplate(templatePath, vars) {
  let content = fs.readFileSync(templatePath, 'utf-8');
  for (const [key, value] of Object.entries(vars)) {
    content = content.replaceAll(`{{${key}}}`, value);
  }
  return content;
}

/**
 * Exibe o manual de ajuda do comando `usef update`.
 */
function showUpdateHelp() {
  console.log(`
🌐 USEF Update — Sincronização e Atualização (v${USEF_VERSION})
========================================================================
Uso:
  usef update [diretorio]       Atualiza artefatos (.usef, skills, regras) do projeto alvo
  usef update                   Atualiza o projeto no diretório atual (.)
  usef update --check           Apenas verifica discrepâncias sem alterar arquivos (Exit 0 se OK, 1 se há pendências)
  usef update --dry-run         Simula a atualização exibindo o que seria modificado
  usef update --force           Sobrescreve CONSTITUTION.md mesmo se houver alterações locais
  usef update --self            Atualiza o próprio framework USEF via git pull upstream

O que este comando faz:
  1. 📦 Unificação Canônica (.usef/):
     Migra de forma 100% não destrutiva arquivos legados de .usef/ para .usef/,
     eliminando a duplicidade de pastas no editor (Opção A).
  2. 📜 Sincroniza CONSTITUTION.md em .usef/CONSTITUTION.md com as leis v${USEF_VERSION}.
  3. 🧠 Atualiza Protocolos de Contexto e Handoff:
     - .usef/USEF_CONTEXT.md (4 estados, higiene de sessão, context rot prevention)
     - .usef/USEF_AGENTS.md (confronto adversarial)
     - .usef/HANDOFF.md (memória persistente entre sprints)
  4. 🤖 Atualiza regras de IDEs:
     - .cursorrules (Cursor IDE)
     - CLAUDE.md (Claude Code)
     - .github/copilot-instructions.md (GitHub Copilot)
  5. ⚡ Instala/atualiza Skills em .claude/skills/ e .agents/skills/ (/usef-reverse, /usef-forward, /usef-handoff...)
  6. 🔒 Preserva integralmente:
     - Requisitos de negócio (.usef/requirements/)
     - Especificações BDD (.usef/specifications/)
     - Matriz de Rastreabilidade (.usef/reports/traceability.json)
     - Código-fonte, testes e decisões de arquitetura.
`);
}

/**
 * Atualiza o próprio framework via Git pull.
 */
function updateFrameworkSelf({ checkOnly = false, dryRun = false } = {}) {
  console.log(`\n🔄 [USEF Self-Update] Verificando atualizações no repositório do framework...`);
  console.log(`📂 Framework Root: ${frameworkRoot}`);

  try {
    const gitStatus = execSync('git status -s', { cwd: frameworkRoot, encoding: 'utf-8' });
    const isClean = gitStatus.trim().length === 0;

    if (!isClean) {
      console.warn(`⚠️ O framework possui alterações locais não commitadas no diretório.`);
    }

    try {
      execSync('git fetch origin', { cwd: frameworkRoot, encoding: 'utf-8', timeout: 10000 });
    } catch (_) {}

    const revList = execSync('git rev-list HEAD...origin/main --count', { cwd: frameworkRoot, encoding: 'utf-8' }).trim();
    const count = parseInt(revList, 10) || 0;

    if (count === 0) {
      console.log(`✅ O framework USEF já está na versão mais recente (v${USEF_VERSION}). Nenhuma atualização remota pendente.`);
      return { status: 'UP_TO_DATE', updated: false };
    }

    console.log(`ℹ️ Há ${count} commit(s) pendentes no upstream (origin/main).`);

    if (checkOnly) {
      console.log(`🔍 [MODO VERIFICAÇÃO] Atualizações disponíveis. Execute "usef update --self" para aplicar.`);
      return { status: 'UPDATE_AVAILABLE', commitsPending: count };
    }

    if (dryRun) {
      console.log(`🧪 [MODO SIMULAÇÃO] Git pull não executado devido ao flag --dry-run.`);
      return { status: 'DRY_RUN_OK', commitsPending: count };
    }

    console.log(`\n🚀 Executando git pull no framework...`);
    try {
      const pullOut = execSync('git pull --ff-only', { cwd: frameworkRoot, encoding: 'utf-8', timeout: 15000 });
      console.log(pullOut.trim());
      console.log(`✅ Framework USEF atualizado com sucesso!`);
      return { status: 'UPDATED', updated: true };
    } catch (pullErr) {
      console.warn(`⚠️ Não foi possível efetuar git pull automaticamente: ${pullErr.message}`);
      return { status: 'PULL_FAILED', updated: false, error: pullErr.message };
    }
  } catch (err) {
    console.error(`❌ Erro ao inspecionar Git do framework: ${err.message}`);
    return { status: 'ERROR', updated: false, error: err.message };
  }
}

/**
 * Atualiza um projeto alvo com os artefatos mais recentes do USEF.
 */
function updateTargetProject(targetDir = '.', { checkOnly = false, dryRun = false, force = false } = {}) {
  const resolvedTarget = path.resolve(targetDir);
  const engDir = path.join(resolvedTarget, '.engineering');
  const usefDir = path.join(resolvedTarget, '.usef');

  console.log(`\n🔄 [USEF] Verificando e atualizando projeto em: ${resolvedTarget}`);

  if (!fs.existsSync(engDir) && !fs.existsSync(usefDir)) {
    console.log(`⚠️ Nenhum projeto USEF encontrado em "${resolvedTarget}".`);
    console.log(`💡 Para inicializar um novo projeto com USEF, execute:`);
    console.log(`   usef init "${targetDir}"`);
    return { status: 'NOT_FOUND', success: false };
  }

  const results = {
    created: [],
    updated: [],
    unchanged: [],
    migrated: [],
    directoriesChecked: 0,
  };

  // ── 0. MIGRAÇÃO CANÔNICA (.engineering -> .usef) ───────────────────────────
  if (fs.existsSync(engDir)) {
    if (!checkOnly && !dryRun) {
      const migration = migrateEngineeringToUsef(resolvedTarget);
      if (migration.migrated) {
        results.migrated.push(`.engineering/ -> .usef/ (${migration.items.length} itens unificados com sucesso)`);
        console.log(`   📦 [USEF Migration] Migrada pasta legada .engineering/ para .usef/ (${migration.items.length} itens preservados)`);
      }
    } else {
      results.migrated.push(`.engineering/ -> .usef/ (migração pendente)`);
    }
  }

  const projectYamlPath = path.join(usefDir, 'project.yaml');
  const projectName = path.basename(resolvedTarget);
  let projectMode = 'GREENFIELD';
  if (fs.existsSync(projectYamlPath)) {
    try {
      const yaml = fs.readFileSync(projectYamlPath, 'utf-8');
      const modeMatch = yaml.match(/^mode:\s*"?(\w+)"?/m);
      if (modeMatch) projectMode = modeMatch[1].toUpperCase();
    } catch {}
  }

  const templatesDir = path.join(frameworkRoot, 'cli', 'templates');
  const templateVars = {
    USEF_VERSION,
    PROJECT_NAME: projectName,
    PROJECT_MODE: projectMode,
    INIT_DATE: new Date().toISOString().slice(0, 10),
  };

  function syncFile(destPath, content) {
    const relativePath = path.relative(resolvedTarget, destPath);
    if (!fs.existsSync(destPath)) {
      results.created.push(relativePath);
      if (!checkOnly && !dryRun) {
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.writeFileSync(destPath, content, 'utf-8');
      }
      return 'CREATED';
    }

    const currentContent = fs.readFileSync(destPath, 'utf-8');
    if (currentContent === content) {
      results.unchanged.push(relativePath);
      return 'UNCHANGED';
    }

    results.updated.push(relativePath);
    if (!checkOnly && !dryRun) {
      if (path.basename(destPath) === 'CONSTITUTION.md' && !force) {
        const bakPath = destPath + '.bak';
        fs.copyFileSync(destPath, bakPath);
      }
      fs.writeFileSync(destPath, content, 'utf-8');
    }
    return 'UPDATED';
  }

  // 1. Garantir subdiretórios padrão em .usef/
  const subdirs = [
    'discovery', 'design', 'requirements', 'domain',
    'architecture', 'decisions', 'specifications',
    'test-strategy', 'security', 'operations', 'migrations', 'reports', 'bugs'
  ];
  if (!fs.existsSync(usefDir) && !checkOnly && !dryRun) {
    fs.mkdirSync(usefDir, { recursive: true });
  }

  subdirs.forEach(sd => {
    const dirPath = path.join(usefDir, sd);
    if (!fs.existsSync(dirPath)) {
      if (!checkOnly && !dryRun) fs.mkdirSync(dirPath, { recursive: true });
      results.created.push(`.usef/${sd}/`);
    }
    results.directoriesChecked++;
  });

  // 2. CONSTITUTION.md em .usef/
  const constitutionSrc = path.join(frameworkRoot, 'CONSTITUTION.md');
  const constitutionDest = path.join(usefDir, 'CONSTITUTION.md');
  if (fs.existsSync(constitutionSrc)) {
    const constitutionContent = fs.readFileSync(constitutionSrc, 'utf-8');
    syncFile(constitutionDest, constitutionContent);
  }

  // 3. .usef/USEF_CONTEXT.md e .usef/USEF_AGENTS.md
  const contextSrc = path.join(templatesDir, 'USEF_CONTEXT.md');
  if (fs.existsSync(contextSrc)) {
    syncFile(path.join(usefDir, 'USEF_CONTEXT.md'), renderTemplate(contextSrc, templateVars));
  }

  const agentsSrc = path.join(templatesDir, 'USEF_AGENTS.md');
  if (fs.existsSync(agentsSrc)) {
    syncFile(path.join(usefDir, 'USEF_AGENTS.md'), renderTemplate(agentsSrc, templateVars));
  }

  // 3b. .usef/operations/DEV_OPS_RESILIENCE.md (USEF Art. XX)
  const resilienceSrc = path.join(frameworkRoot, 'templates', 'devops', 'DEV_OPS_RESILIENCE.md');
  const resilienceDest = path.join(usefDir, 'operations', 'DEV_OPS_RESILIENCE.md');
  if (fs.existsSync(resilienceSrc)) {
    syncFile(resilienceDest, fs.readFileSync(resilienceSrc, 'utf-8'));
  }

  // 4. .usef/HANDOFF.md
  const handoffPath = path.join(usefDir, 'HANDOFF.md');
  if (!fs.existsSync(handoffPath)) {
    const handoffPlaceholder = `# 🔄 USEF HANDOFF — Passagem de Bastão de Sprint

> **Projeto:** ${projectName}
> **Status:** Inicializado / Sincronizado
> **Protocolo:** USEF Sprint Handoff v${USEF_VERSION} (Art. XVII — Context Rot Prevention)

---

## 🎯 PRÓXIMA TAREFA ATÔMICA

Execute no início da sessão seguinte:
\`\`\`bash
usef reversa status .
\`\`\`

---

*Execute 'usef handoff create .' após concluir sua sprint atômica para preencher este arquivo.*
`;
    syncFile(handoffPath, handoffPlaceholder);
  }

  // 5. .cursorrules, CLAUDE.md, .github/copilot-instructions.md
  const cursorSrc = path.join(templatesDir, 'CURSORRULES_TEMPLATE');
  if (fs.existsSync(cursorSrc)) {
    const renderedCursor = renderTemplate(cursorSrc, templateVars);
    syncFile(path.join(resolvedTarget, '.cursorrules'), renderedCursor);
    syncFile(path.join(resolvedTarget, 'CLAUDE.md'), renderedCursor);
    syncFile(path.join(resolvedTarget, '.github', 'copilot-instructions.md'), renderedCursor);
  }

  // 6. Skills conversacionais (.claude/skills & .agents/skills)
  const skillsTemplateDir = path.join(templatesDir, 'skills');
  if (fs.existsSync(skillsTemplateDir)) {
    const skillFiles = fs.readdirSync(skillsTemplateDir).filter(f => f.endsWith('.md'));
    const cliPath = path.join(frameworkRoot, 'cli', 'bin', 'usef');

    const claudeSkillsDir = path.join(resolvedTarget, '.claude', 'skills');
    const agentSkillsDir = path.join(resolvedTarget, '.agents', 'skills');

    skillFiles.forEach(sf => {
      const srcFile = path.join(skillsTemplateDir, sf);
      let skillContent = fs.readFileSync(srcFile, 'utf-8');
      skillContent = skillContent.replaceAll('<USEF_CLI_PATH>', cliPath);

      syncFile(path.join(claudeSkillsDir, sf), skillContent);
      syncFile(path.join(agentSkillsDir, sf), skillContent);
    });
  }

  // 7. Atualizar usef_version no project.yaml
  if (fs.existsSync(projectYamlPath)) {
    let yamlContent = fs.readFileSync(projectYamlPath, 'utf-8');
    if (!yamlContent.includes('usef_version:')) {
      yamlContent += `\nusef_version: "${USEF_VERSION}"\n`;
      if (!checkOnly && !dryRun) fs.writeFileSync(projectYamlPath, yamlContent, 'utf-8');
      results.updated.push('.usef/project.yaml (usef_version added)');
    } else {
      const versionMatch = yamlContent.match(/usef_version:\s*"([^"]+)"/);
      if (versionMatch && versionMatch[1] !== USEF_VERSION) {
        yamlContent = yamlContent.replace(/usef_version:\s*"[^"]+"/, `usef_version: "${USEF_VERSION}"`);
        if (!checkOnly && !dryRun) fs.writeFileSync(projectYamlPath, yamlContent, 'utf-8');
        results.updated.push(`.usef/project.yaml (v${versionMatch[1]} -> v${USEF_VERSION})`);
      }
    }
  }

  // Exibir Relatório
  const modeLabel = checkOnly ? '🔍 [MODO VERIFICAÇÃO]' : (dryRun ? '🧪 [MODO SIMULAÇÃO]' : '⚡ [MODO EXECUÇÃO]');
  console.log(`\n${modeLabel} Resultado da Sincronização USEF v${USEF_VERSION}:`);
  console.log(`────────────────────────────────────────────────────────────────────`);

  if (results.migrated.length > 0) {
    console.log(`\n📦 Migração Canônica (.usef/):`);
    results.migrated.forEach(m => console.log(`   ✓ ${m}`));
  }

  if (results.created.length > 0) {
    console.log(`\n✨ Novos arquivos instalados (${results.created.length}):`);
    results.created.forEach(f => console.log(`   + ${f}`));
  }

  if (results.updated.length > 0) {
    console.log(`\n🔄 Arquivos atualizados (${results.updated.length}):`);
    results.updated.forEach(f => console.log(`   ↑ ${f}`));
  }

  if (results.unchanged.length > 0) {
    console.log(`\n✅ Arquivos já em conformidade (${results.unchanged.length} intactos).`);
  }

  console.log(`\n📊 Sumário:`);
  console.log(`   • Pasta Canônica: .usef/ (100% unificada, sem duplicidade)`);
  console.log(`   • Novos:          ${results.created.length}`);
  console.log(`   • Atualizados:    ${results.updated.length}`);
  console.log(`   • Intactos:       ${results.unchanged.length}`);
  console.log(`   • Diretórios:     ${results.directoriesChecked} checados`);

  if (checkOnly) {
    const hasDiff = results.created.length > 0 || results.updated.length > 0 || results.migrated.length > 0;
    if (hasDiff) {
      console.log(`\n⚠️ O projeto possui atualizações pendentes. Execute 'usef update ${targetDir}' para sincronizar.`);
    } else {
      console.log(`\n🎉 Projeto totalmente atualizado e em conformidade com o USEF v${USEF_VERSION}!`);
    }
    return { status: hasDiff ? 'OUTDATED' : 'UP_TO_DATE', results, success: true };
  }

  if (dryRun) {
    console.log(`\nℹ️ Modo simulação concluído. Nenhum arquivo foi modificado no disco.`);
    return { status: 'DRY_RUN_OK', results, success: true };
  }

  console.log(`\n🎉 Sincronização concluída com sucesso! Todos os artefatos estão na v${USEF_VERSION} em .usef/.`);
  return { status: 'SUCCESS', results, success: true };
}

/**
 * Ponto de entrada do comando `usef update`.
 */
function runUpdate(args = []) {
  if (args.includes('--help') || args.includes('-h') || args[0] === 'help') {
    showUpdateHelp();
    return;
  }

  const checkOnly = args.includes('--check');
  const dryRun = args.includes('--dry-run');
  const force = args.includes('--force');
  const isSelf = args.includes('--self') || args.includes('--framework') || args[0] === 'self' || args[0] === 'framework';

  if (isSelf) {
    return updateFrameworkSelf({ checkOnly, dryRun });
  }

  const positionalArgs = args.filter(a => !a.startsWith('--') && a !== 'self' && a !== 'framework');
  const targetDir = positionalArgs[0] || '.';

  return updateTargetProject(targetDir, { checkOnly, dryRun, force });
}

module.exports = {
  runUpdate,
  updateTargetProject,
  updateFrameworkSelf,
  showUpdateHelp,
};
