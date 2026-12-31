const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const { getUsefDir } = require('../utils/paths');
const { USEF_VERSION } = require('../utils/source');

function runSbomGenerator(targetDir) {
  const resolvedDir = path.resolve(targetDir || '.');
  const usefBase = getUsefDir(resolvedDir);
  const reportsDir = path.join(usefBase, 'reports');
  const sbomPath = path.join(reportsDir, 'sbom.json');

  console.log(`\n📋 [USEF Audit — SBOM] Gerando Software Bill of Materials em: ${sbomPath}`);
  console.log('   Formato: CycloneDX JSON v1.7 (NIST SP 800-218)\n');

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
        ...(pkgJson.optionalDependencies || {}),
      };

      for (const [name, rawSpec] of Object.entries(allDeps)) {
        const specStr = String(rawSpec).trim();
        const exactMatch = specStr.match(/^[~^]?(\d+\.\d+\.\d+(?:[-+][\w.-]+)?)$/);
        const cleanVersion = exactMatch ? exactMatch[1] : specStr;
        const encodedName = name.startsWith('@') ? `%40${name.slice(1)}` : name;
        const purl = exactMatch ? `pkg:npm/${encodedName}@${exactMatch[1]}` : `pkg:npm/${encodedName}`;
        components.push({
          type: 'library',
          bom_ref: `npm:${name}:${cleanVersion}`,
          name,
          version: cleanVersion,
          purl,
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
  const parseRequirements = (reqFile, visited = new Set()) => {
    const resolvedReq = path.resolve(reqFile);
    if (visited.has(resolvedReq) || !fs.existsSync(resolvedReq)) return;
    visited.add(resolvedReq);
    const lines = fs.readFileSync(resolvedReq, 'utf-8').split('\n');
    for (const raw of lines) {
      const line = raw.replace(/(?:^|\s)#.*$/, '').trim();
      if (!line) continue;
      const inc = line.match(/^(?:-r|--requirement)\s+(.+)$/);
      if (inc) {
        const target = path.resolve(path.dirname(resolvedReq), inc[1].trim());
        if (target.startsWith(resolvedDir + path.sep) || target === resolvedDir) {
          parseRequirements(target, visited);
        }
        continue;
      }
      if (line.startsWith('-')) continue;
      const noMarker = line.split(';')[0].trim();
      const m = noMarker.match(/^([A-Za-z0-9][\w.-]*)(?:\[[^\]]*\])?(?:==([^\s,]+)|([~><=!]+.*))?$/);
      if (!m) continue;
      const cleanName = m[1];
      const exactVersion = m[2] ? m[2].trim() : null;
      const version = exactVersion || (m[3] ? m[3].trim() : 'latest');
      const purl = exactVersion
        ? `pkg:pypi/${cleanName.toLowerCase()}@${exactVersion}`
        : `pkg:pypi/${cleanName.toLowerCase()}`;
      components.push({
        type: 'library',
        bom_ref: `pypi:${cleanName}:${version}`,
        name: cleanName,
        version,
        purl,
        scope: 'required',
        licenses: [],
        description: `PyPI package — ${cleanName}`,
      });
    }
  };
  if (fs.existsSync(requirementsTxt)) {
    parseRequirements(requirementsTxt);
    if (components.length > pyStartIdx) {
      console.log(`  🐍 Python: ${components.length - pyStartIdx} componentes mapeados de requirements.txt`);
    }
  }

  // ── Gerar SBOM CycloneDX JSON ──────────────────────────────────────────────
  const projectName = path.basename(resolvedDir);
  const sbom = {
    bomFormat: 'CycloneDX',
    specVersion: '1.7',
    serialNumber,
    version: 1,
    metadata: {
      timestamp,
      tools: [
        {
          vendor: 'USEF',
          name: 'usef-audit-sbom',
          version: USEF_VERSION,
        }
      ],
      component: {
        type: 'application',
        name: projectName,
        version: '1.0.0',
      },
      properties: [
        { name: 'usef:generated-by', value: 'usef audit sbom' },
        { name: 'usef:compliance', value: 'NIST SP 800-218 + DO-178C' },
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

module.exports = { runSbomGenerator };
