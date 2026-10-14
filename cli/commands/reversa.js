const fs = require('fs');
const path = require('path');
const { getUsefDir } = require('../utils/paths');

const frameworkRoot = path.resolve(__dirname, '../..');
const REVERSA_ROOT = path.join(frameworkRoot, 'pillars', 'reversa');

/**
 * Carrega e exibe um arquivo de agente/orquestrador.
 */
function loadAgent(agentFile) {
  const agentPath = path.join(REVERSA_ROOT, agentFile);
  if (fs.existsSync(agentPath)) {
    return fs.readFileSync(agentPath, 'utf-8');
  }
  return null;
}

/**
 * Inicializa o estado da pipeline Reversa no projeto alvo.
 */
function initState(targetDir, mode = 'interactive') {
  const usefDir = getUsefDir(targetDir);
  const stateDir = path.join(usefDir, 'discovery');
  fs.mkdirSync(stateDir, { recursive: true });

  const statePath = path.join(stateDir, 'STATE.json');
  if (!fs.existsSync(statePath)) {
    const state = {
      pipeline: 'reversa',
      fase_atual: 'RECONHECIMENTO',
      fases_completas: [],
      ultimo_checkpoint: null,
      mode,
      projeto: path.basename(targetDir),
      commit_sha: 'NOT_CAPTURED',
      iniciado_em: new Date().toISOString(),
    };
    fs.writeFileSync(statePath, JSON.stringify(state, null, 2), 'utf-8');
    return state;
  }
  return JSON.parse(fs.readFileSync(statePath, 'utf-8'));
}

/**
 * Atualiza o estado da pipeline.
 */
function updateState(targetDir, updates) {
  const usefDir = getUsefDir(targetDir);
  const statePath = path.join(usefDir, 'discovery', 'STATE.json');
  const current = fs.existsSync(statePath)
    ? JSON.parse(fs.readFileSync(statePath, 'utf-8'))
    : {};
  const updated = { ...current, ...updates, ultimo_checkpoint: new Date().toISOString() };
  fs.writeFileSync(statePath, JSON.stringify(updated, null, 2), 'utf-8');
  return updated;
}

function runReversa(args) {
  const subcmd = args[0] || 'help';

  switch (subcmd) {
    case 'analyze':
      return cmdAnalyze(args.slice(1));
    case 'forward':
      return cmdForward(args.slice(1));
    case 'status':
      return cmdStatus(args.slice(1));
    case 'soul':
      return cmdSoul(args.slice(1));
    case 'agents':
      return cmdAgents();
    default:
      showReversaHelp();
  }
}

/**
 * usef reversa analyze [dir] [--autonomous]
 * Pipeline principal de engenharia reversa.
 */
function cmdAnalyze(args) {
  const autonomous = args.includes('--autonomous');
  const targetDir = args.find(a => !a.startsWith('--')) || '.';
  const resolved = path.resolve(targetDir);

  if (!fs.existsSync(resolved)) {
    console.error(`❌ Diretório não encontrado: ${resolved}`);
    process.exit(1);
  }

  const state = initState(resolved, autonomous ? 'autonomous' : 'interactive');
  const orchestrator = loadAgent('REVERSA_ORCHESTRATOR.md');

  console.log(`\n🔄 [USEF Reversa] Engenharia Reversa — ${path.basename(resolved)}`);
  console.log(`📂 Projeto: ${resolved}`);
  console.log(`⚙️  Modo: ${autonomous ? 'AUTÔNOMO (sem paradas)' : 'INTERATIVO (com checkpoints)'}`);
  console.log(`📊 Estado atual: ${state.fase_atual}`);

  if (state.fases_completas.length > 0) {
    console.log(`✅ Fases concluídas: ${state.fases_completas.join(', ')}`);
    console.log(`\n▶️  Retomando a partir de: ${state.fase_atual}`);
  }

  console.log('\n' + '═'.repeat(60));
  console.log('INSTRUÇÃO PARA O AGENTE DE IA:');
  console.log('═'.repeat(60));

  if (orchestrator) {
    console.log(orchestrator);
  } else {
    console.error('❌ Orquestrador não encontrado. Reinstale o USEF.');
    process.exit(1);
  }

  const usefBase = getUsefDir(resolved);
  console.log('\n' + '═'.repeat(60));
  console.log(`📁 Estado salvo em: ${usefBase}/discovery/STATE.json`);
  console.log(`💡 Para retomar uma sessão interrompida: usef reversa analyze ${targetDir}`);
  if (!autonomous) {
    console.log(`⚡ Para modo sem paradas: usef reversa analyze ${targetDir} --autonomous`);
  }
}

/**
 * usef reversa forward [dir]
 * Evolução de specs para código — após as specs existirem.
 */
