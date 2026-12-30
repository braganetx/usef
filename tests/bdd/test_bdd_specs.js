/**
 * Cenários de SPEC-001 a SPEC-004, executados sobre a CLI real.
 * O nome de cada teste é o título do cenário: é assim que `tools/usef_bdd.py` liga os dois.
 * Ao mudar um passo, confira o teste e atualize `scenarios` em `.usef/reports/traceability.json`.
 */

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../..');
const CLI = path.join(ROOT, 'cli/bin/usef');
const SIMULATOR = path.join(ROOT, 'pillars/product/simulador_unit_economics.py');
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT' && !k.startsWith('GIT_')));

let base;
before(() => { base = fs.mkdtempSync(path.join(os.tmpdir(), 'usef-bdd-')); });
after(() => { fs.rmSync(base, { recursive: true, force: true }); });

function run(cmd, args, cwd = ROOT) {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf-8', env: ENV });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}
const usef = (args, cwd) => run(CLI, args, cwd);
function approved(r, ...patterns) {
  assert.strictEqual(r.status, 0, r.out);
  for (const p of patterns) assert.match(r.out, p);
  return r.out;
}
function project(name, files) {
  const dir = path.join(base, name);
  fs.mkdirSync(dir, { recursive: true });
  for (const [rel, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), typeof content === 'string' ? content : JSON.stringify(content));
  }
  return dir;
}
function number(out, label) {
  const found = out.match(new RegExp(`${label}:?\\s*(?:R\\$ )?([\\d.]+)`));
  assert.ok(found, `"${label}" ausente em:\n${out}`);
  return Number(found[1]);
}
// Aproximação usada também em tests/unit/test_context_engine.js: 1 token ≈ 4 caracteres.
const tokens = (text) => text.length / 4;

describe('SPEC-001: viabilidade de produto', () => {
  const simulate = (...args) => approved(run('python3', [SIMULATOR, ...args]));

  test('Simulação bem-sucedida de Unit Economics com margem bruta viável', () => {
    const out = simulate('--ticket', '350', '--modelo', 'deepseek-v3');
    assert.ok(number(out, 'Custo Tokens \\(BRL\\)') < 5, out);
    assert.strictEqual(number(out, 'Margem Bruta'), 95.31);
    assert.ok(out.includes('VIÁVEL (Margem >= 75%)') && !out.includes('INVIÁVEL'), out);
    assert.ok(number(out, 'Clientes p/ Break-even') < 10, out);
  });

  test('Simulação de produto inviável por custo excessivo de modelo de ponta', () => {
    const out = simulate('--ticket', '50', '--modelo', 'deepseek-r1', '--conversas-dia', '40', '--cache', '0');
    assert.ok(number(out, 'Margem Bruta') < 50, out);
    assert.ok(out.includes('INVIÁVEL / ALTO RISCO (Margem < 75%)'), out);
  });

  test('Avaliação dos 4 Filtros da Morte Súbita', () => {
    const filters = ['Dor Real', 'Disposição a Pagar', 'Viabilidade Técnica', 'Defensabilidade'];
    const idea = `Clínicas pagam por agenda.\n\n## Evidências\n${filters.map(f => `- ${f}: CONFIRMED — fonte.md — "Relato sobre ${f} colhido."`).join('\n')}\n`;
    const dir = project('filtros', {
      'ideia.md': idea, 'fonte.md': filters.map(f => `Relato sobre ${f} colhido.`).join('\n'),
      'sem-fonte.md': idea.replace(/^- Dor Real.*$/m, '- Dor Real: NOT_VERIFIABLE — sem fonte'),
    });
    approved(usef(['product', 'eval', 'ideia.md', '--ticket', '99'], dir), /🟢 GO/);
    const open = usef(['product', 'eval', 'sem-fonte.md', '--ticket', '99'], dir);
    assert.notStrictEqual(open.status, 0, open.out);
    assert.doesNotMatch(open.out, /🟢 GO/);
  });
});

