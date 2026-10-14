const { test } = require('node:test');
const assert = require('node:assert');
const { calculateSum } = require('./index');

test('calculateSum deve somar corretamente', () => {
  assert.strictEqual(calculateSum(2, 3), 5);
});
