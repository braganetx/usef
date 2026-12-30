const fs = require('fs');
const path = require('path');
const { backupFile, migrateEngineeringToUsef } = require('../utils/paths');
const { USEF_VERSION, KB_DIRS, frameworkCopies, projectManifest, compileRules } = require('../utils/source');

/**
 * Sincroniza um projeto com os artefatos atuais do framework.
 */
function updateTargetProject(targetDir = '.', { checkOnly = false, dryRun = false } = {}) {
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
    backups: [],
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
      results.backups.push(backupFile(resolvedTarget, destPath));
      fs.writeFileSync(destPath, content, 'utf-8');
    }
    return 'UPDATED';
  }

  // 1. Garantir subdiretórios padrão em .usef/
  if (!fs.existsSync(usefDir) && !checkOnly && !dryRun) {
    fs.mkdirSync(usefDir, { recursive: true });
  }

  KB_DIRS.forEach(sd => {
    const dirPath = path.join(usefDir, sd);
    // Pasta vazia não existe em clone do Git: é criada, mas não conta como divergência.
    if (!fs.existsSync(dirPath) && !checkOnly && !dryRun) fs.mkdirSync(dirPath, { recursive: true });
    results.directoriesChecked++;
  });

  // 2. Constituição, contexto, papéis e skills: cópias fiéis do framework
  for (const [rel, content] of frameworkCopies()) syncFile(path.join(resolvedTarget, rel), content);

  // 3. .usef/HANDOFF.md
  const handoffPath = path.join(usefDir, 'HANDOFF.md');
  if (!fs.existsSync(handoffPath)) {
    const handoffPlaceholder = `# 🔄 USEF HANDOFF — Passagem de Bastão de Sprint

> **Projeto:** ${projectName}
> **Status:** Inicializado / Sincronizado
> **Protocolo:** USEF Sprint Handoff (Art. XVII — Context Rot Prevention)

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

  // 4. Regras de LLM: um só gerador, que guarda em .usef/backups/ o que substituir
  for (const { state, file } of compileRules(resolvedTarget, '--check')) {
    (state === 'AUSENTE' ? results.created : results.updated).push(file);
  }
  if (!checkOnly && !dryRun) compileRules(resolvedTarget);

  // 5. Atualizar usef_version no project.yaml
  if (fs.existsSync(projectYamlPath)) {
    let yamlContent = fs.readFileSync(projectYamlPath, 'utf-8');
    if (!/^usef_version:\s*\S/m.test(yamlContent)) {
      yamlContent += `\nusef_version: "${USEF_VERSION}"\n`;
      if (!checkOnly && !dryRun) fs.writeFileSync(projectYamlPath, yamlContent, 'utf-8');
      results.updated.push('.usef/project.yaml (usef_version added)');
    } else {
      const versionMatch = yamlContent.match(/^usef_version:\s*"?([^"\s#]+)"?/m);
      if (versionMatch && versionMatch[1] !== USEF_VERSION) {
        yamlContent = yamlContent.replace(/^usef_version:\s*"?[^"\s#]+"?/m, `usef_version: "${USEF_VERSION}"`);
        if (!checkOnly && !dryRun) fs.writeFileSync(projectYamlPath, yamlContent, 'utf-8');
        results.updated.push(`.usef/project.yaml (v${versionMatch[1]} -> v${USEF_VERSION})`);
      }
    }
  } else {
    if (!checkOnly && !dryRun) fs.writeFileSync(projectYamlPath, projectManifest(resolvedTarget), 'utf-8');
    results.created.push(`.usef/project.yaml (USEF v${USEF_VERSION})`);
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

  if (results.backups.length > 0) {
    console.log(`\n📦 Versões anteriores guardadas (${results.backups.length}):`);
    results.backups.forEach(f => console.log(`   ${f}`));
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

module.exports = { updateTargetProject };
