const { targetArg } = require('../utils/paths');
const { execSync } = require('child_process');
const { FRAMEWORK_ROOT: frameworkRoot, USEF_VERSION } = require('../utils/source');

/**
 * Exibe o manual de ajuda do comando `usef update`.
 */
function showUpdateHelp() {
  console.log(`
🌐 USEF Update — Sincronização e Atualização (v${USEF_VERSION})
========================================================================
Uso:
  usef update [diretorio]       Atualiza artefatos (.usef, skills, regras) do projeto alvo
  usef update                   Atualiza o projeto no diretório atual (.)
  usef update --check           Apenas verifica discrepâncias sem alterar arquivos (Exit 0 se OK, 1 se há pendências)
  usef update --dry-run         Simula a atualização exibindo o que seria modificado
  usef update --force           Mantida por compatibilidade: update já substitui arquivo editado e guarda o anterior em .usef/backups/
  usef update --self            Atualiza o próprio framework USEF via git pull upstream

O que este comando faz:
  1. 📦 Unificação Canônica (.usef/):
     Migra de forma 100% não destrutiva arquivos legados de .engineering/ para .usef/,
     eliminando a duplicidade de pastas no editor (Opção A).
  2. 📜 Sincroniza CONSTITUTION.md em .usef/CONSTITUTION.md com as leis v${USEF_VERSION}.
  3. 🧠 Atualiza Protocolos de Contexto e Handoff:
     - .usef/USEF_CONTEXT.md (4 estados, higiene de sessão, context rot prevention)
     - .usef/USEF_AGENTS.md (confronto adversarial)
     - .usef/HANDOFF.md (memória persistente entre sprints)
  4. 🤖 Regenera as regras de LLM/IDE via 'usef compile' (origem única; o texto anterior vai para .usef/backups/):
     - .clinerules, GEMINI.md, CLAUDE.md, AGENTS.md, .cursorrules, .github/copilot-instructions.md
  5. ⚡ Instala/atualiza Skills em .claude/skills/ e .agents/skills/ (/usef-reverse, /usef-forward, /usef-handoff...)
  6. 🔒 Preserva integralmente:
     - Requisitos de negócio (.usef/requirements/)
     - Especificações BDD (.usef/specifications/)
     - Matriz de Rastreabilidade (.usef/reports/traceability.json)
     - Código-fonte, testes e decisões de arquitetura.
`);
}

/**
 * Atualiza o próprio framework via Git pull.
 */
function updateFrameworkSelf({ checkOnly = false, dryRun = false } = {}) {
  console.log(`\n🔄 [USEF Self-Update] Verificando atualizações no repositório do framework...`);
  console.log(`📂 Framework Root: ${frameworkRoot}`);

  try {
    const gitStatus = execSync('git status -s', { cwd: frameworkRoot, encoding: 'utf-8' });
    const isClean = gitStatus.trim().length === 0;

    if (!isClean) {
      console.warn(`⚠️ O framework possui alterações locais não commitadas no diretório.`);
    }

    try {
      execSync('git fetch origin', { cwd: frameworkRoot, encoding: 'utf-8', timeout: 10000 });
    } catch (e) {
      console.warn(`⚠️ Sem acesso ao repositório remoto; a comparação usa a última cópia baixada: ${e.message.split('\n')[0]}`);
    }

    const revList = execSync('git rev-list HEAD...origin/main --count', { cwd: frameworkRoot, encoding: 'utf-8' }).trim();
    const count = parseInt(revList, 10) || 0;

    if (count === 0) {
      console.log(`✅ O framework USEF já está na versão mais recente (v${USEF_VERSION}). Nenhuma atualização remota pendente.`);
      return { status: 'UP_TO_DATE', updated: false };
    }

    console.log(`ℹ️ Há ${count} commit(s) pendentes no upstream (origin/main).`);

    if (checkOnly) {
      console.log(`🔍 [MODO VERIFICAÇÃO] Atualizações disponíveis. Execute "usef update --self" para aplicar.`);
      return { status: 'UPDATE_AVAILABLE', commitsPending: count };
    }

    if (dryRun) {
      console.log(`🧪 [MODO SIMULAÇÃO] Git pull não executado devido ao flag --dry-run.`);
      return { status: 'DRY_RUN_OK', commitsPending: count };
    }

    console.log(`\n🚀 Executando git pull no framework...`);
    try {
      const pullOut = execSync('git pull --ff-only', { cwd: frameworkRoot, encoding: 'utf-8', timeout: 15000 });
      console.log(pullOut.trim());
      console.log(`✅ Framework USEF atualizado com sucesso!`);
      return { status: 'UPDATED', updated: true };
    } catch (pullErr) {
      console.warn(`⚠️ Não foi possível efetuar git pull automaticamente: ${pullErr.message}`);
      return { status: 'PULL_FAILED', updated: false, error: pullErr.message };
    }
  } catch (err) {
    console.error(`❌ Erro ao inspecionar Git do framework: ${err.message}`);
    return { status: 'ERROR', updated: false, error: err.message };
  }
}

/**
 * Atualiza um projeto alvo com os artefatos mais recentes do USEF.
 */
const { updateTargetProject } = require('./update-target');
function runUpdate(args = []) {
  if (args.includes('--help') || args.includes('-h') || args[0] === 'help') {
    showUpdateHelp();
    return;
  }

  const checkOnly = args.includes('--check');
  const dryRun = args.includes('--dry-run');
  const isSelf = args.includes('--self') || args.includes('--framework') || args[0] === 'self' || args[0] === 'framework';

  if (isSelf) {
    return updateFrameworkSelf({ checkOnly, dryRun });
  }

  const targetDir = targetArg(args, ['--check', '--dry-run', '--force']);

  const result = updateTargetProject(targetDir, { checkOnly, dryRun });
  if (checkOnly && result.status !== 'UP_TO_DATE') process.exitCode = 1;
  return result;
}

module.exports = {
  runUpdate,
  updateTargetProject,
  updateFrameworkSelf,
  showUpdateHelp,
};
