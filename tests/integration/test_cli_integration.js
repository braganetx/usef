/**
 * TEST-004: Testes de Integração do USEF CLI (E2E / Subprocessos)
 * Rastreabilidade: REQ-004 -> DOMAIN-004 -> ARCH-001 -> SPEC-004 -> TEST-004
 */

const { test, describe } = require('node:test');
const assert = require('node:assert');
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

const CLI_BIN = path.resolve(__dirname, '../../cli/bin/usef');
const FRAMEWORK_ROOT = path.resolve(__dirname, '../..');

describe('USEF CLI Integration Suite', () => {
  test('CLI --help deve listar todos os comandos e retornar exit code 0', () => {
    const stdout = execSync(`${CLI_BIN} --help`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
    assert.match(stdout, /USEF — Universal Software Engineering Framework CLI/);
    assert.match(stdout, /Pilar 1: Produto & Viabilidade/);
    assert.match(stdout, /Pilar 2: Engenharia de Software/);
    assert.match(stdout, /Pilar 3: Due Diligence & Anti-POG/);
    assert.match(stdout, /Motor Cirúrgico de Contexto/);
  });

  test('CLI init deve instanciar estrutura .usef/ em pasta de destino', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-dogfood-init-suite-'));
    try {
      if (fs.existsSync(tmpDir)) {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }

      const stdout = execSync(`${CLI_BIN} init ${tmpDir}`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
      assert.match(stdout, /Estrutura \.usef\/ criada com sucesso/);
      assert.ok(fs.existsSync(path.join(tmpDir, '.usef')));
      assert.ok(fs.existsSync(path.join(tmpDir, '.usef/project.yaml')));
      assert.ok(fs.existsSync(path.join(tmpDir, '.usef/CONSTITUTION.md')));
      assert.ok(fs.existsSync(path.join(tmpDir, '.usef/requirements')));
      assert.ok(fs.existsSync(path.join(tmpDir, '.usef/reports')));
      assert.ok(fs.existsSync(path.join(tmpDir, '.usef/HANDOFF.md')));
    } finally {
      if (fs.existsSync(tmpDir)) {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    }
  });

  test('CLI product economics deve calcular tabela e retornar 0', () => {
    const stdout = execSync(`${CLI_BIN} product economics --ticket 500 --modelo deepseek-v3`, {
      cwd: FRAMEWORK_ROOT,
      encoding: 'utf-8'
    });
    assert.match(stdout, /SIMULADOR DE UNIT ECONOMICS/);
    assert.match(stdout, /Ticket Médio Mensal:\s+R\$\s+500\.00/);
    assert.match(stdout, /DeepSeek V3/);
    assert.match(stdout, /Margem Bruta:/);
    assert.match(stdout, /VIÁVEL/);
  });

  test('CLI audit scan deve executar pog_scanner em fixture limpa e retornar 100/100', () => {
    const stdout = execSync(`${CLI_BIN} audit scan tests/fixtures/clean_project`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
    assert.match(stdout, /POG Scanner — Relatório de Due Diligence/);
    assert.match(stdout, /Score:\*{0,2}\s+100\/100/);
    assert.match(stdout, /Enterprise Grade — Aprovado para M&A/);
  });

  test('CLI audit licenses deve executar license_audit e retornar 100/100', () => {
    const stdout = execSync(`${CLI_BIN} audit licenses .`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
    assert.match(stdout, /AUDITORIA DE LICENÇAS/);
    assert.match(stdout, /Conformidade de Propriedade Intelectual Aprovada/);
  });

  test('CLI audit orphan deve verificar rastreabilidade DO-178C e retornar 0', () => {
    const stdout = execSync(`${CLI_BIN} audit orphan . --strict`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
    assert.match(stdout, /Verificação de Código Órfão e Dead Code/);
    assert.match(stdout, /DO-178C Nível A \/ NASA IV&V/);
    assert.match(stdout, /100\.0%/);
    assert.match(stdout, /DO-178C APROVADO/);
  });

  test('CLI audit deps deve validar lockfile e mitigar slopsquatting', () => {
    const stdout = execSync(`${CLI_BIN} audit deps .`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
    assert.match(stdout, /Anti-Slopsquatting/);
    assert.match(stdout, /NIST SP 800-218A/);
    assert.match(stdout, /APROVADO/);
  });

  test('CLI audit sbom deve gerar relatório CycloneDX JSON', () => {
    const stdout = execSync(`${CLI_BIN} audit sbom .`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
    assert.match(stdout, /Software Bill of Materials/);
    assert.match(stdout, /CycloneDX/);
    assert.match(stdout, /SBOM gerado com sucesso/);
    assert.ok(fs.existsSync(path.join(FRAMEWORK_ROOT, '.usef/reports/sbom.json')));
  });

  test('CLI audit infra deve verificar quotas cgroups e Zero-OOM do Artigo XX', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-usef-infra-audit-'));
    try {
      if (fs.existsSync(tmpDir)) fs.rmSync(tmpDir, { recursive: true, force: true });
      fs.mkdirSync(tmpDir, { recursive: true });

      const validCompose = `
services:
  web:
    image: node:22-alpine
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
    environment:
      - NODE_ENV=production
      - NODE_OPTIONS=--max-old-space-size=384
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 512M
        reservations:
          memory: 128M
    healthcheck:
      test: ["CMD-SHELL", "wget --spider http://127.0.0.1:3000 || exit 1"]
      interval: 10s
`;
      fs.writeFileSync(path.join(tmpDir, 'docker-compose.prod.yml'), validCompose);
      const stdout = execSync(`${CLI_BIN} audit infra ${tmpDir}`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
      assert.match(stdout, /USEF Art\. XX/);
      assert.match(stdout, /Pontuação de Resiliência: 100\/100/);
      assert.match(stdout, /APROVADO/);
    } finally {
      if (fs.existsSync(tmpDir)) fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test('CLI handoff deve exibir status e próximo prompt', () => {
    const statusOut = execSync(`${CLI_BIN} handoff status .`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
    assert.match(statusOut, /Status da Sprint/);

    const nextOut = execSync(`${CLI_BIN} handoff next .`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
    assert.match(nextOut, /PROMPT PARA NOVA SESSÃO/);
    assert.match(nextOut, /\/usef-forward/);
  });

  test('CLI update --help deve exibir manual de atualização e sincronização', () => {
    const stdout = execSync(`${CLI_BIN} update --help`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
    assert.match(stdout, /USEF Update — Sincronização e Atualização/);
    assert.match(stdout, /--check/);
    assert.match(stdout, /--dry-run/);
    assert.match(stdout, /--self/);
  });

  test('CLI update deve sincronizar artefatos em projeto inicializado', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-dogfood-update-suite-'));
    try {
      if (fs.existsSync(tmpDir)) {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }

      // 1. Inicializa projeto
      execSync(`${CLI_BIN} init ${tmpDir}`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });

      // 2. Executa update com --check
      const checkOut = execSync(`${CLI_BIN} update ${tmpDir} --check`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
      assert.match(checkOut, /MODO VERIFICAÇÃO/);
      assert.match(checkOut, /Sumário:/);

      // 3. Executa update com --dry-run
      const dryOut = execSync(`${CLI_BIN} update ${tmpDir} --dry-run`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
      assert.match(dryOut, /MODO SIMULAÇÃO/);

      // 4. Executa update real
      const realOut = execSync(`${CLI_BIN} update ${tmpDir}`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
      assert.match(realOut, /Sincronização concluída com sucesso/);
      assert.ok(fs.existsSync(path.join(tmpDir, '.usef/USEF_CONTEXT.md')));
      assert.ok(fs.existsSync(path.join(tmpDir, '.cursorrules')));
      assert.ok(fs.existsSync(path.join(tmpDir, 'CLAUDE.md')));
    } finally {
      if (fs.existsSync(tmpDir)) {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    }
  });

  test('CLI update em diretório sem USEF deve avisar usuário', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-dogfood-update-empty-'));
    try {
      if (fs.existsSync(tmpDir)) fs.rmSync(tmpDir, { recursive: true, force: true });
      fs.mkdirSync(tmpDir, { recursive: true });

      const stdout = execSync(`${CLI_BIN} update ${tmpDir}`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
      assert.match(stdout, /Nenhum projeto USEF encontrado/);
    } finally {
      if (fs.existsSync(tmpDir)) fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test('CLI dev plan deve exibir o workflow do modo pedido', () => {
    const stdout = execSync(`${CLI_BIN} dev plan bugfix`, { cwd: FRAMEWORK_ROOT, encoding: 'utf-8' });
    assert.match(stdout, /Modo BUGFIX/);
    assert.ok(stdout.includes(fs.readFileSync(path.join(FRAMEWORK_ROOT, 'workflows/bugfix/WORKFLOW.md'), 'utf-8')));
  });

  test('CLI comando inválido deve falhar com exit code diferente de 0', () => {
    assert.throws(
      () => {
        execSync(`${CLI_BIN} subcomando-inexistente-xyz`, { cwd: FRAMEWORK_ROOT, stdio: 'pipe' });
      },
      (err) => {
        return err.status !== 0;
      }
    );
  });
});
