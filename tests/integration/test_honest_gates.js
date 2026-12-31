/**
 * TEST-006: Portões honestos — cada teste planta um defeito e exige que o portão o barre.
 * Todo defeito tem um par legítimo que precisa continuar aprovado.
 * Rastreabilidade: REQ-005 -> SPEC-005 -> TEST-006
 */

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const { spawnSync, spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const CLI = path.join(ROOT, 'cli/bin/usef');

// Sem isto, o node:test interno herda o contexto do externo, e o git dos testes
// escreveria no índice do repositório real quando a suíte roda dentro de um hook.
const ENV = Object.fromEntries(
  Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT' && !k.startsWith('GIT_'))
);

const PASSING_TEST = "require('node:test').test('ok', () => {});\n";
const FAILING_TEST = "require('node:test').test('ruim', () => { throw new Error('falha'); });\n";

let base;
before(() => { base = fs.mkdtempSync(path.join(os.tmpdir(), 'usef-gates-')); });
after(() => { fs.rmSync(base, { recursive: true, force: true }); });

function project(name, files) {
  const dir = path.join(base, name);
  fs.mkdirSync(dir, { recursive: true });
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, typeof content === 'string' ? content : JSON.stringify(content));
  }
  return dir;
}

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf-8', env: ENV, cwd: base, ...opts });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}
const usef = (args, opts) => run('node', [CLI, ...args], opts);
const git = (dir, ...args) => run('git', ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid', ...args], { cwd: dir });

function rejected(r, pattern) {
  assert.ok(r.status > 0, `deveria reprovar, saiu ${r.status}:\n${r.out}`);
  if (pattern) assert.match(r.out, pattern);
}
function approved(r, pattern) {
  assert.strictEqual(r.status, 0, r.out);
  if (pattern) assert.match(r.out, pattern);
}

const goodPkg = { name: 'p', version: '1.0.0', license: 'MIT', scripts: { test: 'node --test' } };

describe('Gate e hook', () => {
  test('Commit com teste falhando', () => {
    const dir = project('hook $(touch INJETADO)', { 'package.json': goodPkg, 'a.test.js': FAILING_TEST });
    git(dir, 'init', '-q');
    approved(usef(['compile', dir, '--install-hook']));
    git(dir, 'add', '-A');
    rejected(git(dir, 'commit', '-qm', 'ruim'), /TESTES_VERDES/);
    assert.notStrictEqual(git(dir, 'rev-parse', '--verify', 'HEAD').status, 0, 'nenhum commit pode existir');

    fs.writeFileSync(path.join(dir, 'a.test.js'), PASSING_TEST);
    git(dir, 'add', '-A');
    approved(git(dir, 'commit', '-qm', 'bom'));
    assert.ok(!fs.existsSync(path.join(dir, 'INJETADO')), 'nome da pasta foi executado');
  });

  test('hook anterior do projeto é preservado e continua valendo', () => {
    const dir = project('hook-previo', { 'package.json': goodPkg, 'a.test.js': PASSING_TEST });
    git(dir, 'init', '-q');
    const hook = path.join(dir, '.git/hooks/pre-commit');
    fs.mkdirSync(path.dirname(hook), { recursive: true });
    fs.writeFileSync(hook, '#!/bin/sh\necho HOOK-DO-CLIENTE\nexit 1\n', { mode: 0o755 });
    approved(usef(['compile', dir, '--install-hook']));
    approved(usef(['compile', dir, '--install-hook']));
    git(dir, 'add', '-A');
    rejected(git(dir, 'commit', '-qm', 'x'), /HOOK-DO-CLIENTE/);
  });

  test('pedir hook sem repositório Git falha', () => {
    rejected(usef(['compile', project('sem-git', { 'a.txt': 'a' }), '--install-hook']), /git/i);
  });

  test('compile guarda cópia do CLAUDE.md existente', () => {
    const dir = project('compile-backup', { 'CLAUDE.md': 'regras do cliente' });
    approved(usef(['compile', dir]));
    approved(usef(['compile', dir]));
    const copies = fs.readdirSync(path.join(dir, '.usef/backups'), { recursive: true })
      .filter(f => path.basename(f) === 'CLAUDE.md');
    assert.strictEqual(copies.length, 1, 'só o arquivo do cliente gera cópia');
    assert.strictEqual(fs.readFileSync(path.join(dir, '.usef/backups', copies[0]), 'utf-8'), 'regras do cliente');
  });

  test('Suíte de fachada', () => {
    for (const [i, script] of ['exit 0', 'echo 5 passed', 'node -e 0', 'echo vitest: 1 passed', 'echo jest ok, 3 passed', 'printf "1 passed\\n"'].entries()) {
      const files = {
        'package.json': { ...goodPkg, scripts: { test: script } },
        'README.md': '# p', '.github/workflows/ci.yml': 'on: push', '.usef/HANDOFF.md': '# h'
      };
      const dir = project(`vazio-${i}`, files);
      rejected(usef(['gate', dir, '--tier', '3']), /GAP/);
      rejected(usef(['audit', 'test', dir]));
    }
  });

  test('Suíte vazia de node --test (só comentário) reprova', () => {
    const dir = project('node-so-comentario', {
      'package.json': goodPkg,
      'a.test.js': '// apenas um comentario\n',
      'README.md': '# p', '.github/workflows/ci.yml': 'on: push', '.usef/HANDOFF.md': '# h'
    });
    rejected(usef(['audit', 'test', dir]));
    rejected(usef(['gate', dir, '--tier', '3']), /GAP/);
    const rtmData = {
      requirements: {
        'REQ-001': {
          title: 't', tests: ['a.test.js'], confidence: 'CONFIRMED', status: 'VERIFIED',
          evidence_links: [{ type: 'test', path: 'a.test.js', command: 'node --test a.test.js' }]
        }
      }
    };
    fs.writeFileSync(path.join(dir, 'traceability.json'), JSON.stringify(rtmData));
    rejected(usef(['audit', 'rtm', dir, '--verify']), /REQ-001/);
    assert.strictEqual(JSON.parse(fs.readFileSync(path.join(dir, 'traceability.json'), 'utf-8')).requirements['REQ-001'].confidence, 'GAP');
  });

  test('projeto com teste real é CONFIRMED', () => {
    const dir = project('gate-bom', { 'package.json': goodPkg, 'a.test.js': PASSING_TEST });
    approved(usef(['gate', dir]), /CONFIRMED/);
    approved(usef(['audit', 'test', dir]));
  });

  test('Script de teste que descarta a falha', () => {
    const masked = ['node --test || true', 'node --test || :', 'node --test || echo ok', 'node --test; exit 0',
      'node --test | cat', '! node --test', 'npm run interno || true', 'npm run mascarado'];
    const scripts = { interno: 'node --test', mascarado: 'node --test || true' };
    for (const [i, script] of masked.entries()) {
      for (const [kind, body] of [['falha', FAILING_TEST], ['verde', PASSING_TEST]]) {
        const dir = project(`mascara-${kind}-${i}`, { 'package.json': { ...goodPkg, scripts: { ...scripts, test: script } }, 'a.test.js': body });
        rejected(usef(['audit', 'test', dir]), /NOT_VERIFIABLE|REPROVADO/);
      }
    }
    const dir = project('mascara-gate', { 'package.json': { ...goodPkg, scripts: { test: 'node --test || true' } }, 'a.test.js': FAILING_TEST });
    rejected(usef(['gate', dir]), /FAIL\] TESTES_VERDES/);
    const evidence = [{ type: 'test', path: 'a.test.js', command: 'npm test' }];
    fs.writeFileSync(path.join(dir, 'traceability.json'), JSON.stringify({ requirements: { 'REQ-001': { title: 't', tests: ['a.test.js'], confidence: 'CONFIRMED', status: 'VERIFIED', evidence_links: evidence } } }));
    rejected(usef(['audit', 'rtm', dir, '--verify']), /REQ-001/);
  });

  test('falha relatada pela suíte reprova mesmo com exit 0', () => {
    const dir = project('mascara-arquivo', {
      'package.json': { ...goodPkg, scripts: { test: 'sh t.sh' } }, 't.sh': 'node --test a.test.js b.test.js || true\n',
      'a.test.js': FAILING_TEST, 'b.test.js': PASSING_TEST
    });
    rejected(usef(['audit', 'test', dir]), /REPROVADO/);
  });

  test('script composto que preserva o resultado continua aprovado', () => {
    const legit = ['rm -rf tmp || true; node --test', 'echo a && node --test 2>&1', 'node --test || exit 1',
      'node --test; code=$?; echo fim; exit $code', "node --test --test-name-pattern='ok || true'"];
    for (const [i, script] of legit.entries()) {
      approved(usef(['audit', 'test', project(`legitimo-${i}`, { 'package.json': { ...goodPkg, scripts: { test: script } }, 'a.test.js': PASSING_TEST })]));
    }
  });

  test('projeto só com Python também é executado', () => {
    const body = ok => `import unittest\nclass T(unittest.TestCase):\n    def test_a(self):\n        self.assertTrue(${ok})\n`;
    approved(usef(['gate', project('py-bom', { 'tests/test_a.py': body('True') })]), /CONFIRMED/);
    rejected(usef(['gate', project('py-ruim', { 'tests/test_a.py': body('False') })]), /TESTES_VERDES/);
  });

  test('falha fora de test:unit não fica escondida', () => {
    const dir = project('so-unit', {
      'package.json': { ...goodPkg, scripts: { 'test:unit': 'node --test ok.test.js', test: 'node --test' } },
      'ok.test.js': PASSING_TEST, 'integracao.test.js': FAILING_TEST
    });
    rejected(usef(['audit', 'test', dir]));
  });

  test('.env rastreado reprova mesmo citado no .gitignore', () => {
    const dir = project('env-gate', { 'package.json': goodPkg, 'a.test.js': PASSING_TEST, '.env': 'A=1', '.gitignore': '.env\n' });
    git(dir, 'init', '-q');
    approved(usef(['gate', dir]));
    git(dir, 'add', '-f', '.env');
    rejected(usef(['gate', dir]), /FAIL\] ENV_PROTEGIDO/);
    rejected(usef(['audit', 'secrets', dir]), /\.env/);
  });

  test('padrão inseguro só conta quando é código', () => {
    const files = { 'package.json': goodPkg, 'a.test.js': PASSING_TEST };
    approved(usef(['gate', project('texto', { ...files, 'doc.py': 'AVISO = "nunca use shell=True"\n' })]));
    // Rascunho ignorado pelo Git não é entregue; o mesmo arquivo sem o .gitignore conta.
    const draft = project('rascunho', { ...files, 'scratch/x.py': 'import subprocess\nsubprocess.run("ls", shell=True)\n', '.gitignore': 'scratch/\n' });
    git(draft, 'init', '-q');
    approved(usef(['gate', draft]));
    fs.writeFileSync(path.join(draft, '.gitignore'), '');
    rejected(usef(['gate', draft]), /ZERO_TRUST/);
    rejected(usef(['gate', project('codigo', { ...files, 'x.py': 'import subprocess\nsubprocess.run("ls", shell=True)\n' })]), /ZERO_TRUST/);
  });
});

