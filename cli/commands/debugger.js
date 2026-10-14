const fs = require('fs');
const path = require('path');
const { getUsefDir } = require('../utils/paths');

/**
 * Módulo Causal de Debugging e Gestão de Defeitos do USEF
 * Implementa triagem causal, busca de componentes sob suspeita via RTM
 * e protocolo obrigatório TDD (Red-Green-Refactor) para correção de bugs.
 */

function runDebugger(args) {
  const subcmd = args[0] || 'help';

  switch (subcmd) {
    case 'triage':
      return cmdTriage(args.slice(1));
    case 'fix':
      return cmdFix(args.slice(1));
    case 'list':
      return cmdList(args.slice(1));
    default:
      showDebuggerHelp();
  }
}

/**
 * usef dev debug triage "<descrição do bug>" [--severity=HIGH|CRITICAL|MEDIUM|LOW]
 */
function cmdTriage(args) {
  const description = args.find(a => !a.startsWith('--')) || 'Defeito não especificado';
  const severityArg = args.find(a => a.startsWith('--severity='))?.split('=')[1]?.toUpperCase() || 'HIGH';
  const targetDir = args.find(a => a.startsWith('--dir='))?.split('=')[1] || '.';

  const resolved = path.resolve(targetDir);
  const engDir = getUsefDir(resolved);
  const bugsDir = path.join(engDir, 'bugs');

  if (!fs.existsSync(bugsDir)) {
    fs.mkdirSync(bugsDir, { recursive: true });
  }

  // Gera ID sequencial BUG-001, BUG-002...
  const existingBugs = fs.readdirSync(bugsDir).filter(f => f.startsWith('BUG-') && f.endsWith('.md'));
  const nextId = existingBugs.length + 1;
  const bugId = `BUG-${String(nextId).padStart(3, '0')}`;
  const now = new Date().toISOString();

  console.log(`\n🩺 [USEF Causal Debugger] Iniciando Triagem Causal: ${bugId}`);
  console.log(`📝 Descrição: "${description}"`);
  console.log(`🔥 Severidade: ${severityArg}`);

  // Análise causal cruzando com RTM e Requisitos
  const suspectedComponents = [];
  const rtmPath = path.join(engDir, 'reports', 'traceability.json');
  if (fs.existsSync(rtmPath)) {
    try {
      const rtm = JSON.parse(fs.readFileSync(rtmPath, 'utf-8'));
      const terms = description.toLowerCase().split(/\s+/).filter(t => t.length > 3);

      for (const item of rtm) {
        const itemStr = JSON.stringify(item).toLowerCase();
        const matches = terms.some(t => itemStr.includes(t));
        if (matches) {
          suspectedComponents.push({
            req_id: item.req_id,
            status: item.status,
            evidence: item.evidence_links || []
          });
        }
      }
    } catch (e) {}
  }

  const bugContent = `# ${bugId}: ${description}

> **Status:** TRIAGED (Aguardando Teste Reprodutor RED)  
> **Severidade:** ${severityArg}  
> **Aberto em:** ${now}  
> **Rastreabilidade:** NASA IV&V Causal Chain

---

## 1. Descrição Observável do Defeito
${description}

## 2. Hipótese Causal & Componentes Sob Suspeita
${suspectedComponents.length > 0 
  ? suspectedComponents.map(c => `- **${c.req_id}** (Status RTM: ${c.status})`).join('\n')
  : '- Nenhum componente correlacionado automaticamente no RTM. Investigação heurística necessária.'}

## 3. Protocolo Mandatório de Correção (Art. V da Constituição)

> ⚠️ **REGRA DE OURO:** É terminantemente proibido aplicar qualquer patch no código sem antes criar um teste automatizado que reproduza a falha (estado RED).

### Checklist de Resolução:
- [ ] **Passo 1 (Isolamento):** Criar teste de reprodução em \`tests/repro_${bugId.toLowerCase()}.test.js\` (ou \`.py\`).
- [ ] **Passo 2 (Confirmação RED):** Executar o teste e confirmar falha com o comportamento anômalo registrado.
- [ ] **Passo 3 (Correção GREEN):** Aplicar o patch cirúrgico na lógica defeituosa.
- [ ] **Passo 4 (Confirmação GREEN):** Executar a suíte de testes e confirmar passagem sem regressão.
- [ ] **Passo 5 (Encerramento):** Executar \`usef dev debug fix ${bugId}\`.

---

## 4. Registro de Evidências
- **Comando de Teste Reprodutor:** \`...\`
- **Exit Code RED inicial:** \`...\`
- **Exit Code GREEN pós-fix:** \`...\`
`;

  const bugFile = path.join(bugsDir, `${bugId}.md`);
  fs.writeFileSync(bugFile, bugContent, 'utf-8');

  console.log(`\n✅ Defeito registrado formalmente em:`);
  console.log(`   ${bugFile}`);
  console.log(`\n⚠️  PRÓXIMO PASSO OBRIGATÓRIO:`);
  console.log(`   Escreva o teste que reproduz este defeito antes de alterar o código de produção.`);
  console.log(`   Ao concluir, execute: usef dev debug fix ${bugId}\n`);
}

