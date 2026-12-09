import test from 'node:test';
import assert from 'node:assert/strict';
import { type ActivePotion, type PotionDef, addXp, drinkPotion, tickPotions } from '../../src/../src/logic/growth.ts';

const growth = { xpBase: 20, xpStep: 10, levelChoices: 3, levelPool: [], potions: [] };
const strength: PotionDef = { id: 'strength', name: 'Strength', price: 40, fights: 3, modifiers: [{ stat: 'power', add: 3 }] };

test('XP curve: 20, 30, 40, ... with leftovers carried', () => {
  assert.deepEqual(addXp(growth, 0, 0, 19), { level: 0, xp: 19, levels: 0 });
  assert.deepEqual(addXp(growth, 0, 0, 20), { level: 1, xp: 0, levels: 1 });
  assert.deepEqual(addXp(growth, 0, 10, 85), { level: 3, xp: 5, levels: 3 }); // 95 = 20 + 30 + 40 + 5
});

test('drinking an active potion refreshes it instead of stacking', () => {
  let active: ActivePotion[] = [];
  drinkPotion(active, strength);
  active = tickPotions(active);
  assert.equal(active[0]!.fightsLeft, 2);
  drinkPotion(active, strength);
  assert.deepEqual(active.map((a) => a.fightsLeft), [3]);
});