describe('RTM', () => {
  const rtm = (evidence, extra = {}) => ({
    requirements: {
      'REQ-001': {
        title: 't', specifications: [], tasks: ['T'], code_files: [], tests: ['a.test.js'],
        confidence: 'CONFIRMED', status: 'VERIFIED', evidence_links: evidence, ...extra
      }
    }
  });
  const verify = dir => usef(['audit', 'rtm', dir, '--verify']);
  const state = dir => JSON.parse(fs.readFileSync(path.join(dir, 'traceability.json'), 'utf-8')).requirements['REQ-001'];

  test('Requisito com teste inexistente', () => {
    const dir = project('rtm-fantasma', {
      'marca.test.js': "require('fs').writeFileSync(__dirname + '/EXECUTADO', '');\n",
      'traceability.json': rtm([{ type: 'test', path: 'nao-existe.test.js', command: 'node --test marca.test.js' }], { tests: ['nao-existe.test.js'] })
    });
    rejected(verify(dir), /nao-existe/);
    assert.ok(!fs.existsSync(path.join(dir, 'EXECUTADO')), 'o comando declarado foi executado');
    assert.strictEqual(state(dir).confidence, 'GAP');
  });

  test('comando arbitrário do JSON não é executado', () => {
    const commands = ['touch PWNED', 'node --test a.test.js; touch PWNED', 'node --test $(touch PWNED)',
      'python3 -c "open(\'PWNED\',\'w\')"', 'node -e "require(\'fs\').writeFileSync(\'PWNED\',\'\')"',
      'node --test --require ./mal.js a.test.js'];
    for (const [i, command] of commands.entries()) {
      const dir = project(`rtm-cmd-${i}`, {
        'a.test.js': PASSING_TEST, 'mal.js': "require('fs').writeFileSync('PWNED','')",
        'traceability.json': rtm([{ type: 'test', path: 'a.test.js', command }])
      });
      rejected(verify(dir), /não permitido/);
      assert.ok(!fs.existsSync(path.join(dir, 'PWNED')), `executou: ${command}`);
      assert.strictEqual(state(dir).confidence, 'GAP');
    }
  });

  test('VERIFIED sem evidência ou com zero testes vira GAP', () => {
    const none = project('rtm-sem-ev', { 'a.test.js': PASSING_TEST, 'traceability.json': rtm([]) });
    rejected(verify(none));
    assert.strictEqual(state(none).confidence, 'GAP');
    const zero = project('rtm-zero', {
      'nada.py': '', 'traceability.json': rtm([{ type: 'test', path: 'nada.py', command: 'python3 nada.py' }], { tests: ['nada.py'] })
    });
    rejected(verify(zero));
  });

  test('Matriz sem evidência', () => {
    const overall = dir => JSON.parse(fs.readFileSync(path.join(dir, 'traceability.json'), 'utf-8')).meta.overall_confidence;
    const planned = { title: 'p', confidence: 'INFERRED', status: 'PLANNED', evidence_links: [] };
    const real = rtm([{ type: 'test', path: 'a.test.js', command: 'node --test a.test.js' }]).requirements['REQ-001'];
    const cases = { so: { 'REQ-001': planned }, misto: { 'REQ-001': planned, 'REQ-002': real }, vazia: {} };
    for (const [name, requirements] of Object.entries(cases)) {
      const dir = project(`rtm-inferred-${name}`, { 'a.test.js': PASSING_TEST, 'traceability.json': { meta: { overall_confidence: 'CONFIRMED' }, requirements } });
      rejected(verify(dir));
      assert.notStrictEqual(overall(dir), 'CONFIRMED', name);
      if (name !== 'vazia') assert.strictEqual(state(dir).confidence, 'INFERRED', 'planejado não é defeito, só não foi verificado');
    }
  });

  test('evidência só de arquivo, sem teste executado, não confirma', () => {
    const dir = project('rtm-so-doc', { 'a.test.js': PASSING_TEST, 'doc.md': 'x', 'traceability.json': rtm([{ type: 'review', path: 'doc.md' }]) });
    rejected(verify(dir), /nenhum teste/);
    assert.strictEqual(state(dir).confidence, 'GAP');
  });

  test('npm test que descarta o resultado não serve de evidência', () => {
    const files = script => ({
      'package.json': { ...goodPkg, scripts: { test: script } }, 'a.test.js': FAILING_TEST, 'b.test.js': PASSING_TEST,
      'traceability.json': rtm([{ type: 'test', path: 'a.test.js', command: 'npm test' }])
    });
    const dir = project('rtm-mascara', files('node --test || true'));
    rejected(verify(dir));
    assert.strictEqual(state(dir).confidence, 'GAP');
    approved(verify(project('rtm-npm-bom', { ...files('node --test'), 'a.test.js': PASSING_TEST })));
  });

  test('evidência real é CONFIRMED', () => {
    const dir = project('rtm-bom', {
      'a.test.js': PASSING_TEST,
      'traceability.json': rtm([{ type: 'test', path: 'a.test.js', command: 'node --test a.test.js' }])
    });
    approved(verify(dir));
    assert.strictEqual(state(dir).status, 'VERIFIED');
  });

  test('requisito com tests vazio não confirma mesmo com npm test', () => {
    const dir = project('rtm-tests-vazio', {
      'package.json': goodPkg, 'a.test.js': PASSING_TEST,
      'traceability.json': rtm([{ type: 'test', command: 'npm test' }], { tests: [] })
    });
    rejected(verify(dir), /REQ-001/);
    assert.strictEqual(state(dir).confidence, 'GAP');
  });

  test('--verify sem matriz não aprova', () => rejected(verify(project('rtm-vazia', { 'a.txt': '' }))));
});

