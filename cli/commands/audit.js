const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const { getUsefDir } = require('../utils/paths');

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
  } else if (subcmd === 'deps' || subcmd === 'dependencies') {
    runDepsCheck(targetDir);
  } else if (subcmd === 'sbom') {
    runSbomGenerator(targetDir);
  } else if (subcmd === 'orphan' || subcmd === 'orphans' || subcmd === 'dead-code') {
    runOrphanCheck(targetDir, args.slice(1));
  } else if (subcmd === 'infra' || subcmd === 'resilience' || subcmd === 'devops') {
    const res = runInfraCheck(targetDir);
    if (!res.passed && process.env.USEF_STRICT === '1') {
      process.exit(1);
    }
  } else if (subcmd === 'full') {
    console.log(`\n🔬 [USEF] Executando Auditoria Completa de Due Diligence em: ${targetDir}\n`);
    try {
      console.log('--- ETAPA 1/8: Scan Anti-POG e Anti-Patterns (Commit Freeze SLSA) ---');
      execSync(`python3 "${path.join(scriptsDir, 'pog_scanner.py')}" "${targetDir}" --mode full`, { stdio: 'inherit' });
      console.log('\n--- ETAPA 2/8: Scan de Segredos Vazados ---');
      execSync(`bash "${path.join(scriptsDir, 'secret_leak_scan.sh')}" "${targetDir}"`, { stdio: 'inherit' });
      console.log('\n--- ETAPA 3/8: Auditoria de Licenças OSS ---');
      execSync(`python3 "${path.join(scriptsDir, 'license_audit.py')}" "${targetDir}"`, { stdio: 'inherit' });
      console.log('\n--- ETAPA 4/8: Verificação Real de Build, Lint & Testes (NASA IV&V) ---');
      const { runBuildAndTestVerification } = require('../../pillars/audit/scripts/build_test_runner');
      const testResult = runBuildAndTestVerification(targetDir);
      if (!testResult.passed && testResult.status !== 'NOT_VERIFIABLE') {
        console.error(`\n❌ [BLOQUEIO DE AUDITORIA]: A suíte de testes falhou! Auditoria não aprovada.`);
        process.exit(1);
      }
      console.log('\n--- ETAPA 5/8: Anti-Slopsquatting & Validação de Dependências (NIST SP 800-218A) ---');
      runDepsCheck(targetDir);
      console.log('\n--- ETAPA 6/8: Matriz de Rastreabilidade Bidirecional (ISO 29148) ---');
      runRtm(targetDir, args.slice(1));
      console.log('\n--- ETAPA 7/8: Checagem de Código Órfão e Dead Code (DO-178C Nível A) ---');
      runOrphanCheck(targetDir, args.slice(1));
      console.log('\n--- ETAPA 8/8: Resiliência de Infraestrutura & Zero-OOM (USEF Art. XX) ---');
      runInfraCheck(targetDir);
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
  usef audit deps [dir]       Anti-Slopsquatting: valida dependências vs lockfile (NIST SP 800-218A)
  usef audit sbom [dir]       Gera Software Bill of Materials em .usef/reports/sbom.json (CycloneDX)
  usef audit orphan [dir]     Checagem de Código Órfão: rastreabilidade RTM vs código (DO-178C Nível A)
  usef audit infra [dir]      Resiliência de Infraestrutura, Quotas de cgroups e Zero-OOM (USEF Art. XX)
  usef audit rtm [dir]        Gera a Matriz de Rastreabilidade (ISO/IEC 29148 & NASA IV&V)
  usef audit full [dir]       Executa a esteira integrada completa de 8 etapas para M&A
`);
  } else {
    console.error(`❌ [USEF] Subcomando de auditoria desconhecido: "${subcmd}". Execute "usef audit help" para ver as opções.`);
    process.exit(1);
  }
}

function runRtm(targetDir, args) {
  const resolvedDir = path.resolve(targetDir || '.');
  const candidatePaths = [
    path.join(resolvedDir, '.usef/reports/traceability.json'),
    path.join(resolvedDir, '.usef/traceability.json'),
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
    const reqsDir = fs.existsSync(path.join(resolvedDir, '.usef/requirements'))
      ? path.join(resolvedDir, '.usef/requirements')
      : path.join(resolvedDir, '.usef/requirements');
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

  if (shouldVerify && hasEvidenceFailure) {
    console.error(`\n❌ [BLOQUEIO RTM]: Uma ou mais evidências executáveis falharam! Matriz contém requisitos em GAP.`);
    process.exit(1);
  }
}

/**
 * runDepsCheck — Anti-Slopsquatting & Dependency Validation
 * NIST SP 800-218A / SLSA Level 3 compliance
 *
 * Verifica se as dependências declaradas em package.json / requirements.txt
 * estão presentes no lockfile hermético correspondente.
 */
function runDepsCheck(targetDir) {
  const resolvedDir = path.resolve(targetDir || '.');
  console.log(`\n🔍 [USEF Audit — Deps] Anti-Slopsquatting Scanner em: ${resolvedDir}`);
  console.log('   Norma: NIST SP 800-218A (SSDF for AI/LLM) + SLSA Level 3\n');

  let hasIssues = false;

  // ── Node.js / npm ──────────────────────────────────────────────────────────
  const pkgJsonPath = path.join(resolvedDir, 'package.json');
  const lockfilePath = path.join(resolvedDir, 'package-lock.json');
  const yarnLockPath = path.join(resolvedDir, 'yarn.lock');

  if (fs.existsSync(pkgJsonPath)) {
    let pkgJson;
    try {
      pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf-8'));
    } catch (e) {
      console.error(`  ❌ Erro ao parsear package.json: ${e.message}`);
      process.exit(1);
    }

    const allDeps = {
      ...((pkgJson.dependencies) || {}),
      ...((pkgJson.devDependencies) || {}),
    };

    const depNames = Object.keys(allDeps);

    if (depNames.length > 0) {
      console.log(`  📦 Node.js: ${depNames.length} dependências encontradas em package.json`);

      // Verifica lockfile
      if (fs.existsSync(lockfilePath)) {
        const lockContent = fs.readFileSync(lockfilePath, 'utf-8');
        const missing = depNames.filter(dep => !lockContent.includes(`"${dep}"`));
        if (missing.length > 0) {
          console.error(`  ❌ [SLOPSQUATTING RISK] Dependências ausentes no package-lock.json:`);
          missing.forEach(dep => console.error(`     ⚠️  ${dep} (${allDeps[dep]})`));
          console.error(`  💡 Execute 'npm ci' para garantir lockfile hermético.`);
          hasIssues = true;
        } else {
          console.log(`  ✅ Todas as ${depNames.length} dependências validadas no package-lock.json`);
        }
      } else if (fs.existsSync(yarnLockPath)) {
        const yarnContent = fs.readFileSync(yarnLockPath, 'utf-8');
        const missing = depNames.filter(dep => !yarnContent.includes(`"${dep}@`));
        if (missing.length > 0) {
          console.error(`  ❌ [SLOPSQUATTING RISK] Dependências ausentes no yarn.lock:`);
          missing.forEach(dep => console.error(`     ⚠️  ${dep}`));
          hasIssues = true;
        } else {
          console.log(`  ✅ Todas as ${depNames.length} dependências validadas no yarn.lock`);
        }
      } else {
        console.warn(`  ⚠️  [GAP] Nenhum lockfile encontrado (package-lock.json ou yarn.lock).`);
        console.warn(`  💡 Execute 'npm install' para gerar o lockfile hermético.`);
        hasIssues = true;
      }
    }
  }

  // ── Python / pip ──────────────────────────────────────────────────────────
  const requirementsTxt = path.join(resolvedDir, 'requirements.txt');
  const poetryLock = path.join(resolvedDir, 'poetry.lock');

  if (fs.existsSync(requirementsTxt)) {
    const reqLines = fs.readFileSync(requirementsTxt, 'utf-8')
      .split('\n')
      .map(l => l.trim())
      .filter(l => l && !l.startsWith('#'));

    const pyDeps = reqLines.map(l => l.split('==')[0].split('>=')[0].split('<=')[0].trim().toLowerCase());
    console.log(`\n  🐍 Python: ${pyDeps.length} dependências encontradas em requirements.txt`);

    if (fs.existsSync(poetryLock)) {
      const poetryContent = fs.readFileSync(poetryLock, 'utf-8').toLowerCase();
      const missing = pyDeps.filter(dep => !poetryContent.includes(`name = "${dep}"`));
      if (missing.length > 0) {
        console.error(`  ❌ [SLOPSQUATTING RISK] Dependências ausentes no poetry.lock:`);
        missing.forEach(dep => console.error(`     ⚠️  ${dep}`));
        hasIssues = true;
      } else {
        console.log(`  ✅ Todas as ${pyDeps.length} dependências validadas no poetry.lock`);
      }
    } else {
      console.warn(`  ⚠️  [GAP] poetry.lock não encontrado. Recomenda-se usar Poetry para lockfile hermético.`);
    }
  }

  if (!fs.existsSync(pkgJsonPath) && !fs.existsSync(requirementsTxt)) {
    console.log(`  ℹ️  Nenhum manifesto de dependências encontrado (package.json / requirements.txt).`);
    console.log(`   Para Go, Rust, Java, etc., verifique go.sum, Cargo.lock, pom.xml manualmente.\n`);
    return;
  }

  if (hasIssues) {
    console.error(`\n❌ [USEF Audit Deps] REPROVADO — Riscos de Slopsquatting detectados!`);
    console.error(`   Resolva os itens acima antes de fazer commit.`);
    process.exit(1);
  } else {
    console.log(`\n✅ [USEF Audit Deps] APROVADO — Nenhum risco de Slopsquatting detectado.\n`);
  }
}

