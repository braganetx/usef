const path = require('path');
const { spawnSync } = require('child_process');

const RUNNER = path.resolve(__dirname, '../../../tools/usef_tests.py');
const STATUS = { 0: 'PASSED', 2: 'NOT_VERIFIABLE' };

/**
 * USEF Build & Test Verification Engine (Art. X & XI)
 * Mesmo executor do `usef gate`: sem teste executado não há aprovação.
 */
function runBuildAndTestVerification(targetDir = '.') {
  const res = spawnSync('python3', [RUNNER, path.resolve(targetDir)], { stdio: 'inherit' });
  if (res.error) console.error(`❌ [USEF] Não foi possível executar os testes: ${res.error.message}`);
  const exitCode = res.status ?? 1;
  return { passed: exitCode === 0, status: STATUS[exitCode] || 'FAILED', exitCode };
}

if (require.main === module) {
  process.exit(runBuildAndTestVerification(process.argv[2]).exitCode);
}

module.exports = { runBuildAndTestVerification };