describe('SPEC-002: ciclo de vida e contexto', () => {
  test('Geração de contexto para fase de Produto', () => {
    const out = approved(usef(['context', 'product']), /CONSTITUTION\.md/, /FILTRO-MORTE-SUBITA\.md/, /SCORECARD-PRODUTO/);
    assert.ok(tokens(out) <= 4000, `${tokens(out)} tokens`);
  });

  test('Geração de contexto para fase de Planejamento Greenfield', () => {
    const out = approved(usef(['context', 'plan', 'greenfield']), /AGENTS\.md/, /WORKFLOW: Greenfield/);
    assert.ok(tokens(out) <= 5000, `${tokens(out)} tokens`);
  });

  test('Geração de contexto atômico para implementação de Tarefa (Task)', () => {
    const out = approved(usef(['context', 'task', 'Criar Auth JWT']), /Criar Auth JWT/, /Zero POG \(Artigo XI\)/, /TDD Obrigatório \(Artigo VII\)/);
    assert.ok(tokens(out) < 3500, `${tokens(out)} tokens`);
  });

  test('Transição formal da máquina de estados do artefato', () => {
    const after = (name, body) => {
      const dir = project(name, {
        'a.test.js': `require('node:test').test('a', () => { ${body} });\n`,
        'traceability.json': { requirements: { 'REQ-001': {
          title: 't', tests: ['a.test.js'], confidence: 'INFERRED', status: 'IMPLEMENTED',
          evidence_links: [{ type: 'test', path: 'a.test.js', command: 'node --test a.test.js' }],
        } } },
      });
      const { status } = usef(['audit', 'rtm', dir, '--verify']);
      const req = JSON.parse(fs.readFileSync(path.join(dir, 'traceability.json'), 'utf-8')).requirements['REQ-001'];
      return [status === 0, req.status, req.confidence];
    };
    assert.deepStrictEqual(after('estado-verde', ''), [true, 'VERIFIED', 'CONFIRMED']);
    assert.deepStrictEqual(after('estado-vermelho', "throw new Error('x')"), [false, 'TESTED', 'GAP']);
  });
});

describe('SPEC-003: auditoria', () => {
  before(() => {
    const scripts = path.join(ROOT, 'pillars/audit/scripts');
    for (const f of fs.readdirSync(scripts).filter(f => f.endsWith('.sh'))) fs.accessSync(path.join(scripts, f), fs.constants.X_OK);
  });

  test('Execução do Scanner Anti-POG com pontuação perfeita', () => {
    approved(usef(['audit', 'scan', 'tests/fixtures/clean_project']),
      /Achados Detectados:\s+0/, /Score:\*{0,2}\s+100\/100/, /Enterprise Grade — Aprovado para M&A/);
  });

  test('Detecção de credenciais expostas pelo scanner de segredos', () => {
    const dir = project('segredo', { 'src/a.py': `x = 1\nCHAVE = "${'AKIA'}${'Q7'.repeat(8)}"\n` });
    const r = run('bash', [path.join(ROOT, 'pillars/audit/scripts/secret_leak_scan.sh'), dir]);
    assert.notStrictEqual(r.status, 0, r.out);
    assert.match(r.out, /src\/a\.py:2\b/);
  });

  test('Auditoria de licenças de software livre (IP & Compliance)', () => {
    const audit = (name, licenses) => usef(['audit', 'licenses', project(name, {
      'package.json': { name: 'p', license: 'MIT', dependencies: Object.fromEntries(licenses.map((_, i) => [`d${i}`, '1'])) },
      'package-lock.json': { lockfileVersion: 3, packages: { '': {}, ...Object.fromEntries(licenses.map((license, i) => [`node_modules/d${i}`, { version: '1.0.0', license }])) } },
    })]);
    const permissive = ['MIT', 'Apache-2.0', 'BSD-3-Clause'];
    approved(audit('livres', permissive), /Propriedade Intelectual Aprovada \(3 dependências verificadas\)/);
    const viral = audit('viral', [...permissive, 'GPL-3.0']);
    assert.notStrictEqual(viral.status, 0, viral.out);
    assert.match(viral.out, /GPL-3\.0/);
  });
});

describe('SPEC-004: linha de comando', () => {
  test('Exibição do menu principal de ajuda', () => {
    approved(usef(['--help']), /USEF — Universal Software Engineering Framework/,
      /Inicialização/, /Pilar 1/, /Pilar 2/, /Pilar 3/, /Motor Cirúrgico de Contexto/);
  });

  test('Inicialização de novo projeto com a estrutura .usef/', () => {
    const dir = project('init', {});
    approved(usef(['init', dir]));
    for (const f of ['project.yaml', 'CONSTITUTION.md']) assert.ok(fs.statSync(path.join(dir, '.usef', f)).isFile(), f);
    for (const d of ['requirements', 'reports']) assert.ok(fs.statSync(path.join(dir, '.usef', d)).isDirectory(), d);
  });

  test('Execução do comando de simulação econômica via CLI', () => {
    const out = approved(usef(['product', 'economics', '--ticket', '500', '--modelo', 'deepseek-v3']), /R\$ 500\.00/);
    assert.ok(number(out, 'Margem Bruta') > 0, out);
  });

  test('Tratamento de subcomando inválido ou inexistente', () => {
    const r = usef(['comando-inexistente']);
    assert.strictEqual(r.status, 1, r.out);
    assert.match(r.out, /Comando desconhecido.*comando-inexistente/);
  });
});
