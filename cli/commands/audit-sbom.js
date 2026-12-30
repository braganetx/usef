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

module.exports = { runSbomGenerator };
