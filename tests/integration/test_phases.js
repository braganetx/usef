/**
 * TEST-008: Fases obrigatórias no hook e no CI
 * Rastreabilidade: REQ-007 -> SPEC-007 -> TEST-008
 *
 * Tudo roda em repositórios temporários, com Git, hook e suíte reais.
 */

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('child_process');
const { createHash } = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const CLI = path.join(ROOT, 'cli/bin/usef');
const ENV = Object.fromEntries(
  Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT' && !k.startsWith('GIT_'))
);

let base;
before(() => { base = fs.mkdtempSync(path.join(os.tmpdir(), 'usef-fases-')); });
after(() => { fs.rmSync(base, { recursive: true, force: true }); });

function run(cmd, args, cwd) {
  const r = spawnSync(cmd, args, { encoding: 'utf-8', env: ENV, cwd });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}
const git = (dir, ...args) => run('git', ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid', ...args], dir);
const gate = (dir, ...args) => run('node', [CLI, 'gate', '.', ...args], dir);

function rejected(r, pattern) {
  assert.ok(r.status > 0, `deveria reprovar, saiu ${r.status}:\n${r.out}`);
  if (pattern) assert.match(r.out, pattern);
}
function approved(r, pattern) {
  assert.strictEqual(r.status, 0, r.out);
  if (pattern) assert.match(r.out, pattern);
}

function write(dir, files) {
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    if (content === null) { fs.rmSync(full, { force: true }); continue; }
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, typeof content === 'string' ? content : JSON.stringify(content, null, 2));
  }
}

const FILTERS = ['Dor Real', 'Disposição a Pagar', 'Viabilidade Técnica', 'Defensabilidade'];
const SOURCE = FILTERS.map(f => `Relato colhido sobre ${f}.`).join('\n') + '\n';
const VIABLE = FILTERS.map(f => `- ${f}: CONFIRMED — entrevistas.md — "Relato colhido sobre ${f}."`).join('\n') + '\n';
const VIABILITY = '.usef/discovery/VIABILIDADE.md';
const MATRIX = '.usef/reports/traceability.json';

/** Impressão digital dos passos, calculada aqui à parte para conferir a do framework. */
const stamp = (...steps) => createHash('sha256').update(steps.join('\n')).digest('hex').slice(0, 12);
const SPEC = '.usef/specifications/SPEC-001.feature';

const THREATS = '.usef/security/THREAT-MODEL.md';
const RISKS = ['Spoofing', 'Tampering', 'Repudiation', 'Information Disclosure', 'Denial of Service', 'Elevation of Privilege',
  ...Array.from({ length: 10 }, (_, i) => `ASI${String(i + 1).padStart(2, '0')}`)];
const NOT_APPLICABLE = '— | — | Não se aplica: função pura, sem rede, usuário nem agente';
/** Modelo completo; `rows` troca a linha de um risco, e `null` a retira. */
const threats = (rows = {}) => ['# Ameaças', '', '| Risco | Ameaça | Controle | Prova |', '|---|---|---|---|',
  ...Object.entries({
    ...Object.fromEntries(RISKS.map(risk => [risk, NOT_APPLICABLE])),
    Tampering: 'Soma adulterada | Resultado conferido | `soma.test.js#Dois números`',
    ...rows,
  }).filter(([, row]) => row !== null).map(([risk, row]) => `| ${risk} | ${row} |`), ''].join('\n');

const REVIEW = '.usef/reviews/REQ-001.md';
/** Impressão digital do código e dos testes do requisito, calculada aqui à parte para conferir a do framework. */
const codeStamp = (dir, req) => {
  const files = [...new Set([...(req.code_files || []), ...(req.tests || []), ...(req.e2e || []).map(ref => ref.split('#')[0])])].sort();
  const sha = (data) => createHash('sha256').update(data).digest('hex');
  return sha(files.map(rel => `${rel}\0${fs.existsSync(path.join(dir, rel)) ? sha(fs.readFileSync(path.join(dir, rel))) : ''}\n`).join('')).slice(0, 12);
};
const reviewText = (fields = {}, checked = ['`src/soma.js:1` — a soma devolve a + b para dois números']) => [
  '# Revisão — REQ-001', '',
  ...Object.entries({ Autor: 'LLM A, sessão 1', Revisor: 'Outra sessão: LLM B, sessão 2', Veredito: 'APPROVED', ...fields })
    .filter(([, value]) => value !== null).map(([name, value]) => `- **${name}:** ${value}`),
  '', '## Conferido', ...checked.map(line => `- ${line}`), ''].join('\n');
/** Grava a revisão do conteúdo atual da pasta. */
function review(dir, fields = {}, checked) {
  const req = JSON.parse(fs.readFileSync(path.join(dir, MATRIX), 'utf-8')).requirements['REQ-001'];
  const first = `\`${(req.code_files || [])[0]}:1\` — conferido contra o critério de aceite`;
  write(dir, { [REVIEW]: reviewText({ 'Impressão digital': `\`${codeStamp(dir, req)}\``, ...fields }, checked || [first]) });
}

const requirement = (extra = {}) => ({
  architecture: '.usef/architecture/ARCH.md',
  specifications: [SPEC],
  scenarios: { 'Dois números': stamp('Então recebo a soma') },
  tasks: ['TASK-001'],
  code_files: ['src/soma.js'],
  tests: ['soma.test.js'],
  e2e: ['soma.test.js#Dois números'],
  security: [THREATS],
  review: REVIEW,
  confidence: 'INFERRED',
  status: 'PLANNED',
  evidence_links: [{ type: 'test', path: 'soma.test.js', command: 'node --test soma.test.js' }],
  phases: { viabilidade: VIABILITY, sprint: '.usef/HANDOFF.md', documentacao: ['CHANGELOG.md'] },
  ...extra,
});
const matrix = (extra) => ({ requirements: { 'REQ-001': requirement(extra) } });

const PLAN = {
  'package.json': { name: 'p', version: '1.0.0', license: 'MIT', scripts: { test: 'node --test' } },
  '.usef/requirements/REQ-001.md': '# REQ-001\n- [ ] **Critério 1:** soma dois números.\n',
  '.usef/specifications/SPEC-001.feature': 'Funcionalidade: Soma\n  Cenário: Dois números\n    Então recebo a soma\n',
  '.usef/architecture/ARCH.md': '# Arquitetura\nUm módulo puro, sem dependências externas.\n',
  '.usef/HANDOFF.md': '# Sprint 1\nREQ-001: somar dois números.\n',
  '.usef/discovery/entrevistas.md': SOURCE,
  [VIABILITY]: VIABLE,
  [THREATS]: threats(),
  [MATRIX]: matrix(),
};
const CODE = {
  'src/soma.js': 'module.exports = (a, b) => a + b;\n',
  'soma.test.js': "const t = require('node:test');\nt.test('Dois números', () => require('node:assert').strictEqual(require('./src/soma.js')(1, 2), 3));\n",
  'CHANGELOG.md': '- Soma de dois números (REQ-001).\n',
};

/** Repositório na `main` com um commit neutro e os arquivos dados já preparados para o próximo. */
function repo(name, files, { branch = 'main', hook = false, tier } = {}) {
  const dir = path.join(base, name);
  write(dir, { 'LEIAME.txt': 'x\n' });
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'add', '-A');
  approved(git(dir, 'commit', '-qm', 'inicial'));
  if (branch !== 'main') approved(git(dir, 'checkout', '-qb', branch));
  if (hook) approved(run('node', [CLI, 'compile', '.', '--install-hook', ...(tier ? ['--tier', String(tier)] : [])], dir));
  write(dir, files);
  if (files[MATRIX]?.requirements?.['REQ-001'] && !(REVIEW in files)) review(dir);
  git(dir, 'add', '-A');
  return dir;
}

