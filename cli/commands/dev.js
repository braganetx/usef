const path = require('path');
const fs = require('fs');

const { runPricing } = require('./pricing');
const { runDebugger } = require('./debugger');
const { runDocs } = require('./docs');
const { runRefactor } = require('./refactor');

function runDev(args) {
  const subcmd = args[0] || 'help';
  const frameworkRoot = path.resolve(__dirname, '../..');

  switch (subcmd) {
    case 'pricing':
    case 'size':
      return runPricing(args.slice(1));
    case 'debug':
    case 'debugger':
      return runDebugger(args.slice(1));
    case 'docs':
      return runDocs(args.slice(1));
    case 'refactor':
      return runRefactor(args.slice(1));
    case 'visual-scaffold':
    case 'ui-scaffold': {
      const { scaffoldVisualSuite } = require('../../pillars/audit/scripts/ui_visual_audit');
      return scaffoldVisualSuite(args[1] || '.');
    }
    case 'plan': {
      const mode = args[1] || 'greenfield';
      const workflowPath = path.join(frameworkRoot, `workflows/${mode}/WORKFLOW.md`);
      if (/^[a-z]+$/.test(mode) && fs.existsSync(workflowPath)) {
        console.log(`\n📋 [USEF] Workflow Operacional: Modo ${mode.toUpperCase()}\n`);
        console.log(fs.readFileSync(workflowPath, 'utf-8'));
      } else {
        console.error(`❌ Modo '${mode}' inválido. Escolha: greenfield, existing, evolution, migration, bugfix, modernization`);
        process.exitCode = 1;
      }
      break;
    }
    case 'parity': {
      const parityTemplate = path.join(frameworkRoot, 'templates/bdd/PARITY.feature');
      if (fs.existsSync(parityTemplate)) {
        console.log(fs.readFileSync(parityTemplate, 'utf-8'));
      }
      break;
    }
    case 'check': {
      const { getUsefDir } = require('../utils/paths');
      const engDir = getUsefDir('.');
      console.log(`\n🔍 [USEF] Verificando conformidade da pasta .usef/ local...`);
      if (!fs.existsSync(engDir)) {
        console.error(`❌ Pasta .usef/ não encontrada no diretório atual. Execute 'usef init' primeiro.`);
        process.exitCode = 1;
        return;
      }

      const required = [
        'project.yaml',
        'CONSTITUTION.md',
        'discovery',
        'design',
        'requirements',
        'domain',
        'architecture',
        'specifications',
        'reports/gaps.md'
      ];

      let missing = 0;
      required.forEach(item => {
        const p = path.join(engDir, item);
        if (fs.existsSync(p)) {
          console.log(` ✅ ${item}`);
        } else {
          console.log(` ❌ Ausente: ${item}`);
          missing++;
        }
      });

      if (missing === 0) {
        console.log(`\n🎉 Conformidade estrutural: 100% OK!`);
      } else {
        console.log(`\n⚠️ ${missing} itens essenciais estão pendentes. Execute 'usef update .' para recriar pastas e cópias do framework.`);
        process.exitCode = 1;
      }
      break;
    }
    default:
      console.log(`
USEF — Pilar 2: Engenharia de Software & Ciclo de Vida
======================================================
Uso:
  usef dev plan <modo>            Workflows passo a passo (greenfield | existing | evolution | migration)
  usef dev pricing [dir]          Sizing de Story Points, estimativa de horas e custos de desenvolvimento
  usef dev debug triage "<desc>"  Triagem causal e registro formal de defeitos em .usef/bugs/
  usef dev debug fix <BUG-XXX>    Roda a suíte e encerra se um teste com o ID no nome passar
  usef dev refactor analyze [dir] Diagnóstico de refatoração, acoplamento e poda de código morto
  usef dev refactor verify [dir]  Validação constitucional da presença de testes antes de refatorar
  usef dev docs [dir]             Gera portal executivo e documentação interativa em HTML
  usef dev parity                 Exibe o template padrão de Gherkin Parity Scenario
  usef dev check                  Valida integridade estrutural da pasta .usef/
`);
  }
}

module.exports = { runDev };
