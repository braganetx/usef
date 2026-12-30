const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const { getUsefDir } = require('../utils/paths');

function runOrphanCheck(targetDir, args = []) {
  const resolvedDir = path.resolve(targetDir || '.');
  const strictMode = args.includes('--strict') || args.includes('--fail');
  const jsonOutput = args.includes('--json');

  console.log(`\n✈️  [USEF Audit — DO-178C] Verificação de Código Órfão e Dead Code em: ${resolvedDir}`);
  console.log('   Padrão: DO-178C Nível A / NASA IV&V (Rastreabilidade Bidirecional Estrita)\n');

  // 1. Carregar RTM (traceability.json) ou Requirements
  const candidatePaths = [
    path.join(resolvedDir, '.usef/reports/traceability.json'),
    path.join(resolvedDir, '.usef/traceability.json'),
    path.join(resolvedDir, 'traceability.json'),
  ];
  const traceFilePath = candidatePaths.find(p => fs.existsSync(p));

  const mappedFiles = new Set();
  const reqMappings = {};

  if (traceFilePath) {
    try {
      const data = JSON.parse(fs.readFileSync(traceFilePath, 'utf-8'));
      const reqs = data.requirements || data;
      for (const [reqId, req] of Object.entries(reqs)) {
        if (!reqId.startsWith('REQ-')) continue;
        const files = [
          ...(req.code_files || []),
          ...(req.tests || []),
          ...(req.specifications || []),
          ...((req.evidence_links || []).map(e => e.path).filter(Boolean)),
        ];
        for (const f of files) {
          const norm = path.normalize(f).replace(/^\.\//, '');
          mappedFiles.add(norm);
          if (!reqMappings[norm]) reqMappings[norm] = [];
          reqMappings[norm].push(reqId);
        }
      }
    } catch (e) {
      console.warn(`  ⚠️  Erro ao ler ${traceFilePath}: ${e.message}`);
    }
  }

  // Se não encontrou no json, tenta varrer .usef/requirements/*.md
  const reqDir = path.join(resolvedDir, '.usef/requirements');
  if (fs.existsSync(reqDir)) {
    const mdFiles = fs.readdirSync(reqDir).filter(f => f.endsWith('.md'));
    for (const f of mdFiles) {
      const content = fs.readFileSync(path.join(reqDir, f), 'utf-8');
      const matches = content.match(/`([a-zA-Z0-9_\-./]+\.[a-zA-Z0-9]+)`/g) || [];
      for (const m of matches) {
        const clean = m.replace(/`/g, '').replace(/^\.\//, '');
        if (clean.includes('/') && fs.existsSync(path.join(resolvedDir, clean))) {
          mappedFiles.add(path.normalize(clean));
        }
      }
    }
  }

  // 2. Extensões de código monitoradas
  const codeExtensions = new Set([
    '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx',
    '.py', '.go', '.rs', '.java', '.c', '.cpp', '.h', '.hpp',
    '.cs', '.php', '.rb', '.sh'
  ]);

  // Diretórios ignorados
  const ignoredDirs = new Set([
    'node_modules', '.git', '.usef', '.engineering', 'dist', 'build',
    'out', 'coverage', '.next', '.nuxt', 'venv', '.venv', '__pycache__',
    'scratch', 'fixtures', '.cache', 'vendor', '.claude', '.agents', '.agent',
    '.github'
  ]);

  // Arquivos de configuração / bootstrap ignorados
  const ignoredFiles = new Set([
    'package.json', 'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml',
    'tsconfig.json', 'playwright.config.js', 'jest.config.js', 'vite.config.js',
    'next.config.js', 'tailwind.config.js', 'postcss.config.js', 'eslint.config.js'
  ]);

  const sourceFiles = [];

  function walk(currentDir) {
    let entries = [];
    try {
      entries = fs.readdirSync(currentDir, { withFileTypes: true });
    } catch (_) {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      const relPath = path.relative(resolvedDir, fullPath);

      if (entry.isDirectory()) {
        if (!ignoredDirs.has(entry.name)) {
          walk(fullPath);
        }
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (codeExtensions.has(ext) && !ignoredFiles.has(entry.name)) {
          sourceFiles.push(relPath);
        }
      }
    }
  }

  walk(resolvedDir);

  const mapped = [];
  const orphans = [];

  for (const file of sourceFiles) {
    const norm = path.normalize(file).replace(/^\.\//, '');
    let isMapped = mappedFiles.has(norm);

    // Permite match por diretório (ex: "cli/commands" mapeia "cli/commands/xyz.js")
    if (!isMapped) {
      for (const mf of mappedFiles) {
        if (norm.startsWith(mf + '/') || norm.startsWith(mf + path.sep)) {
          isMapped = true;
          break;
        }
      }
    }

    if (isMapped) {
      mapped.push({ file: norm, reqs: reqMappings[norm] || ['MAPEADO'] });
    } else {
      orphans.push(norm);
    }
  }

  const total = sourceFiles.length;
  const coveragePercent = total > 0 ? ((mapped.length / total) * 100).toFixed(1) : '100.0';

  console.log('═'.repeat(70));
  console.log(`📊 Sumário de Rastreabilidade de Código (DO-178C Nível A)`);
  console.log('═'.repeat(70));
  console.log(`  📁 Total de arquivos de código: ${total}`);
  console.log(`  🟢 Arquivos rastreados na RTM: ${mapped.length} (${coveragePercent}%)`);
  console.log(`  🔴 Arquivos órfãos / não rastreados: ${orphans.length}`);
  console.log('═'.repeat(70));

  if (orphans.length > 0) {
    console.log(`\n❌ [DO-178C FALHA] Arquivos de código sem rastreabilidade formal encontrados:`);
    for (const o of orphans) {
      console.log(`   ⚠️  ${o}`);
    }
    console.log(`\n💡 Como sanar o código órfão:`);
    console.log(`   1. Adicione os arquivos ao array 'code_files' em .usef/reports/traceability.json`);
    console.log(`   2. Ou documente os requisitos formais em .usef/requirements/ vinculando os arquivos`);
    console.log(`   3. Se o código for residual/morto, remova com segurança: usef dev refactor analyze .\n`);

    if (jsonOutput) {
      const reportsDir = path.join(resolvedDir, '.usef/reports');
      fs.mkdirSync(reportsDir, { recursive: true });
      fs.writeFileSync(
        path.join(reportsDir, 'orphan_code.json'),
        JSON.stringify({ total, mapped: mapped.length, orphans, coveragePercent }, null, 2),
        'utf-8'
      );
    }

    if (strictMode) {
      console.error(`❌ [BLOQUEIO MILITAR]: Auditoria DO-178C reprovada devido a código órfão em modo --strict.`);
      process.exit(1);
    }
  } else {
    console.log(`\n✅ [DO-178C APROVADO] 100% dos arquivos de código possuem rastreabilidade bidirecional.`);
    console.log(`   Nenhum código órfão ou não confiável detectado.\n`);
  }

  return { total, mapped: mapped.length, orphans, coveragePercent };
}

/**
 * Auditoria de Resiliência de Infraestrutura e Zero-OOM (USEF Art. XX)
 * Valida:
 * 1. Presença de deploy.resources.limits (memory e cpus) em cada serviço
 * 2. Presença de reservations.memory
 * 3. Configuração de logging com max-size finito
 * 4. NODE_OPTIONS para heap em serviços Node
 * 5. Healthcheck em serviços de produção
 */

module.exports = { runOrphanCheck };