function cmdForward(args) {
  const targetDir = args.find(a => !a.startsWith('--')) || '.';
  const resolved = path.resolve(targetDir);
  const usefBase = getUsefDir(resolved);
  const specsDir = path.join(usefBase, 'specifications');

  if (!fs.existsSync(specsDir)) {
    console.error(`❌ Não há especificações em ${specsDir}`);
    console.error(`   Execute primeiro: usef reversa analyze ${targetDir}`);
    process.exit(1);
  }

  const specs = fs.readdirSync(specsDir).filter(f => f.endsWith('.feature'));

  console.log(`\n⚡ [USEF Reversa Forward] Evolução de Specs para Código`);
  console.log(`📂 Projeto: ${resolved}`);
  console.log(`📋 Specs disponíveis: ${specs.length}`);
  specs.forEach((s, i) => console.log(`   ${i + 1}. ${s}`));

  console.log('\n' + '═'.repeat(60));
  console.log('INSTRUÇÃO PARA O AGENTE DE IA — MODO FORWARD:');
  console.log('═'.repeat(60));
  console.log(`
Você está no modo REVERSA FORWARD — evolução de especificações para código.

## Protocolo

1. **Leia o SOUL.md** em \`.usef/discovery/SOUL.md\` — entenda os invariantes
2. **Escolha uma spec** com o usuário (ou a primeira pendente da fila)
3. **Leia a spec completa** (SPEC-XXX.feature) + o REQ-XXX.md correspondente
4. **Implemente** seguindo os critérios de aceite da spec
5. **Escreva o teste** antes ou junto com o código (TDD/BDD)
6. **Execute os testes** e mostre a saída
7. **Atualize a rastreabilidade** em \`.usef/reports/traceability.json\`
8. **Rode** \`usef audit scan .\` — confirme exit 0
9. **Apresente o diff** e peça aprovação antes de considerar DONE

## Regras do Forward

- Você pode criar arquivos de código novo
- Você NÃO pode modificar lógica existente que não está coberta por spec
- Se precisar modificar algo não especificado, gere uma nova spec ANTES
- Cada feature entregue deve atualizar \`traceability.json\` com \`evidence_links\`
- Sem testes executados e passando = não está DONE

## Specs a implementar (pendentes):
${specs.map(s => `- [ ] ${s}`).join('\n')}
  `);
}

/**
 * usef reversa status [dir]
 * Mostra o estado atual da pipeline.
 */
function cmdStatus(args) {
  const targetDir = args[0] || '.';
  const resolved = path.resolve(targetDir);
  const usefBase = getUsefDir(resolved);
  const statePath = path.join(usefBase, 'discovery', 'STATE.json');

  if (!fs.existsSync(statePath)) {
    console.log(`\n⚪ [USEF Reversa] Nenhuma pipeline iniciada em: ${resolved}`);
    console.log(`   Para iniciar: usef reversa analyze ${targetDir}`);
    return;
  }

  const state = JSON.parse(fs.readFileSync(statePath, 'utf-8'));
  const allPhases = ['RECONHECIMENTO', 'ESCAVAÇÃO', 'INTERPRETAÇÃO', 'SÍNTESE', 'GERAÇÃO', 'REVISÃO', 'AUDITORIA'];

  console.log(`\n📊 [USEF Reversa] Status da Pipeline — ${state.projeto}`);
  console.log(`   Iniciado em: ${state.iniciado_em}`);
  console.log(`   Último checkpoint: ${state.ultimo_checkpoint || 'N/A'}`);
  console.log(`   Commit auditado: ${state.commit_sha}`);
  console.log(`   Modo: ${state.mode}`);
  console.log(`\n   Progresso:`);

  allPhases.forEach(fase => {
    const done = state.fases_completas.includes(fase);
    const current = state.fase_atual === fase;
    const icon = done ? '✅' : current ? '▶️ ' : '⬜';
    console.log(`   ${icon} ${fase}`);
  });

  // Verificar artefatos gerados
  const discovery = path.join(usefBase, 'discovery');
  const specs = path.join(usefBase, 'specifications');
  console.log(`\n   Artefatos gerados:`);
  const artifacts = [
    ['SCOUT_REPORT.md', discovery],
    ['ARCHAEOLOGIST_REPORT.md', discovery],
    ['DETECTIVE_REPORT.md', discovery],
    ['DATA_MASTER_REPORT.md', discovery],
    ['SOUL.md', discovery],
  ];
  artifacts.forEach(([file, dir]) => {
    const exists = fs.existsSync(path.join(dir, file));
    console.log(`   ${exists ? '✅' : '❌'} ${file}`);
  });

  const specFiles = fs.existsSync(specs)
    ? fs.readdirSync(specs).filter(f => f.endsWith('.feature'))
    : [];
  console.log(`   📋 Specs geradas: ${specFiles.length}`);
}

