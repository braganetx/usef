const { spawnSync } = require('child_process');
const path = require('path');
const { runRtm } = require('./audit-rtm');
const { runDepsCheck } = require('./audit-deps');
const { runSbomGenerator } = require('./audit-sbom');
const { runOrphanCheck } = require('./audit-orphan');
const { runInfraCheck } = require('./audit-infra');

const SCRIPTS_DIR = path.resolve(__dirname, '../../pillars/audit/scripts');
const CLI = path.resolve(__dirname, '../bin/usef');

const FULL_STEPS = [
  ['Scan Anti-POG e Anti-Patterns (Commit Freeze SLSA)', 'scan'],
  ['Scan de Segredos Vazados', 'secrets'],
  ['Auditoria de Licenças OSS', 'licenses'],
  ['Verificação Real de Build, Lint & Testes (NASA IV&V)', 'test'],
  ['Anti-Slopsquatting & Validação de Dependências (NIST SP 800-218A)', 'deps'],
  ['Matriz de Rastreabilidade Bidirecional (ISO 29148)', 'rtm', '--verify'],
  ['Checagem de Código Órfão e Dead Code (DO-178C Nível A)', 'orphan', '--strict'],
  ['Resiliência de Infraestrutura & Zero-OOM (USEF Art. XX)', 'infra']
];

/** Executa sem shell. Morte por sinal ou falha ao iniciar é reprovação, nunca sucesso. */
function runStep(cmd, args) {
  const res = spawnSync(cmd, args, { stdio: 'inherit' });
  if (res.error) console.error(`❌ [USEF] Não foi possível executar ${cmd}: ${res.error.message}`);
  return res.status ?? 1;
}

function runScript(cmd, script, targetDir) {
  const status = runStep(cmd, [path.join(SCRIPTS_DIR, script), path.resolve(targetDir)]);
  if (status !== 0) process.exit(status);
}

function runFull(targetDir) {
  console.log(`\n🔬 [USEF] Executando Auditoria Completa de Due Diligence em: ${targetDir}\n`);
  const failed = [];
  FULL_STEPS.forEach(([title, subcmd, ...flags], i) => {
    console.log(`\n--- ETAPA ${i + 1}/${FULL_STEPS.length}: ${title} ---`);
    if (runStep(process.execPath, [CLI, 'audit', subcmd, path.resolve(targetDir), ...flags]) !== 0) {
      failed.push(`${i + 1}. ${title}`);
    }
  });
  if (failed.length > 0) {
    console.error(`\n❌ [USEF] REPROVADO: ${failed.length} de ${FULL_STEPS.length} etapas\n   ${failed.join('\n   ')}`);
    process.exit(1);
  }
  console.log(`\n✅ [USEF] APROVADO: ${FULL_STEPS.length} de ${FULL_STEPS.length} etapas`);
}

function runAudit(args) {
  const subcmd = args[0] || 'help';
  const targetDir = args[1] && !args[1].startsWith('-') ? args[1] : '.';

  if (subcmd === 'scan' || subcmd === 'pog') {
    runScript('python3', 'pog_scanner.py', targetDir);
  } else if (subcmd === 'secrets') {
    runScript('bash', 'secret_leak_scan.sh', targetDir);
  } else if (subcmd === 'licenses') {
    runScript('python3', 'license_audit.py', targetDir);
  } else if (subcmd === 'coverage') {
    runScript('bash', 'coverage_report.sh', targetDir);
  } else if (subcmd === 'test' || subcmd === 'tests') {
    const { runBuildAndTestVerification } = require('../../pillars/audit/scripts/build_test_runner');
    const result = runBuildAndTestVerification(targetDir);
    if (!result.passed) process.exit(result.exitCode);
  } else if (subcmd === 'visual' || subcmd === 'ui') {
    const { runVisualAudit } = require('../../pillars/audit/scripts/ui_visual_audit');
    const isScaffold = args.includes('--scaffold');
    const res = runVisualAudit(targetDir, { scaffold: isScaffold });
    if (!res.passed && res.status !== 'NOT_VERIFIABLE') {
      process.exit(res.exitCode || 1);
    }
  } else if (subcmd === 'deps' || subcmd === 'dependencies') {
    runDepsCheck(targetDir);
  } else if (subcmd === 'sbom') {
    runSbomGenerator(targetDir);
  } else if (subcmd === 'orphan' || subcmd === 'orphans' || subcmd === 'dead-code') {
    runOrphanCheck(targetDir, args.slice(1));
  } else if (subcmd === 'infra' || subcmd === 'resilience' || subcmd === 'devops') {
    const res = runInfraCheck(targetDir);
    if (!res.passed) process.exit(1);
  } else if (subcmd === 'full' || subcmd === 'all') {
    runFull(targetDir);
  } else if (subcmd === 'rtm' || subcmd === 'matrix') {
    runRtm(targetDir, args.slice(1));
  } else if (subcmd === 'help' || subcmd === '--help') {
    console.log(`
USEF — Pilar 3: Due Diligence, M&A, Anti-POG & Rastreabilidade
=============================================================
Uso:
  usef audit scan [dir]       Executa o scanner de anti-padrões e POG (com Commit Freeze)
  usef audit secrets [dir]    Verifica segredos, chaves e credenciais expostas
  usef audit licenses [dir]   Inspeciona licenças OSS e riscos de contaminação GPL
  usef audit test [dir]       Executa verificação real de build, lint e testes (NASA IV&V)
  usef audit deps [dir]       Anti-Slopsquatting: valida dependências vs lockfile (NIST SP 800-218A)
  usef audit sbom [dir]       Gera Software Bill of Materials em .usef/reports/sbom.json (CycloneDX)
  usef audit orphan [dir]     Checagem de Código Órfão: rastreabilidade RTM vs código (DO-178C Nível A)
  usef audit infra [dir]      Resiliência de Infraestrutura, Quotas de cgroups e Zero-OOM (USEF Art. XX)
  usef audit rtm [dir]        Gera a Matriz de Rastreabilidade (ISO/IEC 29148 & NASA IV&V)
  usef audit full [dir]       Executa a esteira integrada completa de 8 etapas para M&A
`);
  } else {
    console.error(`❌ [USEF] Subcomando de auditoria desconhecido: "${subcmd}". Execute "usef audit help" para ver as opções.`);
    process.exit(1);
  }
}


module.exports = { runAudit, runRtm, runOrphanCheck, runDepsCheck, runSbomGenerator, runInfraCheck };
