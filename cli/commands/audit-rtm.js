const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const { getUsefDir } = require('../utils/paths');

const TEST_RUNNER = path.resolve(__dirname, '../../tools/usef_tests.py');
const SAFE_ARG = /^[\w@%+=:,./-]+$/;
const NODE_FLAG = /^--test(-(reporter=(spec|tap|dot)|concurrency=\d+|only))?$/;
const PY_FLAG = /^(-q|-v|-x|--tb=(short|line|no))$/;
const NODE_PASS = /^(?:#|ℹ) pass (\d+)/gm;
const NODE_EMPTY_FILE = /^(?:✔ \S+\.(?:[cm]?[jt]sx?) \([\d.]+ms\)|ok \d+ - \S+\.(?:[cm]?[jt]sx?))$/gm;
const OTHER_TESTS_RAN = /(?:\b[1-9]\d* (?:passed|passing|pass)\b|^ok\s+\S+\s+[\d.]+s)/m;

function hasExecutedTests(output) {
  const clean = String(output).replace(/\x1b\[[0-9;]*m/g, '');
  if (OTHER_TESTS_RAN.test(clean)) return true;
  const unitMatch = clean.match(/^Ran (\d+) tests? in /m);
  if (unitMatch) {
    const ran = Number(unitMatch[1]);
    const skipMatch = clean.match(/\(skipped=(\d+)\)/);
    const skipped = skipMatch ? Number(skipMatch[1]) : 0;
    if (ran - skipped > 0) return true;
  }
  const passes = [...clean.matchAll(NODE_PASS)].reduce((sum, m) => sum + Number(m[1]), 0);
  const emptyFiles = [...clean.matchAll(NODE_EMPTY_FILE)].length;
  return passes - emptyFiles > 0;
}

function insideProject(root, rel) {
  const full = path.resolve(root, rel);
  return full.startsWith(root + path.sep) && fs.existsSync(full);
}

/**
 * O JSON da matriz é dado, não código: só executores de teste conhecidos, sem shell e
 * apenas sobre arquivos do projeto. Devolve null quando o comando não é permitido.
 */
function parseEvidenceCommand(command, root, isTest) {
  const words = String(command).trim().split(/\s+/);
  if (!words.every(w => SAFE_ARG.test(w))) return null;
  const [cmd, ...args] = words;
  const flags = args.filter(a => a.startsWith('-'));
  const targets = args.filter(a => !a.startsWith('-'));
  const filesOk = list => list.length > 0 && list.every(f => insideProject(root, f));

  if (cmd === 'node') {
    return flags.includes('--test') && flags.every(f => NODE_FLAG.test(f)) && filesOk(targets) ? words : null;
  }
  if (cmd === 'pytest') return flags.every(f => PY_FLAG.test(f)) && filesOk(targets) ? words : null;
  if (cmd === 'python3' || cmd === 'python') {
    if (args[0] === '-m' && ['unittest', 'pytest'].includes(args[1])) {
      return flags.slice(1).every(f => PY_FLAG.test(f)) && filesOk(targets.slice(1)) ? words : null;
    }
    return !isTest && args.length === 1 && args[0].endsWith('.py') && filesOk(args) ? words : null;
  }
  if (['npm', 'pnpm', 'yarn', 'bun'].includes(cmd)) {
    const script = args[0] === 'run' ? args[1] : args[0];
    const count = args[0] === 'run' ? 2 : 1;
    return args.length === count && /^test(:[\w:.-]+)?$/.test(script) ? words : null;
  }
  if (cmd === 'cargo' || cmd === 'go') return args[0] === 'test' && flags.length === 0 ? words : null;
  return null;
}

/** Executa uma evidência; devolve o motivo da reprovação ou null. */
function verifyEvidence(ev, root) {
  const isTest = ev.type === 'test';
  if (ev.path && !insideProject(root, ev.path)) return `arquivo de evidência inexistente: ${ev.path}`;
  if (!ev.command) return isTest ? 'evidência de teste sem comando' : (ev.path ? null : 'evidência sem arquivo nem comando');
  const words = parseEvidenceCommand(ev.command, root, isTest);
  if (!words) return `comando não permitido ou com arquivo inexistente: ${ev.command}`;
  if (isTest && ev.path && !['npm', 'pnpm', 'yarn', 'bun', 'cargo', 'go'].includes(words[0]) && !words.includes(ev.path)) {
    return `o comando não executa ${ev.path}`;
  }
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  // Script de package.json passa pelo mesmo executor do gate, que recusa `|| true` e suíte de fachada.
  const isScript = ['npm', 'pnpm', 'yarn'].includes(words[0]) || (words[0] === 'bun' && words[1] === 'run');
  const [cmd, args] = isScript
    ? ['python3', [TEST_RUNNER, root, '--script', words[0], words[words.length - 1]]]
    : [words[0], words.slice(1)];
  const res = spawnSync(cmd, args, { cwd: root, encoding: 'utf-8', env });
  ev.exit_code = res.status ?? 1;
  if (ev.exit_code !== 0) return `exit ${ev.exit_code}: ${ev.command}`;
  if (isTest && !isScript && !hasExecutedTests(`${res.stdout}\n${res.stderr}`)) return `nenhum teste executado: ${ev.command}`;
  return null;
}

function verifyRequirement(req, root, commit) {
  const problems = [...(req.tests || []), ...(req.code_files || [])]
    .filter(f => !insideProject(root, f))
    .map(f => `arquivo inexistente: ${f}`);
  const links = req.evidence_links || [];
  for (const ev of links) {
    if (ev.command) ev.exit_code = 126; // 126 = não executado; trocado pelo código real se rodar
    const problem = verifyEvidence(ev, root);
    if (problem) problems.push(problem);
    ev.commit_sha = commit;
    ev.timestamp = new Date().toISOString();
  }
  const planned = links.length === 0 && ['INFERRED', 'NOT_VERIFIABLE'].includes(req.confidence);
  if (!planned && (!Array.isArray(req.tests) || req.tests.length === 0)) problems.push('nenhum arquivo de teste ligado ao requisito');
  if (links.length === 0 && !planned) problems.push('nenhuma evidência ligada ao requisito');
  if (links.length > 0 && !links.some(ev => ev.type === 'test')) problems.push('nenhum teste entre as evidências do requisito');
  if (problems.length === 0 && !planned) {
    req.confidence = 'CONFIRMED';
    req.status = 'VERIFIED';
  } else if (problems.length > 0) {
    req.confidence = 'GAP';
    req.status = links.length ? 'TESTED' : 'IMPLEMENTED';
  }
  return problems;
}

function runRtm(targetDir, args) {
  const resolvedDir = path.resolve(targetDir || '.');
  const candidatePaths = [
    path.join(resolvedDir, '.usef/reports/traceability.json'),
    path.join(resolvedDir, '.usef/traceability.json'),
    path.join(resolvedDir, 'traceability.json')
  ];

  let traceFilePath = candidatePaths.find(p => fs.existsSync(p));
  let data = null;

  if (traceFilePath) {
    try {
      const raw = fs.readFileSync(traceFilePath, 'utf8');
      data = JSON.parse(raw);
    } catch (e) {
      console.error(`❌ [USEF] Erro ao processar JSON de rastreabilidade (${traceFilePath}): ${e.message}`);
      process.exit(1);
    }
  }

  const shouldVerify = args.includes('--verify') || args.includes('-v');
  let hasEvidenceFailure = false;
  const unverified = [];

  if (shouldVerify && data && data.requirements) {
    console.log(`\n🔍 [USEF RTM] Executando e validando links de evidência em tempo real...`);
    const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: resolvedDir, encoding: 'utf-8' });
    const currentCommit = head.status === 0 ? head.stdout.trim() : 'UNKNOWN';

    for (const [id, req] of Object.entries(data.requirements)) {
      const problems = verifyRequirement(req, resolvedDir, currentCommit);
      if (problems.length > 0) {
        hasEvidenceFailure = true;
        console.warn(`  ❌ [RTM GATE]: ${id} rebaixado para GAP:`);
        problems.forEach(p => console.warn(`     - ${p}`));
      } else if (req.confidence !== 'CONFIRMED') {
        unverified.push(id);
        console.warn(`  ⚠️  [RTM GATE]: ${id} sem evidência: continua ${req.confidence}`);
      }
    }
    if (data.meta) data.meta.overall_confidence = hasEvidenceFailure ? 'GAP'
      : (unverified.length > 0 || Object.keys(data.requirements).length === 0 ? 'NOT_VERIFIABLE' : 'CONFIRMED');
    if (traceFilePath) {
      fs.writeFileSync(traceFilePath, JSON.stringify(data, null, 2), 'utf-8');
      console.log(`   ✅ Matriz atualizada com exit codes e commit SHA reais em: ${traceFilePath}`);
    }
  }

  const reqsMap = {};
  if (data) {
    const rawReqs = data.requirements || data;
    for (const [key, val] of Object.entries(rawReqs)) {
      const reqKey = key.startsWith('REQ-')
        ? key
        : (val && typeof val.req_id === 'string' ? val.req_id : '');
      if (reqKey.startsWith('REQ-')) {
        reqsMap[reqKey] = val;
      }
    }
  } else {
    const reqsDir = path.join(resolvedDir, '.usef/requirements');
    if (fs.existsSync(reqsDir)) {
      const files = fs.readdirSync(reqsDir).filter(f => f.endsWith('.md'));
      for (const f of files) {
        const content = fs.readFileSync(path.join(reqsDir, f), 'utf8');
        const idMatch = f.match(/REQ-\d+/i) || content.match(/REQ-\d+/i);
        const id = idMatch ? idMatch[0].toUpperCase() : f.replace('.md', '');
        const titleMatch = content.match(/^#\s+(.+)$/m);
        reqsMap[id] = {
          title: titleMatch ? titleMatch[1].trim() : f,
          domain: 'N/A',
          architecture: 'N/A',
          specifications: [],
          tasks: [],
          code_files: [],
          tests: [],
          confidence: 'INFERRED',
          status: 'PLANNED',
          evidence_count: 0
        };
      }
    }
  }

  if (Object.keys(reqsMap).length === 0) {
    console.log(`\n⚠️  [USEF RTM] Nenhum requisito ou arquivo de rastreabilidade encontrado em: ${resolvedDir}`);
    console.log(`   Crie '.usef/reports/traceability.json' conforme o schema oficial:`);
    console.log(`   https://usef.usef/schemas/traceability.schema.json\n`);
    if (shouldVerify) process.exit(1);
    return;
  }

  let confirmed = 0, inferred = 0, gaps = 0, notVerifiable = 0;
  let verified = 0, implemented = 0, planned = 0, tested = 0;

  for (const r of Object.values(reqsMap)) {
    const conf = (r.confidence || 'INFERRED').toUpperCase();
    if (conf === 'CONFIRMED') confirmed++;
    else if (conf === 'GAP') gaps++;
    else if (conf === 'NOT_VERIFIABLE') notVerifiable++;
    else inferred++;

    const st = (r.status || 'PLANNED').toUpperCase();
    if (st === 'VERIFIED' || st === 'APPROVED' || st === 'RELEASED') verified++;
    else if (st === 'TESTED') tested++;
    else if (st === 'IMPLEMENTED') implemented++;
    else planned++;
  }

  const total = Object.keys(reqsMap).length;
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  let md = `# 📋 Matriz de Rastreabilidade de Requisitos (RTM)
> **Normas de Referência:** ISO/IEC/IEEE 29148:2018 (Requirements Engineering) & NASA IV&V Facility  
> **Modelo de Garantia:** Rastreabilidade Bidirecional Contínua com Evidências Auditáveis

---

## 📊 Sumário de Execução
* **Projeto:** \`${resolvedDir}\`
* **Data da Extração:** \`${now}\`
* **Total de Requisitos:** \`${total}\`
* **Confiabilidade Epistêmica:** 🟢 **${confirmed} CONFIRMED** | 🟡 **${inferred} INFERRED** | 🔴 **${gaps} GAP** | ⚪ **${notVerifiable} NOT_VERIFIABLE**
* **Status do Ciclo de Vida:** 🚀 **${verified} VERIFIED/APPROVED** | 🧪 **${tested} TESTED** | 🔨 **${implemented} IMPLEMENTED** | 📝 **${planned} PLANNED**

---

## 🔗 Matriz Bidirecional (Requisito ➔ Especificação ➔ Código ➔ Teste ➔ Evidência)

| ID Requisito | Título / Escopo | Domínio & Arq | BDD / SPEC | Código Fonte | Testes / E2E | Confiança | Status | Evidências |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
`;

  for (const [id, r] of Object.entries(reqsMap)) {
    const title = r.title || 'Requisito de Sistema';
    const domainArq = [
      r.domain ? r.domain.split('/').pop().split('#').pop() : '',
      r.architecture ? r.architecture.split('/').pop() : ''
    ].filter(Boolean).join(' / ') || 'N/A';
    
    const specList = r.specifications || (r.spec_file ? [r.spec_file] : []);
    const codeList = r.code_files || r.code_references || [];
    const testList = [
      ...(r.tests || []),
      ...(r.e2e || []).map(ref => ref.split('#')[0]),
      ...(r.evidence_links || []).map(e => e.path).filter(Boolean)
    ];

    const specs = specList.map(s => `\`${s.split('/').pop()}\``).join(', ') || 'N/A';
    const code = codeList.map(c => `\`${c.split('/').pop()}\``).join(', ') || 'N/A';
    const tests = Array.from(new Set(testList)).map(t => `\`${t.split('/').pop()}\``).join(', ') || 'N/A';

    const confBadge = r.confidence === 'CONFIRMED' ? '🟢 CONFIRMED' :
                      r.confidence === 'GAP' ? '🔴 GAP' :
                      r.confidence === 'NOT_VERIFIABLE' ? '⚪ NOT_VERIFIABLE' : '🟡 INFERRED';

    const statusBadge = r.status === 'VERIFIED' || r.status === 'APPROVED' || r.status === 'RELEASED' ? `✅ ${r.status}` :
                        r.status === 'TESTED' ? `🧪 ${r.status}` :
                        r.status === 'IMPLEMENTED' ? `🔨 ${r.status}` : `📝 ${r.status}`;

    const evCount = r.evidence_count !== undefined
      ? r.evidence_count
      : (r.evidence_links ? r.evidence_links.length : (r.tests || []).length);

    md += `| **${id}** | ${title} | ${domainArq} | ${specs} | ${code} | ${tests} | ${confBadge} | ${statusBadge} | ${evCount} |\n`;
  }

  // Construção da Rastreabilidade Reversa (Código / Teste / Spec -> REQs)
  const reverseMap = {};
  for (const [id, r] of Object.entries(reqsMap)) {
    const files = [
      ...(r.code_files || r.code_references || []),
      ...(r.tests || []),
      ...(r.evidence_links || []).map(e => e.path).filter(Boolean),
      ...(r.specifications || (r.spec_file ? [r.spec_file] : []))
    ];
    for (const f of files) {
      if (!reverseMap[f]) reverseMap[f] = [];
      if (!reverseMap[f].includes(id)) reverseMap[f].push(id);
    }
  }

  md += `\n---\n\n## 🔄 Rastreabilidade Reversa (Código & Testes ➔ Requisitos)\n\n`;
  md += `| Arquivo / Artefato | Tipo | Requisitos Atendidos |\n`;
  md += `| :--- | :---: | :--- |\n`;
  for (const [file, reqs] of Object.entries(reverseMap)) {
    const type = file.endsWith('.feature') ? 'Especificação BDD' :
                 file.includes('test') ? 'Teste Automatizado' : 'Código Fonte';
    md += `| \`${file}\` | ${type} | ${reqs.map(q => `**${q}**`).join(', ')} |\n`;
  }

  md += `\n---\n*Gerado automaticamente via USEF CLI (ISO/IEC/IEEE 29148 RTM Engine)*\n`;

  console.log(md);

  const outArgIdx = args.indexOf('--output');
  let targetReportPath = outArgIdx !== -1 ? args[outArgIdx + 1] : null;

  if (!targetReportPath) {
    const usefBase = getUsefDir(resolvedDir);
    const reportsDir = path.join(usefBase, 'reports');
    if (fs.existsSync(reportsDir)) {
      targetReportPath = path.join(reportsDir, 'RTM_MATRIX.md');
    }
  }

  if (targetReportPath) {
    try {
      fs.mkdirSync(path.dirname(targetReportPath), { recursive: true });
      fs.writeFileSync(targetReportPath, md, 'utf8');
      console.log(`\n💾 [USEF] Matriz RTM exportada com sucesso em: ${targetReportPath}`);
    } catch (e) {
      console.error(`⚠️  Não foi possível salvar o arquivo RTM: ${e.message}`);
    }
  }

  if (shouldVerify && (hasEvidenceFailure || !data || !data.requirements)) {
    console.error(`\n❌ [BLOQUEIO RTM]: Uma ou mais evidências executáveis falharam! Matriz contém requisitos em GAP.`);
    process.exit(1);
  }
  if (unverified.length > 0) {
    console.error(`\n❌ [BLOQUEIO RTM]: NOT_VERIFIABLE — requisitos sem evidência: ${unverified.join(', ')}`);
    process.exit(2);
  }
}

module.exports = { runRtm };