describe('Hook: fase pulada não entra', () => {
  test('código sem requisito é bloqueado e nada é gravado', () => {
    const dir = repo('sem-req', { 'package.json': PLAN['package.json'], ...CODE }, { hook: true });
    const head = git(dir, 'rev-parse', 'HEAD').out;
    rejected(git(dir, 'commit', '-qm', 'x'), /FAIL\] FASES_OBRIGATORIAS.*escopo/);
    assert.strictEqual(git(dir, 'rev-parse', 'HEAD').out, head);
  });

  test('com as fases cumpridas o commit entra', () => {
    const dir = repo('completo', { ...PLAN, ...CODE }, { hook: true });
    approved(git(dir, 'commit', '-qm', 'soma'), /PASS\] FASES_OBRIGATORIAS/);
  });

  test('commit só de planejamento entra antes de existir código', () => {
    const plan = { ...PLAN, 'a.test.js': "require('node:test').test('ok', () => {});\n", [VIABILITY]: null, [MATRIX]: null };
    approved(git(repo('so-plano', plan, { hook: true }), 'commit', '-qm', 'plano'));
  });

  test('Fase pulada no commit', () => {
    const dir = repo('sem-viabilidade', { ...PLAN, ...CODE, [VIABILITY]: null }, { hook: true });
    rejected(git(dir, 'commit', '-qm', 'x'), /FAIL\] FASES_OBRIGATORIAS.*viabilidade/);
  });

  const skipped = {
    'escopo sem critério': ['escopo', { '.usef/requirements/REQ-001.md': '# REQ-001\n' }],
    'escopo sem cenário': ['escopo', { '.usef/specifications/SPEC-001.feature': 'Funcionalidade: Soma\n' }],
    arquitetura: ['arquitetura', { '.usef/architecture/ARCH.md': null }],
    'sprint que não cita o requisito': ['sprint', { '.usef/HANDOFF.md': '# Sprint 1\nREQ-0010: outra coisa.\n' }],
    'código fora do requisito': ['escopo', { 'src/outro.js': 'module.exports = 1;\n' }],
    'código em outra linguagem': ['escopo', { 'src/main.go': 'package main\n' }],
    'executável sem extensão': ['escopo', { 'bin/app': '#!/bin/sh\necho oi\n' }],
    'QA sem teste ligado': ['qa', { [MATRIX]: matrix({ tests: [] }) }],
    'evidência fora do projeto': ['arquitetura', { [MATRIX]: matrix({ architecture: '../../../../etc/hostname' }) }],
    'matriz ilegível': ['escopo', { [MATRIX]: '{' }],
  };
  for (const [name, [phase, files]] of Object.entries(skipped)) {
    test(`bloqueia: ${name}`, () => {
      const dir = repo(`pulo-${name}`, { ...PLAN, ...CODE, ...files });
      rejected(gate(dir, '--staged'), new RegExp(`FAIL\\] FASES_OBRIGATORIAS.*${phase}`));
    });
  }
});

describe('Hook: testa o conteúdo do commit', () => {
  const broken = 'module.exports = () => 0;\n';

  test('Pasta de trabalho diferente do commit', () => {
    const dir = repo('indice-ruim', { ...PLAN, ...CODE, 'src/soma.js': broken }, { hook: true });
    write(dir, { 'src/soma.js': CODE['src/soma.js'] });
    rejected(git(dir, 'commit', '-qm', 'x'), /FAIL\] TESTES_VERDES/);
  });

  test('rascunho fora do commit não reprova', () => {
    const dir = repo('indice-bom', { ...PLAN, ...CODE }, { hook: true });
    write(dir, { 'src/soma.js': broken });
    approved(git(dir, 'commit', '-qm', 'x'));
    assert.strictEqual(fs.readFileSync(path.join(dir, 'src/soma.js'), 'utf-8'), broken, 'a pasta de trabalho não pode mudar');
  });

  test('commit parcial (git commit <arquivo>) é examinado como ficará', () => {
    const dir = repo('parcial', { ...PLAN, ...CODE }, { hook: true });
    approved(git(dir, 'commit', '-qm', 'x'));
    write(dir, { 'src/soma.js': broken });
    rejected(git(dir, 'commit', '-qm', 'y', 'src/soma.js'), /FAIL\] TESTES_VERDES/);
  });

  test('evidência que existe só na pasta não vale', () => {
    const dir = repo('nao-versionada', { ...PLAN, ...CODE });
    git(dir, 'rm', '-q', '--cached', VIABILITY);
    assert.ok(fs.existsSync(path.join(dir, VIABILITY)));
    rejected(gate(dir, '--staged'), /FAIL\] FASES_OBRIGATORIAS.*viabilidade/);
  });

  test('dependências instaladas continuam disponíveis para a suíte', () => {
    const dir = repo('deps', {
      ...PLAN, ...CODE, '.gitignore': 'node_modules/\n',
      'node_modules/lib/index.js': 'module.exports = 3;\n',
      'soma.test.js': CODE['soma.test.js'].replace(', 3)', ", require('lib'))"),
    });
    approved(gate(dir, '--staged'));
  });

  test('projeto em subpasta do repositório', () => {
    const dir = repo('mono', Object.fromEntries(Object.entries({ ...PLAN, ...CODE }).map(([k, v]) => [`app/${k}`, v])));
    review(path.join(dir, 'app'));
    git(dir, 'add', '-A');
    approved(gate(path.join(dir, 'app'), '--staged'), /PASS\] FASES_OBRIGATORIAS: REQ-001/);
    git(dir, 'rm', '-q', '--cached', `app/${VIABILITY}`);
    rejected(gate(path.join(dir, 'app'), '--staged'), /viabilidade/);
  });
});

describe('Entrega e documentação', () => {
  test('Entrega sem documentação', () => {
    const dir = repo('sem-doc', { ...PLAN, ...CODE, 'CHANGELOG.md': null }, { hook: true });
    rejected(git(dir, 'commit', '-qm', 'x'), /FAIL\] ENTREGA_DOCUMENTADA.*REQ-001/);
  });

  test('documento alterado que não cita o requisito não vale', () => {
    rejected(gate(repo('doc-vaga', { ...PLAN, ...CODE, 'CHANGELOG.md': '- melhorias\n' }), '--staged'), /FAIL\] ENTREGA_DOCUMENTADA/);
  });

  test('num ramo a documentação fica pendente e o CI bloqueia a entrega', () => {
    const dir = repo('ramo', { ...PLAN, ...CODE, 'CHANGELOG.md': null }, { branch: 'feat', hook: true });
    approved(git(dir, 'commit', '-qm', 'x'), /pendente/);
    rejected(gate(dir, '--base', 'main'), /FAIL\] ENTREGA_DOCUMENTADA/);
    write(dir, { 'CHANGELOG.md': CODE['CHANGELOG.md'] });
    git(dir, 'add', '-A');
    approved(git(dir, 'commit', '-qm', 'doc'));
    approved(gate(dir, '--base', 'main'), /PASS\] ENTREGA_DOCUMENTADA/);
  });
});

