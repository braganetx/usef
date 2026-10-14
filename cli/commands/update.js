const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const frameworkRoot = path.resolve(__dirname, '../..');
const pkgPath = path.join(frameworkRoot, 'package.json');
const USEF_VERSION = fs.existsSync(pkgPath)
  ? (JSON.parse(fs.readFileSync(pkgPath, 'utf-8')).version || '2.0.0')
  : '2.0.0';

/**
 * Renderiza templates substituindo variáveis {{VAR}}.
 */
function renderTemplate(templatePath, vars) {
  let content = fs.readFileSync(templatePath, 'utf-8');
  for (const [key, value] of Object.entries(vars)) {
    content = content.replaceAll(`{{${key}}}`, value);
  }
  return content;
}

/**
 * Mostra ajuda do comando usef update.
 */
function showUpdateHelp() {
  console.log(`
🔄 USEF Update — Sincronização e Atualização do Framework e Projetos
====================================================================
Uso:
  usef update [diretorio] [flags]
  usef update --self [flags]

Opções:
  [diretorio]         Diretório do projeto alvo (padrão: '.')
  --check             Apenas verifica se há atualizações pendentes (sem alterar arquivos)
  --dry-run           Simula as alterações e lista arquivos que seriam modificados
  --force             Força sobrescrita de arquivos mesmo se customizados
  --self, --framework Atualiza o próprio repositório/instalação do USEF via Git
  -h, --help          Exibe esta mensagem de ajuda

Exemplos:
  usef update                   Atualiza artefatos (.usef, skills, regras) do projeto atual
  usef update /caminho/projeto  Atualiza projeto específico
  usef update --check           Verifica se projeto local está defasado
  usef update --dry-run         Simula atualização e exibe delta
  usef update --self            Atualiza o framework USEF a partir do repositório Git
`);
}

/**
 * Atualiza o próprio framework USEF via Git.
 */
