const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const { getUsefDir } = require('../utils/paths');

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


module.exports = { runInfraCheck };
