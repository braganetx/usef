/**
 * TEST-003c: Testes de regressão dos defeitos do REQ-003 (audit-rtm, audit-infra, visual, sbom, audit_run.sh).
 * Rastreabilidade: REQ-003 -> SPEC-001 -> TEST-003
 */

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const CLI = path.join(ROOT, 'cli/bin/usef');
const AUDIT_RUN = path.join(ROOT, 'pillars/audit/scripts/audit_run.sh');
const { runInfraCheck } = require('../../cli/commands/audit-infra');
const { runSbomGenerator } = require('../../cli/commands/audit-sbom');
const { runVisualAudit } = require('../../pillars/audit/scripts/ui_visual_audit');

const ENV = Object.fromEntries(
  Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT' && !k.startsWith('GIT_'))
);

let base;
before(() => { base = fs.mkdtempSync(path.join(os.tmpdir(), 'usef-req003-')); });
after(() => { fs.rmSync(base, { recursive: true, force: true }); });

function project(name, files) {
  const dir = path.join(base, name);
  fs.mkdirSync(dir, { recursive: true });
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, typeof content === 'string' ? content : JSON.stringify(content, null, 2));
  }
  return dir;
}

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf-8', env: ENV, cwd: base, ...opts });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}

describe('REQ-003: Correções de auditoria', () => {
  test('audit rtm --verify reprova unittest com todos os testes pulados (@unittest.skip)', () => {
    const dir = project('rtm-skip', {
      'test_skip.py': [
        'import unittest',
        '@unittest.skip("pular tudo")',
        'class T(unittest.TestCase):',
        '    def test_ok(self):',
        '        self.assertTrue(True)',
        ''
      ].join('\n'),
      '.usef/reports/traceability.json': {
        schema_version: '1.0',
        requirements: [{
          id: 'REQ-001',
          tests: ['test_skip.py'],
          evidence_links: [{ type: 'test', path: 'test_skip.py', command: 'python3 -m unittest test_skip.py' }]
        }]
      }
    });
    const res = run('node', [CLI, 'audit', 'rtm', dir, '--verify']);
    assert.notStrictEqual(res.status, 0, `unittest 100% pulado não pode aprovar:\n${res.out}`);
    assert.match(res.out, /nenhum teste executado/i);
  });

  test('audit-infra detecta compose indentado com 4 espaços sem limites', () => {
    const dir = project('infra-4spaces', {
      'docker-compose.yml': [
        'services:',
        '    web:',
        '        image: nginx:alpine',
        ''
      ].join('\n')
    });
    const res = runInfraCheck(dir);
    assert.strictEqual(res.passed, false);
    assert.ok(res.issues.some(i => i.service === 'web' && i.rule.includes('limits.memory')));
  });

  test('audit-infra não aceita memory em reservations como limite real', () => {
    const dir = project('infra-reservations', {
      'docker-compose.yml': [
        'services:',
        '  api:',
        '    image: node:20-alpine',
        '    deploy:',
        '      resources:',
        '        limits:',
        '          cpus: "0.5"',
        '        reservations:',
        '          memory: 256M',
        '    logging:',
        '      options:',
        '        max-size: "10m"',
        ''
      ].join('\n')
    });
    const res = runInfraCheck(dir);
    assert.ok(res.issues.some(i => i.service === 'api' && i.rule.includes('limits.memory')));
  });

  test('audit visual sem suíte sai não-zero e não escreve relatório em modo read-only', () => {
    const dir = project('visual-readonly', { 'package.json': { name: 'v', version: '1.0.0' } });
    const prevCwd = process.cwd();
    try {
      process.chdir(dir);
      const res = runVisualAudit('.');
      assert.strictEqual(res.passed, false);
      assert.strictEqual(res.status, 'NOT_VERIFIABLE');
      assert.notStrictEqual(res.exitCode, 0);
      assert.strictEqual(fs.existsSync(path.join(dir, '.usef/reports/VISUAL_REGRESSION_REPORT.md')), false);
    } finally {
      process.chdir(prevCwd);
    }

    const cliRes = run('node', [CLI, 'audit', 'visual', dir]);
    assert.notStrictEqual(cliRes.status, 0, `usef audit visual sem suíte não pode sair 0:\n${cliRes.out}`);
    assert.strictEqual(fs.existsSync(path.join(dir, '.usef/reports/VISUAL_REGRESSION_REPORT.md')), false);
  });

  test('audit-sbom trata -r base.txt, comentários, faixas semver e optionalDependencies', () => {
    const dir = project('sbom-cases', {
      'package.json': {
        name: 'sbom-app',
        version: '1.0.0',
        dependencies: { foo: '^1.2.3 || ^2' },
        optionalDependencies: { fsevents: '^2.3.3' }
      },
      'base.txt': 'requests==2.31.0\n',
      'requirements.txt': '-r base.txt\nflask~=2.0  # web\n'
    });
    runSbomGenerator(dir);
    const sbom = JSON.parse(fs.readFileSync(path.join(dir, '.usef/reports/sbom.json'), 'utf-8'));
    const names = sbom.components.map(c => c.name);
    assert.ok(names.includes('fsevents'), 'optionalDependencies deve constar no SBOM');
    assert.ok(names.includes('requests'), '-r base.txt deve ser resolvido');
    assert.ok(names.includes('flask'), 'flask deve ser extraído sem comentário');
    assert.ok(!names.some(n => n.startsWith('-r')), 'diretiva -r não é pacote');
    for (const c of sbom.components) {
      assert.doesNotMatch(c.purl, /[\s#|]/, `PURL inválido: ${c.purl}`);
    }
  });

  test('audit_run.sh detecta app/.env no histórico git e aceita --output dir', () => {
    const dir = project('audit-run-env', {
      'app/index.js': 'export const ok = 1;\n',
      'app/.env': 'SECRET=123456\n',
      'package.json': { name: 'a', version: '1.0.0', license: 'MIT', scripts: { test: 'node -e "process.exit(0)"' } }
    });
    run('git', ['init', '-q'], { cwd: dir });
    run('git', ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid', 'add', '-A'], { cwd: dir });
    run('git', ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid', 'commit', '-qm', 'feat: add env'], { cwd: dir });
    fs.unlinkSync(path.join(dir, 'app/.env'));
    run('git', ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid', 'add', '-A'], { cwd: dir });
    run('git', ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid', 'commit', '-qm', 'chore: remove env'], { cwd: dir });

    const outDir = path.join(dir, 'custom-out');
    const res = run('bash', [AUDIT_RUN, dir, '--output', outDir]);
    assert.ok(fs.existsSync(outDir), '--output dir deve criar o diretório');
    assert.notStrictEqual(res.status, 0, 'app/.env no histórico deve reprovar');
    assert.match(res.out, /Arquivo \.env foi commitado no histórico/i);
  });

  test('CLI, skills, checklists e templates não alegam SLSA 2/3/4 sem procedência assinada e SBOM usa CycloneDX 1.7', () => {
    const filesToCheck = [
      'cli/commands/audit.js',
      'cli/commands/reversa.js',
      'cli/templates/skills/usef-audit.md',
      'docs/CLI-REFERENCE.md',
      'pillars/audit/checklists/00_MASTER_CHECKLIST.md',
      'pillars/audit/checklists/06_devops_cicd.md',
      'pillars/audit/templates/REPORT_TEMPLATE.md'
    ];
    const forbidden = /SLSA\s*(?:v?1\.0\s*)?\(?\s*N[ií]vel\s*[234]|SLSA\s*[34]\/4|Commit Freeze SLSA|procedência SLSA/i;
    for (const rel of filesToCheck) {
      const content = fs.readFileSync(path.join(ROOT, rel), 'utf-8');
      assert.doesNotMatch(content, forbidden, `${rel} não deve alegar nível ou procedência SLSA sem assinatura`);
    }
    const sbom = JSON.parse(fs.readFileSync(path.join(ROOT, '.usef/reports/sbom.json'), 'utf-8'));
    assert.strictEqual(sbom.bomFormat, 'CycloneDX');
    assert.strictEqual(sbom.specVersion, '1.7');
  });
});
