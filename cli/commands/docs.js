const fs = require('fs');
const path = require('path');
const { getUsefDir, traceabilityItems, bugStatus } = require('../utils/paths');

/**
 * Gerador de Portal Executivo e Documentação Interativa em HTML do USEF
 * Compila especificações, matriz RTM, diagramas C4/Mermaid, catálogo de gaps e scores de auditoria
 * em um portal autocontido (.usef/reports/portal.html).
 */

function runDocs(args) {
  const targetDir = args.find(a => !a.startsWith('--')) || '.';
  const resolved = path.resolve(targetDir);
  const engDir = getUsefDir(resolved);

  console.log(`\n📚 [USEF Docs Engine] Compilando Portal de Documentação Interativa...`);
  console.log(`📂 Alvo: ${resolved}`);

  if (!fs.existsSync(engDir)) {
    console.error(`❌ Pasta .usef/ não encontrada em: ${resolved}`);
    process.exit(1);
  }

  // 1. Coleta de Metadados do Projeto
  let projectName = path.basename(resolved);
  let projectMode = 'GREENFIELD';
  const projectYamlPath = path.join(engDir, 'project.yaml');
  if (fs.existsSync(projectYamlPath)) {
    try {
      const yaml = fs.readFileSync(projectYamlPath, 'utf-8');
      const nameMatch = yaml.match(/^name:\s*"?([^"\n]+)"?/m);
      const modeMatch = yaml.match(/^mode:\s*"?(\w+)"?/m);
      if (nameMatch) projectName = nameMatch[1];
      if (modeMatch) projectMode = modeMatch[1].toUpperCase();
    } catch (e) {
      console.warn(`⚠️ [USEF Docs] project.yaml ilegível: ${e.message}`);
    }
  }

  // 2. Coleta de SOUL.md
  let soulContent = 'SOUL.md ainda não foi gerado. Execute: `usef reversa analyze .`';
  const soulPath = path.join(engDir, 'discovery', 'SOUL.md');
  if (fs.existsSync(soulPath)) {
    soulContent = fs.readFileSync(soulPath, 'utf-8');
  }

  // 3. Coleta de Requisitos e Specs
  const reqsDir = path.join(engDir, 'requirements');
  const reqFiles = fs.existsSync(reqsDir) ? fs.readdirSync(reqsDir).filter(f => f.endsWith('.md')) : [];
  
  const specsDir = path.join(engDir, 'specifications');
  const specFiles = fs.existsSync(specsDir) ? fs.readdirSync(specsDir).filter(f => f.endsWith('.feature')) : [];

  // 4. Coleta de RTM
  let rtmData = [];
  const rtmPath = path.join(engDir, 'reports', 'traceability.json');
  if (fs.existsSync(rtmPath)) {
    try {
      rtmData = traceabilityItems(JSON.parse(fs.readFileSync(rtmPath, 'utf-8')));
    } catch (e) {
      console.warn(`⚠️ [USEF Docs] Matriz RTM ilegível, omitida do portal: ${e.message}`);
    }
  }

  // 5. Coleta de Gaps
  let gapsContent = 'Nenhum gap catalogado.';
  const gapsPath = path.join(engDir, 'reports', 'gaps.md');
  if (fs.existsSync(gapsPath)) {
    gapsContent = fs.readFileSync(gapsPath, 'utf-8');
  }

  // 6. Coleta de Bugs
  const bugsDir = path.join(engDir, 'bugs');
  const bugFiles = fs.existsSync(bugsDir) ? fs.readdirSync(bugsDir).filter(f => f.endsWith('.md')
    && !bugStatus(fs.readFileSync(path.join(bugsDir, f), 'utf-8')).startsWith('RESOLVED')) : [];

  // 7. Template HTML Completo Autocontido (Zero dependência local)
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>USEF Portal — ${escapeHtml(projectName)}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
  <script>mermaid.initialize({ startOnLoad: true, theme: 'dark' });</script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    pre code { background: #1e1e2e; color: #cdd6f4; padding: 1rem; border-radius: 0.5rem; display: block; overflow-x: auto; }
  </style>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen">

  <!-- Header -->
  <header class="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
      <div class="flex items-center space-x-3">
        <span class="text-2xl font-black bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">USEF OS</span>
        <span class="text-slate-500">|</span>
        <span class="text-lg font-semibold text-slate-200">${escapeHtml(projectName)}</span>
        <span class="px-2.5 py-0.5 text-xs font-medium rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">${projectMode}</span>
      </div>
      <div class="text-xs text-slate-400">
        Gerado automaticamente em ${new Date().toISOString().slice(0, 10)}
      </div>
    </div>
  </header>

  <!-- Main Container -->
  <main class="max-w-7xl mx-auto px-6 py-8 space-y-10">

    <!-- KPI Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div class="bg-slate-900 border border-slate-800 p-5 rounded-xl">
        <div class="text-slate-400 text-xs font-semibold uppercase tracking-wider">Requisitos Formalizados</div>
        <div class="text-3xl font-bold text-blue-400 mt-2">${reqFiles.length}</div>
        <div class="text-xs text-slate-500 mt-1">Cobertos em .usef/requirements</div>
      </div>
      <div class="bg-slate-900 border border-slate-800 p-5 rounded-xl">
        <div class="text-slate-400 text-xs font-semibold uppercase tracking-wider">Especificações BDD/Gherkin</div>
        <div class="text-3xl font-bold text-indigo-400 mt-2">${specFiles.length}</div>
        <div class="text-xs text-slate-500 mt-1">Cenários operacionais executáveis</div>
      </div>
      <div class="bg-slate-900 border border-slate-800 p-5 rounded-xl">
        <div class="text-slate-400 text-xs font-semibold uppercase tracking-wider">Rastreabilidade RTM</div>
        <div class="text-3xl font-bold text-emerald-400 mt-2">${rtmData.length} Nós</div>
        <div class="text-xs text-slate-500 mt-1">ISO/IEC 29148 & NASA IV&V</div>
      </div>
      <div class="bg-slate-900 border border-slate-800 p-5 rounded-xl">
        <div class="text-slate-400 text-xs font-semibold uppercase tracking-wider">Defeitos / Bugs Abertos</div>
        <div class="text-3xl font-bold ${bugFiles.length > 0 ? 'text-amber-400' : 'text-slate-400'} mt-2">${bugFiles.length}</div>
        <div class="text-xs text-slate-500 mt-1">Sob triagem causal contínua</div>
      </div>
    </div>

    <!-- SOUL Section -->
    <section class="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <h2 class="text-xl font-bold text-slate-100 flex items-center gap-2">
        <span>💡</span> SOUL do Sistema (Invariantes & Propósito)
      </h2>
      <div class="mt-4 prose prose-invert max-w-none text-slate-300 text-sm whitespace-pre-wrap font-mono bg-slate-950 p-4 rounded-lg border border-slate-800/80">${escapeHtml(soulContent)}</div>
    </section>

    <!-- RTM Section -->
    <section class="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-bold text-slate-100 flex items-center gap-2">
          <span>🎯</span> Matriz de Rastreabilidade Bidirecional (RTM)
        </h2>
        <span class="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded">ISO/IEC/IEEE 29148</span>
      </div>

      ${rtmData.length > 0 ? `
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-slate-300">
          <thead class="bg-slate-950 text-slate-400 uppercase text-xs">
            <tr>
              <th class="p-3">REQ ID</th>
              <th class="p-3">Status</th>
              <th class="p-3">Confiança Epistêmica</th>
              <th class="p-3">Especificação (BDD)</th>
              <th class="p-3">Evidências Vinculadas</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            ${rtmData.map(item => `
              <tr class="hover:bg-slate-800/50">
                <td class="p-3 font-semibold text-blue-400">${escapeHtml(item.req_id)}</td>
                <td class="p-3">
                  <span class="px-2 py-0.5 text-xs rounded font-medium ${item.status === 'VERIFIED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}">
                    ${escapeHtml(item.status)}
                  </span>
                </td>
                <td class="p-3">
                  <span class="px-2 py-0.5 text-xs rounded font-medium ${item.confidence === 'CONFIRMED' ? 'bg-blue-500/10 text-blue-400' : 'bg-slate-800 text-slate-400'}">
                    ${escapeHtml(item.confidence)}
                  </span>
                </td>
                <td class="p-3 text-xs font-mono">${escapeHtml([].concat(item.specifications || []).join(', ') || item.spec_file)}</td>
                <td class="p-3 text-xs text-slate-400 font-mono">
                  ${(item.evidence_links && item.evidence_links.length > 0) 
                    ? escapeHtml(item.evidence_links.map(e => e.path || e.type).join(', ')) 
                    : (item.evidence_count ? item.evidence_count + ' links' : '0')}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      ` : `
      <p class="text-slate-400 text-sm italic">Nenhum registro em traceability.json. Execute: usef audit rtm .</p>
      `}
    </section>

    <!-- Gaps Section -->
    <section class="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <h2 class="text-xl font-bold text-slate-100 flex items-center gap-2 mb-4">
        <span>⚠️</span> Catálogo de Gaps & Incertezas Abertas
      </h2>
      <div class="text-slate-300 text-sm whitespace-pre-wrap font-mono bg-slate-950 p-4 rounded-lg border border-slate-800/80">${escapeHtml(gapsContent)}</div>
    </section>

  </main>

  <footer class="border-t border-slate-800 mt-12 py-6 text-center text-xs text-slate-500">
    Gerado por USEF OS (Universal Software Engineering Framework) — Arquitetura de Engenharia Tripartite
  </footer>

</body>
</html>`;

  const reportsDir = path.join(engDir, 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  const outputPath = path.join(reportsDir, 'portal.html');
  fs.writeFileSync(outputPath, html, 'utf-8');

  console.log(`\n🎉 Portal HTML gerado com sucesso!`);
  console.log(`📄 Arquivo: ${outputPath}`);
  console.log(`🌐 Abra no seu navegador: file://${outputPath}\n`);
}

function escapeHtml(text) {
  return String(text || '—')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

module.exports = { runDocs };
