const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const LOCAL_SPEC = /^(file|link|workspace|portal):/;
const PINNED_GIT = /^git\+.+#[0-9a-f]{40}$/;
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const read = file => fs.readFileSync(file, 'utf-8');

/** Cada leitor devolve as dependências sem versão resolvida e com integridade no lockfile. */
const NODE_LOCKS = {
  'package-lock.json': (text, names) => {
    const lock = JSON.parse(text);
    const packages = lock.packages
      || Object.fromEntries(Object.entries(lock.dependencies || {}).map(([k, v]) => [`node_modules/${k}`, v]));
    const ok = p => Boolean(p) && (p.link || p.inBundle || p.bundled
      || Boolean(p.version && p.integrity) || PINNED_GIT.test(p.resolved || p.version || ''));
    const installed = Object.keys(packages).filter(k => k.includes('node_modules/'));
    return [...new Set([
      ...names.filter(n => !ok(packages[`node_modules/${n}`])),
      ...installed.filter(k => !ok(packages[k])).map(k => k.split('node_modules/').pop())
    ])];
  },
  'pnpm-lock.yaml': (text, names) => names.filter(n => !new RegExp(
    `^ {2}['"]?/?${escapeRe(n)}[@/][^\\n]*:\\n\\s+resolution: \\{[^}\\n]*(integrity|commit): `, 'm').test(text)),
  'yarn.lock': (text, names) => {
    const blocks = text.split(/\n\s*\n/).map(b => b.replace(/^(#[^\n]*\n)+/, ''));
    return names.filter(n => {
      const header = new RegExp(`(^|, )"?${escapeRe(n)}@`);
      return !blocks.some(b => header.test(b.split('\n')[0]) && /^ {2}(integrity|checksum:) ?\S+/m.test(b));
    });
  },
  'bun.lock': (text, names) => names.filter(n => !new RegExp(
    `^\\s*"${escapeRe(n)}": \\["[^"]+".*("sha\\d+-|"[0-9a-f]{40})`, 'm').test(text))
};

// Manifestos que este comando não sabe conferir; o valor diz se há dependência declarada.
const always = () => true;
const UNSUPPORTED = {
  'go.mod': text => /^\s*require\b/m.test(text),
  'Cargo.toml': text => /^\s*\[[^\]\n]*dependencies\b/m.test(text),
  'pom.xml': always, 'build.gradle': always, 'build.gradle.kts': always, 'build.sbt': always,
  'Gemfile': always, 'composer.json': always, 'mix.exs': always, 'pubspec.yaml': always,
  'Package.swift': always, 'Pipfile': always, 'setup.py': always
};
const SKIP_DIRS = new Set(['.git', 'node_modules', 'vendor', 'target', 'dist', 'build', '.venv', 'venv', '__pycache__', 'fixtures']);

/** Procura também em subpastas: um serviço Go dentro de um monorepo não pode passar despercebido. */
function findUnverifiable(root, dir = root) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return SKIP_DIRS.has(entry.name) ? [] : findUnverifiable(root, full);
    const declares = UNSUPPORTED[entry.name] || (/\.(cs|fs|vb)proj$/.test(entry.name) ? always : null);
    return declares && entry.isFile() && declares(read(full)) ? [path.relative(root, full)] : [];
  });
}

function nodeDeps(root) {
  const pkg = JSON.parse(read(path.join(root, 'package.json')));
  const declared = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.optionalDependencies };
  return Object.keys(declared).filter(n => !LOCAL_SPEC.test(declared[n]));
}

function checkNode(root, problems) {
  const names = nodeDeps(root);
  if (names.length === 0) return;
  console.log(`  📦 Node.js: ${names.length} dependências externas em package.json`);
  const lockName = Object.keys(NODE_LOCKS).find(f => fs.existsSync(path.join(root, f)));
  if (!lockName) {
    problems.push(`nenhum lockfile encontrado (${Object.keys(NODE_LOCKS).join(', ')})`);
    return;
  }
  const missing = NODE_LOCKS[lockName](read(path.join(root, lockName)), names);
  missing.forEach(n => problems.push(`${n}: sem versão resolvida e com integridade em ${lockName}`));
  if (missing.length === 0) console.log(`  ✅ Todas resolvidas e com integridade em ${lockName}`);
}

