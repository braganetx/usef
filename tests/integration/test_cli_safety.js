/**
 * TEST-004b: a CLI não perde trabalho do usuário nem anuncia o que não verificou.
 * Rastreabilidade: REQ-004 -> SPEC-004 -> .usef/reviews/REQ-004.md (itens 1 a 12)
 */

const { test, describe } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const CLI_BIN = path.resolve(__dirname, '../../cli/bin/usef');

function usef(cwd, ...args) {
  const res = spawnSync(process.execPath, [CLI_BIN, ...args], { cwd, encoding: 'utf-8' });
  return { status: res.status, out: `${res.stdout}\n${res.stderr}`, stdout: res.stdout };
}

function inTmp(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'usef-safety-'));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function write(dir, rel, content) {
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), content);
}

const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf-8');

/** Conteúdo de todas as cópias guardadas de um arquivo. */
function backups(dir, rel) {
  const root = path.join(dir, '.usef/backups');
  if (!fs.existsSync(root)) return [];
  return fs.readdirSync(root).map(stamp => path.join(root, stamp, rel)).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf-8'));
}

const RTM = { meta: {}, requirements: {
  'REQ-001': { title: 'Renovar token', status: 'VERIFIED', confidence: 'CONFIRMED', specifications: ['specs/<b>auth</b>.feature'], evidence_links: [{ path: 'tests/auth.test.js' }] },
  'REQ-002': { title: 'Emitir fatura', status: 'GAP', confidence: 'GAP', specifications: [], evidence_links: [] },
} };