describe('Dependências', () => {
  const deps = files => usef(['audit', 'deps', project(`deps-${Math.random()}`, files)]);
  const pkg = { ...goodPkg, dependencies: { 'pacote-inventado-xyz': '^1.0.0' } };
  const integrity = 'sha512-' + 'A'.repeat(86) + '==';

  test('Dependência inventada', () => {
    rejected(deps({ 'package.json': pkg }));
    rejected(deps({ 'package.json': pkg, 'package-lock.json': { lockfileVersion: 3, packages: { '': { dependencies: pkg.dependencies } } } }));
    rejected(deps({ 'package.json': pkg, 'package-lock.json': { lockfileVersion: 3, packages: { 'node_modules/pacote-inventado-xyz': { version: '1.0.0' } } } }));
    rejected(deps({ 'package.json': pkg, 'pnpm-lock.yaml': "importers:\n  .:\n    dependencies:\n      pacote-inventado-xyz:\n        specifier: ^1.0.0\n" }));
    rejected(deps({ 'package.json': pkg, 'yarn.lock': 'pacote-inventado-xyz@^1.0.0:\n  version "1.0.0"\n' }));
  });

  test('npm, pnpm, yarn e bun: lock com integridade aprova', () => {
    const n = 'pacote-inventado-xyz';
    approved(deps({ 'package.json': pkg, 'package-lock.json': { lockfileVersion: 3, packages: { [`node_modules/${n}`]: { version: '1.0.0', resolved: `https://registry.npmjs.org/${n}.tgz`, integrity } } } }));
    approved(deps({ 'package.json': pkg, 'pnpm-lock.yaml': `packages:\n\n  ${n}@1.0.0:\n    resolution: {integrity: ${integrity}}\n` }));
    approved(deps({ 'package.json': pkg, 'yarn.lock': `${n}@^1.0.0:\n  version "1.0.0"\n  resolved "https://x/${n}.tgz"\n  integrity ${integrity}\n` }));
    approved(deps({ 'package.json': pkg, 'bun.lock': `{\n  "packages": {\n    "${n}": ["${n}@1.0.0", "", {}, "${integrity}"],\n  }\n}\n` }));
  });

  test('Ecossistema não verificado', () => {
    const others = {
      'go.mod': 'module x\n\nrequire example.com/y v1.0.0\n', 'Cargo.toml': '[package]\nname="x"\n\n[dependencies]\ny = "1"\n',
      'pom.xml': '<project/>', 'build.gradle': '', 'build.gradle.kts': '', 'servicos/api/go.mod': 'module x\nrequire (\n example.com/y v1.0.0\n)\n'
    };
    for (const [file, content] of Object.entries(others)) rejected(deps({ [file]: content }), /NOT_VERIFIABLE/);
    rejected(deps({ 'package.json': goodPkg, 'go.mod': others['go.mod'] }), /NOT_VERIFIABLE/);
  });

  test('sem dependência externa não há o que verificar', () => {
    approved(deps({ 'go.mod': 'module x\n\ngo 1.22\n' }));
    approved(deps({ 'Cargo.toml': '[package]\nname="x"\n' }));
    approved(deps({ 'a.txt': '' }));
  });

  test('pip: sem lock e sem hash reprova; com hash ou lock aprova', () => {
    const h = 'a'.repeat(64);
    rejected(deps({ 'requirements.txt': 'pacote-inventado-xyz==1.0\n' }));
    rejected(deps({ 'requirements.txt': '-r base.txt\n', 'base.txt': 'pacote-inventado-xyz\n' }));
    rejected(deps({ 'pyproject.toml': '[project]\nname="p"\ndependencies=["pacote-inventado-xyz>=1"]\n' }));
    rejected(deps({ 'requirements.txt': 'Pacote_X>=1\n', 'poetry.lock': '[[package]]\nname = "pacote-x"\nversion = "1.0"\n' }));
    rejected(deps({ 'requirements.txt': 'Pacote_X>=1\n', 'uv.lock': '[[package]]\nname = "pacote-x"\nversion = "1.0"\n' }));
    rejected(deps({ 'requirements.txt': 'Pacote_X>=1\n', 'Pipfile.lock': JSON.stringify({ default: { 'pacote-x': { version: '==1.0' } }, develop: {} }) }));
    approved(deps({ 'requirements.txt': `Pacote_X[extra]==1.0 \\\n    --hash=sha256:${h}\n` }));
    approved(deps({ 'requirements.txt': 'Pacote_X>=1\n', 'poetry.lock': `[[package]]\nname = "pacote-x"\nversion = "1.0"\nfiles = [{file = "pacote_x-1.0.tar.gz", hash = "sha256:${h}"}]\n` }));
    approved(deps({ 'requirements.txt': 'Pacote_X>=1\n', 'uv.lock': `[[package]]\nname = "pacote-x"\nversion = "1.0"\nsdist = { url = "https://x/p.tar.gz", hash = "sha256:${h}" }\n` }));
    approved(deps({ 'requirements.txt': 'Pacote_X>=1\n', 'Pipfile.lock': JSON.stringify({ default: { 'pacote-x': { version: '==1.0', hashes: [`sha256:${h}`] } }, develop: {} }) }));
  });
});

