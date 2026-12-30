const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const FRAMEWORK_ROOT = path.resolve(__dirname, '../..');
const TEMPLATES_DIR = path.join(FRAMEWORK_ROOT, 'cli', 'templates');

// O package.json da raiz é a única origem da versão; sem ele a CLI deve falhar, não supor.
const USEF_VERSION = JSON.parse(fs.readFileSync(path.join(FRAMEWORK_ROOT, 'package.json'), 'utf-8')).version;

const KB_DIRS = [
  'discovery', 'design', 'requirements', 'domain', 'architecture', 'decisions', 'specifications',
  'test-strategy', 'security', 'operations', 'migrations', 'reports', 'bugs',
];

/** Arquivos do projeto que são cópia fiel do framework. As regras de LLM vêm de compileRules. */
function frameworkCopies() {
  const read = (...parts) => fs.readFileSync(path.join(FRAMEWORK_ROOT, ...parts), 'utf-8');
  const copies = [
    ['.usef/CONSTITUTION.md', read('CONSTITUTION.md')],
    ['.usef/USEF_CONTEXT.md', read('cli/templates/USEF_CONTEXT.md')],
    ['.usef/USEF_AGENTS.md', read('cli/templates/USEF_AGENTS.md')],
    ['.usef/operations/DEV_OPS_RESILIENCE.md', read('templates/devops/DEV_OPS_RESILIENCE.md')],
  ];
  for (const file of fs.readdirSync(path.join(TEMPLATES_DIR, 'skills')).filter(f => f.endsWith('.md'))) {
    const content = read('cli/templates/skills', file);
    copies.push([`.claude/skills/${file}`, content], [`.agents/skills/${file}`, content]);
  }
  return copies;
}

/** Conteúdo inicial do .usef/project.yaml, com a linguagem detectada pelos manifestos. */
function projectManifest(projectDir) {
  const has = file => fs.existsSync(path.join(projectDir, file));
  let [language, runtime] = ['typescript', 'node'];
  if (has('pyproject.toml') || has('requirements.txt')) [language, runtime] = ['python', 'python3'];
  else if (has('Cargo.toml')) [language, runtime] = ['rust', 'native'];
  else if (has('go.mod')) [language, runtime] = ['go', 'native'];
  const name = path.basename(projectDir);
  return `# USEF Project Manifest
id: "${name}"
name: "${name}"
version: "1.0.0"
mode: "greenfield" # greenfield | existing | evolution | migration
usef_version: "${USEF_VERSION}"
technology_profile:
  language: "${language}"
  runtime: "${runtime}"
  architecture_style: "modular-monolith"
quality_gates:
  min_requirement_coverage: 100
  min_confidence_index: 90.0
`;
}

/**
 * Chama o único gerador dos arquivos de LLM (tools/usef_compile.py).
 * Com '--check', devolve [{ state, file }] do que falta ou diverge.
 */
function compileRules(projectDir, ...flags) {
  const script = path.join(FRAMEWORK_ROOT, 'tools', 'usef_compile.py');
  const res = spawnSync('python3', [script, projectDir, ...flags], { encoding: 'utf-8' });
  if (res.error) throw new Error(`usef compile não executou: ${res.error.message}`);
  const drift = [...res.stdout.matchAll(/^(AUSENTE|DIVERGENTE): (.+)$/gm)].map(([, state, file]) => ({ state, file }));
  if (res.status !== 0 && !(flags.includes('--check') && drift.length)) {
    throw new Error(`usef compile falhou: ${(res.stderr || res.stdout).trim()}`);
  }
  if (!flags.includes('--check')) process.stdout.write(res.stdout);
  return drift;
}

module.exports = { FRAMEWORK_ROOT, USEF_VERSION, KB_DIRS, frameworkCopies, projectManifest, compileRules };
