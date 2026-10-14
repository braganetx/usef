const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

/**
 * Runner de Verificação Real de Build, Lint e Testes (NASA IV&V / SLSA)
 * Detecta o toolchain do projeto alvo, executa os comandos reais e grava
 * stdout/stderr bruto e exit code em .engineering/reports/BUILD_TEST_VERIFICATION.md.
 */

function detectToolchains(projectDir) {
  const toolchains = [];

  // Node.js / TypeScript
  const pkgPath = path.join(projectDir, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
      const scripts = pkg.scripts || {};
      const pm = fs.existsSync(path.join(projectDir, 'pnpm-lock.yaml')) ? 'pnpm' :
                 fs.existsSync(path.join(projectDir, 'yarn.lock')) ? 'yarn' : 'npm';
      
      const commands = [];
      if (scripts.lint) commands.push({ name: 'Lint', cmd: pm, args: ['run', 'lint'] });
      if (scripts.build) commands.push({ name: 'Build/Typecheck', cmd: pm, args: ['run', 'build'] });
      if (scripts.test) commands.push({ name: 'Test Suite', cmd: pm, args: ['test'] });

      if (commands.length > 0) {
        toolchains.push({ type: 'Node.js', commands });
      }
    } catch (e) {}
  }

  // Python
  const hasPy = fs.existsSync(path.join(projectDir, 'pyproject.toml')) ||
                fs.existsSync(path.join(projectDir, 'setup.py')) ||
                fs.existsSync(path.join(projectDir, 'requirements.txt')) ||
                fs.existsSync(path.join(projectDir, 'pytest.ini'));
  if (hasPy) {
    const pyCommands = [];
    pyCommands.push({ name: 'Python Tests', cmd: 'python3', args: ['-m', 'unittest', 'discover'] });
    toolchains.push({ type: 'Python', commands: pyCommands });
  }

  // Go
  if (fs.existsSync(path.join(projectDir, 'go.mod'))) {
    toolchains.push({
      type: 'Go',
      commands: [
        { name: 'Go Build', cmd: 'go', args: ['build', './...'] },
        { name: 'Go Test', cmd: 'go', args: ['test', '-v', './...'] }
      ]
    });
  }

  // Rust
  if (fs.existsSync(path.join(projectDir, 'Cargo.toml'))) {
    toolchains.push({
      type: 'Rust',
      commands: [
        { name: 'Cargo Check', cmd: 'cargo', args: ['check'] },
        { name: 'Cargo Test', cmd: 'cargo', args: ['test'] }
      ]
    });
  }

  return toolchains;
}

