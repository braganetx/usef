/**
 * usef handoff — Protocolo de Sprint Handoff (Context Rot Prevention)
 *
 * Baseado em:
 *  - Liu et al. (Stanford/Berkeley) — Lost-in-the-Middle effect
 *  - Anthropic Research — Context Window Attention Budget Degradation
 *  - NASA IV&V — State Persistence and Evidence Continuity
 *
 * TAREFA ATÔMICA: Gerenciar o ciclo formal de passagem de bastão entre sessões de LLM.
 */

const fs = require('fs');
const path = require('path');
const { backupFile, targetArg } = require('../utils/paths');

function findHandoffFile(startDir) {
  const candidates = [
    path.join(startDir, '.usef', 'HANDOFF.md'),
    path.join(startDir, 'HANDOFF.md'),
  ];
  return candidates.find(p => fs.existsSync(p)) || null;
}

function runHandoff(args) {
  const subcmd = args[0] || 'help';
  const targetDir = path.resolve(targetArg(args.slice(1)));

  if (subcmd === 'status') {
    return handoffStatus(targetDir);
  } else if (subcmd === 'next') {
    return handoffNext(targetDir);
  } else if (subcmd === 'create' || subcmd === 'write') {
    return handoffCreate(targetDir, args.slice(2));
  } else if (subcmd === 'help' || subcmd === '--help') {
    return handoffHelp();
  } else {
    console.error(`❌ [USEF Handoff] Subcomando desconhecido: "${subcmd}". Execute "usef handoff help".`);
    process.exit(1);
  }
}

/**
 * Exibe o estado atual do HANDOFF.md com resumo estruturado.
 */
