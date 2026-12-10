// In-run growth content: the XP curve (each level-up is an augment pick, D-128), augments and shop potions. Tuning knobs live here.
// ponytail: placeholder numbers; balance comes with playtesting.

import type { GrowthConfig } from '../logic/growth.ts';

export const GROWTH: GrowthConfig = {
  xpBase: 20, // level 0 → 1 needs 20 XP, then 30, 40, ...
  xpStep: 10,
  potions: [
    { id: 'strength', name: 'Strength', price: 40, fights: 3, modifiers: [{ stat: 'power', add: 5 }] },
    { id: 'iron skin', name: 'Iron skin', price: 40, fights: 3, modifiers: [{ stat: 'defense', add: 50 }] },
  ],
  // ponytail: placeholder augments (D-117), each about half a tree node; real content comes with the directions.
  augments: [
    { id: 'hardy', name: 'Hardy', text: '+5 Max HP, and heals as much.', modifiers: [{ stat: 'maxHp', add: 5 }] },
    // The old level-up bonuses, now generic augments (D-128), until equipment carries stats.
    { id: 'tough', name: 'Tough', text: '+15 Max HP, and heals as much.', modifiers: [{ stat: 'maxHp', add: 15 }] },
    { id: 'strong', name: 'Strong', text: '+4 Power: all your damage grows.', modifiers: [{ stat: 'power', add: 4 }] },
    { id: 'guarded', name: 'Guarded', text: '+15 Defense.', modifiers: [{ stat: 'defense', add: 15 }] },
    { id: 'leech', name: 'Leech', text: '+8% Lifesteal: heal a share of the damage you deal.', modifiers: [{ stat: 'lifesteal', add: 8 }] },
    { id: 'heavy-boot', name: 'Heavy Boot', text: 'Kick hits for 5 more.', build: 'aug-boot', needs: 'kick' },
    { id: 'thick-hide', name: 'Thick Hide', direction: 'Warrior', text: '+5 Defense.', modifiers: [{ stat: 'defense', add: 5 }] },
    { id: 'steady-guard', name: 'Steady Guard', direction: 'Warrior', text: 'Bracing gives 1 Momentum.', build: 'aug-guard', needs: 'brace' },
    { id: 'keen-edge', name: 'Keen Edge', direction: 'Rogue', text: '+10 Crit Damage.', modifiers: [{ stat: 'critDamage', add: 10 }] },
    { id: 'light-dash', name: 'Light Dash', direction: 'Rogue', text: 'Dash hits for 5 more.', build: 'aug-dash', needs: 'dash' },
    { id: 'steady-aim', name: 'Steady Aim', direction: 'Archer', text: 'Arrow Shot hits for 5 more.', build: 'aug-aim', needs: 'bow' },
    { id: 'overflow', name: 'Overflow', direction: 'Mage', text: 'Each kill gives 1 Momentum.', build: 'aug-overflow' },
    { id: 'deep-well', name: 'Deep Well', direction: 'Mage', text: '+1 Max Mana.', modifiers: [{ stat: 'maxMana', add: 1 }], needs: 'arcane' },
  ],
};