describe('audit_run.sh', () => {
  // npm audit e pip-audit consultam a rede: aqui são trocados por dublês que registram a chamada.
  const auditRun = (name, files) => {
    const bin = project(`bin-${name}`, {
      npm: `#!/bin/sh\n[ "$1" = audit ] && exit 0\nPATH="${ENV.PATH}" exec npm "$@"\n`,
      'pip-audit': '#!/bin/sh\necho "ARGS: $*"\n'
    });
    for (const f of fs.readdirSync(bin)) fs.chmodSync(path.join(bin, f), 0o755);
    const dir = project(`run-${name}`, { 'package.json': goodPkg, 'a.test.js': PASSING_TEST, ...files });
    const out = path.join(base, `out-${name}`);
    const r = run('bash', [path.join(ROOT, 'pillars/audit/scripts/audit_run.sh'), dir, out], { env: { ...ENV, PATH: `${bin}:${ENV.PATH}` } });
    const log = fs.readdirSync(out).find(f => f.endsWith('_dependencies.log'));
    return { ...r, log: fs.readFileSync(path.join(out, log), 'utf-8') };
  };
  const dep = { ...goodPkg, dependencies: { d: '1.0.0' } };

  test('CVE não consultado', () => {
    rejected(auditRun('pnpm', { 'package.json': dep, 'node_modules/d/package.json': { name: 'd', version: '1.0.0', license: 'MIT' } }), /RESULTADO: NOT_VERIFIABLE/);
    rejected(auditRun('go', { 'go.mod': 'module x\nrequire example.com/y v1.0.0\n' }), /RESULTADO: NOT_VERIFIABLE/);
    rejected(auditRun('poetry', { 'pyproject.toml': '[tool.poetry.dependencies]\nrequests = "*"\n' }), /RESULTADO: NOT_VERIFIABLE/);
  });

  test('CVE verificado, ou projeto sem dependência, continua aprovado', () => {
    approved(auditRun('sem-deps', {}), /RESULTADO: APROVADO/);
    const lock = { lockfileVersion: 3, packages: { '': {}, 'node_modules/d': { version: '1.0.0', license: 'MIT' } } };
    approved(auditRun('npm', { 'package.json': dep, 'package-lock.json': lock }), /RESULTADO: APROVADO/);
  });

  test('pip-audit examina o projeto, não o ambiente da máquina', () => {
    assert.match(auditRun('req', { 'requirements.txt': 'x==1\n' }).log, /ARGS: -r requirements\.txt/);
    assert.match(auditRun('pep621', { 'pyproject.toml': '[project]\nname="p"\nversion="1"\ndependencies=["x"]\n' }).log, /ARGS: \./);
  });
  test('--output dir define a pasta de saída', () => {
    const dir = project('run-outflag', { 'package.json': goodPkg, 'a.test.js': PASSING_TEST });
    const out = path.join(base, 'out-flag-dir');
    const r = run('bash', [path.join(ROOT, 'pillars/audit/scripts/audit_run.sh'), dir, '--output', out]);
    approved(r, /RESULTADO: APROVADO/);
    assert.ok(fs.existsSync(out) && fs.readdirSync(out).some(f => f.endsWith('_freeze.md')));
    assert.ok(!fs.existsSync(path.join(base, '--output')));
  });
});

