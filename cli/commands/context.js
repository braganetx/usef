const path = require('path');
const fs = require('fs');

function runContext(args) {
  const phase = args[0] || 'help';
  const frameworkRoot = path.resolve(__dirname, '../..');

  if (phase === 'product') {
    console.log(`<!-- USEF CONTEXT: PILAR 1 - PRODUTO E VIABILIDADE -->`);
    console.log(`<!-- ORÇAMENTO ESTIMADO: ~3.500 TOKENS -->\n`);
    
    const constitutionPath = path.join(frameworkRoot, 'CONSTITUTION.md');
    if (fs.existsSync(constitutionPath)) {
      const rawConst = fs.readFileSync(constitutionPath, 'utf-8');
      const articlesMatch = rawConst.match(/#.*?CONSTITUTION\.md[\s\S]*?(?=### Artigo VI|$)/);
      console.log(articlesMatch ? articlesMatch[0].trim() : rawConst);
    }
    console.log('\n---\n');
    catFile(path.join(frameworkRoot, 'pillars/product/FILTRO-MORTE-SUBITA.md'));
    console.log('\n---\n');
    catFile(path.join(frameworkRoot, 'pillars/product/templates/SCORECARD-PRODUTO.md'));

  } else if (phase === 'plan') {
    const mode = args[1] || 'greenfield';
    if (!/^[a-z]+$/.test(mode) || !fs.existsSync(path.join(frameworkRoot, `workflows/${mode}/WORKFLOW.md`))) {
      console.error(`❌ Modo '${mode}' inválido. Escolha: greenfield, existing, evolution, migration, bugfix, modernization`);
      process.exitCode = 1;
      return;
    }
    console.log(`<!-- USEF CONTEXT: PILAR 2 - ENGENHARIA (MODO ${mode.toUpperCase()}) -->`);
    console.log(`<!-- ORÇAMENTO ESTIMADO: ~4.500 TOKENS -->\n`);

    injectSurgicalPlanContext(frameworkRoot, mode);
  } else if (phase === 'task') {
    const taskName = args.slice(1).join(' ') || 'Implementação de Tarefa Atômica';
    console.log(`<!-- USEF CONTEXT: TAREFA ESPECÍFICA DE DESENVOLVIMENTO -->`);
    console.log(`<!-- ORÇAMENTO ESTIMADO: ~2.800 TOKENS -->\n`);
    console.log(`# TAREFA ATIVA: ${taskName}\n`);

    const localProjectYaml = fs.existsSync(path.resolve('.usef/project.yaml'))
      ? path.resolve('.usef/project.yaml')
      : path.resolve('.usef/project.yaml');
    if (fs.existsSync(localProjectYaml)) {
      console.log(`## Perfil Tecnológico do Projeto (${path.relative(process.cwd(), localProjectYaml)}):`);
      console.log('```yaml');
      console.log(fs.readFileSync(localProjectYaml, 'utf-8').trim());
      console.log('```\n');
    }

    console.log(`## Diretrizes Invioláveis de Execução (USEF Core & CONSTITUTION.md):
1. **TDD Obrigatório (Artigo VII):** Especifique e implemente o caso de teste automatizado antes ou em conjunto com a lógica de produção.
2. **Zero POG (Artigo XI):** 
   - Proibido salvar tokens/senhas em localStorage ou sessionStorage (use HttpOnly cookies ou memória segura).
   - Proibido mocks fora de suites de teste (*.spec / *.test).
   - Proibido blocos catch vazios sem tratamento/log estruturado.
   - Proibido timers/sleep para sincronização assíncrona.
   - Proibido credenciais ou chaves hardcoded no código.
3. **Rastreabilidade Bidirecional:** Associe sua alteração a um identificador formal (ex: \`TASK-XXX\` derivado de um \`REQ-XXX\`).
4. **Evidência Técnica Auditável:** Ao concluir, forneça o comando exato de teste para verificação (ex: \`npm test\` ou \`pytest\`).
`);

  } else if (phase === 'audit') {
    console.log(`<!-- USEF CONTEXT: PILAR 3 - DUE DILIGENCE E AUDITORIA M&A -->`);
    console.log(`<!-- ORÇAMENTO ESTIMADO: ~4.500 TOKENS -->\n`);

    console.log(auditConstitution(fs.readFileSync(path.join(frameworkRoot, 'CONSTITUTION.md'), 'utf-8')));
    console.log('\n---\n');
    catFile(path.join(frameworkRoot, 'pillars/audit/docs/SCORING_GUIDE.md'));
    console.log('\n---\n');
    catFile(path.join(frameworkRoot, 'pillars/audit/checklists/00_MASTER_CHECKLIST.md'));

  } else {
    console.log(`
USEF — Motor Cirúrgico de Injeção de Contexto (Token Budget)
=============================================================
Gera payloads de prompt enxutos e estritamente delimitados para
alimentar LLMs sem sobrecarregar a janela de contexto.

Uso:
  usef context product         Contexto para validação de produto e unit economics (~3.5k tokens)
  usef context plan [modo]     Contexto para planejamento de engenharia (~4.5k tokens)
  usef context task <nome>     Contexto minimalista para codificar uma tarefa (~2.8k tokens)
  usef context audit           Contexto para auditoria técnica e due diligence M&A (~4.5k tokens)

Exemplo de Redirecionamento:
  usef context plan greenfield > prompt_sistema.md
`);
  }
}

/** Artigos da constituição usados na auditoria; o checklist e o guia de pontuação entram inteiros. */
const AUDIT_ARTICLES = ['IV', 'V', 'VI', 'VIII', 'XII'];

function auditConstitution(text) {
  const articles = new Map(text.split(/^(?=#{2,3} )/m)
    .map(section => [section.match(/^### Artigo ([IVXL]+) /)?.[1], section.trim()])
    .filter(([number]) => number));
  const states = text.match(/^1\. \*\*`CONFIRMED`[\s\S]*?(?=^### )/m);
  const missing = AUDIT_ARTICLES.filter(number => !articles.has(number));
  if (missing.length > 0 || !states) {
    throw new Error(`CONSTITUTION.md sem ${missing.length > 0 ? `os artigos ${missing.join(', ')}` : 'os quatro estados'}`);
  }
  const omitted = [...articles.keys()].filter(number => !AUDIT_ARTICLES.includes(number));
  return [
    '# 🏛️ CONSTITUTION.md — artigos ligados à auditoria',
    `> Ficaram de fora os artigos ${omitted.join(', ')}. Texto completo: \`.usef/CONSTITUTION.md\` no projeto.`,
    ...AUDIT_ARTICLES.map(number => articles.get(number)),
    `### Quatro estados de toda afirmação\n${states[0].trim()}`,
  ].join('\n\n');
}

function catFile(filepath) {
  if (fs.existsSync(filepath)) {
    console.log(fs.readFileSync(filepath, 'utf-8'));
  } else {
    console.log(`[Arquivo não encontrado: ${filepath}]`);
  }
}

function injectSurgicalPlanContext(frameworkRoot, mode) {
  const constitutionPath = path.join(frameworkRoot, 'CONSTITUTION.md');
  const agentsPath = path.join(frameworkRoot, 'framework/AGENT-PROTOCOL.md');
  const workflowPath = path.join(frameworkRoot, `workflows/${mode}/WORKFLOW.md`);

  if (fs.existsSync(constitutionPath)) {
    const rawConst = fs.readFileSync(constitutionPath, 'utf-8');
    const articlesMatch = rawConst.match(/## 2\. Artigos Fundamentais[\s\S]*?(?=### Artigo XIII|$)/);
    if (articlesMatch) {
      console.log('# 🏛️ CONSTITUTION.md — Diretrizes Constitucionais & Estados IV&V\n' + articlesMatch[0].trim());
    } else {
      console.log(rawConst);
    }
    console.log('\n---\n');
  }

  if (fs.existsSync(agentsPath)) {
    const rawAgents = fs.readFileSync(agentsPath, 'utf-8');
    const mission = rawAgents.match(/## 1\. Missão[\s\S]*?(?=## 4\. Protocolo)/);
    const rules = rawAgents.match(/## 6\. Regras de Conduta[\s\S]*?(?=## 7\. Orçamento|$)/);
    let extracted = '# 🤖 Protocolo Mestre de Operação para Agentes de IA (detalha as regras do AGENTS.md)\n';
    if (mission) extracted += '\n' + mission[0].trim();
    if (rules) extracted += '\n\n' + rules[0].trim();
    console.log(extracted);
    console.log('\n---\n');
  }

  if (fs.existsSync(workflowPath)) {
    console.log(fs.readFileSync(workflowPath, 'utf-8'));
  }
}

module.exports = { runContext };