/**
 * usef reversa soul [dir]
 * Exibe o documento SOUL do projeto.
 */
function cmdSoul(args) {
  const targetDir = args[0] || '.';
  const resolved = path.resolve(targetDir);
  const usefBase = getUsefDir(resolved);
  const soulPath = path.join(usefBase, 'discovery', 'SOUL.md');

  if (!fs.existsSync(soulPath)) {
    console.log(`\n❌ SOUL.md não encontrado em: ${soulPath}`);
    console.log(`   Execute a pipeline completa: usef reversa analyze ${targetDir}`);
    return;
  }

  console.log(`\n💡 [USEF Reversa] SOUL — ${path.basename(resolved)}`);
  console.log(fs.readFileSync(soulPath, 'utf-8'));
}

/**
 * usef reversa agents
 * Lista os agentes disponíveis.
 */
function cmdAgents() {
  const agentsDir = path.join(REVERSA_ROOT, 'agents');
  const agents = fs.existsSync(agentsDir)
    ? fs.readdirSync(agentsDir).filter(f => f.endsWith('.md'))
    : [];

  console.log(`\n🤖 [USEF Reversa] Agentes Disponíveis (${agents.length}):`);
  const descriptions = {
    'SCOUT.md': 'Reconhecimento de superfície — estrutura, deps, linguagens',
    'ARCHAEOLOGIST.md': 'Escavação profunda — algoritmos, fluxos, estruturas de dados',
    'DETECTIVE.md': 'Extração de regras de negócio implícitas e ADRs retroativos',
    'ARCHITECT.md': 'Síntese arquitetural — C4, ERD, dívida técnica',
    'WRITER.md': 'Geração de specs executáveis, contratos de API e SOUL.md',
    'REVIEWER.md': 'Revisão crítica — inconsistências, gaps, questões para PO',
    'DATA_MASTER.md': 'Análise completa de banco de dados, migrations, LGPD',
    'DESIGN_SYSTEM.md': 'Extração de tokens de design e sistema de componentes',
  };

  agents.forEach(agent => {
    const desc = descriptions[agent] || '';
    console.log(`   📄 ${agent.replace('.md', '')} — ${desc}`);
  });

  console.log(`\n📁 Localização: ${agentsDir}`);
}

function showReversaHelp() {
  console.log(`
🔄 USEF Reversa — Engenharia Reversa e Evolução de Código
==========================================================

PIPELINE PRINCIPAL (Projeto Existente → Especificações):
  usef reversa analyze [dir]              Pipeline completa de engenharia reversa
  usef reversa analyze [dir] --autonomous Pipeline autônoma sem paradas intermediárias

EVOLUÇÃO (Especificações → Código):
  usef reversa forward [dir]              Evolução de specs para código (feature a feature)

INSPEÇÃO:
  usef reversa status [dir]              Estado atual da pipeline
  usef reversa soul [dir]                Exibe o documento SOUL do projeto
  usef reversa agents                    Lista os agentes disponíveis

FLUXO TÍPICO:
  1. usef init <dir>                     → Inicializa .engineering/ + contexto LLM
  2. usef reversa analyze <dir>          → Engenharia reversa: scout → archaeologist → detective → architect → writer → reviewer
  3. usef audit full <dir>               → Auditoria de qualidade com USEF Audit
  4. usef reversa forward <dir>          → Evoluir o sistema a partir das specs

EQUIVALÊNCIA COM REVERSA (sandeco):
  usef reversa analyze     ≈  /reversa
  usef reversa analyze --autonomous  ≈  /reversa-autonomous
  usef reversa forward     ≈  /reversa-forward
  usef dev plan migration  ≈  /reversa-migrate
  usef audit full          ≈  /reversa-refactor (análise de qualidade)
  usef product economics   ≈  /reversa-pricing

DIFERENCIAIS DO USEF vs REVERSA:
  ✅ + Análise de viabilidade de produto (Pilar 1)
  ✅ + Simulador de unit economics e custos de tokens
  ✅ + Auditoria SLSA/ISO/OWASP (Pilar 3)
  ✅ + Protocolo epistêmico 4 estados (CONFIRMED/INFERRED/GAP/NOT_VERIFIABLE)
  ✅ + Rastreabilidade bidirecional com evidence_links
  ✅ + Auto-injeção de contexto (.cursorrules, CLAUDE.md, copilot-instructions)
  ✅ + Commit Freeze e procedência SLSA
  ✅ + Matriz RTM (ISO/IEC 29148 + NASA IV&V)
`);
}

module.exports = { runReversa };