function updateFrameworkSelf({ checkOnly = false, dryRun = false } = {}) {
  console.log(`\n📦 [USEF Self-Update] Verificando repositório do framework em: ${frameworkRoot}`);
  console.log(`📌 Versão instalada: v${USEF_VERSION}`);

  // Verifica se o diretório do framework é um repositório git
  let isGit = false;
  try {
    execSync('git rev-parse --is-inside-work-tree', { cwd: frameworkRoot, stdio: 'pipe' });
    isGit = true;
  } catch {
    isGit = false;
  }

  if (!isGit) {
    console.log(`ℹ️ O framework não está instalado via Git diretamente em ${frameworkRoot}.`);
    console.log(`💡 Para atualizar a CLI global: execute 'npm install -g usef' ou 'npm link' no repo clonado.`);
    return { status: 'NO_GIT', updated: false };
  }

  try {
    const currentBranch = execSync('git rev-parse --abbrev-ref HEAD', { cwd: frameworkRoot, encoding: 'utf-8' }).trim();
    const currentCommit = execSync('git rev-parse --short HEAD', { cwd: frameworkRoot, encoding: 'utf-8' }).trim();
    console.log(`🌿 Ramo ativo: ${currentBranch} (${currentCommit})`);

    // Tenta verificar status do repositório remoto
    let remoteInfo = '';
    try {
      remoteInfo = execSync('git remote -v', { cwd: frameworkRoot, encoding: 'utf-8' }).trim();
    } catch {}

    if (!remoteInfo) {
      console.log(`⚠️ Nenhum remoto Git configurado para o framework.`);
      return { status: 'NO_REMOTE', updated: false };
    }

    console.log(`🔗 Remoto configurado:\n${remoteInfo.split('\n')[0]}`);

    if (checkOnly || dryRun) {
      console.log(`\n🔍 Verificando upstream remoto (git fetch)...`);
      try {
        execSync('git fetch --dry-run', { cwd: frameworkRoot, stdio: 'pipe', timeout: 8000 });
        console.log(`✅ Conexão com upstream Git bem-sucedida.`);
      } catch (e) {
        console.log(`ℹ️ Verificação remota offline ou restrita pelo sandbox de rede.`);
      }
      return { status: 'CHECK_OK', updated: false };
    }

    // Executa pull se autorizado
    console.log(`\n🚀 Executando git pull no framework...`);
    try {
      const pullOut = execSync('git pull --ff-only', { cwd: frameworkRoot, encoding: 'utf-8', timeout: 15000 });
      console.log(pullOut.trim());
      console.log(`✅ Framework USEF atualizado com sucesso!`);
      return { status: 'UPDATED', updated: true };
    } catch (pullErr) {
      console.warn(`⚠️ Não foi possível efetuar git pull automaticamente: ${pullErr.message}`);
      console.log(`💡 Dica: Verifique se há alterações locais não commitadas ou acesse a internet fora do sandbox.`);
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
  const projectYamlPath = path.join(engDir, 'project.yaml');

  console.log(`\n🔄 [USEF] Verificando e atualizando projeto em: ${resolvedTarget}`);

  if (!fs.existsSync(engDir) && !fs.existsSync(usefDir)) {
    console.log(`⚠️ Nenhum projeto USEF encontrado em "${resolvedTarget}".`);
    console.log(`💡 Para inicializar um novo projeto com USEF, execute:`);
    console.log(`   usef init "${targetDir}"`);
    return { status: 'NOT_FOUND', success: false };
  }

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

  const results = {
    created: [],
    updated: [],
    unchanged: [],
    directoriesChecked: 0,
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
      // Se for CONSTITUTION e modificado sem --force, faz backup de segurança
      if (path.basename(destPath) === 'CONSTITUTION.md' && !force) {
        const bakPath = destPath + '.bak';
        fs.copyFileSync(destPath, bakPath);
      }
      fs.writeFileSync(destPath, content, 'utf-8');
    }
    return 'UPDATED';
  }

  // 1. Garantir subdiretórios padrão em .engineering/
  const subdirs = [
    'discovery', 'design', 'requirements', 'domain',
    'architecture', 'decisions', 'specifications',
    'test-strategy', 'security', 'operations', 'migrations', 'reports', 'bugs'
  ];
  if (fs.existsSync(engDir)) {
    subdirs.forEach(sd => {
      const dirPath = path.join(engDir, sd);
      if (!fs.existsSync(dirPath)) {
        if (!checkOnly && !dryRun) fs.mkdirSync(dirPath, { recursive: true });
        results.created.push(`.engineering/${sd}/`);
      }
      results.directoriesChecked++;
    });
  }

  // 2. CONSTITUTION.md
  const constitutionSrc = path.join(frameworkRoot, 'CONSTITUTION.md');
  const constitutionDest = path.join(engDir, 'CONSTITUTION.md');
  if (fs.existsSync(constitutionSrc) && fs.existsSync(engDir)) {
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

  // 4. .cursorrules, CLAUDE.md, .github/copilot-instructions.md
  const cursorSrc = path.join(templatesDir, 'CURSORRULES_TEMPLATE');
  if (fs.existsSync(cursorSrc)) {
    const renderedCursor = renderTemplate(cursorSrc, templateVars);
    syncFile(path.join(resolvedTarget, '.cursorrules'), renderedCursor);
    syncFile(path.join(resolvedTarget, 'CLAUDE.md'), renderedCursor);
    syncFile(path.join(resolvedTarget, '.github', 'copilot-instructions.md'), renderedCursor);
  }

  // 5. Skills conversacionais (.claude/skills & .agents/skills)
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

  // 6. Atualizar usef_version no project.yaml
  if (fs.existsSync(projectYamlPath)) {
    let yamlContent = fs.readFileSync(projectYamlPath, 'utf-8');
    if (!yamlContent.includes('usef_version:')) {
      yamlContent += `\nusef_version: "${USEF_VERSION}"\n`;
      if (!checkOnly && !dryRun) fs.writeFileSync(projectYamlPath, yamlContent, 'utf-8');
      results.updated.push('.engineering/project.yaml (usef_version added)');
    } else {
      const versionMatch = yamlContent.match(/usef_version:\s*"([^"]+)"/);
      if (versionMatch && versionMatch[1] !== USEF_VERSION) {
        yamlContent = yamlContent.replace(/usef_version:\s*"[^"]+"/, `usef_version: "${USEF_VERSION}"`);
        if (!checkOnly && !dryRun) fs.writeFileSync(projectYamlPath, yamlContent, 'utf-8');
        results.updated.push(`.engineering/project.yaml (v${versionMatch[1]} -> v${USEF_VERSION})`);
      }
    }
  }

  // Exibir Relatório
  const modeLabel = checkOnly ? '🔍 [MODO VERIFICAÇÃO]' : (dryRun ? '🧪 [MODO SIMULAÇÃO]' : '⚡ [MODO EXECUÇÃO]');
  console.log(`\n${modeLabel} Resultado da Sincronização USEF v${USEF_VERSION}:`);
  console.log(`────────────────────────────────────────────────────────────────────`);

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
  console.log(`   • Novos:       ${results.created.length}`);
  console.log(`   • Atualizados: ${results.updated.length}`);
  console.log(`   • Intactos:    ${results.unchanged.length}`);
  console.log(`   • Diretórios:  ${results.directoriesChecked} checados`);

  if (checkOnly) {
    const hasDiff = results.created.length > 0 || results.updated.length > 0;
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

  console.log(`\n🎉 Sincronização concluída com sucesso! Todos os artefatos estão na v${USEF_VERSION}.`);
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

  // Diretório alvo: primeiro argumento que não começa com '--' e não é palavra-chave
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
