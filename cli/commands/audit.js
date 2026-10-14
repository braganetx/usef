const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

function runAudit(args) {
  const subcmd = args[0] || 'help';
  const targetDir = args[1] || '.';
  const frameworkRoot = path.resolve(__dirname, '../..');
  const scriptsDir = path.join(frameworkRoot, 'pillars/audit/scripts');

  if (subcmd === 'scan' || subcmd === 'pog') {
    const script = path.join(scriptsDir, 'pog_scanner.py');
    try {
      execSync(`python3 "${script}" "${targetDir}"`, { stdio: 'inherit' });
    } catch (err) {
      process.exit(err.status || 1);
    }
  } else if (subcmd === 'secrets') {
    const script = path.join(scriptsDir, 'secret_leak_scan.sh');
    try {
      execSync(`bash "${script}" "${targetDir}"`, { stdio: 'inherit' });
    } catch (err) {
      process.exit(err.status || 1);
    }
  } else if (subcmd === 'licenses') {
    const script = path.join(scriptsDir, 'license_audit.py');
    try {
      execSync(`python3 "${script}" "${targetDir}"`, { stdio: 'inherit' });
    } catch (err) {
      process.exit(err.status || 1);
    }
  } else if (subcmd === 'coverage') {
    const script = path.join(scriptsDir, 'coverage_report.sh');
    try {
      execSync(`bash "${script}" "${targetDir}"`, { stdio: 'inherit' });
    } catch (err) {
      process.exit(err.status || 1);
    }
  } else if (subcmd === 'test' || subcmd === 'tests') {
    const { runBuildAndTestVerification } = require('../../pillars/audit/scripts/build_test_runner');
    const result = runBuildAndTestVerification(targetDir);
    if (!result.passed && result.status !== 'NOT_VERIFIABLE') {
      process.exit(result.exitCode || 1);
    }
  } else if (subcmd === 'visual' || subcmd === 'ui') {
    const { runVisualAudit } = require('../../pillars/audit/scripts/ui_visual_audit');
    const isScaffold = args.includes('--scaffold');
    const res = runVisualAudit(targetDir, { scaffold: isScaffold });
    if (!res.passed && res.status !== 'NOT_VERIFIABLE') {
      process.exit(res.exitCode || 1);
    }
  } else if (subcmd === 'full') {
    console.log(`\n🔬 [USEF] Executando Auditoria Completa de Due Diligence em: ${targetDir}\n`);
    try {
      console.log('--- ETAPA 1/5: Scan Anti-POG e Anti-Patterns (Commit Freeze SLSA) ---');
      execSync(`python3 "${path.join(scriptsDir, 'pog_scanner.py')}" "${targetDir}" --mode full`, { stdio: 'inherit' });
      console.log('\n--- ETAPA 2/5: Scan de Segredos Vazados ---');
      execSync(`bash "${path.join(scriptsDir, 'secret_leak_scan.sh')}" "${targetDir}"`, { stdio: 'inherit' });
      console.log('\n--- ETAPA 3/5: Auditoria de Licenças OSS ---');
      execSync(`python3 "${path.join(scriptsDir, 'license_audit.py')}" "${targetDir}"`, { stdio: 'inherit' });
      console.log('\n--- ETAPA 4/5: Verificação Real de Build, Lint & Testes (NASA IV&V) ---');
      const { runBuildAndTestVerification } = require('../../pillars/audit/scripts/build_test_runner');
      const testResult = runBuildAndTestVerification(targetDir);
      if (!testResult.passed && testResult.status !== 'NOT_VERIFIABLE') {
        console.error(`\n❌ [BLOQUEIO DE AUDITORIA]: A suíte de testes falhou! Auditoria não aprovada.`);
        process.exit(1);
      }
      console.log('\n--- ETAPA 5/5: Matriz de Rastreabilidade Bidirecional (ISO 29148) ---');
      runRtm(targetDir, args.slice(1));
    } catch (err) {
      process.exit(err.status || 1);
    }
  } else if (subcmd === 'rtm' || subcmd === 'matrix') {
    runRtm(targetDir, args.slice(1));
  } else if (subcmd === 'help' || subcmd === '--help') {
    console.log(`
USEF — Pilar 3: Due Diligence, M&A, Anti-POG & Rastreabilidade
=============================================================
Uso:
  usef audit scan [dir]       Executa o scanner de anti-padrões e POG (com Commit Freeze)
  usef audit secrets [dir]    Verifica segredos, chaves e credenciais expostas
  usef audit licenses [dir]   Inspeciona licenças OSS e riscos de contaminação GPL
  usef audit test [dir]       Executa verificação real de build, lint e testes (NASA IV&V)
  usef audit rtm [dir]        Gera a Matriz de Rastreabilidade (ISO/IEC 29148 & NASA IV&V)
  usef audit full [dir]       Executa a esteira integrada completa de 5 etapas para M&A
`);
  } else {
    console.error(`❌ [USEF] Subcomando de auditoria desconhecido: "${subcmd}". Execute "usef audit help" para ver as opções.`);
    process.exit(1);
  }
}