describe('Perda de dados', () => {
  test('migração de .engineering/ guarda a versão que não ficou, nos dois sentidos', () => inTmp(dir => {
    write(dir, '.engineering/decisions/a.md', 'LEGADO COMPRIDO, MAIOR QUE O NOVO');
    write(dir, '.usef/decisions/a.md', 'DECISAO NOVA');
    write(dir, '.engineering/decisions/b.md', 'LEGADO CURTO');
    write(dir, '.usef/decisions/b.md', 'DECISAO NOVA E MAIS COMPRIDA');
    write(dir, '.engineering/decisions/igual.md', 'mesmo texto');
    write(dir, '.usef/decisions/igual.md', 'mesmo texto');
    const res = usef(dir, 'init', '.');
    assert.strictEqual(res.status, 0, res.out);
    assert.ok(!fs.existsSync(path.join(dir, '.engineering')));
    assert.deepStrictEqual(backups(dir, '.usef/decisions/a.md'), ['DECISAO NOVA']);
    assert.deepStrictEqual(backups(dir, '.engineering/decisions/b.md'), ['LEGADO CURTO']);
    assert.deepStrictEqual(backups(dir, '.engineering/decisions/igual.md'), []);
    assert.match(res.out, /\.usef\/backups/);
  }));

  for (const [label, link, target] of [['a pasta', '.usef', '.engineering'], ['uma subpasta', '.usef/decisions', '../.engineering/decisions']]) {
    for (const command of ['init', 'update', 'enforce']) {
      test(`${command} não apaga .engineering/ quando ${label} .usef é um link para ela`, () => inTmp(dir => {
        write(dir, '.engineering/decisions/a.md', 'ORIGINAL');
        fs.mkdirSync(path.dirname(path.join(dir, link)), { recursive: true });
        fs.symlinkSync(target, path.join(dir, link));
        const res = usef(dir, command, '.');
        assert.strictEqual(res.status, 0, res.out);
        assert.strictEqual(read(dir, '.engineering/decisions/a.md'), 'ORIGINAL');
        assert.strictEqual(read(dir, '.usef/decisions/a.md'), 'ORIGINAL');
      }));
    }
  }

  const INDIRECT_LINKS = {
    'link para fora que volta': dir => {
      fs.mkdirSync(path.join(dir, 'ext'));
      fs.symlinkSync('../.engineering/decisions', path.join(dir, 'ext/decisions'));
      fs.symlinkSync('ext', path.join(dir, '.usef'));
    },
    'pasta compartilhada com link para o arquivo': dir => {
      fs.mkdirSync(path.join(dir, '.usef'));
      fs.mkdirSync(path.join(dir, 'shared'));
      fs.symlinkSync('../shared', path.join(dir, '.usef/decisions'));
      fs.symlinkSync('../.engineering/decisions/a.md', path.join(dir, 'shared/a.md'));
    },
    'link quebrado para dentro da pasta antiga': dir => {
      fs.mkdirSync(path.join(dir, '.usef/decisions'), { recursive: true });
      fs.symlinkSync('../../.engineering/decisions/novo.md', path.join(dir, '.usef/decisions/a.md'));
    },
    'pasta de backups dentro da antiga': dir => {
      write(dir, '.usef/decisions/a.md', 'VERSÃO MAIOR QUE A ORIGINAL');
      fs.symlinkSync('../.engineering', path.join(dir, '.usef/backups'));
    }
  };
  for (const [label, arrange] of Object.entries(INDIRECT_LINKS)) {
    for (const command of ['init', 'update', 'enforce']) {
      test(`${command} não perde o original: ${label}`, () => inTmp(dir => {
        write(dir, '.engineering/decisions/a.md', 'ORIGINAL');
        arrange(dir);
        const res = usef(dir, command, '.');
        assert.strictEqual(res.status, 0, res.out);
        assert.strictEqual(read(dir, '.engineering/decisions/a.md'), 'ORIGINAL');
        assert.ok(!fs.readdirSync(dir).some(name => name.startsWith('.engineering-')), 'sobrou pasta temporária');
      }));
    }
  }

  test('migração recusada não altera nada na pasta antiga', () => inTmp(dir => {
    write(dir, '.engineering/a.md', 'A, MAIOR QUE O OUTRO ARQUIVO');
    write(dir, '.engineering/b.md', 'B');
    fs.mkdirSync(path.join(dir, '.usef'));
    fs.symlinkSync('../.engineering/b.md', path.join(dir, '.usef/a.md'));
    const res = usef(dir, 'enforce', '.');
    assert.strictEqual(res.status, 0, res.out);
    assert.match(res.out, /a pasta antiga foi mantida/);
    assert.strictEqual(read(dir, '.engineering/a.md'), 'A, MAIOR QUE O OUTRO ARQUIVO');
    assert.strictEqual(read(dir, '.engineering/b.md'), 'B');
  }));

  test('handoff create guarda o HANDOFF.md preenchido a cada execução', () => inTmp(dir => {
    write(dir, '.usef/HANDOFF.md', 'PRIMEIRO');
    assert.strictEqual(usef(dir, 'handoff', 'create', '.').status, 0);
    write(dir, '.usef/HANDOFF.md', 'SEGUNDO');
    const res = usef(dir, 'handoff', 'create');
    assert.match(res.out, /\.usef\/backups/);
    assert.deepStrictEqual(backups(dir, '.usef/HANDOFF.md').sort(), ['PRIMEIRO', 'SEGUNDO']);
  }));

  test('init --refresh-context não toca no HANDOFF.md e guarda skill editada', () => inTmp(dir => {
    assert.strictEqual(usef(dir, 'init', '.').status, 0);
    write(dir, '.usef/HANDOFF.md', 'TRABALHO DA SESSÃO');
    write(dir, '.claude/skills/usef-new.md', 'skill editada');
    assert.strictEqual(usef(dir, 'init', '.', '--refresh-context').status, 0);
    assert.strictEqual(read(dir, '.usef/HANDOFF.md'), 'TRABALHO DA SESSÃO');
    assert.notStrictEqual(read(dir, '.claude/skills/usef-new.md'), 'skill editada');
    assert.deepStrictEqual(backups(dir, '.claude/skills/usef-new.md'), ['skill editada']);
  }));

  test('triage não reaproveita o número de um bug existente', () => inTmp(dir => {
    for (const text of ['um', 'dois']) usef(dir, 'dev', 'debug', 'triage', text);
    fs.rmSync(path.join(dir, '.usef/bugs/BUG-001.md'));
    const before = read(dir, '.usef/bugs/BUG-002.md');
    assert.strictEqual(usef(dir, 'dev', 'debug', 'triage', 'tres').status, 0);
    assert.strictEqual(read(dir, '.usef/bugs/BUG-002.md'), before);
    assert.match(read(dir, '.usef/bugs/BUG-003.md'), /tres/);
  }));

  test('update guarda cada versão editada da constituição e dos demais artefatos', () => inTmp(dir => {
    usef(dir, 'init', '.');
    for (const rule of ['REGRA R1', 'REGRA R2']) {
      write(dir, '.usef/CONSTITUTION.md', rule);
      write(dir, '.usef/USEF_CONTEXT.md', rule);
      assert.strictEqual(usef(dir, 'update', '.').status, 0);
    }
    assert.deepStrictEqual(backups(dir, '.usef/CONSTITUTION.md').sort(), ['REGRA R1', 'REGRA R2']);
    assert.deepStrictEqual(backups(dir, '.usef/USEF_CONTEXT.md').sort(), ['REGRA R1', 'REGRA R2']);
  }));

  test('update --force também guarda o que substitui', () => inTmp(dir => {
    usef(dir, 'init', '.');
    write(dir, '.usef/CONSTITUTION.md', 'REGRA R1');
    assert.strictEqual(usef(dir, 'update', '.', '--force').status, 0);
    assert.deepStrictEqual(backups(dir, '.usef/CONSTITUTION.md'), ['REGRA R1']);
  }));
});

