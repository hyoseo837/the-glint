import test from 'node:test';
import assert from 'node:assert/strict';
import { interrupts } from '../../src/logic/keywords.ts';

test('interrupt table from docs/design/keywords.md', () => {
  assert.equal(interrupts([], []), true);
  assert.equal(interrupts([], ['unflinching']), false);
  assert.equal(interrupts(['chip'], []), false);
  assert.equal(interrupts(['chip'], ['unflinching']), false);
});