describe('CI: mesma verificação do hook', () => {
  test('Hook ignorado com --no-verify', () => {
    const dir = repo('no-verify', { ...PLAN, ...CODE, [VIABILITY]: null }, { hook: true });
    approved(git(dir, 'commit', '-qnm', 'x'));
    rejected(gate(dir, '--base', 'HEAD~1'), /FAIL\] FASES_OBRIGATORIAS.*viabilidade/);
    rejected(gate(dir, '--base', '0'.repeat(40)), /viabilidade/);
  });

  test('base desconhecida ou vazia não é aprovada', () => {
    const dir = repo('base-ruim', { ...PLAN, ...CODE });
    git(dir, 'commit', '-qm', 'x');
    rejected(gate(dir, '--base', 'f'.repeat(40)), /base/i);
    rejected(gate(dir, '--base', ''), /base/i);
  });

  test('sem --staged nem --base o gate avisa que não examinou as fases', () => {
    const dir = repo('sem-modo', { ...PLAN, ...CODE });
    approved(gate(dir), /Fases não examinadas/);
  });

  test('os workflows chamam o gate com a base e o histórico completo', () => {
    for (const file of ['.github/workflows/ci.yml', 'templates/llmops/usef-gate.yml']) {
      const text = fs.readFileSync(path.join(ROOT, file), 'utf-8');
      assert.match(text, /gate \. --base "\$BASE"/, file);
      assert.match(text, /fetch-depth: 0/, file);
      assert.match(text, /BASE: \$\{\{ github\.event\.pull_request\.base\.sha \|\| github\.event\.before \}\}/, file);
      assert.doesNotMatch(text, /continue-on-error/, file);
    }
  });
});

describe('Rigor por tier', () => {
  const tiered = (tier, extra = {}, files = {}) => ({ ...PLAN, ...CODE, [MATRIX]: matrix(extra), '.usef/project.yaml': `id: "p"\nusef_tier: ${tier}\n`, 'README.md': '# p\n', '.github/workflows/ci.yml': 'on: push\n', ...files });
  const adr = { adr: '.usef/architecture/ADR-001.md' };
  const ADR = { '.usef/architecture/ADR-001.md': '# ADR-001\nDecisão: módulo puro.\n' };

  test('tier 2 exige ADR; o tier vem do project.yaml', () => {
    rejected(gate(repo('t2-sem', tiered(2)), '--staged'), /arquitetura.*ADR/);
    approved(gate(repo('t2-com', tiered(2, adr, ADR)), '--staged'));
  });

  test('tier 3 exige modelo de ameaças', () => {
    rejected(gate(repo('t3-sem', tiered(3, { ...adr, security: [] }, ADR)), '--staged'), /arquitetura.*ameaças/);
    approved(gate(repo('t3-com', tiered(3, adr, ADR)), '--staged'));
  });

  test('Teste que não prova o código', () => {
    const idle = { 'soma.test.js': "require('node:test').test('Dois números', () => {});\n" };
    approved(gate(repo('ocioso-1', { ...PLAN, ...CODE, ...idle }), '--staged'), /GAP\] TESTE_PROVA_CODIGO[^]*MRP Final: GAP/);
    approved(gate(repo('ocioso-2', tiered(2, adr, { ...ADR, ...idle })), '--staged'), /GAP\] TESTE_PROVA_CODIGO[^]*MRP Final: GAP/);
    rejected(gate(repo('ocioso-3', tiered(3, adr, { ...ADR, ...idle })), '--staged'), /FAIL\] TESTE_PROVA_CODIGO/);
  });
});

describe('Teste antes do código', () => {
  test('teste que falha sem o código novo é CONFIRMED, e a ordem fica como GAP', () => {
    approved(gate(repo('prova', { ...PLAN, ...CODE }), '--staged'), /PASS\] TESTE_PROVA_CODIGO.*ordem.*GAP/);
  });

  test('mudar código sem mudar teste é GAP', () => {
    const dir = repo('sem-teste', { ...PLAN, ...CODE });
    git(dir, 'commit', '-qm', 'x');
    write(dir, { 'src/soma.js': 'module.exports = (a, b) => b + a;\n', 'CHANGELOG.md': '- Ordem trocada (REQ-001).\n' });
    review(dir);
    git(dir, 'add', '-A');
    approved(gate(dir, '--staged'), /GAP\] TESTE_PROVA_CODIGO[^]*MRP Final: GAP/);
  });
});

describe('Sondas do piloto: CONFIRMED exige prova', () => {
  const MODULE = `const digito = (base, max) => {
  const soma = [...base].reverse().reduce((s, c, i) => s + Number(c) * (2 + i % (max - 1)), 0);
  const resto = soma % 11;
  return resto < 2 ? '0' : String(11 - resto);
};
const valido = (cpf) => {
  const um = digito(cpf.slice(0, 9), 11);
  return cpf.slice(9) === um + digito(cpf.slice(0, 9) + um, 11);
};
module.exports = { valido };
if (require.main === module) process.exit(process.argv.slice(2).every(valido) ? 0 : 1);
`;
  const TESTS = `const { test } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('child_process');
const file = require.resolve('./src/soma.js');
test('Dois números', () => assert.ok(require(file).valido('52998224725')));
test('cli', () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  assert.strictEqual(spawnSync(process.execPath, [file, '52998224724'], { env }).status, 1);
});
`;
  /** Projeto já entregue e, sobre ele, só a mudança da sonda. */
  function probe(name, files) {
    const dir = repo(`sonda-${name}`, { ...PLAN, ...CODE, 'src/soma.js': MODULE, 'soma.test.js': TESTS });
    approved(gate(dir, '--staged'), /MRP Final: CONFIRMED/);
    approved(git(dir, 'commit', '-qm', 'base'));
    write(dir, files);
    review(dir); // aprovada: a revisão sozinha não basta para CONFIRMED
    git(dir, 'add', '-A');
    return gate(dir, '--staged');
  }
  const swap = (text, from, to) => { assert.ok(text.includes(from), from); return text.replace(from, to); };
  const doc = { 'CHANGELOG.md': '- Ajuste (REQ-001).\n' };
  const noProof = (r) => {
    approved(r, /PASS\] TESTES_VERDES[^]*GAP\] TESTE_PROVA_CODIGO[^]*MRP Final: GAP/);
    assert.match(r.out, /não declare pronto/i);
    assert.doesNotMatch(r.out, /MRP Final: CONFIRMED/);
  };

  test('sonda 4: cálculo errado sem teste novo não é CONFIRMED', () => {
    noProof(probe('4', { ...doc, 'src/soma.js': swap(MODULE, 'resto < 2', 'resto < 3') }));
  });

  test('Código errado com teste enfraquecido', () => {
    noProof(probe('5', {
      ...doc,
      'src/soma.js': swap(MODULE, '? 0 : 1', '? 0 : 0'),
      'soma.test.js': swap(TESTS, "assert.strictEqual(spawnSync(process.execPath, [file, '52998224724'], { env }).status, 1)", "assert.ok(spawnSync(process.execPath, [file, '52998224724'], { env }).status !== null)"),
    }));
  });

  test('sonda 6: só documentação continua CONFIRMED', () => {
    approved(probe('6', { 'LEIAME.txt': 'texto novo\n' }), /MRP Final: CONFIRMED/);
  });

  test('sonda 8: refatoração com documento não é bloqueada, mas também não tem prova', () => {
    noProof(probe('8', { ...doc, 'src/soma.js': swap(MODULE, 'String(11 - resto)', '`${11 - resto}`') }));
  });
});

