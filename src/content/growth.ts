// In-run growth content: the XP curve, level-up bonuses and shop potions. Tuning knobs live here.
// ponytail: placeholder numbers; balance comes with playtesting.

import type { GrowthConfig } from '../logic/growth.ts';

export const GROWTH: GrowthConfig = {
  xpBase: 20, // level 0 → 1 needs 20 XP, then 30, 40, ...
  xpStep: 10,
  levelChoices: 3,
  // Only what changes a fight: in the brawl, Haste, Tenacity, Cooldown Reduction and Crit Damage barely do (D-092).
  levelPool: [
    { stat: 'maxHp', add: 15 },
    { stat: 'power', add: 4 },
    { stat: 'defense', add: 15 },
    { stat: 'lifesteal', add: 8 },
  ],
  potions: [
    { id: 'strength', name: 'Strength', price: 40, fights: 3, modifiers: [{ stat: 'power', add: 5 }] },
    { id: 'iron skin', name: 'Iron skin', price: 40, fights: 3, modifiers: [{ stat: 'defense', add: 50 }] },
  ],
};
