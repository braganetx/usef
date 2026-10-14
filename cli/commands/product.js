const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

function runProduct(args) {
  const subcmd = args[0] || 'help';
  const frameworkRoot = path.resolve(__dirname, '../..');

  if (subcmd === 'eval' || subcmd === 'evaluate') {
    const { evaluateIdea } = require('./idea_evaluator');
    const ideaFile = args[1];
    if (!ideaFile) {
      console.error('❌ Especifique o arquivo markdown da ideia. Ex: usef product eval ideia.md');
      process.exit(1);
    }
    evaluateIdea(ideaFile);
  } else if (subcmd === 'economics') {
    const scriptPath = path.join(frameworkRoot, 'pillars/product/simulador_unit_economics.py');
    const extraArgs = args.slice(1).join(' ');
    try {
      execSync(`python3 "${scriptPath}" ${extraArgs}`, { encoding: 'utf-8', stdio: 'inherit' });
    } catch (err) {
      process.exit(err.status || 1);
    }
  } else if (subcmd === 'validate') {
    const filterPath = path.join(frameworkRoot, 'pillars/product/FILTRO-MORTE-SUBITA.md');
    if (fs.existsSync(filterPath)) {
      console.log(fs.readFileSync(filterPath, 'utf-8'));
    } else {
      console.error('Arquivo FILTRO-MORTE-SUBITA.md não encontrado.');
      process.exit(1);
    }
  } else if (subcmd === 'matrix') {
    const matrixPath = path.join(frameworkRoot, 'pillars/product/ENGINE-MATRIX.md');
    if (fs.existsSync(matrixPath)) {
      console.log(fs.readFileSync(matrixPath, 'utf-8'));
    } else {
      console.error('Arquivo ENGINE-MATRIX.md não encontrado.');
      process.exit(1);
    }
  } else if (subcmd === 'help' || subcmd === '--help') {
    console.log(`
USEF — Pilar 1: Produto & Viabilidade
=====================================
Uso:
  usef product eval <ideia.md>   Avalia viabilidade de uma ideia a partir de Markdown (Morte Súbita, Tokens, Prazo, Custo)
  usef product validate          Exibe o Filtro da Morte Súbita e critérios eliminatórios
  usef product economics [args]  Executa o simulador avançado de Unit Economics e Tokens
  usef product matrix            Exibe a matriz de seleção e roteamento de LLMs

Exemplos:
  usef product eval pitch_saas.md
  usef product economics --ticket 350 --modelo deepseek-v3
  usef product economics --ticket 497 --modelo gemini-2.0-flash --rag --json
`);
  } else {
    console.error(`❌ [USEF] Subcomando de produto desconhecido: "${subcmd}". Execute "usef product help" para ver as opções.`);
    process.exit(1);
  }
}

module.exports = { runProduct };
