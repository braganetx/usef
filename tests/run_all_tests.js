#!/usr/bin/env node

/**
 * Runner de Testes Unificados do USEF
 * Garante que tanto a suíte Node.js quanto a suíte Python sejam SEMPRE executadas,
 * sem que a falha de uma oculte a execução da outra (resolvendo o gap AJUSTE 7).
 */

const { spawnSync } = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

console.log('═══════════════════════════════════════════════════════════');
console.log('🧪 USEF Unified Test Suite Runner (Node.js + Python 3)');
console.log('═══════════════════════════════════════════════════════════\n');

let hasFailure = false;

// 1. Executa Suíte Node.js
console.log('▶ [1/2] Executando Testes Node.js (Unit + Integration + BDD)...');
const nodeResult = spawnSync('node', [
  '--test',
  'tests/unit/test_context_engine.js',
  'tests/unit/test_traceability_schema.js',
  'tests/integration/test_cli_integration.js',
  'tests/integration/test_cli_safety.js',
  'tests/integration/test_honest_gates.js',
  'tests/integration/test_phases.js',
  'tests/integration/test_req001_product.js',
  'tests/integration/test_req003_audits.js',
  'tests/integration/test_single_source.js',
  'tests/bdd/test_bdd_specs.js'
], { cwd: ROOT, stdio: 'inherit' });

if (nodeResult.status !== 0) {
  console.error('\n❌ Falha na suíte Node.js!');
  hasFailure = true;
} else {
  console.log('\n✅ Suíte Node.js concluída com sucesso.');
}

// 2. Executa Suíte Python
console.log('\n▶ [2/2] Executando Testes Python (POG Scanner + Licenças + Economics)...');
const pyResult = spawnSync('python3', [
  '-m',
  'unittest',
  'discover',
  '-s',
  'tests/unit',
  '-p',
  'test_*.py'
], { cwd: ROOT, stdio: 'inherit' });

if (pyResult.status !== 0) {
  console.error('\n❌ Falha na suíte Python!');
  hasFailure = true;
} else {
  console.log('\n✅ Suíte Python concluída com sucesso.');
}

console.log('\n═══════════════════════════════════════════════════════════');
if (hasFailure) {
  console.error('❌ Resultado Final: Houve falhas nos testes.');
  process.exit(1);
} else {
  console.log('🎉 Resultado Final: 100% dos testes passaram!');
  process.exit(0);
}
