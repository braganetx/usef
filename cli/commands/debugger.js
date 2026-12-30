const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { getUsefDir, traceabilityItems, bugStatus, BUG_STATUS } = require('../utils/paths');

const BUG_CHECK = path.resolve(__dirname, '../../tools/usef_bug_check.py');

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
  // Maior número já usado + 1: contar os arquivos repetiria um ID quando algum foi removido.
  const nextId = Math.max(0, ...fs.readdirSync(bugsDir).map(f => Number(f.match(/^BUG-(\d+)/i)?.[1] || 0))) + 1;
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
      const rtm = traceabilityItems(JSON.parse(fs.readFileSync(rtmPath, 'utf-8')));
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
    } catch (e) {
      console.warn(`⚠️ [USEF Debug] Matriz RTM ilegível, sem correlação causal: ${e.message}`);
    }
  }

  const bugContent = `# ${bugId}: ${description.replace(/\s+/g, ' ').trim()}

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
- [ ] **Passo 1 (Isolamento):** Criar teste de reprodução com \`${bugId}\` no nome do teste (ex.: \`tests/repro_${bugId.toLowerCase()}.test.js\`; em Python, \`test_${bugId.toLowerCase().replace('-', '_')}\`).
- [ ] **Passo 2 (Confirmação RED):** Executar o teste e confirmar falha com o comportamento anômalo registrado.
- [ ] **Passo 3 (Correção GREEN):** Aplicar o patch cirúrgico na lógica defeituosa.
- [ ] **Passo 4 (Confirmação GREEN):** Executar a suíte de testes e confirmar passagem sem regressão.
- [ ] **Passo 5 (Encerramento):** Executar \`usef dev debug fix ${bugId}\`, que roda a suíte e só encerra com esse teste aprovado.

---

## 4. Registro de Evidências
- **Comando de Teste Reprodutor:** \`...\`
- **Exit Code RED inicial:** \`...\`
- **Exit Code GREEN pós-fix:** \`...\`
`;

  const bugFile = path.join(bugsDir, `${bugId}.md`);
  fs.writeFileSync(bugFile, bugContent, { encoding: 'utf-8', flag: 'wx' });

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

  if (!/^BUG-\d+$/.test(bugId || '')) {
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
  const status = bugStatus(content);
  if (!/^TRIAGED/i.test(status)) {
    console.error(`❌ ${bugId} não está aberto para encerramento; situação no registro: ${status}`);
    process.exit(1);
  }

  const check = spawnSync('python3', [BUG_CHECK, resolved, bugId], { encoding: 'utf-8' });
  const proof = check.stdout?.match(/^PROVA: (.+)$/m)?.[1];
  if (check.status !== 0 || !proof) {
    console.error(`${check.stdout || ''}${check.stderr || ''}${check.error ? check.error.message : ''}`.trim());
    console.error(`❌ ${bugId} continua aberto.`);
    process.exit(1);
  }

  // O Passo 2 (falha inicial) não é marcado: daqui não dá para saber se o teste falhou antes da correção.
  content = content.replace(BUG_STATUS, (_, label, _status, end) => `${label}RESOLVED (teste em \`${proof}\` e suíte aprovados em ${new Date().toISOString()})${end}`)
                   .replace(/\[ \]\s*\*\*Passo ([145]) /g, '[x] **Passo $1 ');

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
    console.log(`   • ${firstLine} [${bugStatus(content)}]`);
  });
  console.log('');
}

function showDebuggerHelp() {
  console.log(`
🩺 USEF Causal Debugger — Triagem Causal & Resolução de Defeitos
================================================================
Uso:
  usef dev debug triage "<descrição>"   Inicia triagem causal e gera ticket BUG-XXX
  usef dev debug fix <BUG-XXX>          Roda a suíte e encerra o bug se um teste com o ID no nome passar
  usef dev debug list                   Lista todos os defeitos registrados

Exemplo:
  usef dev debug triage "Erro 500 ao tentar renovar token JWT expirado" --severity=CRITICAL
`);
}

module.exports = { runDebugger };
