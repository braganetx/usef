/**
 * BDD Specification Runner: Validação automatizada de SPEC-001 a SPEC-004
 * Rastreabilidade: SPEC-001..004 -> BDD Verification Runner
 */

const { test, describe } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

const FRAMEWORK_ROOT = path.resolve(__dirname, '../..');
const SPECS_DIR = fs.existsSync(path.join(FRAMEWORK_ROOT, '.usef/specifications'))
  ? path.join(FRAMEWORK_ROOT, '.usef/specifications')
  : path.join(FRAMEWORK_ROOT, '.engineering/specifications');
const CLI_BIN = path.join(FRAMEWORK_ROOT, 'cli/bin/usef');

describe('BDD Executable Specifications Suite (.feature)', () => {
  test('Verificação de integridade dos arquivos .feature em especificações', () => {
    const requiredSpecs = [
      'SPEC-001-product-viability.feature',
      'SPEC-002-engineering-lifecycle.feature',
      'SPEC-003-audit-due-diligence.feature',
      'SPEC-004-cli-engine.feature'
    ];

    for (const specFile of requiredSpecs) {
      const fullPath = path.join(SPECS_DIR, specFile);
      assert.ok(fs.existsSync(fullPath), `Arquivo de especificação BDD ausente: ${specFile}`);
      const content = fs.readFileSync(fullPath, 'utf-8');
      assert.match(content, /Funcionalidade:/, `${specFile} deve declarar Funcionalidade:`);
      assert.match(content, /Cenário:/, `${specFile} deve conter ao menos um Cenário:`);
    }
  });

  test('BDD SPEC-001: Cenário "Simulação bem-sucedida de Unit Economics"', () => {
    const stdout = execSync(`python3 pillars/product/simulador_unit_economics.py --ticket 350 --modelo deepseek-v3`, {
      cwd: FRAMEWORK_ROOT,
      encoding: 'utf-8'
    });
    assert.match(stdout, /Margem Bruta:\s+95\.31%/);
    assert.match(stdout, /VIÁVEL/);
  });

  test('BDD SPEC-002: Cenário "Geração de contexto para fase de Planejamento Greenfield"', () => {
    const stdout = execSync(`${CLI_BIN} context plan greenfield`, {
      cwd: FRAMEWORK_ROOT,
      encoding: 'utf-8'
    });
    assert.match(stdout, /AGENTS\.md/);
    assert.match(stdout, /WORKFLOW: Greenfield/);
  });

  test('BDD SPEC-003: Cenário "Execução do Scanner Anti-POG com pontuação perfeita"', () => {
    const stdout = execSync(`${CLI_BIN} audit scan tests/fixtures/clean_project`, {
      cwd: FRAMEWORK_ROOT,
      encoding: 'utf-8'
    });
    assert.match(stdout, /Score:\*{0,2}\s+100\/100/);
    assert.match(stdout, /Enterprise Grade — Aprovado para M&A/);
  });

  test('BDD SPEC-004: Cenário "Exibição do menu principal de ajuda"', () => {
    const stdout = execSync(`${CLI_BIN} --help`, {
      cwd: FRAMEWORK_ROOT,
      encoding: 'utf-8'
    });
    assert.match(stdout, /USEF — Universal Software Engineering Framework/);
  });
});