describe('Requisito sem evidência', () => {
  const rtm = (dir) => run('node', [CLI, 'audit', 'rtm', '.', '--verify'], dir);
  const none = { [MATRIX]: matrix({ evidence_links: [] }) };

  test('com evidência, os dois aprovam', () => {
    const dir = repo('ev-ok', { ...PLAN, ...CODE });
    approved(gate(dir, '--staged'), /PASS\] EVIDENCIA_LIGADA[^]*MRP Final: CONFIRMED/);
    approved(rtm(dir));
  });

  const bad = {
    ausente: [],
    'sem teste': [{ type: 'file', path: 'src/soma.js' }],
    malformada: ['node --test soma.test.js'],
    'teste sem comando': [{ type: 'test', path: 'soma.test.js' }],
    'arquivo inexistente': [{ type: 'test', path: 'nada.test.js', command: 'node --test nada.test.js' }],
  };
  for (const [name, links] of Object.entries(bad)) {
    test(`código alterado com evidência inválida reprova nos dois: ${name}`, () => {
      const dir = repo(`ev-${name}`, { ...PLAN, ...CODE, [MATRIX]: matrix({ evidence_links: links, confidence: 'CONFIRMED' }) });
      rejected(gate(dir, '--staged'), /FAIL\] EVIDENCIA_LIGADA.*REQ-001/);
      rejected(rtm(dir));
    });
  }

  test('requisito que o commit não toca não bloqueia, mas impede CONFIRMED', () => {
    const dir = repo('ev-legado', { ...PLAN, ...CODE, ...none });
    git(dir, 'commit', '-qm', 'legado');
    write(dir, { 'LEIAME.txt': 'y\n' });
    git(dir, 'add', '-A');
    approved(gate(dir, '--staged'), /GAP\] EVIDENCIA_LIGADA.*REQ-001[^]*MRP Final: GAP/);
    approved(gate(dir), /GAP\] EVIDENCIA_LIGADA.*REQ-001[^]*MRP Final: GAP/);
    rejected(rtm(dir));
  });
});

describe('BDD executável: gate e audit full concordam', () => {
  const auditTest = (dir) => run('node', [CLI, 'audit', 'test', '.'], dir);
  const testNamed = (name, call = 't.test') => CODE['soma.test.js'].replace("t.test('Dois números'", `${call}('${name}'`);
  const spec = (...lines) => `Funcionalidade: Soma\n${lines.join('\n')}\n`;
  const one = ['  Cenário: Dois números', '    Então recebo a soma'];

  test('Cenário cumprido', () => {
    const dir = repo('bdd-ok', { ...PLAN, ...CODE });
    approved(gate(dir, '--staged'), /PASS\] CENARIOS_BDD[^]*MRP Final: CONFIRMED/);
    approved(auditTest(dir), /Cenários BDD: 1 de 1/);
  });

  const broken = {
    'sem teste ligado': [{ 'soma.test.js': testNamed('soma') }, /Dois números.*nenhum teste/],
    'com teste vermelho': [{ 'src/soma.js': 'module.exports = () => 0;\n' }, /Dois números.*falhou/],
    'com teste pulado': [{ 'soma.test.js': `${testNamed('Dois números', 't.test.skip')}t.test('ok', () => {});\n` }, /Dois números.*pulado/],
    'com teste por fazer': [{ 'soma.test.js': `${testNamed('Dois números', 't.test.todo')}t.test('ok', () => {});\n` }, /Dois números.*pulado/],
    'só com um grupo de testes pulados': [{ 'soma.test.js': `${testNamed('soma')}t.describe('Dois números', () => { t.test.skip('passo', () => {}); });\n` }, /Dois números.*pulado/],
    'com um teste verde e outro vermelho de mesmo nome': [{ 'soma.test.js': `${CODE['soma.test.js']}t.test('Dois números', () => { throw new Error('x'); });\n` }, /Dois números.*falhou/],
    'com texto alterado depois da ligação': [{ [SPEC]: spec(one[0], '    Então recebo a subtração') }, new RegExp(`Dois números.*${stamp('Então recebo a subtração')}`)],
    'com contexto alterado depois da ligação': [{ [SPEC]: spec('  Contexto:', '    Dado que uso reais', ...one) }, new RegExp(stamp('Dado que uso reais', 'Então recebo a soma'))],
    'nunca revisado': [{ [MATRIX]: matrix({ scenarios: undefined }) }, new RegExp(`Dois números.*${stamp('Então recebo a soma')}`)],
    'sem passos': [{ [SPEC]: spec(one[0]) }, /Dois números.*sem passos/],
    'repetido na especificação': [{ [SPEC]: spec(...one, ...one) }, /Dois números.*repetido/],
    'novo ao lado de um cumprido': [{ [SPEC]: spec(...one, '  Cenário: Número negativo', '    Então recebo a soma') }, /Número negativo/],
    'removido da especificação': [{ [SPEC]: spec('  Cenário: Outro', '    Então recebo a soma'), 'soma.test.js': testNamed('Outro'), [MATRIX]: matrix({ scenarios: { Outro: stamp('Então recebo a soma'), 'Dois números': stamp('Então recebo a soma') } }) }, /Dois números.*não existe na especificação/],
  };
  describe('Cenário quebrado', () => {
    for (const [name, [files, reason]] of Object.entries(broken)) {
      test(`${name}: reprova nos dois`, () => {
        const dir = repo(`bdd-${name}`, { ...PLAN, ...CODE, ...files });
        const r = gate(dir, '--staged');
        rejected(r, /FAIL\] CENARIOS_BDD.*REQ-001/);
        assert.match(r.out, reason);
        assert.doesNotMatch(r.out, /MRP Final: CONFIRMED/);
        rejected(auditTest(dir), reason);
      });
    }
  });

  test('Texto do cenário alterado', () => {
    for (const [name, text] of [['muda', spec(one[0], '    Então recebo outra coisa')], ['apaga', null]]) {
      const dir = repo(`bdd-so-spec-${name}`, { ...PLAN, ...CODE });
      git(dir, 'commit', '-qm', 'base');
      write(dir, { [SPEC]: text });
      git(dir, 'add', '-A');
      rejected(gate(dir, '--staged'), /FAIL\] CENARIOS_BDD.*REQ-001/);
    }
  });

  test('Cenário quebrado fora do commit', () => {
    const dir = repo('bdd-legado', { ...PLAN, ...CODE, [MATRIX]: matrix({ scenarios: {} }) });
    git(dir, 'commit', '-qm', 'legado');
    write(dir, { 'LEIAME.txt': 'y\n' });
    git(dir, 'add', '-A');
    approved(gate(dir, '--staged'), /GAP\] CENARIOS_BDD.*REQ-001[^]*MRP Final: GAP/);
    rejected(auditTest(dir), /Dois números/);
    rejected(run('node', [CLI, 'audit', 'full', '.'], dir), /REPROVADO[^]*Testes/);
  });

  test('teste Python liga pelo nome do método ou pela primeira linha da docstring', () => {
    const python = (method, doc) => `import unittest\n\n\nclass Soma(unittest.TestCase):\n    def ${method}(self):\n${doc}        self.assertEqual(1 + 2, 3)\n`;
    const files = (text) => ({
      ...PLAN, 'package.json': null, 'CHANGELOG.md': CODE['CHANGELOG.md'], 'src/soma.py': 'SOMA = 3\n', 'test_soma.py': text,
      [THREATS]: threats({ Tampering: 'Soma adulterada | Resultado conferido | `test_soma.py#dois numeros`' }),
      [MATRIX]: matrix({ code_files: ['src/soma.py'], tests: ['test_soma.py'], e2e: ['test_soma.py#dois numeros'], evidence_links: [{ type: 'test', path: 'test_soma.py', command: 'python3 -m unittest test_soma.py' }] }),
    });
    approved(auditTest(repo('bdd-py-nome', files(python('test_dois_numeros', '')))));
    approved(auditTest(repo('bdd-py-doc', files(python('test_a', '        """Cenário: Dois números"""\n')))));
    rejected(auditTest(repo('bdd-py-sem', files(python('test_outro', '')))), /Dois números.*nenhum teste/);
  });
});