/**
 * runSbomGenerator — Software Bill of Materials (CycloneDX-compatible JSON)
 * SLSA Level 3/4 + NIST SP 800-218 compliance
 *
 * Gera um SBOM básico em formato CycloneDX JSON a partir de package.json / requirements.txt.
 * Para SBOM completo em produção, use: https://github.com/CycloneDX/cyclonedx-npm
 */
function runSbomGenerator(targetDir) {
  const resolvedDir = path.resolve(targetDir || '.');
  const usefBase = getUsefDir(resolvedDir);
  const reportsDir = path.join(usefBase, 'reports');
  const sbomPath = path.join(reportsDir, 'sbom.json');

  console.log(`\n📋 [USEF Audit — SBOM] Gerando Software Bill of Materials em: ${sbomPath}`);
  console.log('   Formato: CycloneDX JSON v1.4 (SLSA Level 3/4 + NIST SP 800-218)\n');

  const components = [];
  const timestamp = new Date().toISOString();
  let serialNumber = `urn:uuid:${Date.now()}-usef-sbom`;

  // ── Node.js ────────────────────────────────────────────────────────────────
  const pkgJsonPath = path.join(resolvedDir, 'package.json');
  if (fs.existsSync(pkgJsonPath)) {
    let pkgJson;
    try {
      pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf-8'));
    } catch (e) {
      console.error(`  ❌ Erro ao parsear package.json: ${e.message}`);
    }

    if (pkgJson) {
      const allDeps = {
        ...(pkgJson.dependencies || {}),
        ...(pkgJson.devDependencies || {}),
      };

      for (const [name, version] of Object.entries(allDeps)) {
        components.push({
          type: 'library',
          bom_ref: `npm:${name}:${version}`,
          name,
          version: version.replace(/[\^~>=<]/g, ''),
          purl: `pkg:npm/${name}@${version.replace(/[\^~>=<]/g, '')}`,
          scope: pkgJson.dependencies?.[name] ? 'required' : 'optional',
          licenses: [],
          description: `npm package — ${name}`,
        });
      }
      console.log(`  📦 Node.js: ${components.length} componentes mapeados de package.json`);
    }
  }

  // ── Python ─────────────────────────────────────────────────────────────────
  const requirementsTxt = path.join(resolvedDir, 'requirements.txt');
  const pyStartIdx = components.length;
  if (fs.existsSync(requirementsTxt)) {
    const reqLines = fs.readFileSync(requirementsTxt, 'utf-8')
      .split('\n')
      .map(l => l.trim())
      .filter(l => l && !l.startsWith('#'));

    for (const line of reqLines) {
      const [name, version] = line.split('==');
      const cleanName = name.split('>=')[0].split('<=')[0].trim();
      const cleanVersion = version ? version.trim() : 'latest';
      components.push({
        type: 'library',
        bom_ref: `pypi:${cleanName}:${cleanVersion}`,
        name: cleanName,
        version: cleanVersion,
        purl: `pkg:pypi/${cleanName.toLowerCase()}@${cleanVersion}`,
        scope: 'required',
        licenses: [],
        description: `PyPI package — ${cleanName}`,
      });
    }
    if (components.length > pyStartIdx) {
      console.log(`  🐍 Python: ${components.length - pyStartIdx} componentes mapeados de requirements.txt`);
    }
  }

  // ── Gerar SBOM CycloneDX JSON ──────────────────────────────────────────────
  const projectName = path.basename(resolvedDir);
  const sbom = {
    bomFormat: 'CycloneDX',
    specVersion: '1.4',
    serialNumber,
    version: 1,
    metadata: {
      timestamp,
      tools: [
        {
          vendor: 'USEF',
          name: 'usef-audit-sbom',
          version: '2.1.0',
        }
      ],
      component: {
        type: 'application',
        name: projectName,
        version: '1.0.0',
      },
      properties: [
        { name: 'usef:generated-by', value: 'usef audit sbom' },
        { name: 'usef:compliance', value: 'SLSA Level 3/4 + NIST SP 800-218 + DO-178C' },
        { name: 'usef:target-dir', value: resolvedDir },
      ]
    },
    components,
  };

  try {
    fs.mkdirSync(reportsDir, { recursive: true });
    fs.writeFileSync(sbomPath, JSON.stringify(sbom, null, 2), 'utf-8');
    console.log(`\n✅ [USEF Audit SBOM] SBOM gerado com sucesso!`);
    console.log(`   📄 Arquivo: ${sbomPath}`);
    console.log(`   📦 Total de componentes: ${components.length}`);
    console.log(`   🕐 Timestamp: ${timestamp}`);
    console.log(`\n💡 Para SBOM completo com hashes SHA-256, use:`);
    console.log(`   npx @cyclonedx/cyclonedx-npm --output-file ${sbomPath}`);
    console.log(`   pip install cyclonedx-bom && cyclonedx-bom -o ${sbomPath}\n`);
  } catch (e) {
    console.error(`❌ Erro ao salvar SBOM: ${e.message}`);
    process.exit(1);
  }
}