const pyName = s => s.toLowerCase().replace(/[-_.]+/g, '-');

function readRequirements(file, seen, problems) {
  if (seen.has(file)) return [];
  seen.add(file);
  if (!fs.existsSync(file)) {
    problems.push(`arquivo de requisitos inexistente: ${file}`);
    return [];
  }
  const lines = read(file).replace(/\\\r?\n/g, ' ').split('\n').map(l => l.replace(/(^|\s)#.*$/, '').trim()).filter(Boolean);
  return lines.flatMap(line => {
    const include = line.match(/^(?:-r|--requirement)[ =]?\s*(\S+)/);
    if (include) return readRequirements(path.resolve(path.dirname(file), include[1]), seen, problems);
    if (/^(-e|--editable)[ =]\s*\.{0,2}\//.test(line) || /^(-e|--editable)[ =]\s*\.$/.test(line)) return [];
    if (line.startsWith('-') && !/^(-e|--editable)/.test(line)) return [];
    const name = line.match(/^[A-Za-z0-9][\w.-]*/);
    const pinned = (/===?\s*[\w.!+]+/.test(line) && /--hash=sha(256|384|512):[0-9a-f]{64,}/.test(line)) || /git\+\S+@[0-9a-f]{40}/.test(line);
    return [{ name: name ? pyName(name[0]) : line, pinned }];
  });
}

const TOML_DEPS = `
import json, re, sys, tomllib
d = tomllib.load(open(sys.argv[1], "rb"))
p, t = d.get("project", {}), d.get("tool", {}).get("poetry", {})
specs = list(p.get("dependencies", []))
for group in [*p.get("optional-dependencies", {}).values(), *d.get("dependency-groups", {}).values()]:
    specs += [s for s in group if isinstance(s, str)]
names = [re.match(r"[A-Za-z0-9][\\w.-]*", s).group() for s in specs]
for table in [t.get("dependencies", {}), t.get("dev-dependencies", {}), *[g.get("dependencies", {}) for g in t.get("group", {}).values()]]:
    names += [n for n, v in table.items() if n != "python" and not (isinstance(v, dict) and "path" in v)]
print(json.dumps(names))
`;

const TOML_LOCK = `
import json, re, sys, tomllib
HASH = re.compile(r"^(?:sha256|sha384|sha512):[0-9a-f]{64,}$")
HEX_HASH = re.compile(r"^[0-9a-f]{64,}$")
d = tomllib.load(open(sys.argv[1], "rb"))
pkgs = d.get("package", d.get("packages", []))
out = []
for p in pkgs if isinstance(pkgs, list) else []:
    name = p.get("name")
    if not name or not p.get("version"):
        continue
    files = p.get("files") if isinstance(p.get("files"), list) else []
    wheels = p.get("wheels") if isinstance(p.get("wheels"), list) else []
    sdist = p.get("sdist") if isinstance(p.get("sdist"), dict) else {}
    src = p.get("source") if isinstance(p.get("source"), dict) else {}
    has_hash = (
        any(isinstance(f, dict) and HASH.match(str(f.get("hash", ""))) for f in files)
        or HASH.match(str(sdist.get("hash", "")))
        or any(isinstance(w, dict) and HASH.match(str(w.get("hash", ""))) for w in wheels)
        or any(HEX_HASH.match(str(v)) for v in (sdist.get("hashes") or {}).values())
        or any(HEX_HASH.match(str(v)) for w in wheels if isinstance(w, dict) for v in (w.get("hashes") or {}).values())
        or bool(re.match(r"^[0-9a-f]{40}$", str(src.get("resolved_reference", ""))))
    )
    if has_hash:
        out.append(name)
print(json.dumps(out))
`;

function checkPython(root, problems) {
  const deps = [];
  const requirements = path.join(root, 'requirements.txt');
  const pyproject = path.join(root, 'pyproject.toml');
  if (fs.existsSync(requirements)) deps.push(...readRequirements(requirements, new Set(), problems));
  if (fs.existsSync(pyproject)) {
    const res = spawnSync('python3', ['-I', '-c', TOML_DEPS, pyproject], { encoding: 'utf-8' });
    if (res.status === 0) deps.push(...JSON.parse(res.stdout).map(n => ({ name: pyName(n), pinned: false })));
    else problems.push(`pyproject.toml não pôde ser lido: ${(res.stderr || '').trim().split('\n').pop()}`);
  }
  if (deps.length === 0) return;
  console.log(`  🐍 Python: ${deps.length} dependências declaradas`);
  const locked = new Set();
  for (const lock of ['poetry.lock', 'uv.lock', 'pdm.lock', 'pylock.toml']) {
    const file = path.join(root, lock);
    if (fs.existsSync(file)) {
      const res = spawnSync('python3', ['-I', '-c', TOML_LOCK, file], { encoding: 'utf-8' });
      if (res.status === 0) JSON.parse(res.stdout).forEach(n => locked.add(pyName(n)));
      else problems.push(`${lock} não pôde ser lido: ${(res.stderr || '').trim().split('\n').pop()}`);
    }
  }
  const pipfile = path.join(root, 'Pipfile.lock');
  if (fs.existsSync(pipfile)) {
    const lock = JSON.parse(read(pipfile));
    for (const [n, entry] of Object.entries({ ...lock.default, ...lock.develop })) {
      const hashes = Array.isArray(entry?.hashes) ? entry.hashes : [];
      if (hashes.some(h => /^sha(256|384|512):[0-9a-f]{64,}$/.test(h)) || /^[0-9a-f]{40}$/.test(entry?.ref || '')) {
        locked.add(pyName(n));
      }
    }
  }
  const missing = deps.filter(d => !d.pinned && !locked.has(d.name));
  missing.forEach(d => problems.push(`${d.name}: sem lockfile com integridade e sem versão fixada com --hash`));
  if (missing.length === 0) console.log('  ✅ Todas resolvidas por lockfile com integridade ou hash');
}

function classifyAuditFailure(res, tool, label) {
  const stdout = res.stdout || '';
  const combined = `${stdout}\n${res.stderr || ''}`;
  let data = null;
  try {
    data = JSON.parse(stdout);
  } catch { /* fallback textual abaixo */ }

  if (tool === 'npm') {
    if (data && !data.error && !data.statusCode && (data.vulnerabilities || data.metadata?.vulnerabilities || data.advisories)) {
      const count = data.metadata?.vulnerabilities?.critical ?? data.metadata?.vulnerabilities?.total ?? Object.keys(data.vulnerabilities || {}).length;
      return { kind: 'cve', message: `CVEs Node.js: ${count || 1} vulnerabilidade(s) detectada(s) pelo npm audit` };
    }
    if (!data && /\b(critical|high|moderate|low)\s+severity\b|\bvulnerabilit(y|ies)\b/i.test(combined)
      && !/\b(ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ETIMEDOUT|403|502|503|endpoint returned an error|network)\b/i.test(combined)) {
      return { kind: 'cve', message: 'CVEs Node.js: vulnerabilidade(s) detectada(s) pelo npm audit' };
    }
    return { kind: 'unverifiable', message: `CVEs Node.js: sem acesso à base de CVEs do npm (${data?.message || `exit ${res.status}`})` };
  }

  if (data && Array.isArray(data.dependencies)) {
    const vulnCount = data.dependencies.reduce((acc, d) => acc + (Array.isArray(d.vulns) ? d.vulns.length : 0), 0);
    if (vulnCount > 0) {
      return { kind: 'cve', message: `CVEs Python (${label}): ${vulnCount} vulnerabilidade(s) detectada(s) pelo pip-audit` };
    }
  }
  if (!data && /\b(CVE-|GHSA-|Found \d+ known vulnerabilit)/i.test(combined)
    && !/\b(ConnectionError|URLError|SSLError|TimeoutError|NameResolutionError|Failed to establish|403|502|503)\b/i.test(combined)) {
    return { kind: 'cve', message: `CVEs Python (${label}): vulnerabilidade(s) detectada(s) pelo pip-audit` };
  }
  return { kind: 'unverifiable', message: `CVEs Python (${label}): sem acesso à base de CVEs (exit ${res.status})` };
}

function checkNodeCves(root, problems, unverifiable) {
  if (nodeDeps(root).length === 0) return;
  const lockName = Object.keys(NODE_LOCKS).find(f => fs.existsSync(path.join(root, f)));
  if (!lockName) return; // checkNode já registrou ausência de lockfile
  if (lockName !== 'package-lock.json') {
    unverifiable.push(`CVEs Node.js: npm audit exige package-lock.json (encontrado ${lockName})`);
    return;
  }
  const res = spawnSync('npm', ['audit', '--audit-level=critical', '--json'], { cwd: root, encoding: 'utf-8' });
  if (res.error) {
    unverifiable.push(`CVEs Node.js: npm indisponível (${res.error.message})`);
    return;
  }
  if (res.status === 0) {
    console.log('  ✅ CVEs Node.js: nenhuma vulnerabilidade crítica encontrada');
    return;
  }
  const classified = classifyAuditFailure(res, 'npm', 'package-lock.json');
  (classified.kind === 'cve' ? problems : unverifiable).push(classified.message);
}

function checkPythonCves(root, problems, unverifiable) {
  const hasReq = fs.existsSync(path.join(root, 'requirements.txt'));
  const pyprojectPath = path.join(root, 'pyproject.toml');
  const pyprojectText = fs.existsSync(pyprojectPath) ? read(pyprojectPath) : '';
  const hasPep621 = /^\[project\]/m.test(pyprojectText);
  if (/^\[tool\.poetry\b.*dependencies\]/m.test(pyprojectText)) {
    unverifiable.push('CVEs Python: dependências do Poetry não são lidas pelo pip-audit');
  }
  const targets = [
    ...(hasReq ? [['requirements.txt', ['-r', 'requirements.txt', '--format', 'json']]] : []),
    ...(hasPep621 ? [['pyproject.toml', ['.', '--format', 'json']]] : [])
  ];
  for (const [label, args] of targets) {
    const res = spawnSync('pip-audit', args, { cwd: root, encoding: 'utf-8' });
    if (res.error) {
      unverifiable.push('CVEs Python: pip-audit não instalado ou indisponível');
      return;
    }
    if (res.status === 0) {
      console.log(`  ✅ CVEs Python (${label}): nenhuma vulnerabilidade encontrada`);
      continue;
    }
    const classified = classifyAuditFailure(res, 'pip-audit', label);
    (classified.kind === 'cve' ? problems : unverifiable).push(classified.message);
  }
}

function runDepsCheck(targetDir, flags = []) {
  const root = path.resolve(targetDir || '.');
  const checkCves = flags.includes('--cves');
  console.log(`\n🔍 [USEF Audit — Deps] Anti-Slopsquatting Scanner em: ${root}`);
  console.log('   Norma: NIST SP 800-218A (SSDF for AI/LLM)\n');

  const problems = [];
  const unverifiable = findUnverifiable(root);
  const manifests = ['package.json', 'requirements.txt', 'pyproject.toml'].filter(f => fs.existsSync(path.join(root, f)));
  if (manifests.length === 0 && unverifiable.length === 0) {
    console.log('  ℹ️  Nenhuma dependência externa declarada em manifesto conhecido.\n');
    return;
  }
  try {
    if (manifests.includes('package.json')) checkNode(root, problems);
    checkPython(root, problems);
    if (checkCves) {
      if (manifests.includes('package.json')) checkNodeCves(root, problems, unverifiable);
      checkPythonCves(root, problems, unverifiable);
    }
  } catch (e) {
    problems.push(`manifesto ou lockfile ilegível: ${e.message}`);
  }

  if (problems.length > 0) {
    problems.forEach(p => console.error(`  ❌ [SLOPSQUATTING / CVE RISK] ${p}`));
    console.error('\n❌ [USEF Audit Deps] REPROVADO — Dependências com risco de procedência ou CVE.');
    process.exit(1);
  }
  if (unverifiable.length > 0) {
    unverifiable.forEach(f => console.error(`  ⚠️  NOT_VERIFIABLE: ${f}`));
    console.error('\n❌ [USEF Audit Deps] NOT_VERIFIABLE — Há dependências ou CVEs que não foram verificados.');
    process.exit(2);
  }
  console.log('  ℹ️  O lockfile prova que o pacote foi resolvido; a reputação dele não é avaliada aqui.');
  console.log('\n✅ [USEF Audit Deps] APROVADO — Dependências resolvidas e com integridade.\n');
}

module.exports = { runDepsCheck, findUnverifiable, nodeDeps };
