const fs = require('fs');
const path = require('path');
const { getUsefDir } = require('../utils/paths');

/**
 * Módulo de Sizing & Pricing de Desenvolvimento de Software do USEF
 * Avalia footprint do código, complexidade estimada, especificações e modela custos/prazos
 * para desenvolvimento novo, refatoração ou migração de projetos legados.
 */

// Heurísticas de produtividade e taxas de mercado (padrão 2026)
const BENCHMARKS = {
  HOURLY_RATE_USD: 65,            // Taxa média desenvolvedor sênior ($/hora)
  HUMAN_LOC_PER_DAY: 80,          // Média da indústria com testes e documentação
  AI_AUGMENTED_SPEEDUP: 3.8,      // Aceleração com USEF + AI Coding Agents
  STORY_POINT_HOURS: 8,           // 1 Story Point = ~8 horas de esforço humano
};

function scanCodeMetrics(dirPath, excludeDirs = ['node_modules', '.git', '.usef', '.engineering', 'dist', 'build', '.next', '__pycache__', 'vendor']) {
  let totalFiles = 0;
  let totalLines = 0;
  let codeLines = 0;
  let commentLines = 0;
  let blankLines = 0;
  let languageStats = {};
  let complexityIndicators = {
    conditionals: 0,
    functions: 0,
    classes: 0,
    asyncCalls: 0,
    apiEndpoints: 0,
    databaseQueries: 0
  };

  const EXT_TO_LANG = {
    '.js': 'JavaScript',
    '.jsx': 'JavaScript (React)',
    '.ts': 'TypeScript',
    '.tsx': 'TypeScript (React)',
    '.py': 'Python',
    '.java': 'Java',
    '.go': 'Go',
    '.rs': 'Rust',
    '.php': 'PHP',
    '.rb': 'Ruby',
    '.cs': 'C#',
    '.cpp': 'C++',
    '.c': 'C',
    '.sql': 'SQL',
    '.html': 'HTML',
    '.css': 'CSS',
    '.scss': 'SCSS',
    '.vue': 'Vue',
    '.svelte': 'Svelte'
  };

  function traverse(current) {
    if (!fs.existsSync(current)) return;
    const entries = fs.readdirSync(current, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (!excludeDirs.includes(entry.name)) {
          traverse(fullPath);
        }
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (EXT_TO_LANG[ext]) {
          totalFiles++;
          const lang = EXT_TO_LANG[ext];
          languageStats[lang] = (languageStats[lang] || { files: 0, lines: 0 });
          languageStats[lang].files++;

          try {
            const content = fs.readFileSync(fullPath, 'utf-8');
            const lines = content.split('\n');
            totalLines += lines.length;
            languageStats[lang].lines += lines.length;

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) {
                blankLines++;
              } else if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
                commentLines++;
              } else {
                codeLines++;
                if (/\b(if|else if|switch|case|catch|while|for)\b/.test(trimmed)) complexityIndicators.conditionals++;
                if (/\b(function|def|fn|func|const \w+ = \([^)]*\) =>)\b/.test(trimmed)) complexityIndicators.functions++;
                if (/\b(class|struct|interface|type)\b/.test(trimmed)) complexityIndicators.classes++;
                if (/\b(async|await|Promise|then)\b/.test(trimmed)) complexityIndicators.asyncCalls++;
                if (/(app\.(get|post|put|delete|patch)|router\.(get|post|put|delete)|@router|@app)/i.test(trimmed)) complexityIndicators.apiEndpoints++;
                if (/\b(SELECT|INSERT|UPDATE|DELETE|JOIN|findMany|create|update)\b/i.test(trimmed)) complexityIndicators.databaseQueries++;
              }
            }
          } catch (e) {
            // Ignora arquivos binários ou ilegíveis
          }
        }
      }
    }
  }

  traverse(dirPath);

  return {
    totalFiles,
    totalLines,
    codeLines,
    commentLines,
    blankLines,
    languageStats,
    complexityIndicators
  };
}

