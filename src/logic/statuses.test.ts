import test from 'node:test';
import assert from 'node:assert/strict';
import { type Status, applyStatus, modifiedDamage } from './statuses.ts';

test('weak lowers damage dealt, vulnerable raises damage taken, never below 0', () => {
  const weak: Status[] = [{ id: 'weak', ticks: 2, potency: 1, appliedTick: 0 }];
  const vuln: Status[] = [{ id: 'vulnerable', ticks: 2, potency: 2, appliedTick: 0 }];
  assert.equal(modifiedDamage(3, [], []), 3);
  assert.equal(modifiedDamage(3, weak, []), 2);
  assert.equal(modifiedDamage(3, [], vuln), 5);
  assert.equal(modifiedDamage(3, weak, vuln), 4);
  assert.equal(modifiedDamage(1, [{ id: 'weak', ticks: 1, potency: 5, appliedTick: 0 }], []), 0);
});

test('reapplying refreshes to the longest duration and strongest potency', () => {
  const s: Status[] = [];
  applyStatus(s, { id: 'bleed', ticks: 3, potency: 1 }, 0);
  applyStatus(s, { id: 'bleed', ticks: 2, potency: 2 }, 4);
  assert.deepEqual(s, [{ id: 'bleed', ticks: 3, potency: 2, appliedTick: 4 }]);
});
