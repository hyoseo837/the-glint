// Action content. Patterns are offsets from the user facing direction 0 (right):
// (1,0) = front, (1,-1) = front-left, (0,1) = front-right, (2,0) = two tiles ahead.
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
  effect: { type: 'hit', damage: 2, pattern: [{ q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: 1 }] },
};

/** Player: slow, weak, but breaks even unflinching windups. */
export const BASH: ActionDef = {
  id: 'bash',
  windup: 2,
  active: 1,
  recovery: 1,
  keywords: ['breaker'],
  effect: { type: 'hit', damage: 1, pattern: [{ q: 1, r: 0 }] },
};

/** Goblin: slow heavy blow on the front tile. Any hit interrupts it. */
export const SMASH: ActionDef = {
  id: 'smash',
  windup: 3,
  active: 1,
  recovery: 2,
  effect: { type: 'hit', damage: 3, pattern: [{ q: 1, r: 0 }] },
};

/** Archer: a line of three, unflinching, so only a breaker stops it. */
export const AIMED_SHOT: ActionDef = {
  id: 'aimed shot',
  windup: 2,
  active: 1,
  recovery: 3,
  keywords: ['unflinching'],
  effect: { type: 'hit', damage: 2, pattern: [{ q: 1, r: 0 }, { q: 2, r: 0 }, { q: 3, r: 0 }] },
};

/** Brute: very slow, wide, heavy, and unflinching. Dodge it or break it. */
export const CRUSH: ActionDef = {
  id: 'crush',
  windup: 4,
  active: 1,
  recovery: 2,
  keywords: ['unflinching'],
  effect: { type: 'hit', damage: 5, pattern: [{ q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: 1 }] },
};