function runPricing(args) {
  const targetDir = args.find(a => !a.startsWith('--')) || '.';
  const resolved = path.resolve(targetDir);
  const hourlyRate = parseInt(args.find(a => a.startsWith('--rate='))?.split('=')[1], 10) || BENCHMARKS.HOURLY_RATE_USD;

  console.log(`\n💰 [USEF Pricing & Sizing] Analisando esforço e custo de engenharia...`);
  console.log(`📂 Alvo: ${resolved}`);

  const metrics = scanCodeMetrics(resolved);
  const engDir = getUsefDir(resolved);

  // Verificar se há requisitos e specs formais já existentes
  let existingReqsCount = 0;
  let existingSpecsCount = 0;
  let existingGapsCount = 0;

  if (fs.existsSync(path.join(engDir, 'requirements'))) {
    existingReqsCount = fs.readdirSync(path.join(engDir, 'requirements')).filter(f => f.endsWith('.md')).length;
  }
  if (fs.existsSync(path.join(engDir, 'specifications'))) {
    existingSpecsCount = fs.readdirSync(path.join(engDir, 'specifications')).filter(f => f.endsWith('.feature')).length;
  }

  // Estimativa de complexidade em Story Points
  // Base: 100 linhas de código limpo + ramificações lógicas + endpoints
  const complexityScore = (metrics.codeLines / 120) + 
                          (metrics.complexityIndicators.conditionals * 0.15) + 
                          (metrics.complexityIndicators.apiEndpoints * 2.5) + 
                          (metrics.complexityIndicators.databaseQueries * 1.5);
  
  const estimatedStoryPoints = Math.max(5, Math.round(complexityScore / 10));

  // Cálculo de Horas de Desenvolvimento Tradicional
  const humanHours = Math.round(estimatedStoryPoints * BENCHMARKS.STORY_POINT_HOURS);
  const humanDays = Math.round(humanHours / 8);
  const humanCost = humanHours * hourlyRate;

  // Cálculo de Horas com USEF + AI Augmented Agents
  const aiAugmentedHours = Math.round(humanHours / BENCHMARKS.AI_AUGMENTED_SPEEDUP);
  const aiAugmentedDays = Math.round(aiAugmentedHours / 8);
  const aiAugmentedCost = aiAugmentedHours * hourlyRate;
  const savingsCost = humanCost - aiAugmentedCost;
  const savingsPct = Math.round((savingsCost / humanCost) * 100);

  // Estimativa por Disciplina/Camada
  const breakdown = {
    discoveryAndSpecs: Math.round(humanHours * 0.15),
    architectureAndDb: Math.round(humanHours * 0.20),
    backendAndApis: Math.round(humanHours * 0.35),
    frontendAndUx: Math.round(humanHours * 0.20),
    qaAndTests: Math.round(humanHours * 0.10)
  };

  const aiBreakdown = {
    discoveryAndSpecs: Math.round(aiAugmentedHours * 0.12),
    architectureAndDb: Math.round(aiAugmentedHours * 0.18),
    backendAndApis: Math.round(aiAugmentedHours * 0.35),
    frontendAndUx: Math.round(aiAugmentedHours * 0.25),
    qaAndTests: Math.round(aiAugmentedHours * 0.10)
  };

  // Gerar relatório Markdown em .engineering/reports/PRICING_ESTIMATE.md
  const reportContent = `# 📊 Estimativa de Esforço, Sizing & Pricing de Engenharia

> **Projeto:** ${path.basename(resolved)}  
> **Data:** ${new Date().toISOString().slice(0, 10)}  
> **Taxa Base Adotada:** $${hourlyRate}/hora  
> **Metodologia:** USEF Sizing Engine (ISO/IEC 25010 & SWE-bench Calibration)

---

## 1. Footprint e Métricas do Repositório

| Métrica | Valor | Observação |
|---|---|---|
| **Arquivos de Código** | ${metrics.totalFiles} | Linguagens compiladas e interpretadas |
| **Linhas Totais** | ${metrics.totalLines.toLocaleString()} | Inclui vazias e comentários |
| **Linhas Efetivas de Código (SLOC)** | ${metrics.codeLines.toLocaleString()} | Código executável real |
| **Linhas de Comentários** | ${metrics.commentLines.toLocaleString()} | ${(metrics.commentLines / (metrics.codeLines || 1) * 100).toFixed(1)}% de densidade |
| **Pontos de Decisão Lógica** | ${metrics.complexityIndicators.conditionals} | Ifs, cases, loops |
| **Funções/Métodos Declarados** | ${metrics.complexityIndicators.functions} | Unidades de lógica |
| **Endpoints de API Detectados** | ${metrics.complexityIndicators.apiEndpoints} | Superfície de entrada |
| **Queries/Acessos a Banco de Dados** | ${metrics.complexityIndicators.databaseQueries} | Camada de persistência |

### Distribuição por Linguagem:
${Object.entries(metrics.languageStats).map(([lang, s]) => `- **${lang}:** ${s.files} arquivos (${s.lines.toLocaleString()} linhas)`).join('\n')}

---

## 2. Comparativo de Cenários: Tradicional vs. USEF Augmented

| Dimensão | Equipe Humana Tradicional | USEF + Agentes de IA | Economia / Ganho |
|---|---|---|---|
| **Story Points Estimados** | **${estimatedStoryPoints} SP** | **${estimatedStoryPoints} SP** | — |
| **Horas de Engenharia** | **${humanHours} h** | **${aiAugmentedHours} h** | **-${savingsPct}% de tempo** |
| **Prazo Estimado (1 dev)** | ~${humanDays} dias úteis | ~${aiAugmentedDays} dias úteis | **${(BENCHMARKS.AI_AUGMENTED_SPEEDUP).toFixed(1)}x mais rápido** |
| **Custo Estimado ($)** | **$${humanCost.toLocaleString()}** | **$${aiAugmentedCost.toLocaleString()}** | **Economia de $${savingsCost.toLocaleString()}** |

---

## 3. Alocação de Esforço por Disciplina (Horas)

\`\`\`mermaid
pie title Distribuição de Esforço Estimado (Horas)
    "Descoberta & Specs" : ${aiBreakdown.discoveryAndSpecs}
    "Arquitetura & Dados" : ${aiBreakdown.architectureAndDb}
    "Backend & APIs" : ${aiBreakdown.backendAndApis}
    "Frontend & UI" : ${aiBreakdown.frontendAndUx}
    "Testes & QA" : ${aiBreakdown.qaAndTests}
\`\`\`

| Disciplina | Cenário Tradicional | Cenário USEF AI-Augmented | Entregável Chave |
|---|---|---|---|
| **Descoberta & Specs** | ${breakdown.discoveryAndSpecs} h | ${aiBreakdown.discoveryAndSpecs} h | \`SOUL.md\`, \`REQ-XXX.md\`, \`SPEC-XXX.feature\` |
| **Arquitetura & Banco de Dados** | ${breakdown.architectureAndDb} h | ${aiBreakdown.architectureAndDb} h | Diagramas C4, ERD, Schemas, Migrations |
| **Backend & Regras de Negócio** | ${breakdown.backendAndApis} h | ${aiBreakdown.backendAndApis} h | Endpoints, Services, Validação, Auth |
| **Frontend, UX & Telas** | ${breakdown.frontendAndUx} h | ${aiBreakdown.frontendAndUx} h | Componentes, Layout, Design Tokens |
| **Testes, Paridade & QA** | ${breakdown.qaAndTests} h | ${aiBreakdown.qaAndTests} h | Suíte Unitária, BDD, Regressão, Gate M&A |

---

## 4. Recomendações Estratégicas para o Projeto

1. **Se for Refatoração/Migração:** Execute primeiramente \`usef reversa analyze .\` para extrair as especificações antes de iniciar a reescrita.
2. **Se for SaaS Novo (Greenfield):** Execute \`usef product validate\` e \`usef product economics\` para assegurar que a margem bruta de tokens de IA suporte o custo de engenharia.
3. **Controle de Regressão:** Exija cobertura mínima de 85% nos módulos críticos antes de desativar qualquer componente legado.
`;

  const reportsDir = path.join(engDir, 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  const reportPath = path.join(reportsDir, 'PRICING_ESTIMATE.md');
  fs.writeFileSync(reportPath, reportContent, 'utf-8');

  // Apresentar resumo no console
  console.log(`\n📈 Resultados do Sizing:`);
  console.log(`   • SLOC (Código Efetivo): ${metrics.codeLines.toLocaleString()} linhas em ${metrics.totalFiles} arquivos`);
  console.log(`   • Complexidade Total: ~${estimatedStoryPoints} Story Points`);
  console.log(`\n💵 Comparativo Financeiro:`);
  console.log(`   • Equipe Tradicional: ${humanHours}h (~${humanDays} dias) | Custo: $${humanCost.toLocaleString()}`);
  console.log(`   • USEF AI-Augmented:  ${aiAugmentedHours}h (~${aiAugmentedDays} dias) | Custo: $${aiAugmentedCost.toLocaleString()}`);
  console.log(`   🚀 Economia estimada: $${savingsCost.toLocaleString()} (${savingsPct}% de redução de tempo e custo)`);
  console.log(`\n📄 Relatório detalhado gerado em:`);
  console.log(`   ${reportPath}\n`);
}

module.exports = { runPricing, scanCodeMetrics };
