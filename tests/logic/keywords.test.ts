import test from 'node:test';
import assert from 'node:assert/strict';
import { interrupts, validateKeywords } from '../../src/../src/logic/keywords.ts';

test('interrupt table from docs/design/keywords.md', () => {
  assert.equal(interrupts([], []), true);
  assert.equal(interrupts([], ['unflinching']), false);
  assert.equal(interrupts(['chip'], []), false);
  assert.equal(interrupts(['chip'], ['unflinching']), false);
  assert.equal(interrupts(['breaker'], ['unflinching']), true);
  assert.equal(interrupts(['breaker'], []), true);
});

test('chip and breaker together are rejected', () => {
  assert.throws(() => validateKeywords(['chip', 'breaker']), /chip and breaker/);
  validateKeywords(['chip', 'unflinching']);
});