describe('Licenças', () => {
  const lic = (own, dep, extra = {}) => usef(['audit', 'licenses', project(`lic-${Math.random()}`, {
    'package.json': { name: 'p', license: own, dependencies: { d: '1' } },
    'package-lock.json': { lockfileVersion: 3, packages: { '': {}, 'node_modules/d': { version: '1.0.0', ...(dep && { license: dep }), ...extra } } }
  })]);

  test('Dependência copyleft', () => {
    rejected(lic('GPL-3.0', 'AGPL-3.0'), /AGPL-3\.0/);
    rejected(lic('MIT', 'AGPL-3.0'), /AGPL-3\.0/);
    rejected(lic('MIT', 'AGPL-3.0-only'));
    rejected(lic('MIT', '(MIT AND GPL-2.0-or-later)'));
  });
  test('licença desconhecida não é aprovada', () => {
    rejected(lic('MIT', null), /NOT_VERIFIABLE/);
    rejected(usef(['audit', 'licenses', project('lic-pyproject', { 'pyproject.toml': '[project]\nname="p"\ndependencies=["requests>=2"]\n' })]), /NOT_VERIFIABLE/);
  });
  test('permissivas e expressão OR são aprovadas', () => {
    approved(lic('MIT', 'Apache-2.0'), /Aprovada/);
    approved(lic('MIT', '(GPL-3.0 OR MIT)'), /Aprovada/);
  });
});

// Defeitos plantados ficam em tests/fixtures: o scanner do próprio USEF não os lê.
const planted = name => fs.readFileSync(path.join(ROOT, 'tests/fixtures/planted', name), 'utf-8');

describe('Scanners', () => {
  const bad = 'import subprocess\n\ndef f(c):\n    print("x")\n    try:\n        return c\n    except ValueError:\n        pass\n';
  const scan = dir => JSON.parse(run('python3', [path.join(ROOT, 'pillars/audit/scripts/pog_scanner.py'), dir, '--json']).out);

  test('nome da pasta não muda a nota', () => {
    const scores = ['app', 'contest-app', 'latest', 'inspector'].map(n => scan(project(`pog/${n}`, { 'svc.py': bad })).score);
    assert.ok(scores[0] < 100);
    assert.deepStrictEqual(new Set(scores).size, 1, scores.join());
    const inner = scan(project('pog-interno', { 'contest/svc.py': bad }));
    assert.strictEqual(inner.score, scores[0]);
  });

  test('achado CRITICAL reprova sozinho', () => {
    rejected(usef(['audit', 'scan', project('critico', { 'a.py': planted('critical_eval.py') })]));
  });

  test('texto comum não é SQL; SQL interpolado é', () => {
    const ids = src => scan(project(`sql-${Math.random()}`, { 'a.js': src })).findings.map(f => f.pattern_id);
    assert.deepStrictEqual(ids('log(`usef update ${dir}`);\n'), []);
    assert.deepStrictEqual(ids(planted('interpolated_sql.js')), ['POG-003']);
    assert.deepStrictEqual(ids('try { a(); } catch {}\ntry { a(); } catch (e) {\n}\n'), ['POG-007', 'POG-007']);
  });

  test('segredo é achado em qualquer pasta, sem ser impresso', () => {
    const secrets = ['AKIA' + 'Q7RT5PLM2XWV9KJH', 'ghp_' + 'a1B2'.repeat(9), '-----BEGIN RSA ' + 'PRIVATE KEY-----'];
    for (const [i, s] of secrets.entries()) {
      for (const folder of ['latest', 'app', 'build']) {
        const dir = project(`sec-${i}/${folder}`, { 'c.txt': `chave de test: ${s}\n` });
        const r = usef(['audit', 'secrets', dir]);
        rejected(r, /c\.txt:1/);
        if (i < 2) assert.ok(!r.out.includes(s), 'o relatório vazou o segredo');
      }
    }
    approved(usef(['audit', 'secrets', project('sec-limpo', { 'c.txt': 'task-management-system-with-long-name\nAKIAIOSFODNN7EXAMPLE\n' })]));
  });

  test('cobertura sem medição não é aprovada', () => {
    rejected(usef(['audit', 'coverage', project('cov-nada', { 'a.txt': '' })]), /NOT_VERIFIABLE/);
    const cov = pct => ({ 'coverage/coverage-summary.json': { total: { lines: { pct } } } });
    rejected(usef(['audit', 'coverage', project('cov-baixa', cov(40))]));
    approved(usef(['audit', 'coverage', project('cov-alta', cov(91))]));
  });
});