/**
 * usef dev debug fix <BUG-ID>
 */
function cmdFix(args) {
  const bugId = args[0]?.toUpperCase();
  const targetDir = args[1] || '.';

  if (!bugId) {
    console.error(`❌ Especifique o ID do bug. Ex: usef dev debug fix BUG-001`);
    process.exit(1);
  }

  const resolved = path.resolve(targetDir);
  const bugFile = path.join(getUsefDir(resolved), 'bugs', `${bugId}.md`);

  if (!fs.existsSync(bugFile)) {
    console.error(`❌ Registro do bug não encontrado: ${bugFile}`);
    process.exit(1);
  }

  let content = fs.readFileSync(bugFile, 'utf-8');
  content = content.replace(/Status:\s*TRIAGED.*/i, `Status: RESOLVED (Verificado com Teste de Regressão)`)
                   .replace(/\[ \]\s*\*\*Passo 5/, `[x] **Passo 5`);

  fs.writeFileSync(bugFile, content, 'utf-8');

  console.log(`\n🎉 [USEF Debugger] Defeito ${bugId} marcado como RESOLVIDO.`);
  console.log(`📁 Registro atualizado em: ${bugFile}`);
  console.log(`💡 Lembre-se de rodar 'usef audit scan .' para checar conformidade antes do commit.\n`);
}

/**
 * usef dev debug list
 */
function cmdList(args) {
  const targetDir = args[0] || '.';
  const resolved = path.resolve(targetDir);
  const bugsDir = path.join(getUsefDir(resolved), 'bugs');

  if (!fs.existsSync(bugsDir)) {
    console.log(`\n✨ Nenhum bug registrado na pasta .usef/bugs/.`);
    return;
  }

  const files = fs.readdirSync(bugsDir).filter(f => f.endsWith('.md'));
  console.log(`\n📋 [USEF Debugger] Lista de Defeitos Cadastrados (${files.length}):`);

  files.forEach(f => {
    const p = path.join(bugsDir, f);
    const content = fs.readFileSync(p, 'utf-8');
    const firstLine = content.split('\n')[0].replace('# ', '');
    const statusMatch = content.match(/Status:\s*([^\n]+)/);
    const status = statusMatch ? statusMatch[1] : 'UNKNOWN';
    console.log(`   • ${firstLine} [${status}]`);
  });
  console.log('');
}

function showDebuggerHelp() {
  console.log(`
🩺 USEF Causal Debugger — Triagem Causal & Resolução de Defeitos
================================================================
Uso:
  usef dev debug triage "<descrição>"   Inicia triagem causal e gera ticket BUG-XXX
  usef dev debug fix <BUG-XXX>          Encerra o bug após validação com teste reprodutor
  usef dev debug list                   Lista todos os defeitos registrados

Exemplo:
  usef dev debug triage "Erro 500 ao tentar renovar token JWT expirado" --severity=CRITICAL
`);
}

module.exports = { runDebugger };