function runBuildAndTestVerification(projectDir = '.') {
  const resolved = path.resolve(projectDir);
  const engDir = path.join(resolved, '.engineering');
  const reportsDir = path.join(engDir, 'reports');

  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  console.log(`\n🧪 [USEF IV&V] Executando Verificação Real de Build & Testes em: ${resolved}`);

  const toolchains = detectToolchains(resolved);
  const now = new Date().toISOString();
  let overallSuccess = true;
  const executionResults = [];

  if (toolchains.length === 0) {
    console.log(`  ⚠️ Nenhum toolchain executável (Node/Python/Go/Rust) detectado.`);
    console.log(`  ℹ️ Estado registrado como NOT_VERIFIABLE (Sem suíte executável encontrada).`);

    const mdContent = `# Verificação de Build & Testes (NASA IV&V)

> **Data:** ${now}  
> **Status:** NOT_VERIFIABLE  
> **Veredito:** Nenhum toolchain executável de testes ou build foi detectado na raiz do projeto.

---

## Observação Epistêmica
Ausência de testes executáveis **não é aprovação**. Este projeto não pode receber o selo "Verificado" até que uma suíte executável seja configurada.
`;
    fs.writeFileSync(path.join(reportsDir, 'BUILD_TEST_VERIFICATION.md'), mdContent, 'utf-8');
    return { status: 'NOT_VERIFIABLE', passed: false, exitCode: 0 };
  }

  // Executa os toolchains detectados
  for (const tc of toolchains) {
    console.log(`  🔧 Toolchain detectado: ${tc.type}`);
    for (const step of tc.commands) {
      console.log(`    ▶ Executando ${step.name} (${step.cmd} ${step.args.join(' ')})...`);
      
      const startTime = Date.now();
      const res = spawnSync(step.cmd, step.args, {
        cwd: resolved,
        encoding: 'utf-8',
        maxBuffer: 10 * 1024 * 1024,
        timeout: 120000 // 2 minutos de timeout de segurança
      });
      const durationMs = Date.now() - startTime;
      const passed = res.status === 0;

      if (!passed) overallSuccess = false;

      executionResults.push({
        toolchain: tc.type,
        step: step.name,
        command: `${step.cmd} ${step.args.join(' ')}`,
        exitCode: res.status !== null ? res.status : -1,
        durationMs,
        passed,
        stdout: res.stdout || '',
        stderr: res.stderr || ''
      });

      console.log(`      ${passed ? '✅ SUCESSO' : '❌ FALHA'} (Exit Code: ${res.status}, ${durationMs}ms)`);
    }
  }

  // Gera o relatório formal BUILD_TEST_VERIFICATION.md
  let report = `# 🧪 Relatório de Verificação de Build, Lint & Testes

> **Padrão:** NASA IV&V / SLSA Nível 2 / ISO 25010  
> **Data:** ${now}  
> **Veredito Geral:** ${overallSuccess ? '✅ APROVADO (Todos os testes e builds executados com sucesso)' : '❌ REPROVADO (Falha de compilação ou testes)'}  
> **Commit Auditado:** Capturado no Commit Freeze

---

## 1. Tabela de Execuções

| Toolchain | Etapa | Comando | Exit Code | Duração | Veredito |
|---|---|---|---|---|---|
${executionResults.map(r => `| **${r.toolchain}** | ${r.step} | \`${r.command}\` | \`${r.exitCode}\` | ${r.durationMs}ms | ${r.passed ? '✅ PASS' : '❌ FAIL'} |`).join('\n')}

---

## 2. Logs Brutos de Execução (Stdout & Stderr)

${executionResults.map(r => `
### [${r.toolchain}] ${r.step} — \`${r.command}\`
**Exit Code:** \`${r.exitCode}\` | **Status:** ${r.passed ? 'SUCCESS' : 'FAILURE'}

\`\`\`text
${r.stdout ? r.stdout.trim() : '(Nenhuma saída stdout)'}
${r.stderr ? '\n--- STDERR ---\n' + r.stderr.trim() : ''}
\`\`\`
`).join('\n---\n')}

---

## 3. Conclusão da Auditoria de Execução

${overallSuccess 
  ? `Todas as suítes de teste e etapas de build/lint foram executadas no ambiente local e terminaram com exit code 0. A integridade funcional do código foi **CONFIRMADA por evidência executável determinística**.`
  : `Uma ou mais etapas falharam durante a execução. O projeto possui defeitos funcionais ou de compilação ativos. **É expressamente vedado carimbar o projeto como "Enterprise Grade" ou "Aprovado para M&A" sob o Artigo IV da Constituição do USEF.**`
}
`;

  const reportPath = path.join(reportsDir, 'BUILD_TEST_VERIFICATION.md');
  fs.writeFileSync(reportPath, report, 'utf-8');

  console.log(`\n📄 Relatório de execução de build/testes gravado em:`);
  console.log(`   ${reportPath}`);
  console.log(`   Veredito: ${overallSuccess ? '✅ APROVADO' : '❌ REPROVADO'}\n`);

  return {
    status: overallSuccess ? 'CONFIRMED' : 'GAP',
    passed: overallSuccess,
    exitCode: overallSuccess ? 0 : 1,
    results: executionResults
  };
}

module.exports = { runBuildAndTestVerification, detectToolchains };

if (require.main === module) {
  const targetDir = process.argv[2] || '.';
  const result = runBuildAndTestVerification(targetDir);
  if (!result.passed && result.status !== 'NOT_VERIFIABLE') {
    process.exit(result.exitCode || 1);
  }
}