describe('Injeção de shell', () => {
  test('Nome de pasta hostil', () => {
    const dir = project('x$(touch PWNED)`touch PWNED`', { 'package.json': goodPkg, 'a.test.js': PASSING_TEST });
    for (const sub of ['scan', 'secrets', 'licenses', 'coverage', 'test', 'full']) usef(['audit', sub, dir]);
    usef(['product', 'economics', '--ticket', '500; touch PWNED']);
    usef(['product', 'economics', '$(touch PWNED)']);
    for (const d of [base, dir, ROOT]) assert.ok(!fs.existsSync(path.join(d, 'PWNED')), `executou em ${d}`);
  });
});

describe('audit full', () => {
  test('roda as 8 etapas mesmo com falha na primeira e reprova', () => {
    const dir = project('full', { 'package.json': goodPkg, 'a.test.js': PASSING_TEST, 'a.py': planted('critical_eval.py') });
    const r = usef(['audit', 'full', dir]);
    rejected(r, /ETAPA 8\/8/);
    assert.match(r.out, /REPROVADO/);
  });

  const cveEnv = (name, npmBody, pipBody) => {
    const bin = project(`bin-cve-${name}`, {
      npm: `#!/bin/sh\nif [ "$1" = audit ]; then\n${npmBody}\nfi\nPATH="${ENV.PATH}" exec npm "$@"\n`,
      ...(pipBody ? { 'pip-audit': `#!/bin/sh\n${pipBody}\n` } : {})
    });
    for (const f of fs.readdirSync(bin)) fs.chmodSync(path.join(bin, f), 0o755);
    return { ...ENV, PATH: `${bin}:${ENV.PATH}` };
  };
  const integrity = 'sha512-' + 'A'.repeat(86) + '==';
  const nodeWithLock = {
    'package.json': { ...goodPkg, dependencies: { lodash: '4.17.20' } },
    'package-lock.json': {
      lockfileVersion: 3,
      packages: { '': {}, 'node_modules/lodash': { version: '4.17.20', license: 'MIT', integrity } }
    },
    'a.test.js': PASSING_TEST
  };

  test('audit full e deps --cves reprovam vulnerabilidade conhecida', () => {
    const env = cveEnv(
      'vuln',
      `cat <<'EOF'\n{"auditReportVersion":2,"vulnerabilities":{"lodash":{"name":"lodash","severity":"critical"}},"metadata":{"vulnerabilities":{"critical":1,"total":1}}}\nEOF\nexit 1`,
      `echo '{"dependencies":[{"name":"requests","version":"2.31.0","vulns":[{"id":"CVE-2024-0001"}]}]}'\nexit 1`
    );
    const dir = project('full-cve-vuln', nodeWithLock);
    const depsRes = usef(['audit', 'deps', dir, '--cves'], { env });
    assert.strictEqual(depsRes.status, 1, depsRes.out);
    assert.doesNotMatch(depsRes.out, /NOT_VERIFIABLE/);
    assert.match(depsRes.out, /CVE|vulnerabilidade/i);

    const fullRes = usef(['audit', 'full', dir], { env });
    rejected(fullRes, /5\. .*Dependências/);
    assert.doesNotMatch(fullRes.out, /ETAPA 5\/8[^]*?NOT_VERIFIABLE[^]*?ETAPA 6\/8/);

    const pyDir = project('py-cve-vuln', { 'requirements.txt': `requests==2.31.0 --hash=sha256:${'a'.repeat(64)}\n` });
    const pyRes = usef(['audit', 'deps', pyDir, '--cves'], { env });
    assert.strictEqual(pyRes.status, 1, pyRes.out);
    assert.match(pyRes.out, /CVE|vulnerabilidade/i);
  });

  test('audit full e deps --cves reportam NOT_VERIFIABLE sem acesso à base de CVEs', () => {
    const env = cveEnv('offline', `echo '{"statusCode":403,"message":"403 Forbidden"}'\nexit 1`);
    const dir = project('full-cve-offline', nodeWithLock);
    const depsRes = usef(['audit', 'deps', dir, '--cves'], { env });
    assert.strictEqual(depsRes.status, 2, depsRes.out);
    assert.match(depsRes.out, /NOT_VERIFIABLE/);

    const fullRes = usef(['audit', 'full', dir], { env });
    rejected(fullRes, /NOT_VERIFIABLE/);
    assert.match(fullRes.out, /5\. .*Dependências/);

    const pnpmDir = project('pnpm-cve', {
      'package.json': { ...goodPkg, dependencies: { d: '1.0.0' } },
      'pnpm-lock.yaml': `packages:\n\n  d@1.0.0:\n    resolution: {integrity: ${integrity}}\n`
    });
    const pnpmRes = usef(['audit', 'deps', pnpmDir, '--cves'], { env });
    assert.strictEqual(pnpmRes.status, 2, pnpmRes.out);
    assert.match(pnpmRes.out, /NOT_VERIFIABLE/);

    const pyDir = project('py-cve-no-tool', { 'requirements.txt': `requests==2.31.0 --hash=sha256:${'a'.repeat(64)}\n` });
    const pyNoTool = usef(['audit', 'deps', pyDir, '--cves'], { env: { ...ENV, PATH: path.dirname(process.execPath) } });
    assert.strictEqual(pyNoTool.status, 2, pyNoTool.out);
    assert.match(pyNoTool.out, /NOT_VERIFIABLE/);
  });

  test('audit full e deps --cves aprovam projeto limpo quando a base de CVEs responde sem achados', () => {
    const env = cveEnv(
      'clean',
      `echo '{"auditReportVersion":2,"vulnerabilities":{},"metadata":{"vulnerabilities":{"critical":0,"total":0}}}'\nexit 0`,
      `echo '{"dependencies":[]}'\nexit 0`
    );
    const dir = project('full-cve-clean', nodeWithLock);
    approved(usef(['audit', 'deps', dir, '--cves'], { env }), /APROVADO/);

    const fullRes = usef(['audit', 'full', dir], { env });
    assert.doesNotMatch(fullRes.out, /5\. .*Dependências/);

    const pyDir = project('py-cve-clean', { 'requirements.txt': `requests==2.31.0 --hash=sha256:${'a'.repeat(64)}\n` });
    approved(usef(['audit', 'deps', pyDir, '--cves'], { env }), /APROVADO/);
  });
});

