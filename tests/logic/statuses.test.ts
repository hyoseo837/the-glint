import test from 'node:test';
import assert from 'node:assert/strict';
import { type Status, applyStatus, dealtPercent, hasRule } from '../../src/../src/logic/statuses.ts';

test('weak lowers damage dealt by a percentage; vulnerable makes hits against the unit crits', () => {
  const weak = (potency: number): Status => ({ id: 'weak', ticks: 2, potency, appliedTick: 0 });
  assert.equal(dealtPercent([]), 100);
  assert.equal(dealtPercent([weak(30)]), 70);
  assert.equal(dealtPercent([weak(150)]), 0);
  assert.ok(hasRule([{ id: 'vulnerable', ticks: 2, potency: 1, appliedTick: 0 }], 'critsAgainst'));
  assert.ok(!hasRule([weak(30)], 'critsAgainst'));
});

test('reapplying refreshes to the longest duration and strongest potency', () => {
  const s: Status[] = [];
  applyStatus(s, { id: 'bleed', ticks: 3, potency: 1 }, 0);
  applyStatus(s, { id: 'bleed', ticks: 2, potency: 2 }, 4);
  assert.deepEqual(s, [{ id: 'bleed', ticks: 3, potency: 2, appliedTick: 4 }]);
});