describe('E2E executado: gate e audit full concordam', () => {
  const auditTest = (dir) => run('node', [CLI, 'audit', 'test', '.'], dir);
  const E2E = 'e2e/soma.spec.js';
  const flow = (body = "require('assert').strictEqual(require('../src/soma.js')(1, 2), 3)", call = 'test') =>
    `require('node:test').${call}('Soma pela tela', () => { ${body}; });\n`;
  const cited = (...e2e) => ({ [MATRIX]: matrix({ e2e }) });
  const scripts = (extra) => ({ 'package.json': { ...PLAN['package.json'], scripts: { test: 'node --test', ...extra } } });
  const separate = { ...cited(`${E2E}#Soma pela tela`), ...scripts({ 'test:e2e': `node --test ${E2E}` }) };

  test('E2E cumprido', () => {
    for (const [name, files] of [['junto', {}], ['separado', { ...separate, [E2E]: flow() }]]) {
      const dir = repo(`e2e-ok-${name}`, { ...PLAN, ...CODE, ...files });
      approved(gate(dir, '--staged'), /PASS\] E2E_EXECUTADO[^]*MRP Final: CONFIRMED/);
      approved(auditTest(dir), /E2E: 1 de 1/);
    }
  });

  const broken = {
    'nenhum citado': [cited(), /nenhum E2E/],
    'campo ausente': [{ [MATRIX]: matrix({ e2e: undefined }) }, /nenhum E2E/],
    'citado sem o nome do teste': [cited('soma.test.js'), /soma\.test\.js.*arquivo#nome do teste/],
    'arquivo inexistente': [cited('nada.test.js#Dois números'), /nada\.test\.js.*inexistente/],
    'arquivo fora do projeto': [cited('../soma.test.js#Dois números'), /inexistente/],
    'arquivo que não é de teste': [{ ...cited('LEIAME.txt#Dois números'), 'LEIAME.txt': 'Dois números\n' }, /LEIAME\.txt.*não é arquivo de teste/],
    'nome que não está no arquivo': [{ ...cited('b.test.js#Dois números'), 'b.test.js': "require('node:test').test('outro', () => {});\n" }, /b\.test\.js.*não contém/],
    'que não rodou': [{ ...cited(`${E2E}#Soma pela tela`), [E2E]: flow() }, /Soma pela tela.*nenhum teste aprovado/],
    'vermelho': [{ ...separate, [E2E]: flow("throw new Error('x')") }, /Soma pela tela.*falhou/],
    'pulado': [{ ...separate, [E2E]: `${flow('', 'test.skip')}require('node:test').test('ok', () => {});\n` }, /Soma pela tela.*pulado/],
    'verde ao lado de um quebrado': [cited('soma.test.js#Dois números', 'soma.test.js#Três números'), /Três números/],
  };
  describe('E2E quebrado', () => {
    for (const [name, [files, reason]] of Object.entries(broken)) {
      test(`E2E ${name}: reprova nos dois`, () => {
        const dir = repo(`e2e-${name}`, { ...PLAN, ...CODE, ...files });
        const r = gate(dir, '--staged');
        rejected(r, /FAIL\] E2E_EXECUTADO.*REQ-001/);
        assert.match(r.out, reason);
        assert.doesNotMatch(r.out, /MRP Final: CONFIRMED/);
        rejected(auditTest(dir), reason);
      });
    }
  });

  test('Só o teste E2E alterado', () => {
    for (const [name, text] of [['muda', flow("throw new Error('x')")], ['apaga', null]]) {
      const dir = repo(`e2e-so-teste-${name}`, { ...PLAN, ...CODE, ...separate, [E2E]: flow() });
      git(dir, 'commit', '-qm', 'base');
      write(dir, { [E2E]: text });
      git(dir, 'add', '-A');
      rejected(gate(dir, '--staged'), /FAIL\] E2E_EXECUTADO.*REQ-001/);
    }
  });

  test('E2E quebrado fora do commit', () => {
    const dir = repo('e2e-legado', { ...PLAN, ...CODE, ...cited() });
    git(dir, 'commit', '-qm', 'legado');
    write(dir, { 'LEIAME.txt': 'y\n' });
    git(dir, 'add', '-A');
    approved(gate(dir, '--staged'), /GAP\] E2E_EXECUTADO.*REQ-001[^]*MRP Final: GAP/);
    rejected(auditTest(dir), /nenhum E2E/);
    rejected(run('node', [CLI, 'audit', 'full', '.'], dir), /REPROVADO[^]*Testes/);
  });

  test('requisito só planejado, sem código, não precisa de E2E', () => {
    const planned = requirement({ code_files: [], e2e: [] });
    const dir = repo('e2e-plano', { ...PLAN, ...CODE, [MATRIX]: { requirements: { 'REQ-001': requirement(), 'REQ-002': planned } } });
    assert.doesNotMatch(auditTest(dir).out, /nenhum E2E/);
  });

  test('script test:e2e: falha reprova a suíte, falha descartada também, e não roda duas vezes', () => {
    const suite = (name, files) => auditTest(repo(`e2e-script-${name}`, { ...PLAN, ...CODE, ...files }));
    const red = { [E2E]: flow("throw new Error('x')") };
    rejected(suite('vermelho', { ...red, ...scripts({ 'test:e2e': `node --test ${E2E}` }) }), /REPROVADO.*test:e2e/);
    rejected(suite('mascarado', { ...red, ...scripts({ 'test:e2e': `node --test ${E2E} || true` }) }), /descarta o resultado/);
    const once = suite('uma-vez', { [E2E]: flow(), ...scripts({ test: 'node --test && npm run test:e2e', 'test:e2e': `node --test ${E2E}` }) });
    approved(once);
    assert.doesNotMatch(once.out, /run test:e2e: exit/);
  });
});