describe('Viabilidade', () => {
  test('Ideia sem evidência', () => {
    const dir = project('gelo', { 'gelo.md': 'Vender gelo para pinguins. Cliente: pinguim. Problema: calor. App com assinatura R$ 10.' });
    const r = usef(['product', 'eval', 'gelo.md'], { cwd: dir });
    rejected(r, /GAP/);
    assert.doesNotMatch(r.out, /🟢 GO/);
  });

  test('GO exige os 4 filtros com trecho que exista na fonte', () => {
    const idea = ref => 'Clínicas pagam por agenda.\n\n## Evidências\n' +
      ['Dor Real', 'Disposição a Pagar', 'Viabilidade Técnica', 'Defensabilidade'].map(f => `- ${f}: CONFIRMED — ${ref} — "Relato sobre ${f} colhido."`).join('\n') + '\n';
    const source = ['Dor Real', 'Disposição a Pagar', 'Viabilidade Técnica', 'Defensabilidade'].map(f => `Relato sobre ${f} colhido.`).join('\n');
    const ok = project('ideia-ok', { 'i.md': idea('entrevistas.md'), 'entrevistas.md': source });
    approved(usef(['product', 'eval', 'i.md', '--ticket', '99'], { cwd: ok }), /GO/);
    rejected(usef(['product', 'eval', 'i.md'], { cwd: ok }), /ticket/i);
    const ghost = project('ideia-fantasma', { 'i.md': idea('nao-existe.md') });
    rejected(usef(['product', 'eval', 'i.md', '--ticket', '99'], { cwd: ghost }), /GAP/);
    const invented = project('ideia-inventada', { 'i.md': idea('entrevistas.md'), 'entrevistas.md': '10 entrevistas' });
    rejected(usef(['product', 'eval', 'i.md', '--ticket', '99'], { cwd: invented }), /trecho não encontrado/);
    const unproven = idea('entrevistas.md').replace(/^- Defensabilidade.*$/m, '- Defensabilidade: NOT_VERIFIABLE — sem fonte');
    const open = project('ideia-sem-fonte', { 'i.md': unproven, 'entrevistas.md': source });
    rejected(usef(['product', 'eval', 'i.md', '--ticket', '99'], { cwd: open }), /NOT_VERIFIABLE/);
  });
});