describe('Encerramento de bug', () => {
  const BUG = '.usef/bugs/BUG-001.md';
  function project(dir, testFile, script = 'node --test tests/*.test.js') {
    write(dir, 'package.json', JSON.stringify({ scripts: { test: script } }));
    write(dir, 'tests/soma.test.js', "require('node:test').test('soma', () => {});\n");
    if (testFile) write(dir, 'tests/repro.test.js', testFile);
    usef(dir, 'dev', 'debug', 'triage', 'token expirado');
  }
  function staysOpen(dir) {
    const res = usef(dir, 'dev', 'debug', 'fix', 'BUG-001');
    assert.strictEqual(res.status, 1, res.out);
    assert.match(read(dir, BUG), /\*\*Status:\*\* TRIAGED/);
    assert.doesNotMatch(res.out, /RESOLVIDO/);
    return res.out;
  }

  test('com teste que cita o bug e suíte verde, o registro vira RESOLVED', () => inTmp(dir => {
    project(dir, "require('node:test').test('BUG-001 token expirado', () => {});\n");
    const res = usef(dir, 'dev', 'debug', 'fix', 'BUG-001');
    assert.strictEqual(res.status, 0, res.out);
    const bug = read(dir, BUG);
    assert.match(bug, /\*\*Status:\*\* RESOLVED/);
    assert.match(bug, /tests\/repro\.test\.js/);
    assert.match(bug, /\[ \] \*\*Passo 2/, 'a falha inicial não foi verificada');
    assert.match(usef(dir, 'dev', 'debug', 'list').out, /BUG-001: token expirado \[RESOLVED/);
  }));

  for (const title of ['BUG-001: 401 ao renovar token', 'BUG-001 2 tentativas', 'bug_001_401']) {
    test(`número depois do ID não atrapalha: ${title}`, () => inTmp(dir => {
      project(dir, `require('node:test').test('${title}', () => {});\n`);
      const res = usef(dir, 'dev', 'debug', 'fix', 'BUG-001');
      assert.strictEqual(res.status, 0, res.out);
    }));
  }

  test('teste unittest com número depois do ID fecha o bug', () => inTmp(dir => {
    write(dir, 'tests/__init__.py', '');
    write(dir, 'tests/test_a.py', 'import unittest\nclass T(unittest.TestCase):\n    def test_bug_001_401(self):\n        pass\n');
    usef(dir, 'dev', 'debug', 'triage', 'x');
    const res = usef(dir, 'dev', 'debug', 'fix', 'BUG-001');
    assert.strictEqual(res.status, 0, res.out);
  }));

  test('teste pulado com número depois do ID mantém o bug aberto', () => inTmp(dir => {
    project(dir, "const { test } = require('node:test');\ntest('BUG-001 ok', () => {});\nfor (const n of [401]) test(`BUG-001: ${n}`, { skip: true }, () => {});\n");
    staysOpen(dir);
  }));

  for (const [label, body] of [
    ['nome montado em laço', 'for (const n of [1, 2]) test(`BUG-001 caso ${n}`, () => {});'],
    ['ID em maiúsculas colado ao nome', "test('TestBUG001', () => {});"]
  ]) {
    test(`fecha o bug: ${label}`, () => inTmp(dir => {
      project(dir, `const { test } = require('node:test');\n${body}\n`);
      const res = usef(dir, 'dev', 'debug', 'fix', 'BUG-001');
      assert.strictEqual(res.status, 0, res.out);
    }));
  }

  for (const [label, body] of [
    ['teste', "test('BUG-001 x', { todo: true }, () => { throw new Error('x'); });"],
    ['teste dentro do grupo', "describe('BUG-001 grupo', () => { test('a', () => {}); test('b', { todo: true }, () => { throw new Error('x'); }); });"]
  ]) {
    test(`${label} "todo" que falha mantém o bug aberto`, () => inTmp(dir => {
      project(dir, `const { test, describe } = require('node:test');\ntest('BUG-001 ok', () => {});\n${body}\n`);
      staysOpen(dir);
    }));
  }

  for (const doc of ['', '        """Descrição."""\n']) {
    test(`classe do bug com método pulado mantém o bug aberto${doc && ', com docstring'}`, () => inTmp(dir => {
      write(dir, 'tests/__init__.py', '');
      write(dir, 'tests/test_a.py', `import unittest\nclass TestBug001(unittest.TestCase):\n    @unittest.skip('depois')\n    def test_x(self):\n${doc}        pass\nclass B(unittest.TestCase):\n    def test_bug_001(self):\n        pass\n`);
      usef(dir, 'dev', 'debug', 'triage', 'x');
      staysOpen(dir);
    }));
  }

  const classOnly = (dir, method, other = '') => {
    write(dir, 'tests/__init__.py', '');
    write(dir, 'tests/test_a.py', `import logging, sys, unittest\nclass TestBug001(unittest.TestCase):\n${method}${other}`);
    usef(dir, 'dev', 'debug', 'triage', 'x');
  };
  const OTHER = 'class B(unittest.TestCase):\n    def test_bug_001(self):\n        pass\n';
  for (const [label, method] of [
    ['falha esperada com log', "    @unittest.expectedFailure\n    def test_x(self):\n        logging.warning('token expirado'); self.fail()\n"],
    ['pulado depois de escrever em stderr', "    def test_x(self):\n        print('sem servidor', file=sys.stderr); self.skipTest('x')\n"]
  ]) {
    test(`classe do bug, método com ${label}, mantém o bug aberto`, () => inTmp(dir => {
      classOnly(dir, method, OTHER);
      staysOpen(dir);
    }));
  }

  test('falha esperada seguida de saída do tearDownClass mantém o bug aberto', () => inTmp(dir => {
    classOnly(dir, "    @unittest.expectedFailure\n    def test_x(self):\n        self.fail()\n    @classmethod\n    def tearDownClass(cls):\n        logging.warning('fechando')\n", OTHER);
    staysOpen(dir);
  }));

  for (const [label, body] of [
    ['tearDownClass sem quebra de linha antes de pulo', "class Alfa(unittest.TestCase):\n    def test_a(self): pass\n    @classmethod\n    def tearDownClass(cls): print('fechando... ', end='', file=sys.stderr)\nclass T(unittest.TestCase):\n    @unittest.skip('x')\n    def test_bug_001_renova(self): pass\n"],
    ['setUpModule sem quebra de linha antes de pulo', "def setUpModule(): sys.stderr.write('carregando ')\nclass T(unittest.TestCase):\n    @unittest.skip('x')\n    def test_bug_001_a(self): pass\n"],
    ['setUpModule com ponto antes de falha esperada', "def setUpModule(): sys.stderr.write('.')\nclass T(unittest.TestCase):\n    @unittest.expectedFailure\n    def test_bug_001_a(self): self.fail()\n"]
  ]) {
    test(`unittest com ${label} mantém o bug aberto`, () => inTmp(dir => {
      write(dir, 'tests/__init__.py', '');
      write(dir, 'tests/test_r.py', `import sys, unittest\n${body}class U(unittest.TestCase):\n    def test_bug_001(self): pass\n`);
      usef(dir, 'dev', 'debug', 'triage', 'x');
      staysOpen(dir);
    }));
  }

  test('ID só na classe do unittest fecha o bug quando os testes dela passam', () => inTmp(dir => {
    classOnly(dir, '    def test_x(self):\n        pass\n');
    const res = usef(dir, 'dev', 'debug', 'fix', 'BUG-001');
    assert.strictEqual(res.status, 0, res.out);
  }));

  test('BUG-0014 aprovado não fecha o BUG-001', () => inTmp(dir => {
    project(dir, "// BUG-001\nrequire('node:test').test('BUG-0014 x', () => {});\n");
    staysOpen(dir);
  }));

  test('"debug 001" não cita o BUG-001', () => inTmp(dir => {
    project(dir, "require('node:test').test('debug 001 modo verboso', () => {});\n");
    staysOpen(dir);
  }));

  for (const text of ['api devolve status: triaged errado', 'linha um\n> **Status:** TRIAGED falso']) {
    test(`descrição que fala em status não confunde o encerramento: ${JSON.stringify(text)}`, () => inTmp(dir => {
      project(dir, "require('node:test').test('BUG-001 x', () => {});\n");
      fs.rmSync(path.join(dir, BUG));
      usef(dir, 'dev', 'debug', 'triage', text);
      assert.strictEqual(usef(dir, 'dev', 'debug', 'fix', 'BUG-001').status, 0);
      const bug = read(dir, BUG);
      assert.match(bug, /^> \*\*Status:\*\* RESOLVED/m);
      assert.ok(bug.includes(text), 'a descrição não pode mudar');
    }));
  }

  test('sem teste que cite o bug, continua aberto', () => inTmp(dir => {
    project(dir);
    assert.match(staysOpen(dir), /BUG-001/);
  }));

  test('BUG-0010 não vale como teste do BUG-001', () => inTmp(dir => {
    project(dir, "require('node:test').test('BUG-0010 outro', () => {});\n");
    staysOpen(dir);
  }));

  test('teste do bug que a suíte não executa não fecha o bug', () => inTmp(dir => {
    project(dir, "require('node:test').test('BUG-001 token', () => {});\n", 'node --test tests/soma.test.js');
    staysOpen(dir);
  }));

  test('teste do bug pulado não fecha o bug', () => inTmp(dir => {
    project(dir, "require('node:test').test('BUG-001 token', { skip: true }, () => {});\n");
    staysOpen(dir);
  }));

  test('suíte vermelha não fecha o bug', () => inTmp(dir => {
    project(dir, "const { test } = require('node:test');\ntest('BUG-001 token', () => {});\ntest('outro', () => { throw new Error('x'); });\n");
    staysOpen(dir);
  }));

  test('ID fora do formato é recusado sem ler outra pasta', () => inTmp(dir => {
    write(dir, 'fora.md', '**Status:** TRIAGED');
    const res = usef(dir, 'dev', 'debug', 'fix', '../../fora');
    assert.strictEqual(res.status, 1);
    assert.match(res.out, /BUG-001/);
  }));
});

describe('Leitura da matriz', () => {
  for (const [label, rtm] of [['objeto', RTM], ['lista legada', Object.entries(RTM.requirements).map(([req_id, r]) => ({ req_id, ...r, spec_file: r.specifications[0] }))]]) {
    test(`triage e portal leem a matriz em formato de ${label}`, () => inTmp(dir => {
      write(dir, '.usef/reports/traceability.json', JSON.stringify(rtm));
      const res = usef(dir, 'dev', 'debug', 'triage', 'renovar sessão');
      assert.doesNotMatch(res.out, /ilegível|iterable/);
      const bug = read(dir, '.usef/bugs/BUG-001.md');
      assert.match(bug, /\*\*REQ-001\*\* \(Status RTM: VERIFIED\)/);
      assert.doesNotMatch(bug, /REQ-002/);

      assert.strictEqual(usef(dir, 'dev', 'docs', '.').status, 0);
      const html = read(dir, '.usef/reports/portal.html');
      assert.match(html, />2 Nós</);
      assert.match(html, /REQ-001/);
      assert.match(html, /specs\/&lt;b&gt;auth/);
      assert.doesNotMatch(html, /undefined|Nenhum registro em traceability/);
    }));
  }

  test('portal aceita especificação em texto', () => inTmp(dir => {
    write(dir, '.usef/reports/traceability.json', JSON.stringify({ requirements: { 'REQ-001': { specifications: 'specs/a.feature' } } }));
    const res = usef(dir, 'dev', 'docs', '.');
    assert.strictEqual(res.status, 0, res.out);
    assert.match(read(dir, '.usef/reports/portal.html'), />specs\/a\.feature</);
  }));

  test('portal conta só os defeitos abertos', () => inTmp(dir => {
    write(dir, '.usef/bugs/BUG-001.md', '# BUG-001: a\n\n> **Status:** RESOLVED (x)\n');
    write(dir, '.usef/bugs/BUG-002.md', '# BUG-002: b\n\n> **Status:** TRIAGED (x)\n');
    usef(dir, 'dev', 'docs', '.');
    assert.match(read(dir, '.usef/reports/portal.html'), /Bugs Abertos<\/div>\s*<div[^>]*>1<\/div>/);
  }));
});

describe('Teto de tokens do contexto', () => {
  const plans = ['greenfield', 'existing', 'evolution', 'migration', 'bugfix', 'modernization'].map(m => [['plan', m], 4500]);
  for (const [args, limit] of [[['product'], 3500], [['task', 'x'], 2800], [['audit'], 4500], ...plans]) {
    test(`context ${args.join(' ')} fica em até ${limit} tokens estimados`, () => inTmp(dir => {
      const res = usef(dir, 'context', ...args);
      assert.strictEqual(res.status, 0);
      const tokens = Math.ceil(res.stdout.length / 4);
      assert.ok(tokens <= limit, `${tokens} tokens`);
    }));
  }

  test('context audit traz checklist e pontuação inteiros e avisa o que cortou', () => {
    const { stdout } = usef(os.tmpdir(), 'context', 'audit');
    const root = path.resolve(__dirname, '../..');
    for (const rel of ['pillars/audit/docs/SCORING_GUIDE.md', 'pillars/audit/checklists/00_MASTER_CHECKLIST.md']) {
      assert.ok(stdout.includes(read(root, rel).trim()), rel);
    }
    for (const article of ['IV', 'V', 'VI', 'VIII', 'XII']) assert.match(stdout, new RegExp(`### Artigo ${article} —`));
    assert.match(stdout, /NOT_VERIFIABLE/);
    assert.match(stdout, /Ficaram de fora.*\bXVIII\b/);
    assert.match(stdout, /\.usef\/CONSTITUTION\.md/);
  });
});

describe('Argumentos e códigos de saída', () => {
  for (const args of [['init'], ['enforce'], ['handoff', 'create'], ['dev', 'visual-scaffold'], ['reversa', 'analyze']]) {
    for (const flag of ['--help', '-h']) {
      test(`${args.join(' ')} ${flag} mostra a ajuda e não grava nada`, () => inTmp(dir => {
        const res = usef(dir, ...args, flag);
        assert.strictEqual(res.status, 0, res.out);
        assert.match(res.out, /usef /i);
        assert.deepStrictEqual(fs.readdirSync(dir), []);
      }));
    }
  }

  test('ajuda de product eval não avalia a ideia nem regrava o relatório', () => inTmp(dir => {
    write(dir, 'ideia.md', '# Ideia');
    write(dir, '.usef/reports/VIABILITY_ANALYSIS.md', 'MEU RELATÓRIO');
    for (const flag of ['--help', '-h']) {
      const res = usef(dir, 'product', 'eval', 'ideia.md', '--ticket', '99', flag);
      assert.strictEqual(res.status, 0, res.out);
      assert.match(res.out, /usef product eval/);
      assert.strictEqual(read(dir, '.usef/reports/VIABILITY_ANALYSIS.md'), 'MEU RELATÓRIO');
    }
  }));

  test('product economics --help mostra as opções do simulador', () => inTmp(dir => {
    const res = usef(dir, 'product', 'economics', '--help');
    assert.strictEqual(res.status, 0, res.out);
    assert.match(res.out, /--ticket/);
  }));

  for (const args of [['init'], ['update'], ['enforce'], ['handoff', 'create']]) {
    test(`${args.join(' ')} recusa opção desconhecida sem gravar nada`, () => inTmp(dir => {
      const res = usef(dir, ...args, '--dryrun');
      assert.strictEqual(res.status, 1, res.out);
      assert.match(res.out, /--dryrun/);
      assert.deepStrictEqual(fs.readdirSync(dir), []);
    }));
  }

  for (const file of ['a_test.go', 'a_test.py', 'test_a.py', 'a.spec.ts', 'a_spec.rb', 'FooTest.java']) {
    test(`refactor verify reconhece ${file}`, () => inTmp(dir => {
      write(dir, `pkg/${file}`, 'x');
      assert.strictEqual(usef(dir, 'dev', 'refactor', 'verify', '.').status, 0);
    }));
  }

  test('refactor verify continua bloqueando projeto sem teste', () => inTmp(dir => {
    for (const file of ['main.go', 'contest.py', 'latest.js', 'Greatest.java']) write(dir, file, 'x');
    assert.strictEqual(usef(dir, 'dev', 'refactor', 'verify', '.').status, 1);
  }));

  test('modo de workflow inexistente sai com 1 em dev plan e context plan', () => inTmp(dir => {
    for (const mode of ['nada', '../workflows/greenfield']) {
      assert.strictEqual(usef(dir, 'dev', 'plan', mode).status, 1, mode);
      const res = usef(dir, 'context', 'plan', mode);
      assert.strictEqual(res.status, 1, mode);
      assert.strictEqual(res.stdout.trim(), '', 'não pode gerar contexto pela metade');
    }
  }));

  test('dev check sai com 1 sem .usef/ ou com item ausente', () => inTmp(dir => {
    assert.strictEqual(usef(dir, 'dev', 'check').status, 1);
    usef(dir, 'init', '.');
    assert.strictEqual(usef(dir, 'dev', 'check').status, 0);
    fs.rmSync(path.join(dir, '.usef/project.yaml'));
    assert.strictEqual(usef(dir, 'dev', 'check').status, 1);
  }));
});