describe('Modelagem de ameaças: gate e audit full concordam', () => {
  const auditTest = (dir) => run('node', [CLI, 'audit', 'test', '.'], dir);
  const model = (rows) => ({ [THREATS]: threats(rows) });
  const proof = (text) => model({ ASI05: `Comando vindo de texto | Lista de comandos | ${text}` });

  test('Modelo de ameaças completo', () => {
    const dir = repo('ameacas-ok', { ...PLAN, ...CODE });
    approved(gate(dir, '--staged'), /PASS\] MODELO_AMEACAS[^]*MRP Final: CONFIRMED/);
    approved(auditTest(dir), /Modelo de ameaças: 1 de 1/);
  });

  test('risco pode ter várias linhas, título junto do código e mais de um teste', () => {
    const rows = {
      'ASI05 — Unexpected Code Execution (RCE)': 'Comando vindo de texto | Lista de comandos | `soma.test.js#Dois números`, `soma.test.js#Dois números`',
      '**ASI05**': 'Outro caminho \\| outro | Lista de comandos | `soma.test.js#Dois números`', ASI05: null,
    };
    approved(gate(repo('ameacas-varias', { ...PLAN, ...CODE, ...model(rows) }), '--staged'), /PASS\] MODELO_AMEACAS/);
  });

  test('Risco aceito pelo usuário', () => {
    const dir = repo('ameacas-aceito', { ...PLAN, ...CODE, ...model({ ASI06: 'Contexto adulterado | — | Risco aceito pelo usuário: uso interno, revisão humana' }) });
    approved(gate(dir, '--staged'), /PASS\] MODELO_AMEACAS.*aceito pelo usuário: ASI06/);
    approved(auditTest(dir), /aceito pelo usuário: ASI06/);
  });

  const broken = {
    'não citado': [{ [MATRIX]: matrix({ security: undefined }) }, /nenhum modelo de ameaças/],
    'inexistente': [{ [THREATS]: null }, /THREAT-MODEL\.md.*ausente/],
    'sem a tabela': [{ [THREATS]: '# Ameaças\nTudo seguro.\n' }, /sem linha para: Spoofing.*ASI10/],
    'sem um risco STRIDE': [model({ Repudiation: null }), /sem linha para: Repudiation/],
    'sem um risco de agente': [model({ ASI06: null }), /sem linha para: ASI06/],
    'com linha só em comentário': [{ [THREATS]: `${threats({ ASI06: null })}<!--\n| ASI06 | ${NOT_APPLICABLE} |\n-->\n` }, /sem linha para: ASI06/],
    'com colunas a menos': [model({ ASI05: 'Comando | Lista' }), /ASI05: .*4 colunas/],
    'sem a ameaça': [model({ ASI05: '— | Lista | `soma.test.js#Dois números`' }), /ASI05: .*ameaça/],
    'sem o controle': [model({ ASI05: 'Comando | [descreva] | `soma.test.js#Dois números`' }), /ASI05: .*controle/],
    'sem prova': [proof('—'), /ASI05: .*prova/],
    'com texto no lugar da prova': [proof('revisado e seguro'), /ASI05: .*prova/],
    'com ressalva ao lado do teste': [proof('`soma.test.js#Dois números` (não cobre tudo)'), /ASI05: .*prova/],
    'com teste inexistente': [proof('`soma.test.js#Três números`'), /ASI05: .*Três números/],
    'com um teste bom e outro inexistente': [proof('`soma.test.js#Dois números`, `nada.test.js#x`'), /ASI05: .*nada\.test\.js/],
    'com teste pulado': [{ ...proof('`b.test.js#lista`'), 'b.test.js': "require('node:test').test.skip('lista', () => {});\n" }, /ASI05: .*pulado/],
    'com não se aplica sem motivo': [proof('Não se aplica'), /ASI05: .*motivo/],
    'com risco aceito sem motivo': [proof('Risco aceito pelo usuário: ok'), /ASI05: .*motivo/],
    'com risco aceito sem dizer por quem': [proof('Risco aceito: uso interno, revisão humana'), /ASI05: .*prova/],
    'com motivo por preencher': [proof('Não se aplica: [explique o motivo aqui]'), /ASI05: .*motivo/],
  };
  describe('Modelo de ameaças quebrado', () => {
    for (const [name, [files, reason]] of Object.entries(broken)) {
      test(`modelo ${name}: reprova nos dois`, () => {
        const dir = repo(`ameacas-${name}`, { ...PLAN, ...CODE, ...files });
        const r = gate(dir, '--staged');
        rejected(r, /FAIL\] MODELO_AMEACAS.*REQ-001/);
        assert.match(r.out, reason);
        assert.doesNotMatch(r.out, /MRP Final: CONFIRMED/);
        rejected(auditTest(dir), reason);
      });
    }
  });

  test('Só o modelo de ameaças alterado', () => {
    for (const [name, text] of [['muda', threats({ ASI01: null })], ['apaga', null]]) {
      const dir = repo(`ameacas-so-modelo-${name}`, { ...PLAN, ...CODE });
      git(dir, 'commit', '-qm', 'base');
      write(dir, { [THREATS]: text });
      git(dir, 'add', '-A');
      rejected(gate(dir, '--staged'), /FAIL\] MODELO_AMEACAS.*REQ-001/);
    }
  });

  test('Modelo de ameaças quebrado fora do commit', () => {
    const dir = repo('ameacas-legado', { ...PLAN, ...CODE, ...model({ ASI01: null }) });
    git(dir, 'commit', '-qm', 'legado');
    write(dir, { 'LEIAME.txt': 'y\n' });
    git(dir, 'add', '-A');
    approved(gate(dir, '--staged'), /GAP\] MODELO_AMEACAS.*REQ-001[^]*MRP Final: GAP/);
    rejected(run('node', [CLI, 'audit', 'full', '.'], dir), /REPROVADO[^]*Testes/);
  });

  test('requisito só planejado, sem código, não precisa de modelo de ameaças', () => {
    const planned = requirement({ code_files: [], security: undefined });
    const dir = repo('ameacas-plano', { ...PLAN, ...CODE, [MATRIX]: { requirements: { 'REQ-001': requirement(), 'REQ-002': planned } } });
    approved(gate(dir, '--staged'), /PASS\] MODELO_AMEACAS/);
  });

  test('o template do framework cobre os 16 riscos e não passa sem ser preenchido', () => {
    const template = fs.readFileSync(path.join(ROOT, 'templates/threat-model/THREAT-MODEL.md'), 'utf-8');
    const r = gate(repo('ameacas-template', { ...PLAN, ...CODE, [THREATS]: template }), '--staged');
    rejected(r, /FAIL\] MODELO_AMEACAS/);
    assert.doesNotMatch(r.out, /sem linha para/);
  });
});

