/**
 * TEST-001b: Correções dos defeitos do REQ-001 (avaliação de produto e filtros da morte súbita)
 * Rastreabilidade: REQ-001 -> SPEC-001 -> TEST-001
 */

const { describe, test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const CLI = path.join(ROOT, 'cli/bin/usef');

const tmpDirs = [];
function makeProject(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'usef-req001-'));
  tmpDirs.push(dir);
  fs.mkdirSync(path.join(dir, '.usef'), { recursive: true });
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf-8');
  }
  return dir;
}

after(() => {
  for (const d of tmpDirs) fs.rmSync(d, { recursive: true, force: true });
});

const FILTERS = ['Dor Real', 'Disposição a Pagar', 'Viabilidade Técnica', 'Defensabilidade'];
const BASE_SOURCE = FILTERS.map(f => `Evidência literal colhida para ${f} em campo.`).join('\n') + '\n';
const BASE_EVIDENCE = FILTERS.map(f => `- ${f}: CONFIRMED — fonte.md — "Evidência literal colhida para ${f} em campo."`).join('\n');

function runEval(dir, ideaText, ticket = '99') {
  fs.writeFileSync(path.join(dir, 'ideia.md'), `${ideaText}\n\n## Evidências\n${BASE_EVIDENCE}\n`, 'utf-8');
  const res = spawnSync('node', [CLI, 'product', 'eval', 'ideia.md', '--ticket', String(ticket)], {
    cwd: dir,
    encoding: 'utf-8',
  });
  return {
    status: res.status,
    out: `${res.stdout || ''}${res.stderr || ''}`,
    report: fs.existsSync(path.join(dir, '.usef/reports/VIABILITY_ANALYSIS.md'))
      ? fs.readFileSync(path.join(dir, '.usef/reports/VIABILITY_ANALYSIS.md'), 'utf-8')
      : '',
  };
}

describe('REQ-001: Correções de product eval e filtros da morte súbita', () => {
  test('highGmudRisk com "treinamento extensivo e mudar cultura" reprova GO e retorna PIVOT', () => {
    const dir = makeProject({ 'fonte.md': BASE_SOURCE });
    const res = runEval(dir, 'Sistema para clínicas que exige treinamento extensivo e mudar cultura da equipe.');
    assert.notStrictEqual(res.status, 0, res.out);
    assert.match(res.out, /PIVOT/);
    assert.match(res.out, /GMUD/i);
  });

  test('negação em "não é um wrapper" e "não exige treinamento extensivo" não gera falso PIVOT', () => {
    const dir = makeProject({ 'fonte.md': BASE_SOURCE });
    const res = runEval(
      dir,
      'Plataforma integrada a ERP legado. O produto não é um wrapper e não exige treinamento extensivo nem mudar cultura.'
    );
    assert.strictEqual(res.status, 0, res.out);
    assert.match(res.out, /🟢 GO/);
  });

  test('--ticket é tratado em R$ (BRL) como no simulador de unit economics', () => {
    const dir = makeProject({ 'fonte.md': BASE_SOURCE });
    // Agente autônomo: 1.5M tokens -> $0.375 -> R$ 2.175 (dolar 5.80).
    // Com ticket R$ 5.00, margem = (5 - 2.175) / 5 = 56.5% < 75% => KILL.
    const killRes = runEval(dir, 'Agente autônomo para clínicas com workflow próprio.', '5');
    assert.notStrictEqual(killRes.status, 0, killRes.out);
    assert.match(killRes.out, /KILL/);
    assert.match(killRes.report, /R\$\s*5\.00/);

    // Com ticket R$ 50.00, margem = (50 - 2.175) / 50 = 95.65% >= 75% => GO.
    const goRes = runEval(dir, 'Agente autônomo para clínicas com workflow próprio.', '50');
    assert.strictEqual(goRes.status, 0, goRes.out);
    assert.match(goRes.out, /🟢 GO/);
    assert.match(goRes.report, /R\$\s*50\.00/);
  });

  test('relatório de product eval avalia os 4 filtros de FILTRO-MORTE-SUBITA.md e os 4 filtros de evidência', () => {
    const dir = makeProject({ 'fonte.md': BASE_SOURCE });
    const res = runEval(dir, 'Sistema B2B para clínicas com workflow próprio.');
    assert.strictEqual(res.status, 0, res.out);
    assert.match(res.report, /Thin Wrapper/);
    assert.match(res.report, /Fator Humano \(GMUD\)/);
    assert.match(res.report, /Tolerância à Alucinação/);
    assert.match(res.report, /Unit Economics/);
    for (const f of FILTERS) {
      assert.ok(res.report.includes(f), `Relatório deve incluir filtro de evidência ${f}`);
    }
  });
});
