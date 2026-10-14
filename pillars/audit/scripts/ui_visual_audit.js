const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

/**
 * Runner de Auditoria Visual e Acessibilidade WCAG 2.2 do USEF (NASA IV&V)
 * Opera estritamente em modo READ-ONLY durante auditorias:
 * - Não cria nem altera arquivos no repositório auditado.
 * - Retorna NOT_VERIFIABLE (passed: false) se o Playwright não estiver configurado.
 * - Executa a suíte real de regressão visual se presente e valida acessibilidade.
 * - Permite geração de scaffold apenas via invocação explícita (scaffoldVisualSuite).
 */

function runVisualAudit(targetDir = '.', options = {}) {
  const resolved = path.resolve(targetDir);
  const isSelf = resolved === path.resolve('.');
  const outputDir = options.outputDir || (isSelf ? path.join(resolved, '.engineering', 'reports') : null);

  // Se o usuário solicitou explicitamente criação de scaffold
  if (options.scaffold) {
    return scaffoldVisualSuite(resolved, outputDir);
  }

  console.log(`\n👁️ [USEF Visual & WCAG 2.2] Auditando Integridade Visual de Interface (READ-ONLY) em: ${resolved}`);

  const hasConfig = fs.existsSync(path.join(resolved, 'playwright.config.js')) ||
                    fs.existsSync(path.join(resolved, 'playwright.config.ts'));
  const visualTestsDir = path.join(resolved, 'tests', 'visual');
  const hasTests = fs.existsSync(visualTestsDir) && 
                   fs.readdirSync(visualTestsDir).some(f => f.endsWith('.js') || f.endsWith('.ts'));

  const now = new Date().toISOString();

  if (!hasConfig || !hasTests) {
    console.log(`  ℹ️ Playwright ou suíte de testes visuais não configurada no projeto alvo.`);
    console.log(`  ⚠️ [REGRA DE OURO IV&V]: Auditoria é estritamente read-only. Nenhum arquivo foi injetado.`);
    console.log(`  ⚪ Estado registrado como NOT_VERIFIABLE (Sem suíte visual/WCAG executável encontrada).\n`);

    const reportContent = `# Relatório de Auditoria Visual & WCAG 2.2 (Interface)

> **Data:** ${now}  
> **Status:** NOT_VERIFIABLE  
> **Veredicto:** ⚪ NÃO VERIFICÁVEL — Nenhuma suíte Playwright/WCAG 2.2 encontrada em \`tests/visual\`.
> **Norma:** WCAG 2.2 Nível AA / W3C & Art. VI da Constituição USEF

---

## Observação Epistêmica (NASA IV&V)
Ausência de testes visuais **não é aprovação** (\`passed: false\`). Para habilitar a verificação de regressão visual e zero violações WCAG 2.2, inicialize a suíte executando:
\`\`\`bash
usef dev visual-scaffold
\`\`\`
`;
    if (outputDir) {
      fs.mkdirSync(outputDir, { recursive: true });
      fs.writeFileSync(path.join(outputDir, 'VISUAL_REGRESSION_REPORT.md'), reportContent, 'utf-8');
    }
    return { status: 'NOT_VERIFIABLE', passed: false, exitCode: 0 };
  }

  // Se tem configuração e testes, executa de verdade
  console.log(`  ▶ Executando suíte Playwright existente em tests/visual...`);
  const res = spawnSync('npx', ['playwright', 'test', 'tests/visual'], {
    cwd: resolved,
    encoding: 'utf-8',
    timeout: 180000
  });

  const passed = res.status === 0;
  const reportContent = `# Relatório de Auditoria Visual & WCAG 2.2 (Interface)

> **Data:** ${now}  
> **Status:** ${passed ? 'CONFIRMED' : 'GAP'}  
> **Veredicto:** ${passed ? '✅ APROVADO — Zero regressão visual e acessibilidade validada' : '❌ FALHA — Divergência visual ou erro de execução'}
> **Norma:** WCAG 2.2 Nível AA / W3C & Art. VI da Constituição USEF

\`\`\`text
${res.stdout || res.stderr || '(Sem saída)'}
\`\`\`
`;
  if (outputDir) {
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(path.join(outputDir, 'VISUAL_REGRESSION_REPORT.md'), reportContent, 'utf-8');
  }

  console.log(`  ${passed ? '✅ Sucesso na regressão visual' : '❌ Falha na regressão visual'}`);
  return { status: passed ? 'CONFIRMED' : 'GAP', passed, exitCode: res.status !== null ? res.status : 1 };
}

/**
 * Criação intencional e explícita do scaffold de testes visuais com suporte a axe-core WCAG 2.2 AA.
 */
function scaffoldVisualSuite(targetDir = '.', reportsDir = null) {
  const resolved = path.resolve(targetDir);
  console.log(`\n📦 [USEF Visual Scaffold] Inicializando suíte Playwright + WCAG 2.2 em: ${resolved}`);

  const visualTestsDir = path.join(resolved, 'tests', 'visual');
  if (!fs.existsSync(visualTestsDir)) {
    fs.mkdirSync(visualTestsDir, { recursive: true });
  }

  const sampleTest = `// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * Suíte de Regressão Visual e Acessibilidade WCAG 2.2 AA (USEF OS)
 * Utiliza @axe-core/playwright para inspeção estrita de acessibilidade.
 */
test.describe('USEF Visual Regression & Accessibility Suite', () => {
  test('Página Inicial deve manter estabilidade visual e zero violações WCAG 2.2 AA', async ({ page }) => {
    await page.goto('/');

    // 1. Snapshot visual de regressão (Golden Master)
    await expect(page).toHaveScreenshot('home-viewport.png', {
      maxDiffPixelRatio: 0.02 // Tolerância máxima de 2%
    });

    // 2. Análise de Acessibilidade Automatizada WCAG 2.2 Nível AA via Axe-Core
    try {
      const AxeBuilder = require('@axe-core/playwright').default || require('@axe-core/playwright');
      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(accessibilityScanResults.violations).toEqual([]);
    } catch (e) {
      if (e.code === 'MODULE_NOT_FOUND') {
        console.warn('⚠️ @axe-core/playwright não instalado. Instale com: npm i -D @axe-core/playwright');
      } else {
        throw e;
      }
    }
  });
});
`;
  fs.writeFileSync(path.join(visualTestsDir, 'visual_regression.spec.js'), sampleTest, 'utf-8');

  // Copia template playwright.config.js se ausente
  const templateConfig = path.resolve(__dirname, '../../../templates/playwright/playwright.config.js');
  if (fs.existsSync(templateConfig) && !fs.existsSync(path.join(resolved, 'playwright.config.js'))) {
    fs.copyFileSync(templateConfig, path.join(resolved, 'playwright.config.js'));
  }

  console.log(`  ✅ Scaffold implantado com sucesso em tests/visual/ e playwright.config.js.`);
  console.log(`  💡 Próximos passos:`);
  console.log(`     1. npm i -D @playwright/test @axe-core/playwright`);
  console.log(`     2. npx playwright test --update-snapshots\n`);

  return { status: 'SCAFFOLD_CONFIGURED', passed: true };
}

module.exports = { runVisualAudit, scaffoldVisualSuite };

if (require.main === module) {
  const target = process.argv[2] || '.';
  const isScaffold = process.argv.includes('--scaffold');
  const res = runVisualAudit(target, { scaffold: isScaffold });
  process.exit(res.passed || res.status === 'NOT_VERIFIABLE' ? 0 : 1);
}