function handoffStatus(targetDir) {
  const handoffPath = findHandoffFile(targetDir);

  if (!handoffPath) {
    console.log(`\n⚠️  [USEF Handoff] Nenhum HANDOFF.md encontrado em: ${targetDir}`);
    console.log(`   Crie um com: usef handoff create <dir>\n`);
    return;
  }

  const content = fs.readFileSync(handoffPath, 'utf-8');
  console.log(`\n📋 [USEF Handoff] Status da Sprint — Lendo: ${handoffPath}\n`);
  console.log('═'.repeat(70));
  console.log(content);
  console.log('═'.repeat(70));

  // Extrair próxima tarefa para destaque
  const nextTaskMatch = content.match(/##\s+🎯\s+PRÓXIMA\s+TAREFA.*?\n([\s\S]*?)(?=\n##|\n---|\n═|$)/i);
  if (nextTaskMatch) {
    console.log(`\n👉 PRÓXIMA AÇÃO ATÔMICA DETECTADA:\n${nextTaskMatch[1].trim()}\n`);
  }
}

/**
 * Gera o prompt cirúrgico pronto para colar em nova sessão.
 */
function handoffNext(targetDir) {
  const handoffPath = findHandoffFile(targetDir);

  if (!handoffPath) {
    console.log(`\n⚠️  [USEF Handoff] Nenhum HANDOFF.md encontrado. Execute "usef handoff create" primeiro.\n`);
    process.exit(1);
  }

  const content = fs.readFileSync(handoffPath, 'utf-8');

  // Extrair próxima tarefa
  const nextTaskMatch = content.match(/##\s+🎯\s+PRÓXIMA\s+TAREFA.*?\n([\s\S]*?)(?=\n##|\n---|\n═|$)/i);
  const nextTask = nextTaskMatch ? nextTaskMatch[1].trim() : 'Consulte .usef/HANDOFF.md para a próxima tarefa atômica.';

  // Extrair restrições
  const restrictionsMatch = content.match(/##\s+🚫\s+RESTRIÇÕES\s+INVIOLÁVEIS.*?\n([\s\S]*?)(?=\n##|\n---|\n═|$)/i);
  const restrictions = restrictionsMatch ? restrictionsMatch[1].trim() : 'Não altere código sem cobertura de testes.';

  const relativeHandoff = path.relative(process.cwd(), handoffPath);

  console.log('\n' + '═'.repeat(70));
  console.log('🔄 USEF HANDOFF — PROMPT PARA NOVA SESSÃO');
  console.log('═'.repeat(70));
  console.log('\n👉 COPIE E COLE O BLOCO ABAIXO EM UMA NOVA SESSÃO/CHAT:\n');
  console.log('```');
  console.log(`/usef-forward ${relativeHandoff}`);
  console.log('');
  console.log(`TAREFA ATÔMICA: ${nextTask}`);
  console.log('');
  console.log(`RESTRIÇÕES INVIOLÁVEIS:`);
  console.log(restrictions);
  console.log('');
  console.log('Inicie pela leitura do HANDOFF.md, confirme a tarefa anterior como DONE,');
  console.log('e execute SOMENTE a próxima tarefa atômica com ciclo TDD completo.');
  console.log('```');
  console.log('\n' + '═'.repeat(70) + '\n');
}

/**
 * Cria ou atualiza o HANDOFF.md com estado estruturado da sprint concluída.
 */
function handoffCreate(targetDir) {
  const usefDir = path.join(targetDir, '.usef');
  if (!fs.existsSync(usefDir)) {
    fs.mkdirSync(usefDir, { recursive: true });
  }

  const handoffPath = path.join(usefDir, 'HANDOFF.md');
  const timestamp = new Date().toISOString();
  const dateFormatted = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  let projectName = path.basename(targetDir);
  const projectYamlPath = fs.existsSync(path.join(targetDir, '.usef', 'project.yaml'))
    ? path.join(targetDir, '.usef', 'project.yaml')
    : path.join(targetDir, '.usef', 'project.yaml');
  if (fs.existsSync(projectYamlPath)) {
    const yaml = fs.readFileSync(projectYamlPath, 'utf-8');
    const nameMatch = yaml.match(/^name:\s*"?([^"\n]+)"?/m);
    if (nameMatch) projectName = nameMatch[1].trim();
  }

  let lastCommit = 'N/A';
  let lastCommitMsg = 'N/A';
  try {
    const { execSync } = require('child_process');
    lastCommit = execSync('git rev-parse --short HEAD', { cwd: targetDir, encoding: 'utf-8' }).trim();
    lastCommitMsg = execSync('git log -1 --pretty=format:"%s"', { cwd: targetDir, encoding: 'utf-8' }).trim();
  } catch (e) {
    console.warn(`⚠️ [USEF Handoff] Commit não identificado: ${e.message.split('\n')[0]}`);
  }

  let changedFiles = [];
  try {
    const { execSync } = require('child_process');
    const changed = execSync('git diff --name-only HEAD~1 HEAD 2>/dev/null || git diff --name-only', {
      cwd: targetDir, encoding: 'utf-8'
    }).trim();
    changedFiles = changed ? changed.split('\n').filter(Boolean) : [];
  } catch (e) {
    console.warn(`⚠️ [USEF Handoff] Arquivos alterados não identificados: ${e.message.split('\n')[0]}`);
  }

  const changedFilesStr = changedFiles.length > 0
    ? changedFiles.map(f => `- \`${f}\``).join('\n')
    : '- _(Nenhum arquivo detectado automaticamente — preencha manualmente)_';

  const template = `# 🔄 USEF HANDOFF — Passagem de Bastão de Sprint

> **Projeto:** ${projectName}
> **Gerado em:** ${dateFormatted}
> **Timestamp ISO:** ${timestamp}
> **Commit de Referência:** \`${lastCommit}\` — ${lastCommitMsg}
> **Protocolo:** USEF Sprint Handoff (Context Rot Prevention)

---

## ✅ TAREFA ATÔMICA CONCLUÍDA

> Preencha abaixo com a tarefa que foi recém-concluída.

**ID da Tarefa:** TASK-XXX
**Descrição:** _(Descreva aqui a tarefa concluída)_
**Status Final:** VERIFIED / TESTED / IMPLEMENTED _(escolha um)_
**Exit Code dos Testes:** 0 _(se != 0, não feche o handoff)_

### Evidências de Conclusão

| Tipo | Comando / Arquivo | Exit Code |
|------|-------------------|-----------|
| Testes Unitários | \`npm test\` ou \`pytest\` | 0 |
| Lint / Typecheck | \`npm run lint\` | 0 |
| Build | \`npm run build\` | 0 |

---

## 📁 ARQUIVOS ALTERADOS NESTA SPRINT

${changedFilesStr}

---

## 🎯 PRÓXIMA TAREFA ATÔMICA

> **UMA tarefa por vez. Sem ambiguidade. Sem escopo expandido.**

**ID da Próxima Tarefa:** TASK-XXX
**Descrição:** _(Descreva aqui a ÚNICA próxima tarefa a ser executada)_
**Critério de Pronto (DoD):**
- [ ] Código implementado seguindo REQ→CODE→TEST
- [ ] Testes escritos ANTES do código (TDD: Red-Green-Refactor)
- [ ] \`usef audit scan .\` com exit code 0
- [ ] Rastreabilidade atualizada em \`.usef/reports/traceability.json\`
- [ ] \`.usef/HANDOFF.md\` atualizado ao concluir

---

## 🚫 RESTRIÇÕES INVIOLÁVEIS (O QUE NÃO ALTERAR)

> A sessão seguinte NÃO deve tocar nos itens abaixo sem aprovação humana explícita.

- Não alterar schema de banco de dados sem migration documentada
- Não modificar contratos de API já publicados
- Não remover ou comentar testes existentes
- Não adicionar dependências sem \`usef audit licenses\`
- Não fazer merge em branch principal sem todos os gates verdes

---

## 🧠 CONTEXTO CIRÚRGICO PARA A PRÓXIMA SESSÃO

> Token Budget Máximo: ~3.500 tokens. Injete APENAS o que segue abaixo.

\`\`\`bash
# Execute no início da nova sessão para carregar contexto mínimo:
usef context task "TASK-XXX"
\`\`\`

**Arquivos de Referência Obrigatórios:**
- \`.usef/USEF_CONTEXT.md\` — protocolo epistêmico
- \`.usef/requirements/REQ-XXX.md\` — requisito da tarefa
- \`.usef/reports/traceability.json\` — rastreabilidade atual

---

## 🔄 COMANDO PARA NOVA SESSÃO

Cole o bloco abaixo em uma nova sessão de chat:

\`\`\`
/usef-forward .usef/HANDOFF.md
Execute a próxima tarefa atômica especificada no handoff.
Leia o HANDOFF.md, confirme que a tarefa anterior está DONE,
e execute APENAS a tarefa atômica indicada com ciclo TDD completo.
\`\`\`

---

*Gerado por: \`usef handoff create\` — USEF OS*
*Para nova sessão: execute \`usef handoff next\` para obter o prompt pronto.*
`;

  if (fs.existsSync(handoffPath)) {
    console.log(`\n📦 [USEF Handoff] Versão anterior guardada em: ${backupFile(targetDir, handoffPath)}`);
  }
  fs.writeFileSync(handoffPath, template, 'utf-8');
  console.log(`\n✅ [USEF Handoff] HANDOFF.md criado em: ${handoffPath}`);
  console.log(`\n📋 Preencha os campos marcados com _(...)_ e depois execute:`);
  console.log(`   usef handoff next     → Gera o prompt pronto para nova sessão`);
  console.log(`   usef handoff status   → Exibe o estado atual do handoff\n`);
}

function handoffHelp() {
  console.log(`
USEF — Protocolo de Sprint Handoff (Context Rot Prevention)
===========================================================
Baseado em: Liu et al. (Stanford/Berkeley) — Lost-in-the-Middle Effect
             Anthropic Research — Attention Budget Degradation após 30k–50k tokens

Uso:
  usef handoff status [dir]   Exibe o estado da última sprint e próxima tarefa
  usef handoff next   [dir]   Gera o prompt cirúrgico pronto para nova sessão/chat
  usef handoff create [dir]   Cria o .usef/HANDOFF.md com template; o anterior vai para .usef/backups/

Por que usar?
  Sessões longas acumulam Context Rot: logs de erro, código descartado e histórico
  obsoleto que dilui a atenção do Transformer. Uma sessão limpa a cada tarefa atômica
  devolve 100% da nitidez de atenção ao modelo.

Ciclo recomendado:
  1. Conclua uma tarefa atômica com testes passing (exit code 0)
  2. Execute: usef handoff create
  3. Preencha os campos no .usef/HANDOFF.md gerado
  4. Execute: usef handoff next -> Copie o prompt
  5. ABRA UMA NOVA SESSÃO e cole o prompt gerado
`);
}

module.exports = { runHandoff };
