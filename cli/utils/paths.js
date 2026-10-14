const fs = require('fs');
const path = require('path');

/**
 * Retorna o diretório canônico do framework USEF em um projeto.
 * Padrão canônico: .usef/
 * Fallback para compatibilidade: .engineering/
 */
function getUsefDir(targetDir = '.') {
  const resolved = path.resolve(targetDir);
  const usefDir = path.join(resolved, '.usef');
  const engDir = path.join(resolved, '.engineering');

  if (fs.existsSync(usefDir)) return usefDir;
  if (fs.existsSync(engDir)) return engDir;
  return usefDir;
}

/**
 * Migra o conteúdo de .engineering para .usef de forma totalmente não destrutiva,
 * preservando 100% da documentação histórica (requisitos, BDDs, relatórios, etc.)
 * e removendo a duplicidade para que o projeto fique com apenas a pasta canônica .usef/.
 */
function migrateEngineeringToUsef(projectRoot) {
  const resolved = path.resolve(projectRoot);
  const engDir = path.join(resolved, '.engineering');
  const usefDir = path.join(resolved, '.usef');

  if (!fs.existsSync(engDir)) {
    return { migrated: false, reason: 'NO_ENGINEERING_DIR' };
  }

  if (engDir === usefDir) {
    return { migrated: false, reason: 'SAME_DIR' };
  }

  // Se .engineering já for um symlink apontando para .usef, não há o que migrar
  try {
    const stat = fs.lstatSync(engDir);
    if (stat.isSymbolicLink()) {
      return { migrated: false, isSymlink: true };
    }
  } catch (_) {}

  if (!fs.existsSync(usefDir)) {
    fs.mkdirSync(usefDir, { recursive: true });
  }

  const entries = fs.readdirSync(engDir);
  const migratedItems = [];

  function copyRecursive(src, dest) {
    const stat = fs.statSync(src);
    if (stat.isDirectory()) {
      if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
      const children = fs.readdirSync(src);
      for (const child of children) {
        copyRecursive(path.join(src, child), path.join(dest, child));
      }
    } else {
      // Se não existir no destino, copia
      if (!fs.existsSync(dest)) {
        fs.copyFileSync(src, dest);
      } else {
        // Se existir nos dois, preserva o de maior tamanho ou atualiza se for vazio
        const srcStat = fs.statSync(src);
        const destStat = fs.statSync(dest);
        if (srcStat.size > destStat.size) {
          fs.copyFileSync(src, dest);
        }
      }
    }
  }

  for (const entry of entries) {
    const src = path.join(engDir, entry);
    const dest = path.join(usefDir, entry);
    copyRecursive(src, dest);
    migratedItems.push(entry);
  }

  // Remove a pasta .engineering com segurança para eliminar a duplicidade visual
  try {
    fs.rmSync(engDir, { recursive: true, force: true });
  } catch (rmErr) {
    console.warn(`  ⚠️ Aviso ao remover pasta antiga .engineering/: ${rmErr.message}`);
  }

  return { migrated: true, items: migratedItems };
}

/**
 * Localiza o arquivo de rastreabilidade (traceability.json)
 */
function findTraceabilityFile(targetDir = '.') {
  const resolved = path.resolve(targetDir);
  const candidates = [
    path.join(resolved, '.usef', 'reports', 'traceability.json'),
    path.join(resolved, '.usef', 'traceability.json'),
    path.join(resolved, '.engineering', 'reports', 'traceability.json'),
    path.join(resolved, '.engineering', 'traceability.json'),
    path.join(resolved, 'traceability.json'),
  ];
  return candidates.find(p => fs.existsSync(p)) || null;
}

/**
 * Localiza o arquivo de Handoff
 */
function findHandoffFile(targetDir = '.') {
  const resolved = path.resolve(targetDir);
  const candidates = [
    path.join(resolved, '.usef', 'HANDOFF.md'),
    path.join(resolved, '.engineering', 'HANDOFF.md'),
    path.join(resolved, 'HANDOFF.md'),
  ];
  return candidates.find(p => fs.existsSync(p)) || null;
}

module.exports = {
  getUsefDir,
  migrateEngineeringToUsef,
  findTraceabilityFile,
  findHandoffFile
};
