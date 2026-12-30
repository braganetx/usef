const fs = require('fs');
const path = require('path');
const { backupFile, migrateEngineeringToUsef } = require('../utils/paths');
const { USEF_VERSION, KB_DIRS, frameworkCopies, projectManifest, compileRules } = require('../utils/source');

/** Cria o arquivo apenas se não existir. */
function writeIfAbsent(destPath, content) {
  if (fs.existsSync(destPath)) return false;
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, content, 'utf-8');
  return true;
}

function runInit(targetDir = '.', opts = {}) {
  const { refreshContext = false } = opts;
  const resolvedTarget = path.resolve(targetDir);
  const engDir = path.join(resolvedTarget, '.engineering');
  const usefDir = path.join(resolvedTarget, '.usef');
  const projectName = path.basename(resolvedTarget);
  const initDate = new Date().toISOString().slice(0, 10);

  console.log(`\n🚀 [USEF] Inicializando Knowledge Base em: ${resolvedTarget}`);

  // Se houver pasta .engineering legada, migra para .usef sem perda de dados
  if (fs.existsSync(engDir)) {
    console.log(`📦 [USEF Migration] Migrando documentação legada de .engineering/ para .usef/...`);
    migrateEngineeringToUsef(resolvedTarget);
  }

  // ── 1. Diretórios Canônicos em .usef/ ───────────────────────────────────────
  if (!fs.existsSync(usefDir)) fs.mkdirSync(usefDir, { recursive: true });
  KB_DIRS.forEach(sd => {
    const dirPath = path.join(usefDir, sd);
    if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
  });

  // ── 2. project.yaml ──────────────────────────────────────────────────────────
  writeIfAbsent(path.join(usefDir, 'project.yaml'), projectManifest(resolvedTarget));

  // ── 3. reports iniciais ──────────────────────────────────────────────────────
  const gapsPath = path.join(usefDir, 'reports', 'gaps.md');
  writeIfAbsent(gapsPath,
    `# Catálogo de Gaps e Incertezas\n\n| ID Gap | Módulo | Severidade | Descrição | Ação | Status |\n|---|---|---|---|---|---|\n`
  );

  const questionsPath = path.join(usefDir, 'reports', 'questions.md');
  writeIfAbsent(questionsPath,
    `# Questões para Validação Humana\n\n1. [PO]: \n2. [Dev]: \n`
  );

  // ── 4. Cópias do framework: constituição, contexto, papéis e skills ──────────
  for (const [rel, content] of frameworkCopies()) {
    const dest = path.join(resolvedTarget, rel);
    if (writeIfAbsent(dest, content) || !refreshContext || rel === '.usef/CONSTITUTION.md') continue;
    if (fs.readFileSync(dest, 'utf-8') === content) continue;
    console.log(`  📦 ${rel} anterior guardado em ${backupFile(resolvedTarget, dest)}`);
    fs.writeFileSync(dest, content, 'utf-8');
  }

  // ── 5. Regras de todos os LLMs, geradas por tools/usef_compile.py ────────────
  compileRules(resolvedTarget, ...(refreshContext ? [] : ['--only-missing']));

  // ── 6. HANDOFF.md — Protocolo de Passagem de Bastão (Context Rot Prevention) ─
  const handoffDest = path.join(usefDir, 'HANDOFF.md');
  const handoffPlaceholder = `# 🔄 USEF HANDOFF — Passagem de Bastão de Sprint

> **Projeto:** ${projectName}
> **Status:** Aguardando primeira sprint atômica
> **Protocolo:** USEF Sprint Handoff (Art. XVII — Context Rot Prevention)
> **Inicializado em:** ${initDate}

---

## ℹ️ Como Usar o Protocolo de Handoff

Este arquivo é a **memória persistente entre sessões de LLM**. Baseado em Liu et al.
(Stanford/Berkeley, 2023) — *Lost in the Middle* — sessões longas degradam a precisão
do modelo. **Uma tarefa atômica por sessão** é a regra de ouro.

**Ciclo de Handoff:**
1. Conclua uma tarefa atômica com testes passando (exit code 0)
2. Execute: usef handoff create .
3. Preencha os campos no HANDOFF.md gerado
4. Execute: usef handoff next -> Copie o prompt gerado
5. ABRA UMA NOVA SESSÃO e cole o prompt

---

## 🎯 PRÓXIMA TAREFA ATÔMICA

**Primeira tarefa recomendada:** Executar engenharia reversa ou iniciar especificação de requisitos.

Execute no terminal:
  usef reversa analyze .   # Se for projeto existente
  usef product validate    # Se for projeto novo (Greenfield)

---

*Execute 'usef handoff create .' após concluir sua primeira sprint para preencher este arquivo.*
`;
  const handoffCreated = writeIfAbsent(handoffDest, handoffPlaceholder);
  if (handoffCreated) console.log(`  📄 .usef/HANDOFF.md criado (protocolo de passagem de bastão entre sprints)`);

  // ── 7. Sumário final ────────────────────────────────────────────────────────
  console.log(`\n✅ Estrutura .usef/ criada com sucesso.`);
  console.log(`📁 ${KB_DIRS.length} diretórios operacionais configurados em .usef/.`);
  console.log(`📄 project.yaml e CONSTITUTION.md v${USEF_VERSION} instanciados.`);
  console.log(`\n🤖 Auto-injeção e Comandos Slash configurados:`);
  console.log(`   • .usef/USEF_CONTEXT.md  → protocolo epistêmico (4 estados)`);
  console.log(`   • .usef/USEF_AGENTS.md   → papéis e protocolo adversarial`);
  console.log(`   • .usef/HANDOFF.md       → passagem de bastão entre sprints (Art. XVII)`);
  console.log(`   • Regras de LLM/IDE      → geradas de cli/templates/LLM_RULES.md (confira com 'usef compile --check')`);
  console.log(`   • Comandos de Chat:      → /usef-reverse, /usef-new, /usef-forward, /usef-migrate,`);
  console.log(`                              /usef-debugger, /usef-refactor, /usef-pricing, /usef-audit,`);
  console.log(`                              /usef-docs, /usef-update, /usef-handoff`);
  console.log(`\n💡 Qualquer LLM que abrir este projeto executará o USEF nativamente.`);
  console.log(`   Sem precisar mandar o usuário "leia o framework" a cada sessão.`);
  console.log(`\n⚠️  LEI DE HIGIENE DE SESSÃO (Art. XVII): Ao concluir uma tarefa atômica,`);
  console.log(`   execute 'usef handoff create' e abra UMA NOVA SESSÃO com o prompt gerado.`);
  console.log(`   Uma sessão limpa = 100% de nitidez de atenção do modelo.`);
  console.log(`\n👉 Próximos passos recomendados:`);
  console.log(`   1. Se for legado: execute 'usef reversa analyze .' ou digite /usef-reverse`);
  console.log(`   2. Se for novo:   execute 'usef product validate' ou digite /usef-new`);
  console.log(`   3. Para sizing:   execute 'usef dev pricing .' ou digite /usef-pricing`);
}

module.exports = { runInit };
