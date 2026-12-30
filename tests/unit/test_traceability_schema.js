/**
 * TEST-005: Validação da Matriz de Rastreabilidade e Conformidade com Schema
 * Rastreabilidade: REQ-002 -> ARCH-001 -> ADR-002 -> SPEC-004 -> TEST-005
 */

const { test, describe } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

describe('Traceability Matrix & Schema Conformance Tests', () => {
  const rootDir = path.resolve(__dirname, '../..');
  const schemaPath = path.join(rootDir, 'schemas/traceability.schema.json');
  const instancePath = fs.existsSync(path.join(rootDir, '.usef/reports/traceability.json'))
    ? path.join(rootDir, '.usef/reports/traceability.json')
    : path.join(rootDir, '.usef/reports/traceability.json');

  test('traceability.schema.json deve existir e ser JSON válido', () => {
    assert.ok(fs.existsSync(schemaPath), 'Schema de rastreabilidade deve existir');
    const raw = fs.readFileSync(schemaPath, 'utf-8');
    const schema = JSON.parse(raw);
    assert.strictEqual(schema.type, 'object');
    assert.ok(schema.properties && schema.properties.requirements);
  });

  test('Relatório de rastreabilidade deve validar estritamente contra o schema', () => {
    assert.ok(fs.existsSync(instancePath), 'Instância de rastreabilidade deve existir');
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
    const data = JSON.parse(fs.readFileSync(instancePath, 'utf-8'));

    // Validação estrutural do Root
    assert.strictEqual(typeof data, 'object');
    for (const reqField of schema.required) {
      assert.ok(reqField in data, `Campo obrigatório ausente na raiz: ${reqField}`);
    }

    if (schema.additionalProperties === false) {
      const allowed = new Set([...schema.required, ...Object.keys(schema.properties || {})]);
      for (const k of Object.keys(data)) {
        assert.ok(allowed.has(k), `Propriedade raiz não permitida: ${k}`);
      }
    }

    // Validação dos requisitos
    const reqPattern = new RegExp('^REQ-[0-9]{3,}$');
    const reqSchema = schema.properties.requirements.patternProperties['^REQ-[0-9]{3,}$'];
    assert.ok(Object.keys(data.requirements).length > 0, 'Deve conter ao menos um requisito');

    for (const [reqId, reqVal] of Object.entries(data.requirements)) {
      assert.match(reqId, reqPattern, `ID do requisito ${reqId} deve seguir padrão REQ-XXX`);
      for (const reqProp of reqSchema.required) {
        assert.ok(reqProp in reqVal, `Requisito ${reqId} deve possuir campo ${reqProp}`);
      }
      assert.ok(reqSchema.properties.confidence.enum.includes(reqVal.confidence), `Confiança inválida em ${reqId}`);
      assert.ok(reqSchema.properties.status.enum.includes(reqVal.status), `Status inválido em ${reqId}`);

      const allowedReq = new Set(Object.keys(reqSchema.properties));
      for (const k of Object.keys(reqVal)) assert.ok(allowedReq.has(k), `Propriedade não permitida em ${reqId}: ${k}`);
      const stamp = new RegExp(reqSchema.properties.scenarios.additionalProperties.pattern);
      assert.ok(Object.keys(reqVal.scenarios).length > 0, `${reqId} deve ter cenários ligados`);
      for (const [title, value] of Object.entries(reqVal.scenarios)) assert.match(value, stamp, `${reqId}: ${title}`);

      // Validação das evidências
      if (reqVal.evidence_links) {
        assert.ok(Array.isArray(reqVal.evidence_links), 'evidence_links deve ser array');
        for (const ev of reqVal.evidence_links) {
          assert.ok(ev.type, 'Evidência deve ter tipo');
          if (ev.command) {
            assert.strictEqual(typeof ev.exit_code, 'number', 'Evidência com comando deve ter exit_code numérico');
          }
        }
      }
    }
  });

  test('Todo requisito deve possuir rastreabilidade bidirecional mínima (spec, task, test)', () => {
    const data = JSON.parse(fs.readFileSync(instancePath, 'utf-8'));
    for (const [id, req] of Object.entries(data.requirements)) {
      assert.ok(req.specifications.length > 0, `${id} deve ter especificações vinculadas`);
      assert.ok(req.tasks.length > 0, `${id} deve ter tarefas vinculadas`);
      assert.ok(req.tests.length > 0, `${id} deve ter testes vinculados`);
    }
  });

  test('Regra de Ouro RTM: Requisito só pode ser VERIFIED se todas as evidências executáveis passarem (exit_code === 0)', () => {
    const data = JSON.parse(fs.readFileSync(instancePath, 'utf-8'));
    for (const [id, req] of Object.entries(data.requirements)) {
      if (req.evidence_links) {
        for (const ev of req.evidence_links) {
          if (ev.command) {
            if (req.status === 'VERIFIED') {
              assert.strictEqual(ev.exit_code, 0, `Requisito ${id} está VERIFIED mas possui evidência com exit_code !== 0`);
              assert.strictEqual(req.confidence, 'CONFIRMED', `Requisito ${id} VERIFIED deve ter confiança CONFIRMED`);
            }
          }
        }
      }
    }
  });

  test('Rastreabilidade Reversa: Deve mapear código e testes de volta aos requisitos correspondentes', () => {
    const data = JSON.parse(fs.readFileSync(instancePath, 'utf-8'));
    const reverseMap = {};
    for (const [id, r] of Object.entries(data.requirements)) {
      const files = [...(r.code_files || []), ...(r.tests || []), ...(r.specifications || [])];
      for (const f of files) {
        if (!reverseMap[f]) reverseMap[f] = [];
        reverseMap[f].push(id);
      }
    }

    assert.ok(Object.keys(reverseMap).length >= 10, 'Deve conter mapeamento reverso de ao menos 10 artefatos');
    assert.ok(reverseMap['cli/bin/usef'].includes('REQ-004'), 'cli/bin/usef deve rastrear de volta a REQ-004');
    assert.ok(reverseMap['tests/unit/test_unit_economics.py'].includes('REQ-001'), 'test_unit_economics deve rastrear a REQ-001');
  });
});