function runRtm(targetDir, args) {
  const resolvedDir = path.resolve(targetDir || '.');
  const candidatePaths = [
    path.join(resolvedDir, '.engineering/reports/traceability.json'),
    path.join(resolvedDir, '.engineering/traceability.json'),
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

  if (shouldVerify && data && data.requirements) {
    console.log(`\n🔍 [USEF RTM] Executando e validando links de evidência em tempo real...`);
    let currentCommit = 'UNKNOWN';
    try {
      currentCommit = execSync('git rev-parse HEAD', { cwd: resolvedDir, encoding: 'utf-8' }).trim();
    } catch (e) {}

    for (const [id, req] of Object.entries(data.requirements)) {
      let reqHasFailure = false;
      if (req.evidence_links && Array.isArray(req.evidence_links)) {
        for (const ev of req.evidence_links) {
          if (ev.command) {
            try {
              execSync(ev.command, { cwd: resolvedDir, stdio: 'pipe' });
              ev.exit_code = 0;
            } catch (err) {
              ev.exit_code = err.status !== undefined ? err.status : 1;
              reqHasFailure = true;
              hasEvidenceFailure = true;
            }
            ev.commit_sha = currentCommit;
            ev.timestamp = new Date().toISOString();
          }
        }
      }

      // Regra de Ouro IV&V: Se qualquer evidência falha, rebaixa o requisito para GAP
      if (reqHasFailure) {
        req.confidence = 'GAP';
        req.status = 'TESTED';
        console.warn(`  ❌ [RTM GATE]: Requisito ${id} reprovado! Evidência com exit_code !== 0. Rebaixado para status: TESTED, confidence: GAP.`);
      } else if (req.evidence_links && req.evidence_links.length > 0) {
        req.confidence = 'CONFIRMED';
        req.status = 'VERIFIED';
      }
    }
    if (traceFilePath) {
      fs.writeFileSync(traceFilePath, JSON.stringify(data, null, 2), 'utf-8');
      console.log(`   ✅ Matriz atualizada com exit codes e commit SHA reais em: ${traceFilePath}`);
    }
  }

  const reqsMap = {};
  if (data) {
    const rawReqs = data.requirements || data;
    for (const [key, val] of Object.entries(rawReqs)) {
      if (key.startsWith('REQ-')) {
        reqsMap[key] = val;
      }
    }
  } else {
    const reqsDir = path.join(resolvedDir, '.engineering/requirements');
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
    console.log(`   Crie '.engineering/reports/traceability.json' conforme o schema oficial:`);
    console.log(`   https://usef.engineering/schemas/traceability.schema.json\n`);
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
    
    const specs = (r.specifications || []).map(s => `\`${s.split('/').pop()}\``).join(', ') || 'N/A';
    const code = (r.code_files || []).map(c => `\`${c.split('/').pop()}\``).join(', ') || 'N/A';
    const tests = [
      ...(r.tests || []).map(t => `\`${t.split('/').pop()}\``),
      ...(r.e2e || []).map(e => `\`${e.split('/').pop()}\``)
    ].join(', ') || 'N/A';

    const confBadge = r.confidence === 'CONFIRMED' ? '🟢 CONFIRMED' :
                      r.confidence === 'GAP' ? '🔴 GAP' :
                      r.confidence === 'NOT_VERIFIABLE' ? '⚪ NOT_VERIFIABLE' : '🟡 INFERRED';

    const statusBadge = r.status === 'VERIFIED' || r.status === 'APPROVED' || r.status === 'RELEASED' ? `✅ ${r.status}` :
                        r.status === 'TESTED' ? `🧪 ${r.status}` :
                        r.status === 'IMPLEMENTED' ? `🔨 ${r.status}` : `📝 ${r.status}`;

    const evCount = r.evidence_count !== undefined ? r.evidence_count : (r.tests || []).length;

    md += `| **${id}** | ${title} | ${domainArq} | ${specs} | ${code} | ${tests} | ${confBadge} | ${statusBadge} | ${evCount} |\n`;
  }

  // Construção da Rastreabilidade Reversa (Código / Teste / Spec -> REQs)
  const reverseMap = {};
  for (const [id, r] of Object.entries(reqsMap)) {
    const files = [
      ...(r.code_files || []),
      ...(r.tests || []),
      ...(r.specifications || [])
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
    const reportsDir = path.join(resolvedDir, '.engineering/reports');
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

  if (shouldVerify && hasEvidenceFailure) {
    console.error(`\n❌ [BLOQUEIO RTM]: Uma ou mais evidências executáveis falharam! Matriz contém requisitos em GAP.`);
    process.exit(1);
  }
}

module.exports = { runAudit, runRtm };

