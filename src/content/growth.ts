// In-run growth content: the XP curve (each level-up is an augment pick, D-128), augments and shop potions. Tuning knobs live here.
// ponytail: placeholder numbers; balance comes with playtesting.

import type { GrowthConfig } from '../logic/growth.ts';

export const GROWTH: GrowthConfig = {
  // About 2 level-ups (2 augments) in a full act (D-138): level 1 at 30 XP, level 2 at 80, then 150, ...
  xpBase: 30,
  xpStep: 20,
  potions: [
    { id: 'strength', name: 'Strength', price: 40, fights: 3, modifiers: [{ stat: 'power', add: 5 }] },
    { id: 'iron skin', name: 'Iron skin', price: 40, fights: 3, modifiers: [{ stat: 'defense', add: 50 }] },
  ],
  // ponytail: placeholder equipment (D-128), the size of the old level-up bonuses (+15 Max HP, +4 Power, +15 Defense,
  // +8% Lifesteal) since it takes their place; no balance yet.
  items: [
    { id: 'iron-helm', name: 'Iron Helm', slot: 'head', price: 60, modifiers: [{ stat: 'defense', add: 15 }] },
    { id: 'leather-cap', name: 'Leather Cap', slot: 'head', price: 60, modifiers: [{ stat: 'maxHp', add: 15 }] },
    { id: 'hunters-hood', name: "Hunter's Hood", slot: 'head', price: 60, modifiers: [{ stat: 'power', add: 4 }] },
    { id: 'chain-mail', name: 'Chain Mail', slot: 'body', price: 60, modifiers: [{ stat: 'defense', add: 15 }] },
    { id: 'padded-coat', name: 'Padded Coat', slot: 'body', price: 60, modifiers: [{ stat: 'maxHp', add: 15 }] },
    { id: 'vampire-cloak', name: 'Vampire Cloak', slot: 'body', price: 60, modifiers: [{ stat: 'lifesteal', add: 8 }] },
    { id: 'ring-of-power', name: 'Ring of Power', slot: 'trinket', price: 60, modifiers: [{ stat: 'power', add: 4 }] },
    { id: 'amber-charm', name: 'Amber Charm', slot: 'trinket', price: 60, modifiers: [{ stat: 'maxHp', add: 10 }, { stat: 'defense', add: 5 }] },
    { id: 'blood-stone', name: 'Blood Stone', slot: 'trinket', price: 60, modifiers: [{ stat: 'lifesteal', add: 8 }] },
  ],
  // ponytail: placeholder augments (D-138): the engine and the run, never stats or skills. No balance yet.
  augments: [
    { id: 'spare-hand', name: 'Spare Hand', text: '+1 skill slot for this run: {skill} comes along.', slot: true },
    { id: 'field-dressing', name: 'Field Dressing', text: 'Heal 12 HP after every fight you win.', heal: { amount: 12, after: 'fight' } },
    { id: 'campfire', name: 'Campfire Cook', text: 'Rests heal twice as much.', restPercent: 100 },
    { id: 'fat-purse', name: 'Fat Purse', text: 'Fights pay 75% more gold.', goldPercent: 75 },
    { id: 'haggler', name: 'Haggler', text: 'Everything in shops costs a third less.', discount: 33 },
    { id: 'quick-study', name: 'Quick Study', text: 'Fights give 50% more XP: augments come sooner.', xpPercent: 50 },
    { id: 'battle-scars', name: 'Battle Scars', direction: 'Warrior', text: 'Heal 35 HP after every elite you beat.', heal: { amount: 35, after: 'elite' } },
    { id: 'head-start', name: 'Head Start', direction: 'Rogue', text: 'Start every fight with full Momentum (6, not 4).', startMomentum: 6, needs: ['dash', 'unleash'] },
    { id: 'trophy-hunter', name: 'Trophy Hunter', direction: 'Archer', text: 'Elites pay twice the gold and XP.', elitePercent: 100 },
    { id: 'mana-spring', name: 'Mana Spring', direction: 'Mage', text: 'Mana refills 2 a turn, not 1.', build: 'aug-spring', needs: ['arcane'] },
  ],
};
