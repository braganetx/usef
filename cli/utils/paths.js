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
 * Copia um arquivo do projeto para .usef/backups/<data e hora>/<caminho> antes de ele ser substituído.
 * Mesma convenção de tools/usef_compile.py. Devolve o caminho da cópia, relativo ao projeto.
 */
function backupFile(projectRoot, file) {
  const resolved = path.resolve(projectRoot);
  const now = new Date();
  const two = n => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${two(now.getMonth() + 1)}${two(now.getDate())}-${two(now.getHours())}${two(now.getMinutes())}${two(now.getSeconds())}-${String(now.getMilliseconds()).padStart(3, '0')}`;
  const relative = path.relative(resolved, path.resolve(file));
  let copy;
  let attempt = 0;
  do {
    copy = path.join(resolved, '.usef', 'backups', `${stamp}${String(attempt++).padStart(3, '0')}`, relative);
  } while (fs.existsSync(copy));
  fs.mkdirSync(path.dirname(copy), { recursive: true });
  fs.copyFileSync(file, copy, fs.constants.COPYFILE_EXCL);
  return path.relative(resolved, copy);
}

/**
 * Destino da migração que é link para dentro de `engDir`, ou null. Copiar por cima dele ou apagar a
 * pasta antiga destruiria o original. A pasta sai do lugar por um instante: link que quebra depende dela.
 */
function dependsOn(engDir, usefDir) {
  const targets = [usefDir, path.join(usefDir, 'backups')];
  (function walk(src, dest) {
    for (const entry of fs.readdirSync(src)) {
      targets.push(path.join(dest, entry));
      if (fs.statSync(path.join(src, entry)).isDirectory()) walk(path.join(src, entry), path.join(dest, entry));
    }
  })(engDir, usefDir);

  const aside = fs.mkdtempSync(`${engDir}-`);
  const moved = path.join(aside, 'engineering');
  try {
    fs.renameSync(engDir, moved);
  } catch (e) {
    fs.rmdirSync(aside);
    throw e;
  }
  try {
    return targets.find(p => fs.lstatSync(p, { throwIfNoEntry: false }) && !fs.existsSync(p)) || null;
  } finally {
    fs.renameSync(moved, engDir); // se falhar, o erro do Node mostra os dois caminhos
    fs.rmdirSync(aside);
  }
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
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }

  const link = dependsOn(engDir, usefDir);
  if (link) {
    console.warn(`  ⚠️ ${path.relative(resolved, link)} é um link quebrado ou que depende de .engineering/; a pasta antiga foi mantida, sem migração.`);
    return { migrated: false, isSymlink: true };
  }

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
        // Se existir nos dois com conteúdo diferente, fica o maior e o outro vai para .usef/backups/
        if (fs.readFileSync(src).equals(fs.readFileSync(dest))) return;
        const keepLegacy = stat.size > fs.statSync(dest).size;
        const copy = backupFile(resolved, keepLegacy ? dest : src);
        console.warn(`  ⚠️ ${path.relative(resolved, dest)} existia nas duas pastas; ficou a versão de ${keepLegacy ? '.engineering/' : '.usef/'}, a outra está em ${copy}`);
        if (keepLegacy) fs.copyFileSync(src, dest);
      }
    }
  }

  for (const entry of entries) {
    const src = path.join(engDir, entry);
    const dest = path.join(usefDir, entry);
    copyRecursive(src, dest);
    migratedItems.push(entry);
  }

  // Remove a pasta .engineering para eliminar a duplicidade; tudo já está em .usef/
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
 * Requisitos da matriz como lista com `req_id`, tanto do formato atual
 * (objeto com `requirements`) quanto do legado (lista).
 */
function traceabilityItems(data) {
  const requirements = data?.requirements ?? data;
  if (Array.isArray(requirements)) return requirements;
  if (!requirements || typeof requirements !== 'object') throw new Error('formato desconhecido');
  return Object.entries(requirements).map(([req_id, item]) => ({ req_id, ...item }));
}

// Só a linha `> **Status:** X`: a palavra no meio do título ou da descrição não conta.
const BUG_STATUS = /^([> \t]*\**Status:\**[ \t]*)(.+?)([ \t]*)$/m;

/** Situação de um registro de bug, sem a marcação Markdown. */
function bugStatus(content) {
  return content.match(BUG_STATUS)?.[2] || 'UNKNOWN';
}

/**
 * Primeiro argumento que não é opção, ou o diretório atual. Opção desconhecida encerra
 * com erro: `--dry-run` ignorado em silêncio gravaria arquivos que o usuário só queria simular.
 */
function targetArg(args, allowed = []) {
  const unknown = args.find(a => a.startsWith('-') && !allowed.includes(a));
  if (unknown) {
    console.error(`❌ [USEF] Opção desconhecida: "${unknown}". Execute "usef --help". Nada foi alterado.`);
    process.exit(1);
  }
  return args.find(a => !a.startsWith('-')) || '.';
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
  backupFile,
  migrateEngineeringToUsef,
  traceabilityItems,
  bugStatus,
  BUG_STATUS,
  targetArg,
  findTraceabilityFile,
  findHandoffFile
};
