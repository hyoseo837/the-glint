// How the hero's actions are put together.

import type { ActionDef, AttackTag, Effect } from '../logic/battle.ts';

export const INSTANT = { windup: 0, active: 1, recovery: 0 };
/** An attack: tap an enemy to hit the first one in that direction. */
export const lineAttack = (id: string, tags: AttackTag[], effect: Omit<Extract<Effect, { type: 'line' }>, 'type'>): ActionDef => ({ id, ...INSTANT, keywords: ['chip'], tags, effect: { type: 'line', ...effect } });
