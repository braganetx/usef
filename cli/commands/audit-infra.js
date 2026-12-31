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
    let serviceIndent = null;
    let currentService = null;
    let serviceLines = {};

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (/^services:\s*(?:#.*)?$/.test(line)) {
        inServices = true;
        serviceIndent = null;
        continue;
      }

      if (inServices) {
        if (/^[a-zA-Z_-]+:\s*(?:#.*)?$/.test(line) && !line.startsWith(' ') && !line.startsWith('\t')) {
          inServices = false;
          currentService = null;
          continue;
        }

        const anyKey = line.match(/^([ \t]+)([a-zA-Z0-9_-]+):\s*(?:#.*)?$/);
        if (anyKey && (serviceIndent === null || anyKey[1] === serviceIndent)) {
          serviceIndent = anyKey[1];
          currentService = anyKey[2];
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
      allIssues.push({ file: filename, service: '(none)', severity: 'CRITICAL', rule: 'Nenhum serviço identificado no compose', deduction: 100 });
      score -= 100;
      continue;
    }

    console.log(`   Detectados ${serviceNames.length} serviços.`);

    const extractSubBlock = (svcLineList, keyName) => {
      const collected = [];
      for (let idx = 0; idx < svcLineList.length; idx++) {
        const m = svcLineList[idx].match(new RegExp(`^([ \\t]+)${keyName}:\\s*(?:#.*)?$`));
        if (!m) continue;
        const baseLen = m[1].length;
        for (let j = idx + 1; j < svcLineList.length; j++) {
          const sub = svcLineList[j];
          if (!sub.trim() || sub.trim().startsWith('#')) continue;
          const indentMatch = sub.match(/^([ \t]*)/);
          if (indentMatch[1].length <= baseLen) break;
          collected.push(sub);
        }
      }
      return collected.join('\n');
    };

    for (const svc of serviceNames) {
      totalServices++;
      const svcLineList = serviceLines[svc];
      const sContent = svcLineList.join('\n');
      const limitsContent = extractSubBlock(svcLineList, 'limits');
      const loggingContent = extractSubBlock(svcLineList, 'logging');
      const svcIssues = [];

      // 1. Memory limit (apenas em deploy.resources.limits ou mem_limit de topo, nunca reservations)
      const hasMemoryLimit = /(?:^|\n)\s+memory:\s*['"]?[0-9]+[MGmgKk]['"]?/m.test(limitsContent) ||
                             /^\s+mem_limit:\s*['"]?[0-9]+[MGmgKk]['"]?/m.test(sContent);
      if (!hasMemoryLimit) {
        svcIssues.push({ severity: 'CRITICAL', rule: 'limits.memory ausente', deduction: 15 });
      }

      // 2. CPU limit
      const hasCpuLimit = /(?:^|\n)\s+cpus:\s*['"]?[0-9.]+['"]?/m.test(limitsContent) ||
                          /^\s+cpus:\s*['"]?[0-9.]+['"]?/m.test(sContent);
      if (!hasCpuLimit) {
        svcIssues.push({ severity: 'MODERATE', rule: 'limits.cpus ausente', deduction: 10 });
      }

      // 3. Log rotation
      const hasLogRotation = /max-size:/m.test(loggingContent) ||
                             (sContent.includes('default-logging') && content.includes('max-size:'));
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

  const passed = totalServices > 0 && score >= 80;
  if (!passed) {
    console.error(`\n❌ [BLOQUEIO USEF ART. XX]: Infraestrutura vulnerável a colapso por OOM Killer ou disco lotado (Score: ${score}/100).`);
    console.error(`   Corrija as violações acima adicionando limits de CPU/RAM e rotação de logs.\n`);
  } else {
    console.log(`\n✅ [USEF ART. XX APROVADO] Infraestrutura protegida contra esgotamento de recursos (Score: ${score}/100).\n`);
  }

  return { passed, score, issues: allIssues };
}


module.exports = { runInfraCheck };