describe('Revisor separado: gate e audit full concordam', () => {
  const auditTest = (dir) => run('node', [CLI, 'audit', 'test', '.'], dir);
  const reviewed = (name, fields, checked) => {
    const dir = repo(`revisao-${name}`, { ...PLAN, ...CODE });
    review(dir, fields, checked);
    git(dir, 'add', '-A');
    return dir;
  };
  const both = (dir, reason) => {
    const r = gate(dir, '--staged');
    rejected(r, /FAIL\] REVISAO_SEPARADA.*REQ-001/);
    assert.match(r.out, reason);
    assert.doesNotMatch(r.out, /MRP Final: CONFIRMED/);
    rejected(auditTest(dir), reason);
  };

  test('Revisão registrada', () => {
    for (const [name, who] of [['sessao', 'Outra sessão: LLM B, sessão 2'], ['pessoa', 'Pessoa: Maria']]) {
      const dir = reviewed(`ok-${name}`, { Revisor: who });
      approved(gate(dir, '--staged'), /PASS\] REVISAO_SEPARADA.*identidade.*NOT_VERIFIABLE[^]*MRP Final: CONFIRMED/);
      approved(auditTest(dir), /Revisão separada: 1 de 1/);
    }
  });

  test('itens separados por subtítulo valem', () => {
    const dir = reviewed('subtitulo', {}, ['`src/soma.js:1` — a soma devolve a + b para dois números\n\n### Testes\n- `soma.test.js:1` — o teste cobre a soma de dois números']);
    approved(gate(dir, '--staged'), /PASS\] REVISAO_SEPARADA/);
  });

  test('endereço, proporção e linha citada em negrito ou link valem na nota', () => {
    const note = 'responde em http://localhost:3000 e 127.0.0.1:8080, contraste 4.5:1, ver **soma.test.js:1**, "soma.test.js:1" e [soma.test.js:1](soma.test.js)';
    approved(gate(reviewed('nota', {}, [`\`src/soma.js:1\` — ${note}`]), '--staged'), /PASS\] REVISAO_SEPARADA/);
  });

  test('caminho com colchete ou parêntese na nota é conferido inteiro', () => {
    const pages = { 'app/[id]/page.tsx': 'x\n', 'app/(g)/page.tsx': 'x\n', '(g)/page.tsx': 'x\n' };
    const variant = (name, note) => {
      const dir = repo(`rota-${name}`, { ...PLAN, ...CODE, ...pages });
      review(dir, {}, [`\`src/soma.js:1\` — ${note}`]);
      git(dir, 'add', '-A');
      return dir;
    };
    const good = 'usada em `app/[id]/page.tsx:1`, app/(g)/page.tsx:1, (g)/page.tsx:1, (app/[id]/page.tsx:1) e [a página](app/[id]/page.tsx:1)';
    assert.match(gate(variant('ok', good), '--staged').out, /PASS\] REVISAO_SEPARADA/);
    both(variant('linha', 'usada em `app/[id]/page.tsx:9`'), /app\/\[id\]\/page\.tsx:9.*inexistente/);
    both(variant('solta', 'usada em (app/(x)/page.tsx:1)'), /app\/\(x\)\/page\.tsx:1.*inexistente/);
  });

  test('comentário citado entre crases ou em bloco de código não esconde nem reprova', () => {
    const good = '`src/soma.js:1` — a soma trata `<!--` como texto comum';
    const block = `${good}\n\n## Problemas\n\`\`\`html\nx <!-- aberto\n\`\`\``;
    approved(gate(reviewed('crase', {}, [block]), '--staged'), /PASS\] REVISAO_SEPARADA/);
    both(reviewed('crase-ruim', {}, [good, '`src/nada.js:1` — conferido contra o critério']), /src\/nada\.js:1.*inexistente/);
  });

  test('nota longa e estranha não trava a verificação', () => {
    for (const [name, part] of [['pontos', '.'], ['barras', 'a/'], ['extensoes', '.a'], ['espacos', ' ']]) {
      const dir = reviewed(`longa-${name}`, {}, [`\`src/soma.js:1\` — a soma devolve a + b ${part.repeat(20000)} fim`]);
      const start = Date.now();
      assert.match(gate(dir, '--staged').out, /REVISAO_SEPARADA/);
      assert.ok(Date.now() - start < 10000, `${name}: ${Date.now() - start} ms`);
    }
  });

  test('veredito em negrito vale', () => {
    approved(gate(reviewed('negrito', { Veredito: '**APPROVED**' }), '--staged'), /PASS\] REVISAO_SEPARADA/);
  });

  const line = '`src/soma.js:1` — a soma devolve a + b para dois números';
  const broken = {
    'sem autor': [{ Autor: null }, undefined, /falta.*Autor/],
    'com autor por preencher': [{ Autor: '[quem escreveu]' }, undefined, /falta.*Autor/],
    'sem revisor': [{ Revisor: null }, undefined, /falta.*Revisor/],
    'com revisor repetido': [{ Revisor: 'Pessoa: Maria\n- **Revisor:** Pessoa: João' }, undefined, /Revisor.*mais de uma vez/],
    'sem dizer se é sessão ou pessoa': [{ Revisor: 'LLM B, sessão 2' }, undefined, /Outra sessão.*Pessoa/],
    'com revisor sem identificação': [{ Revisor: 'Pessoa: —' }, undefined, /Outra sessão.*Pessoa/],
    'feita por quem escreveu': [{ Revisor: 'Outra sessão: llm a, SESSÃO 1' }, undefined, /revisor é o próprio autor/],
    'feita por quem escreveu, com prefixo nos dois': [{ Autor: 'Pessoa: Maria', Revisor: 'Pessoa: Maria' }, undefined, /revisor é o próprio autor/],
    'sem veredito': [{ Veredito: null }, undefined, /falta.*Veredito/],
    'com mudanças pedidas': [{ Veredito: 'CHANGES_REQUESTED' }, undefined, /CHANGES_REQUESTED/],
    'aprovada com ressalva': [{ Veredito: 'APPROVED, falta um teste' }, undefined, /veredito/],
    'sem impressão digital': [{ 'Impressão digital': null }, undefined, /falta.*Impressão digital/],
    'com impressão digital de outro código': [{ 'Impressão digital': '`000000000000`' }, undefined, /mudaram depois da revisão/],
    'sem o que foi conferido': [{}, [], /nada conferido/],
    'com conferência sem linha': [{}, ['`src/soma.js` — a soma devolve a + b para dois números'], /nada conferido/],
    'com linha inexistente': [{}, ['`src/soma.js:99` — a soma devolve a + b para dois números'], /src\/soma\.js:99.*inexistente/],
    'com arquivo inexistente ao lado de um bom': [{}, [line, '`src/nada.js:1` — conferido contra o critério'], /src\/nada\.js:1.*inexistente/],
    'com arquivo fora do projeto': [{}, [line, '`../fora.js:1` — conferido contra o critério'], /\.\.\/fora\.js:1.*inexistente/],
    'sem dizer o que foi conferido': [{}, ['`src/soma.js:1` — ok'], /src\/soma\.js:1.*o que foi conferido/],
    'com item sem nota seguido de arquivo inexistente': [{}, ['`src/soma.js:1`', '`src/nada.js:999` — conferido contra o critério'], /src\/soma\.js:1.*o que foi conferido[^]*src\/nada\.js:999.*inexistente/],
    'com título no lugar da nota': [{}, ['`src/soma.js:1` —\n\n## Um título com mais de quinze letras'], /src\/soma\.js:1.*o que foi conferido/],
    'com faixa de linhas ao lado de um item bom': [{}, [line, '`src/nada.js:1-5` — conferido contra o critério'], /src\/nada\.js:1-5.*arquivo:linha/],
    'com nome de arquivo longo demais': [{}, [line, `\`${'a'.repeat(300)}.js:1\` — conferido contra o critério`], /aaa\.js:1.*inexistente/],
    'com byte nulo no nome do arquivo': [{}, [line, '`src/\0.js:1` — conferido contra o critério'], /inexistente/],
    'com número de linha gigante': [{}, [line, `\`src/soma.js:${'9'.repeat(5000)}\` — conferido contra o critério`], /arquivo:linha/],
    'com segundo veredito em minúsculas': [{ Veredito: 'APPROVED\n- veredito: REJECTED' }, undefined, /Veredito.*mais de uma vez/],
    'com segundo veredito sem marcador': [{ Veredito: 'APPROVED\n\nVeredito: REJECTED' }, undefined, /Veredito.*mais de uma vez/],
    'com comentário aberto dentro da nota': [{}, ['`src/soma.js:1` — a soma ignora <!-- no texto', '`src/nada.js:1` — conferido contra o critério'], /comentário/],
    'feita por quem escreveu, com acento em outra codificação': [{ Autor: 'João', Revisor: `Pessoa: ${'João'.normalize('NFD')}` }, undefined, /revisor é o próprio autor/],
    'com item numerado de arquivo inexistente': [{}, [`${line}\n1. \`src/nada.js:999\` — conferido contra o critério`], /src\/nada\.js:999.*arquivo:linha/],
    'com linha solta de arquivo inexistente': [{}, [`${line}\n\n\`src/nada.js:999\` — conferido contra o critério`], /src\/nada\.js:999.*arquivo:linha/],
    'com tabela de arquivo inexistente': [{}, [`${line}\n\n| \`src/nada.js:999\` | conferido contra o critério |`], /src\/nada\.js:999.*arquivo:linha/],
    'com arquivo inexistente sob subtítulo': [{}, [`${line}\n\n### Outros\n- \`src/nada.js:999\` — conferido contra o critério`], /src\/nada\.js:999.*inexistente/],
    'com segunda linha citada inexistente no mesmo item': [{}, [`${line} e \`src/nada.js:999\``], /src\/nada\.js:999.*inexistente/],
    'com segunda linha citada, sem crase, inexistente': [{}, [`${line}, igual a src/nada.js:999`], /src\/nada\.js:999.*inexistente/],
    'com comentário aberto depois de outro fechado na mesma linha': [{ Veredito: 'APPROVED\n\n<!-- a --> b <!-- c\n- **Veredito:** REJECTED -->' }, undefined, /comentário/],
    'com veredito contrário em tabela': [{ Veredito: 'APPROVED\n\n| Veredito | REJECTED |' }, undefined, /Veredito.*mais de uma vez/],
    'com veredito contrário sob título': [{ Veredito: 'APPROVED\n\n## Veredito\n\nREJECTED' }, undefined, /Veredito.*mais de uma vez/],
    'com segunda linha citada em negrito inexistente': [{}, [`${line} e **src/nada.js:999**`], /src\/nada\.js:999.*inexistente/],
    'com veredito contrário em citação': [{ Veredito: 'APPROVED\n\n> Veredito: REJECTED' }, undefined, /Veredito.*mais de uma vez/],
    'com veredito contrário em título': [{ Veredito: 'APPROVED\n\n## Veredito: REJECTED' }, undefined, /Veredito.*mais de uma vez/],
    'com comentário que começa no meio da linha': [{ Veredito: 'APPROVED <!--\n- **Veredito:** REJECTED -->' }, undefined, /comentário/],
    'só de arquivo que não é código do requisito': [{}, ['`LEIAME.txt:1` — texto conferido contra o critério'], /nada conferido/],
  };
  describe('Revisão ausente ou inválida', () => {
    for (const [name, [fields, checked, reason]] of Object.entries(broken)) {
      test(`revisão ${name}: reprova nos dois`, () => both(reviewed(name, fields, checked), reason));
    }
    const files = {
      'não citada': [{ [MATRIX]: matrix({ review: undefined }) }, /nenhuma revisão citada/],
      'inexistente': [{ [REVIEW]: null }, /REQ-001\.md.*ausente/],
      'fora do projeto': [{ [MATRIX]: matrix({ review: '../REQ-001.md' }) }, /ausente/],
      'só em comentário': [{ [REVIEW]: `# Revisão\n<!--\n${reviewText()}-->\n` }, /falta.*Autor/],
    };
    for (const [name, [extra, reason]] of Object.entries(files)) {
      test(`revisão ${name}: reprova nos dois`, () => both(repo(`revisao-${name}`, { ...PLAN, ...CODE, ...extra }), reason));
    }
    test('o motivo informa a impressão digital que o revisor deve registrar', () => {
      const dir = repo('revisao-informa', { ...PLAN, ...CODE, [REVIEW]: null });
      assert.ok(gate(dir, '--staged').out.includes(codeStamp(dir, requirement())));
    });
  });

  test('Código ou teste alterado depois da revisão', () => {
    const E2E = 'e2e/soma.spec.js';
    const flow = "require('node:test').test('Soma pela tela', () => { require('assert').strictEqual(require('../src/soma.js')(1, 2), 3); });\n";
    const separate = {
      'package.json': { ...PLAN['package.json'], scripts: { test: 'node --test', 'test:e2e': `node --test ${E2E}` } },
      [E2E]: flow, [MATRIX]: matrix({ e2e: [`${E2E}#Soma pela tela`] }),
    };
    for (const [name, rel] of [['codigo', 'src/soma.js'], ['teste', 'soma.test.js'], ['e2e', E2E]]) {
      const dir = repo(`revisao-vencida-${name}`, { ...PLAN, ...CODE, ...separate });
      approved(gate(dir, '--staged'), /PASS\] REVISAO_SEPARADA/);
      git(dir, 'commit', '-qm', 'base');
      fs.appendFileSync(path.join(dir, rel), '// mudou\n');
      git(dir, 'add', '-A');
      both(dir, /mudaram depois da revisão/);
      review(dir);
      git(dir, 'add', '-A');
      assert.match(gate(dir, '--staged').out, /PASS\] REVISAO_SEPARADA/);
    }
  });

  test('Só a revisão alterada', () => {
    for (const [name, text] of [['muda', reviewText({ Veredito: 'REJECTED' })], ['apaga', null]]) {
      const dir = repo(`revisao-so-ela-${name}`, { ...PLAN, ...CODE });
      git(dir, 'commit', '-qm', 'base');
      write(dir, { [REVIEW]: text });
      git(dir, 'add', '-A');
      rejected(gate(dir, '--staged'), /FAIL\] REVISAO_SEPARADA.*REQ-001/);
    }
  });

  test('Revisão ausente fora do commit', () => {
    const dir = repo('revisao-legado', { ...PLAN, ...CODE, [REVIEW]: null });
    git(dir, 'commit', '-qm', 'legado');
    write(dir, { 'LEIAME.txt': 'y\n' });
    git(dir, 'add', '-A');
    approved(gate(dir, '--staged'), /GAP\] REVISAO_SEPARADA.*REQ-001[^]*MRP Final: GAP/);
    rejected(run('node', [CLI, 'audit', 'full', '.'], dir), /REPROVADO[^]*Testes/);
  });

  test('requisito só planejado, sem código, não precisa de revisão', () => {
    const planned = requirement({ code_files: [], review: undefined });
    const dir = repo('revisao-plano', { ...PLAN, ...CODE, [MATRIX]: { requirements: { 'REQ-001': requirement(), 'REQ-002': planned } } });
    approved(gate(dir, '--staged'), /PASS\] REVISAO_SEPARADA/);
  });
});

