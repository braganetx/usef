const path = require('path');
const { spawnSync } = require('child_process');

const USEF_ROOT = path.resolve(__dirname, '..', '..');

function runPythonTool(relScript, args) {
  const scriptPath = path.join(USEF_ROOT, relScript);
  const res = spawnSync('python3', [scriptPath, ...args], { stdio: 'inherit' });
  if (res.error) {
    console.error(`❌ [USEF] Erro ao executar ${relScript}: ${res.error.message}`);
    process.exit(1);
  }
  process.exit(res.status ?? 1);
}

function runGate(args) {
  const target = args.length && !args[0].startsWith('-') ? args : ['.', ...args];
  runPythonTool('tools/usef_audit.py', target);
}

function runCompile(args) {
  const target = args.length && !args[0].startsWith('-') ? args : ['.', ...args];
  runPythonTool('tools/usef_compile.py', target);
}

function runBootstrap(args) {
  const target = args.length && !args[0].startsWith('-') ? args : ['.', ...args];
  runPythonTool('tools/usef_init.py', target);
}

function runEvals(args) {
  runPythonTool('templates/llmops/run_evals.py', args);
}

module.exports = { runGate, runCompile, runBootstrap, runEvals };
