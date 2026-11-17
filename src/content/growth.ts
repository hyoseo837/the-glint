// In-run growth content: the XP curve, level-up bonuses and shop potions. Tuning knobs live here.
// ponytail: placeholder numbers; balance comes with playtesting.

import type { GrowthConfig } from '../logic/growth.ts';

export const GROWTH: GrowthConfig = {
  xpBase: 20, // level 0 → 1 needs 20 XP, then 30, 40, ...
  xpStep: 10,
  levelChoices: 3,
  // Reduction stats (Haste, Cooldown Reduction, Tenacity) come in small steps: they're meant to be hard to get.
  levelPool: [
    { stat: 'maxHp', add: 15 },
    { stat: 'power', add: 2 },
    { stat: 'defense', add: 15 },
    { stat: 'haste', add: 5 },
    { stat: 'critDamage', add: 20 },
    { stat: 'lifesteal', add: 8 },
    { stat: 'tenacity', add: 10 },
    { stat: 'cooldownReduction', add: 10 },
  ],
  potions: [
    { id: 'strength', name: 'Strength', price: 40, fights: 3, modifiers: [{ stat: 'power', add: 3 }] },
    { id: 'iron skin', name: 'Iron skin', price: 40, fights: 3, modifiers: [{ stat: 'defense', add: 50 }] },
    { id: 'swiftness', name: 'Swiftness', price: 50, fights: 3, modifiers: [{ stat: 'haste', add: 34 }] },
  ],
};
