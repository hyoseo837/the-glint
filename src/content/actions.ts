// Action content. Patterns are offsets from the user facing direction 0 (right):
// (1,0) = front, (1,-1) = front-left, (0,1) = front-right, (2,0) = two tiles ahead.
// Damage is powerPercent: a % of the user's Power (Power 10 → 200% = 20 damage).
// ponytail: placeholder numbers for the combat slice; balance comes with playtesting.

import type { ActionDef } from '../logic/battle.ts';

export const STEP: ActionDef = { id: 'step', windup: 0, active: 1, recovery: 0, effect: { type: 'move' } };

/** Enemies walk at half the player's pace (2 ticks per tile). */
export const SLOW_STEP: ActionDef = { ...STEP, recovery: 1 };

/** Player: quick sweep across the three front tiles. */
export const SLASH: ActionDef = {
  id: 'slash',
  windup: 1,
  active: 1,
  recovery: 1,
  effect: { type: 'hit', powerPercent: 200, pattern: [{ q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: 1 }] },
};

/** Player: slow, weak, but breaks even unflinching windups and shoves the target back. The only breaker, so it has a cooldown. */
export const BASH: ActionDef = {
  id: 'bash',
  windup: 2,
  active: 1,
  recovery: 1,
  cooldown: 3,
  keywords: ['breaker'],
  effect: { type: 'hit', powerPercent: 100, pattern: [{ q: 1, r: 0 }], knockback: 1 },
};

/** Player: quick chip cut that never interrupts, but leaves the target bleeding. */
export const REND: ActionDef = {
  id: 'rend',
  windup: 1,
  active: 1,
  recovery: 0,
  keywords: ['chip'],
  effect: { type: 'hit', powerPercent: 100, pattern: [{ q: 1, r: 0 }], statuses: [{ id: 'bleed', ticks: 3, potency: 10 }] },
};

/**
 * Goblin: heavy blow on the front tile that leaves you weakened (50% less damage). Any hit interrupts it, but a slash
 * only lands in time if started on the first windup tick: after that, dodge and punish the long recovery.
 */
export const SMASH: ActionDef = {
  id: 'smash',
  windup: 2,
  active: 1,
  recovery: 3,
  effect: { type: 'hit', powerPercent: 300, pattern: [{ q: 1, r: 0 }], statuses: [{ id: 'weak', ticks: 3, potency: 50 }] },
};

/** Archer: a line of three, unflinching, so only a breaker stops it. A projectile: rocks give cover. Leaves you vulnerable (hits on you crit). */
export const AIMED_SHOT: ActionDef = {
  id: 'aimed shot',
  windup: 2,
  active: 1,
  recovery: 3,
  keywords: ['unflinching'],
  effect: {
    type: 'hit',
    powerPercent: 200,
    pattern: [{ q: 1, r: 0 }, { q: 2, r: 0 }, { q: 3, r: 0 }],
    statuses: [{ id: 'vulnerable', ticks: 3 }],
    projectile: true,
  },
};

/** Brute: very slow, wide, heavy, and unflinching. Dodge it or break it. */
export const CRUSH: ActionDef = {
  id: 'crush',
  windup: 4,
  active: 1,
  recovery: 2,
  keywords: ['unflinching'],
  effect: {
    type: 'hit',
    powerPercent: 500,
    pattern: [{ q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: 1 }],
    knockback: 1,
    statuses: [{ id: 'stun', ticks: 1 }],
  },
};

/** Mortar: lobbed, so it ignores obstacles. Very slow; blasts a tile 3 ahead and everything around it. */
export const LOB: ActionDef = {
  id: 'lob',
  windup: 4,
  active: 1,
  recovery: 2,
  effect: {
    type: 'hit',
    powerPercent: 200,
    pattern: [
      { q: 3, r: 0 },
      { q: 4, r: 0 },
      { q: 4, r: -1 },
      { q: 3, r: -1 },
      { q: 2, r: 0 },
      { q: 2, r: 1 },
      { q: 3, r: 1 },
    ],
  },
};