/**
 * runOrphanCheck — Verificação de Código Órfão (DO-178C Nível A / NASA IV&V)
 *
 * Mapeia todos os arquivos de código-fonte de implementação e compara contra
 * os artefatos registrados na Matriz de Rastreabilidade (RTM) em .usef/reports/traceability.json.
 *
 * Qualquer arquivo de código que não rastreia até um Requisito (REQ-XXX) ou
 * especificação BDD formal é classificado como CÓDIGO ÓRFÃO / CÓDIGO MORTO / UNTRUSTED CODE,
 * violando o Artigo VIII e Artigo XVIII da Constituição USEF.
 */
function runOrphanCheck(targetDir, args = []) {
  const resolvedDir = path.resolve(targetDir || '.');
  const strictMode = args.includes('--strict') || args.includes('--fail');
  const jsonOutput = args.includes('--json');

  console.log(`\n✈️  [USEF Audit — DO-178C] Verificação de Código Órfão e Dead Code em: ${resolvedDir}`);
  console.log('   Padrão: DO-178C Nível A / NASA IV&V (Rastreabilidade Bidirecional Estrita)\n');

  // 1. Carregar RTM (traceability.json) ou Requirements
  const candidatePaths = [
    path.join(resolvedDir, '.usef/reports/traceability.json'),
    path.join(resolvedDir, '.usef/traceability.json'),
    path.join(resolvedDir, 'traceability.json'),
  ];
  const traceFilePath = candidatePaths.find(p => fs.existsSync(p));

  const mappedFiles = new Set();
  const reqMappings = {};

  if (traceFilePath) {
    try {
      const data = JSON.parse(fs.readFileSync(traceFilePath, 'utf-8'));
      const reqs = data.requirements || data;
      for (const [reqId, req] of Object.entries(reqs)) {
        if (!reqId.startsWith('REQ-')) continue;
        const files = [
          ...(req.code_files || []),
          ...(req.tests || []),
          ...(req.specifications || []),
          ...((req.evidence_links || []).map(e => e.path).filter(Boolean)),
        ];
        for (const f of files) {
          const norm = path.normalize(f).replace(/^\.\//, '');
          mappedFiles.add(norm);
          if (!reqMappings[norm]) reqMappings[norm] = [];
          reqMappings[norm].push(reqId);
        }
      }
    } catch (e) {
      console.warn(`  ⚠️  Erro ao ler ${traceFilePath}: ${e.message}`);
    }
  }

  // Se não encontrou no json, tenta varrer .usef/requirements/*.md
  const reqDir = path.join(resolvedDir, '.usef/requirements');
  if (fs.existsSync(reqDir)) {
    const mdFiles = fs.readdirSync(reqDir).filter(f => f.endsWith('.md'));
    for (const f of mdFiles) {
      const content = fs.readFileSync(path.join(reqDir, f), 'utf-8');
      const matches = content.match(/`([a-zA-Z0-9_\-./]+\.[a-zA-Z0-9]+)`/g) || [];
      for (const m of matches) {
        const clean = m.replace(/`/g, '').replace(/^\.\//, '');
        if (clean.includes('/') && fs.existsSync(path.join(resolvedDir, clean))) {
          mappedFiles.add(path.normalize(clean));
        }
      }
    }
  }

  // 2. Extensões de código monitoradas
  const codeExtensions = new Set([
    '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx',
    '.py', '.go', '.rs', '.java', '.c', '.cpp', '.h', '.hpp',
    '.cs', '.php', '.rb', '.sh'
  ]);

  // Diretórios ignorados
  const ignoredDirs = new Set([
    'node_modules', '.git', '.usef', '.engineering', 'dist', 'build',
    'out', 'coverage', '.next', '.nuxt', 'venv', '.venv', '__pycache__',
    'scratch', 'fixtures', '.cache', 'vendor', '.claude', '.agents',
    '.github'
  ]);

  // Arquivos de configuração / bootstrap ignorados
  const ignoredFiles = new Set([
    'package.json', 'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml',
    'tsconfig.json', 'playwright.config.js', 'jest.config.js', 'vite.config.js',
    'next.config.js', 'tailwind.config.js', 'postcss.config.js', 'eslint.config.js'
  ]);

  const sourceFiles = [];

  function walk(currentDir) {
    let entries = [];
    try {
      entries = fs.readdirSync(currentDir, { withFileTypes: true });
    } catch (_) {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      const relPath = path.relative(resolvedDir, fullPath);

      if (entry.isDirectory()) {
        if (!ignoredDirs.has(entry.name)) {
          walk(fullPath);
        }
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (codeExtensions.has(ext) && !ignoredFiles.has(entry.name)) {
          sourceFiles.push(relPath);
        }
      }
    }
  }

  walk(resolvedDir);

  const mapped = [];
  const orphans = [];

  for (const file of sourceFiles) {
    const norm = path.normalize(file).replace(/^\.\//, '');
    let isMapped = mappedFiles.has(norm);

    // Permite match por diretório (ex: "cli/commands" mapeia "cli/commands/xyz.js")
    if (!isMapped) {
      for (const mf of mappedFiles) {
        if (norm.startsWith(mf + '/') || norm.startsWith(mf + path.sep)) {
          isMapped = true;
          break;
        }
      }
    }

    if (isMapped) {
      mapped.push({ file: norm, reqs: reqMappings[norm] || ['MAPEADO'] });
    } else {
      orphans.push(norm);
    }
  }

  const total = sourceFiles.length;
  const coveragePercent = total > 0 ? ((mapped.length / total) * 100).toFixed(1) : '100.0';

  console.log('═'.repeat(70));
  console.log(`📊 Sumário de Rastreabilidade de Código (DO-178C Nível A)`);
  console.log('═'.repeat(70));
  console.log(`  📁 Total de arquivos de código: ${total}`);
  console.log(`  🟢 Arquivos rastreados na RTM: ${mapped.length} (${coveragePercent}%)`);
  console.log(`  🔴 Arquivos órfãos / não rastreados: ${orphans.length}`);
  console.log('═'.repeat(70));

  if (orphans.length > 0) {
    console.log(`\n❌ [DO-178C FALHA] Arquivos de código sem rastreabilidade formal encontrados:`);
    for (const o of orphans) {
      console.log(`   ⚠️  ${o}`);
    }
    console.log(`\n💡 Como sanar o código órfão:`);
    console.log(`   1. Adicione os arquivos ao array 'code_files' em .usef/reports/traceability.json`);
    console.log(`   2. Ou documente os requisitos formais em .usef/requirements/ vinculando os arquivos`);
    console.log(`   3. Se o código for residual/morto, remova com segurança: usef dev refactor analyze .\n`);

    if (jsonOutput) {
      const reportsDir = path.join(resolvedDir, '.usef/reports');
      fs.mkdirSync(reportsDir, { recursive: true });
      fs.writeFileSync(
        path.join(reportsDir, 'orphan_code.json'),
        JSON.stringify({ total, mapped: mapped.length, orphans, coveragePercent }, null, 2),
        'utf-8'
      );
    }

    if (strictMode) {
      console.error(`❌ [BLOQUEIO MILITAR]: Auditoria DO-178C reprovada devido a código órfão em modo --strict.`);
      process.exit(1);
    }
  } else {
    console.log(`\n✅ [DO-178C APROVADO] 100% dos arquivos de código possuem rastreabilidade bidirecional.`);
    console.log(`   Nenhum código órfão ou não confiável detectado.\n`);
  }

  return { total, mapped: mapped.length, orphans, coveragePercent };
}

/**
 * Auditoria de Resiliência de Infraestrutura e Zero-OOM (USEF Art. XX)
 * Valida:
 * 1. Presença de deploy.resources.limits (memory e cpus) em cada serviço
 * 2. Presença de reservations.memory
 * 3. Configuração de logging com max-size finito
 * 4. NODE_OPTIONS para heap em serviços Node
 * 5. Healthcheck em serviços de produção
 */
function runInfraCheck(targetDir = '.') {
  const resolvedDir = path.resolve(targetDir);
  console.log(`\n🛡️ [USEF Art. XX] Auditoria de Resiliência de Infraestrutura & Zero-OOM em: ${resolvedDir}\n`);

  const composeCandidates = [
    'docker-compose.prod.yml',
    'docker-compose.production.yml',
    'docker-compose.yml',
    'compose.prod.yml',
    'compose.production.yml',
    'compose.yml'
  ];

  const foundComposeFiles = [];
  for (const f of composeCandidates) {
    const fullPath = path.join(resolvedDir, f);
    if (fs.existsSync(fullPath)) {
      foundComposeFiles.push({ filename: f, fullPath });
    }
  }

  if (foundComposeFiles.length === 0) {
    console.log(`ℹ️ [INFO] Nenhum arquivo docker-compose encontrado no projeto.`);
    console.log(`   Se este projeto for containerizado, utilize o template canônico:`);
    console.log(`   templates/devops/docker-compose.enterprise.yml\n`);
    return { passed: true, score: 100, files: 0, services: [] };
  }

  let totalServices = 0;
  let passedServices = 0;
  let allIssues = [];
  let score = 100;

  for (const { filename, fullPath } of foundComposeFiles) {
    console.log(`📄 Analisando: ${filename}`);
    const content = fs.readFileSync(fullPath, 'utf-8');
    const lines = content.split('\n');

    let inServices = false;
    let currentService = null;
    let serviceLines = {};

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (/^services:\s*$/.test(line)) {
        inServices = true;
        continue;
      }

      if (inServices) {
        if (/^[a-zA-Z_-]+:\s*$/.test(line) && !line.startsWith(' ') && !line.startsWith('\t')) {
          inServices = false;
          currentService = null;
          continue;
        }

        const serviceMatch = line.match(/^  ([a-zA-Z0-9_-]+):\s*$/);
        if (serviceMatch) {
          currentService = serviceMatch[1];
          serviceLines[currentService] = [];
          continue;
        }

        if (currentService) {
          serviceLines[currentService].push(line);
        }
      }
    }

    const serviceNames = Object.keys(serviceLines);
    if (serviceNames.length === 0) {
      console.log(`   ⚠️ Nenhum serviço identificado em ${filename}`);
      continue;
    }

    console.log(`   Detectados ${serviceNames.length} serviços.`);

    for (const svc of serviceNames) {
      totalServices++;
      const sContent = serviceLines[svc].join('\n');
      const svcIssues = [];

      // 1. Memory limit
      const hasMemoryLimit = /limits:\s*[\r\n]+(?:\s+.*[\r\n]+)*?\s+memory:\s*['"]?([0-9]+[MGmg])/m.test(sContent) ||
                            /memory:\s*['"]?[0-9]+[MGmg]['"]?/.test(sContent);
      if (!hasMemoryLimit) {
        svcIssues.push({ severity: 'CRITICAL', rule: 'limits.memory ausente', deduction: 15 });
      }

      // 2. CPU limit
      const hasCpuLimit = /cpus:\s*['"]?[0-9.]+/m.test(sContent);
      if (!hasCpuLimit) {
        svcIssues.push({ severity: 'MODERATE', rule: 'limits.cpus ausente', deduction: 10 });
      }

      // 3. Log rotation
      const hasLogRotation = /logging:\s*[\r\n]+(?:\s+.*[\r\n]+)*?\s+max-size:/m.test(sContent) ||
                             sContent.includes('default-logging') ||
                             content.includes('max-size:');
      if (!hasLogRotation) {
        svcIssues.push({ severity: 'MODERATE', rule: 'logging com max-size ausente (risco de disco cheio)', deduction: 10 });
      }

      // 4. Node.js heap limit
      const isNodeService = sContent.includes('NODE_ENV') || sContent.includes('next') || sContent.includes('node');
      if (isNodeService) {
        const hasNodeOptions = sContent.includes('NODE_OPTIONS') && sContent.includes('max-old-space-size');
        if (!hasNodeOptions) {
          svcIssues.push({ severity: 'WARNING', rule: 'NODE_OPTIONS com --max-old-space-size ausente para serviço Node', deduction: 5 });
        }
      }

      // 5. Healthcheck
      const isProdFile = filename.includes('prod');
      const hasHealthcheck = sContent.includes('healthcheck:');
      if (isProdFile && !hasHealthcheck && svc !== 'kaeslia-migrations' && !svc.includes('migration')) {
        svcIssues.push({ severity: 'WARNING', rule: 'healthcheck ausente em compose de produção', deduction: 5 });
      }

      if (svcIssues.length === 0) {
        passedServices++;
        console.log(`   🟢 [PASS] ${svc} — Confinado com limites de recursos e resiliência.`);
      } else {
        console.log(`   🔴 [GAP]  ${svc}:`);
        for (const iss of svcIssues) {
          console.log(`      • [${iss.severity}] ${iss.rule}`);
          score -= iss.deduction;
          allIssues.push({ file: filename, service: svc, ...iss });
        }
      }
    }
  }

  score = Math.max(0, score);

  console.log('\n' + '═'.repeat(70));
  console.log(`📊 Placar de Resiliência de Infraestrutura (USEF Art. XX)`);
  console.log('═'.repeat(70));
  console.log(`  Arquivos analisados: ${foundComposeFiles.length}`);
  console.log(`  Total de serviços: ${totalServices}`);
  console.log(`  Serviços 100% blindados: ${passedServices}`);
  console.log(`  Pontuação de Resiliência: ${score}/100`);
  console.log('═'.repeat(70));

  const passed = score >= 80;
  if (!passed) {
    console.error(`\n❌ [BLOQUEIO USEF ART. XX]: Infraestrutura vulnerável a colapso por OOM Killer ou disco lotado (Score: ${score}/100).`);
    console.error(`   Corrija as violações acima adicionando limits de CPU/RAM e rotação de logs.\n`);
  } else {
    console.log(`\n✅ [USEF ART. XX APROVADO] Infraestrutura protegida contra esgotamento de recursos (Score: ${score}/100).\n`);
  }

  return { passed, score, issues: allIssues };
}

module.exports = { runAudit, runRtm, runOrphanCheck, runDepsCheck, runSbomGenerator, runInfraCheck };