describe('Conteúdo da viabilidade', () => {
  const variant = (name, text) => gate(repo(`viab-${name}`, { ...PLAN, ...CODE, [VIABILITY]: text }), '--staged');
  const unproven = VIABLE.replace(/^- Defensabilidade.*$/m, '- Defensabilidade: NOT_VERIFIABLE — sem concorrente mapeado');

  test('Trecho de viabilidade inventado', () => {
    rejected(variant('trecho', VIABLE.replace('"Relato colhido sobre Dor Real."', '"Cem clientes já pagaram."')), /viabilidade.*Dor Real/);
  });
  test('sem trecho, trecho repetido ou a própria análise como fonte reprova', () => {
    rejected(variant('sem-trecho', VIABLE.replace(' — "Relato colhido sobre Dor Real."', '')), /viabilidade.*Dor Real/);
    rejected(variant('repetido', VIABLE.replace('sobre Defensabilidade.', 'sobre Dor Real.')), /viabilidade.*Defensabilidade/);
    rejected(variant('propria', VIABLE.replace('Real: CONFIRMED — entrevistas.md', 'Real: CONFIRMED — VIABILIDADE.md')), /viabilidade.*Dor Real/);
  });
  test('filtro sem fonte só passa com decisão do usuário, e continua NOT_VERIFIABLE', () => {
    rejected(variant('sem-decisao', unproven), /viabilidade.*[Dd]ecisão do usuário/);
    approved(variant('com-decisao', `${unproven}- Decisão do usuário: GO — testar com um cliente\n`), /NOT_VERIFIABLE.*Defensabilidade/);
    rejected(variant('decisao-nao', `${unproven}- Decisão do usuário: KILL — não seguir\n`), /viabilidade/);
  });
  test('o gate declara que a veracidade da fonte não é verificável', () => {
    approved(variant('ok', VIABLE), /veracidade.*NOT_VERIFIABLE/);
  });
});
