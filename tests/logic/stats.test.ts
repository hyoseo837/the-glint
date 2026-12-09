import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE_STATS, type Stats, hitDamage, reduceByPercent, withModifiers } from '../../src/../src/logic/stats.ts';

const unit = (s: Partial<Stats> = {}): Stats => ({ ...BASE_STATS, maxHp: 100, ...s });

test('reduceByPercent rounds up: the Haste breakpoints from stats.md', () => {
  assert.equal(reduceByPercent(3, 33), 3);
  assert.equal(reduceByPercent(3, 34), 2);
  assert.equal(reduceByPercent(4, 24), 4);
  assert.equal(reduceByPercent(4, 25), 3);
  assert.equal(reduceByPercent(5, 20), 4);
  assert.equal(reduceByPercent(5, 100), 0);
  assert.equal(reduceByPercent(5, 150), 0); // capped
  assert.equal(reduceByPercent(0, 50), 0);
});

test('modifiers add up; reduction stats cap at 100, others do not', () => {
  const s = withModifiers(unit(), [
    { stat: 'power', add: 5 },
    { stat: 'power', add: 3 },
    { stat: 'haste', add: 80 },
    { stat: 'haste', add: 40 },
    { stat: 'lifesteal', add: 250 },
  ]);
  assert.deepEqual([s.power, s.haste, s.lifesteal], [18, 100, 250]);
});

test('hit damage: Power %, weak, crit, Defense; rounded; at least 1', () => {
  assert.equal(hitDamage(200, unit(), unit(), false), 20);
  assert.equal(hitDamage(200, unit(), unit(), true), 24);
  assert.equal(hitDamage(200, unit({ critDamage: 150 }), unit(), true), 30);
  assert.equal(hitDamage(200, unit(), unit({ defense: 100 }), false), 10);
  assert.equal(hitDamage(200, unit(), unit(), false, 50), 10);
  assert.equal(hitDamage(10, unit(), unit({ defense: 1000 }), false), 1);
  assert.equal(hitDamage(0, unit(), unit(), true), 0);
});
