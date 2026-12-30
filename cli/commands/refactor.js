const fs = require('fs');
const path = require('path');
const { scanCodeMetrics } = require('./pricing');
const { getUsefDir } = require('../utils/paths');

/**
 * Módulo de Refatoração Segura e Modernização do USEF
 * Implementa inspeção de anti-padrões, verificação de redes de segurança de testes (Characterization Tests)
 * e plano estruturado de modernização sem alteração de comportamento observável.
 */

// a.test.js, a.spec.ts, test_a.py, a_test.go, a_spec.rb, FooTest.java
const TEST_FILE = /^test_|\.(test|spec)\.|_(test|spec)\.\w+$|[a-z0-9]Tests?\.\w+$/;

function runRefactor(args) {
  const subcmd = args[0] || 'help';

  switch (subcmd) {
    case 'analyze':
      return cmdAnalyze(args.slice(1));
    case 'verify':
      return cmdVerify(args.slice(1));
    default:
      showRefactorHelp();
  }
}

/**
 * usef dev refactor analyze [dir]
 */
function cmdAnalyze(args) {
  const targetDir = args.find(a => !a.startsWith('--')) || '.';
  const resolved = path.resolve(targetDir);
  const engDir = getUsefDir(resolved);

  console.log(`\n🧹 [USEF Safe Refactor] Analisando oportunidades de refatoração...`);
  console.log(`📂 Alvo: ${resolved}`);

  const metrics = scanCodeMetrics(resolved);

  // Varredura de potenciais pontos de refatoração
  const opportunities = [];

  if (metrics.complexityIndicators.conditionals > 50) {
    opportunities.push({
      area: 'Lógica Condicional Complexa',
      severidade: 'ALTA',
      descricao: `Detectados ${metrics.complexityIndicators.conditionals} pontos de ramificação (if/switch). Aplicar Strategy Pattern ou Polymorphism.`
    });
  }

  if (metrics.complexityIndicators.apiEndpoints > 15) {
    opportunities.push({
      area: 'Modularização de Roteamento',
      severidade: 'MÉDIA',
      descricao: `Detectados ${metrics.complexityIndicators.apiEndpoints} endpoints. Separar em Controladores/Roteadores dedicados por domínio (DDD).`
    });
  }

  if (metrics.complexityIndicators.databaseQueries > 20) {
    opportunities.push({
      area: 'Camada de Persistência Desacoplada',
      severidade: 'ALTA',
      descricao: `Acessos diretos a banco espalhados (${metrics.complexityIndicators.databaseQueries} ocorrências). Isolar em Repositories/Gateways.`
    });
  }

  const planContent = `# 🛠️ Plano Estruturado de Refatoração & Modernização

> **Projeto:** ${path.basename(resolved)}  
> **Data:** ${new Date().toISOString().slice(0, 10)}  
> **Diretiva Imutável:** Art. V da Constituição — É proibido refatorar sem rede de proteção de testes automatizados.

---

## 1. Oportunidades Identificadas

| Área | Severidade | Descrição & Recomendação |
|---|---|---|
${opportunities.map(o => `| **${o.area}** | ${o.severidade} | ${o.descricao} |`).join('\n')}

---

## 2. Protocolo de Refatoração Segura em 4 Passos

\`\`\`text
[ CÓDIGO LEGADO ] ──► [ TESTES DE CARACTERIZAÇÃO ] ──► [ REFATORAÇÃO PASSO A PASSO ] ──► [ VERIFICAÇÃO ZERO-REGRESSÃO ]
                             (Pinning Tests)                (Mantém Assinatura)               (Testes Verdes)
\`\`\`

1. **Passo 1 — Fixar Comportamento (Pinning Tests):** Escrever testes que validem a saída atual para as entradas conhecidas, garantindo que nenhum comportamento implícito seja alterado.
2. **Passo 2 — Isolamento Cirúrgico:** Quebrar dependências acopladas através de Injeção de Dependências ou Interfaces.
3. **Passo 3 — Poda de Código Morto:** Remover funções não referenciadas e dependências zumbis.
4. **Passo 4 — Validação Contínua:** Rodar \`usef audit scan .\` e confirmar que nenhum anti-padrão foi introduzido.
`;

  const reportsDir = path.join(engDir, 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  const reportPath = path.join(reportsDir, 'REFACTOR_PLAN.md');
  fs.writeFileSync(reportPath, planContent, 'utf-8');

  console.log(`\n✅ Análise de refatoração concluída!`);
  console.log(`📄 Plano gerado em: ${reportPath}\n`);
}

/**
 * usef dev refactor verify [dir]
 */
function cmdVerify(args) {
  const targetDir = args[0] || '.';
  const resolved = path.resolve(targetDir);

  console.log(`\n🛡️ [USEF Safe Refactor] Verificando pré-condições para refatoração em: ${resolved}`);

  let testFiles = 0;
  function countTests(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of entries) {
      if (e.isDirectory() && !['node_modules', '.git', '.usef', '.usef'].includes(e.name)) {
        countTests(path.join(dir, e.name));
      } else if (e.isFile() && TEST_FILE.test(e.name)) {
        testFiles++;
      }
    }
  }
  countTests(resolved);

  if (testFiles === 0) {
    console.log(`\n❌ [BLOQUEIO CONSTITUCIONAL]: Nenhum arquivo de teste encontrado!`);
    console.log(`   O Art. V da Constituição proíbe refatorar código de produção sem testes prévios.`);
    console.log(`   Ação necessária: Crie os testes de caracterização antes de alterar o código.`);
    process.exit(1);
  } else {
    console.log(`\n✅ Pré-condição atendida: ${testFiles} arquivos de teste detectados.`);
    console.log(`   Você pode prosseguir com a refatoração segura garantindo que a suíte permaneça verde.\n`);
  }
}

function showRefactorHelp() {
  console.log(`
🛠️ USEF Safe Refactor — Refatoração Segura & Modernização
=========================================================
Uso:
  usef dev refactor analyze [dir]   Gera diagnóstico de refatoração e plano de modernização
  usef dev refactor verify [dir]    Verifica se existem testes que autorizem a refatoração
`);
}

module.exports = { runRefactor };
