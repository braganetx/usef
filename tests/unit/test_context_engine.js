/**
 * TEST-002: Testes Unitários do Motor Cirúrgico de Contexto
 * Rastreabilidade: REQ-002 -> DOMAIN-002 -> ARCH-001 -> ADR-002 -> SPEC-002 -> TEST-002
 */

const { test, describe } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { runContext } = require('../../cli/commands/context');

describe('Context-on-Demand Engine Tests', () => {
  function captureConsole(fn) {
    let output = '';
    const originalLog = console.log;
    console.log = (...args) => {
      output += args.join(' ') + '\n';
    };
    try {
      fn();
    } finally {
      console.log = originalLog;
    }
    return output;
  }

  test('Geração de contexto para fase de Produto deve conter CONSTITUTION e FILTRO-MORTE-SUBITA', () => {
    const output = captureConsole(() => runContext(['product']));
    assert.match(output, /<!-- USEF CONTEXT: PILAR 1 - PRODUTO E VIABILIDADE -->/);
    assert.match(output, /CONSTITUTION\.md/);
    assert.match(output, /FILTRO-MORTE-SUBITA/);
    assert.match(output, /SCORECARD-PRODUTO/);
    // Validação aproximada de tokens (1 token ~= 4 caracteres em média)
    const estimatedTokens = output.length / 4;
    assert.ok(estimatedTokens < 4500, `Estimativa de tokens (${estimatedTokens}) excedeu o teto de 4.500`);
  });

  test('Geração de contexto para fase de Planejamento Greenfield deve conter AGENTS e WORKFLOW', () => {
    const output = captureConsole(() => runContext(['plan', 'greenfield']));
    assert.match(output, /<!-- USEF CONTEXT: PILAR 2 - ENGENHARIA \(MODO GREENFIELD\) -->/);
    assert.match(output, /AGENTS\.md/);
    assert.match(output, /WORKFLOW: Greenfield/);
    const estimatedTokens = output.length / 4;
    assert.ok(estimatedTokens < 5500, `Estimativa de tokens (${estimatedTokens}) excedeu o teto de 5.500`);
  });

  test('Geração de contexto atômico para implementação de Tarefa deve injetar restrições Anti-POG', () => {
    const output = captureConsole(() => runContext(['task', 'Implementar Auth JWT']));
    assert.match(output, /# TAREFA ATIVA: Implementar Auth JWT/);
    assert.match(output, /Zero POG \(Artigo XI\)/);
    assert.match(output, /TDD Obrigatório \(Artigo VII\)/);
    assert.match(output, /Rastreabilidade Bidirecional/);
    const estimatedTokens = output.length / 4;
    assert.ok(estimatedTokens < 3500, `Estimativa de tokens (${estimatedTokens}) excedeu o teto de 3.500`);
  });

  test('Geração de contexto para Auditoria M&A deve conter SCORING-GUIDE e MASTER-CHECKLIST', () => {
    const output = captureConsole(() => runContext(['audit']));
    assert.match(output, /<!-- USEF CONTEXT: PILAR 3 - DUE DILIGENCE E AUDITORIA M&A -->/);
    assert.match(output, /SCORING_GUIDE/);
    assert.match(output, /Master Checklist/);
  });
});
