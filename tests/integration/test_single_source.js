/**
 * TEST-007: Fonte única — arquivos de LLM e versão saem de uma só origem.
 * Cada teste planta uma divergência e exige reprovação; o par legítimo precisa passar.
 * Rastreabilidade: REQ-006 -> SPEC-006 -> TEST-007
 */

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const CLI = path.join(ROOT, 'cli/bin/usef');
const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8')).version;
const TARGETS = ['.clinerules', 'GEMINI.md', 'CLAUDE.md', 'AGENTS.md', '.cursorrules', '.github/copilot-instructions.md'];
const ENV = Object.fromEntries(
  Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT' && !k.startsWith('GIT_'))
);

let base;
before(() => { base = fs.mkdtempSync(path.join(os.tmpdir(), 'usef-fonte-')); });
after(() => { fs.rmSync(base, { recursive: true, force: true }); });

function usef(...args) {
  const r = spawnSync('node', [CLI, ...args], { encoding: 'utf-8', env: ENV, cwd: base });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}
function rejected(r, pattern) {
  assert.strictEqual(r.status, 1, `deveria reprovar com 1, saiu ${r.status}:\n${r.out}`);
  if (pattern) assert.match(r.out, pattern);
}
function approved(r) { assert.strictEqual(r.status, 0, r.out); }
function folder(name) {
  const dir = path.join(base, name);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
function initialized(name) {
  const dir = folder(name);
  approved(usef('init', dir));
  return dir;
}
const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf-8');
const write = (dir, rel, text) => fs.writeFileSync(path.join(dir, rel), text);
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

describe('Arquivos de LLM', () => {
  test('o próprio repositório está em dia com a origem', () => {
    approved(usef('update', ROOT, '--check'));
    approved(usef('compile', ROOT, '--check'));
  });

  test('init, update e compile geram os mesmos seis arquivos', () => {
    const dir = initialized('iguais');
    const texts = TARGETS.map(t => read(dir, t));
    assert.strictEqual(new Set(texts).size, 1, 'os seis arquivos precisam ser idênticos');
    approved(usef('update', dir, '--check'));
    approved(usef('compile', dir, '--check'));
    approved(usef('update', dir));
    approved(usef('compile', dir));
    assert.deepStrictEqual(TARGETS.map(t => read(dir, t)), texts);
    assert.ok(!fs.existsSync(path.join(dir, '.usef/backups')), 'nada mudou: não pode haver backup');
  });

  for (const target of TARGETS) {
    test(`${target} > Arquivo gerado editado à mão`, () => {
      const dir = initialized(`editado-${TARGETS.indexOf(target)}`);
      const good = read(dir, target);
      write(dir, target, `${good}\nregra escrita à mão\n`);
      rejected(usef('compile', dir, '--check'), new RegExp(escape(target)));
      rejected(usef('update', dir, '--check'), new RegExp(escape(target)));
      assert.match(read(dir, target), /regra escrita à mão/, '--check não pode alterar arquivo');

      fs.rmSync(path.join(dir, target));
      rejected(usef('compile', dir, '--check'), new RegExp(escape(target)));
      rejected(usef('update', dir, '--check'), new RegExp(escape(target)));
    });

    test(`${target} > Atualização de arquivo alterado`, () => {
      const dir = initialized(`atualizado-${TARGETS.indexOf(target)}`);
      const good = read(dir, target);
      write(dir, target, `${good}\nregra escrita à mão\n`);
      approved(usef('update', dir));
      assert.strictEqual(read(dir, target), good);
      const [stamp] = fs.readdirSync(path.join(dir, '.usef/backups'));
      assert.match(read(dir, `.usef/backups/${stamp}/${target}`), /regra escrita à mão/);
    });
  }

  test('Versão divergente', () => {
    const dir = initialized('versao');
    const good = read(dir, 'CLAUDE.md');
    assert.ok(good.includes(`v${VERSION}`), 'o arquivo gerado precisa declarar a versão');
    write(dir, 'CLAUDE.md', good.replace(`v${VERSION}`, 'v0.0.1'));
    rejected(usef('compile', dir, '--check'), /CLAUDE\.md/);
    write(dir, 'CLAUDE.md', good);
    approved(usef('compile', dir, '--check'));

    write(dir, '.usef/project.yaml', read(dir, '.usef/project.yaml').replace(`usef_version: "${VERSION}"`, 'usef_version: "0.0.1"'));
    rejected(usef('update', dir, '--check'), /project\.yaml/);
  });

  test('skill editada à mão é reprovada', () => {
    const dir = initialized('skill');
    write(dir, '.claude/skills/usef-audit.md', 'outra coisa\n');
    rejected(usef('update', dir, '--check'), /usef-audit\.md/);
  });

  test('Tier preservado', () => {
    for (const [name, start] of [['tier-compile', ['compile']], ['tier-bootstrap', ['bootstrap']]]) {
      const dir = name === 'tier-compile' ? initialized(name) : folder(name);
      approved(usef(...start, dir, '--tier', '3'));
      const strict = read(dir, 'CLAUDE.md');
      assert.match(strict, /--tier 3/);
      approved(usef('compile', dir, '--check'));
      approved(usef('update', dir));
      assert.strictEqual(read(dir, 'CLAUDE.md'), strict);
    }
  });

  test('tier inválido no project.yaml é erro, não tier 1', () => {
    const dir = initialized('tier-invalido');
    write(dir, '.usef/project.yaml', `${read(dir, '.usef/project.yaml')}\nusef_tier: 9\n`);
    rejected(usef('compile', dir), /usef_tier/);
    rejected(usef('update', dir), /usef_tier/);
  });

  test('clone em pasta com outro nome e sem diretórios vazios continua em dia', () => {
    const dir = initialized('original');
    const clone = path.join(base, 'clone-ci');
    fs.cpSync(dir, clone, { recursive: true });
    fs.rmSync(path.join(clone, '.usef/migrations'), { recursive: true });
    approved(usef('update', clone, '--check'));
  });

  test('init preserva arquivo que o projeto já tinha; o check acusa a divergência', () => {
    const dir = folder('existente');
    write(dir, 'CLAUDE.md', 'regras do cliente\n');
    approved(usef('init', dir));
    assert.strictEqual(read(dir, 'CLAUDE.md'), 'regras do cliente\n');
    rejected(usef('update', dir, '--check'), /CLAUDE\.md/);
  });

  test('--check reprova pasta sem USEF', () => {
    rejected(usef('update', folder('vazia'), '--check'));
    rejected(usef('compile', folder('vazia'), '--check'));
  });

  test('regras curtas, sem caminho da máquina nem pasta trocada por ela mesma', () => {
    const dir = initialized('texto');
    const files = [...TARGETS, '.usef/USEF_CONTEXT.md', '.usef/USEF_AGENTS.md', '.usef/CONSTITUTION.md',
      ...fs.readdirSync(path.join(dir, '.claude/skills')).map(f => `.claude/skills/${f}`)];
    for (const rel of files) {
      const text = read(dir, rel);
      assert.ok(!text.includes(ROOT), `${rel} contém o caminho desta máquina`);
      assert.ok(!text.includes('<USEF_CLI_PATH>') && !text.includes('{{'), `${rel} tem variável sem valor`);
      assert.doesNotMatch(text, /(antiga|legada|obsoletas a) `\.usef\/`/, rel);
    }
    assert.ok(read(dir, 'CLAUDE.md').length < 4000, 'regras passaram de 4.000 caracteres');
    const blocks = ['CLAUDE.md', '.usef/USEF_CONTEXT.md', '.usef/USEF_AGENTS.md', '.usef/CONSTITUTION.md']
      .filter(rel => read(dir, rel).includes('🔄 USEF HANDOFF'));
    assert.deepStrictEqual(blocks, ['CLAUDE.md'], 'o bloco de handoff deve existir em um só lugar');
  });

  test('recusa symlink que aponta para fora do projeto sem alterar o destino externo', () => {
    const fora = path.join(base, 'fora-do-projeto.txt');
    fs.writeFileSync(fora, 'intacto\n');
    const dir = initialized('symlink-fora');
    fs.rmSync(path.join(dir, 'CLAUDE.md'));
    fs.symlinkSync(fora, path.join(dir, 'CLAUDE.md'));

    rejected(usef('compile', dir), /fora do projeto/i);
    assert.strictEqual(fs.readFileSync(fora, 'utf-8'), 'intacto\n');
    rejected(usef('update', dir), /fora do projeto/i);
    assert.strictEqual(fs.readFileSync(fora, 'utf-8'), 'intacto\n');

    const foraQuebrado = path.join(base, 'fora-inexistente.txt');
    const dir2 = initialized('symlink-quebrado');
    fs.rmSync(path.join(dir2, 'AGENTS.md'));
    fs.symlinkSync(foraQuebrado, path.join(dir2, 'AGENTS.md'));
    rejected(usef('compile', dir2), /fora do projeto/i);
    assert.ok(!fs.existsSync(foraQuebrado), 'symlink quebrado não pode criar arquivo fora do projeto');
  });

  test('bootstrap sem --tier cria .usef/project.yaml e gera os seis arquivos em dia', () => {
    const dir = folder('boot-sem-tier');
    approved(usef('bootstrap', dir));
    assert.match(read(dir, '.usef/project.yaml'), /^usef_tier:\s*1$/m);
    approved(usef('compile', dir, '--check'));
    const upd = usef('update', dir, '--check');
    assert.doesNotMatch(upd.out, /Nenhum projeto USEF encontrado/);
  });
});

// Registros do passado citam a versão da época e não são reescritos.
const HISTORY = /^(CHANGELOG\.md|docs\/research\/|\.usef\/(reports|release|requirements|specifications|bugs|decisions)\/|tests\/)|^\.usef\/HANDOFF\.md$/;
const MENTIONS = [
  // `.usef/...` é caminho de pasta, não menção ao produto.
  /(?<!\.)\b(?:USEF|Framework|Adendo|Handoff|CLI)\b[^\n]{0,60}?\bv(\d+\.\d+(?:\.\d+)?)\b/gi,
  /\bvers[ãa]o\b\W{0,8}v?(2\.\d+(?:\.\d+)?)\b/gi,
  /\busef_version\b\W{1,4}(\d+\.\d+(?:\.\d+)?)/gi,
  /\bUSEF_VERSION\b[^\n]*['"](\d+\.\d+\.\d+)['"]/g,
];
function divergentVersions(text) {
  return text.split('\n').flatMap((line, i) =>
    MENTIONS.flatMap(re => [...line.matchAll(re)])
      .filter(m => m[1] !== VERSION).map(m => `${i + 1}: ${m[0]}`));
}

describe('Versão única', () => {
  test('a varredura acusa versão divergente e aceita a correta', () => {
    for (const bad of [
      '# USEF v2.0 — Regras', 'badge/CLI-v2.1.0-orange', '> **Versão:** 2.0.0 (Setembro)', 'usef_version: "2.1.0"',
      "const USEF_VERSION = pkg.version || '2.2.0';", '## ADENDO v2.0.0 — Gate', 'USEF Sprint Handoff v2.1.0',
      'veja .usef/HANDOFF.md do USEF v2.1.0',
    ]) assert.strictEqual(divergentVersions(bad).length > 0, true, `não acusou: ${bad}`);
    for (const good of [
      `# USEF v${VERSION}`, `usef_version: "${VERSION}"`, 'WCAG 2.2', 'SLSA v1.0', '> **Versão:** 1.0.0', 'OpenAPI 3.1',
      '`.usef/reports/sbom.json` no formato CycloneDX v1.7', '`.usef/reports/release-v1.0.0.md`',
    ]) assert.deepStrictEqual(divergentVersions(good), []);
  });

  test('nenhum arquivo do repositório declara outra versão do USEF', () => {
    const ls = spawnSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: ROOT, encoding: 'utf-8', env: ENV });
    assert.strictEqual(ls.status, 0, ls.stderr);
    const files = ls.stdout.split('\n').filter(f => f && !HISTORY.test(f) && fs.existsSync(path.join(ROOT, f)));
    assert.ok(files.length > 100, 'a varredura precisa enxergar o repositório');
    const found = files.flatMap(f => divergentVersions(read(ROOT, f)).map(hit => `${f}:${hit}`));
    assert.deepStrictEqual(found, []);
  });

  test('só o package.json da raiz define a versão', () => {
    assert.strictEqual(JSON.parse(read(ROOT, 'cli/package.json')).version, undefined);
    assert.match(usef('--version').out, new RegExp(escape(VERSION)));
  });
});