describe('Ferramentas v2 e enforce', () => {
  test('enforce acusa .env rastreado', () => {
    const dir = project('enforce', { '.env': 'A=1', '.env.example': 'A=' });
    git(dir, 'init', '-q');
    git(dir, 'add', '-A');
    const r = usef(['enforce', dir]);
    rejected(r, /rastreados no Git/);
    git(dir, 'rm', '-q', '--cached', '.env');
    approved(usef(['enforce', dir]), /Nenhum \.env rastreado/);
  });

  test('Regra .env ausente do .gitignore', () => {
    const ignored = (dir, f) => git(dir, 'check-ignore', '-q', '--no-index', f).status === 0;
    for (const [i, before] of ['.env.local\n', '# nunca suba .env\n', '!.env.example', '.env\n!.env\n', '.env\n.env.*\n!.env*\n'].entries()) {
      const dir = project(`enforce-ignore-${i}`, { '.gitignore': before });
      git(dir, 'init', '-q');
      approved(usef(['enforce', dir]));
      assert.ok(ignored(dir, '.env'), `.env não ignorado a partir de: ${before}`);
      assert.ok(ignored(dir, '.env.production'));
      assert.ok(!ignored(dir, '.env.example'), 'o exemplo precisa continuar versionável');
      const once = fs.readFileSync(path.join(dir, '.gitignore'), 'utf-8');
      approved(usef(['enforce', dir]));
      assert.strictEqual(fs.readFileSync(path.join(dir, '.gitignore'), 'utf-8'), once, 'repetir não duplica regras');
    }
  });

  test('usef_init cria governança sem sobrescrever', () => {
    const dir = project('init-v2', { '.clinerules': 'minhas regras' });
    approved(run('python3', [path.join(ROOT, 'tools/usef_init.py'), dir, '--tier', '3']));
    assert.ok(fs.existsSync(path.join(dir, '.usef/HANDOFF.md')));
    assert.strictEqual(fs.readFileSync(path.join(dir, '.clinerules'), 'utf-8'), 'minhas regras');
  });

  test('evals: resposta errada ou dataset vazio reprova', async () => {
    const dir = project('evals', {
      'd.jsonl': '{"id":"c1","prompt":"p","expect_json":true,"required_keys":["a"]}\n', 'vazio.jsonl': '',
      'srv.js': "const h=require('http');const s=h.createServer((q,r)=>{r.end(JSON.stringify({choices:[{message:{content:q.url.startsWith('/ok')?'{\"a\":1}':'{}'}}]}))}).listen(0,'127.0.0.1',()=>console.log(s.address().port));"
    });
    const srv = spawn('node', ['srv.js'], { cwd: dir, env: ENV });
    try {
      const port = await new Promise(res => srv.stdout.once('data', d => res(String(d).trim())));
      const evals = (ds, p) => run('python3', [path.join(ROOT, 'templates/llmops/run_evals.py'), '--dataset', path.join(dir, ds), '--base-url', `http://127.0.0.1:${port}/${p}`]);
      approved(evals('d.jsonl', 'ok'), /1\/1/);
      rejected(evals('d.jsonl', 'ruim'), /0\/1/);
      rejected(evals('vazio.jsonl', 'ok'));
    } finally {
      srv.kill();
    }
  });

  test('gate --sign-evidence e --verify-evidence aceitam evidência válida e recusam HANDOFF adulterado', () => {
    const dir = project('signed-gate', {
      'package.json': goodPkg,
      'a.test.js': PASSING_TEST,
      '.usef/HANDOFF.md': '# HANDOFF\nStatus: OK\n',
      '.usef/reports/traceability.json': JSON.stringify({ meta: { overall_confidence: 'CONFIRMED' }, requirements: {} }),
    });
    const env = { ...ENV, USEF_EVIDENCE_SIGNING_KEY: 'ci-secret-key-for-test' };
    approved(usef(['gate', dir, '--tier', '1', '--sign-evidence'], { env }), /MRP Final: CONFIRMED/);
    assert.ok(fs.existsSync(path.join(dir, '.usef/reports/signed-evidence.json')));

    approved(usef(['gate', dir, '--tier', '1', '--verify-evidence'], { env }), /EVIDENCIA_ASSINADA.*PASS|CONFIRMED/);

    fs.writeFileSync(path.join(dir, '.usef/HANDOFF.md'), '# HANDOFF\nStatus: TAMPERED\n');
    rejected(usef(['gate', dir, '--tier', '1', '--verify-evidence'], { env }), /EVIDENCIA_ASSINADA/);
  });

  test('gate --sign-evidence atualiza HANDOFF.md de forma idempotente preservando seções manuais', () => {
    const handoffContent = [
      '# 🔄 USEF HANDOFF',
      '',
      '## Objetivo',
      'Preservar objetivo.',
      '',
      '## Pendências',
      'Preservar pendências.',
      '',
      '## Plano',
      'Preservar plano.',
      '',
    ].join('\n');
    const dir = project('handoff-auto', {
      'package.json': goodPkg,
      'a.test.js': PASSING_TEST,
      '.usef/HANDOFF.md': handoffContent,
      '.usef/reports/traceability.json': JSON.stringify({ meta: { overall_confidence: 'CONFIRMED' }, requirements: {} }),
    });
    const env = { ...ENV, USEF_EVIDENCE_SIGNING_KEY: 'ci-secret-key-for-test' };

    approved(usef(['gate', dir, '--tier', '1', '--sign-evidence'], { env }), /MRP Final: CONFIRMED/);
    const afterFirst = fs.readFileSync(path.join(dir, '.usef/HANDOFF.md'), 'utf8');
    assert.match(afterFirst, /## Objetivo\nPreservar objetivo\./);
    assert.match(afterFirst, /## Pendências\nPreservar pendências\./);
    assert.match(afterFirst, /## Plano\nPreservar plano\./);
    assert.match(afterFirst, /## Evidência/);
    assert.match(afterFirst, /CONFIRMED/);

    approved(usef(['gate', dir, '--tier', '1', '--sign-evidence'], { env }), /MRP Final: CONFIRMED/);
    const afterSecond = fs.readFileSync(path.join(dir, '.usef/HANDOFF.md'), 'utf8');
    assert.equal(afterFirst, afterSecond);

    approved(usef(['gate', dir, '--tier', '1', '--verify-evidence'], { env }), /EVIDENCIA_ASSINADA.*PASS|CONFIRMED/);
  });

  test('gate --base --sign-evidence seguido de --base --verify-evidence valida evidência na pasta de trabalho', () => {
    const dir = project('base-signed-gate', {
      'package.json': goodPkg,
      'a.test.js': PASSING_TEST,
      '.usef/HANDOFF.md': '# HANDOFF\n',
      '.usef/reports/traceability.json': JSON.stringify({ meta: { overall_confidence: 'CONFIRMED' }, requirements: {} }),
    });
    git(dir, 'init', '-q');
    git(dir, 'config', 'user.email', 'test@example.com');
    git(dir, 'config', 'user.name', 'Test');
    git(dir, 'add', '-A');
    git(dir, 'commit', '-qm', 'base');
    fs.writeFileSync(path.join(dir, 'a.test.js'), PASSING_TEST + '\n');
    git(dir, 'add', 'a.test.js');
    git(dir, 'commit', '-qm', 'head');

    const env = { ...ENV, USEF_EVIDENCE_SIGNING_KEY: 'ci-secret-key-for-test' };
    approved(usef(['gate', dir, '--tier', '1', '--base', 'HEAD~1', '--sign-evidence'], { env }), /MRP Final: CONFIRMED/);
    approved(usef(['gate', dir, '--tier', '1', '--base', 'HEAD~1', '--verify-evidence'], { env }), /EVIDENCIA_ASSINADA.*PASS|CONFIRMED/);
  });
});
