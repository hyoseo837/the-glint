// Unit content: stats and skills. Encounters place these on a board.

import type { UnitSpec } from '../logic/battle.ts';
import { AIMED_SHOT, BASH, CRUSH, LOB, REND, SLASH, SLOW_STEP, SMASH, STEP } from './actions.ts';

export type UnitTemplate = Pick<UnitSpec, 'hp' | 'stats' | 'speed' | 'skills'>;
// Every unit uses BASE_STATS (Power 10, Defense 0, ...) unless it sets `stats`.

export const HERO: UnitTemplate = { hp: 100, skills: [STEP, SLASH, BASH, REND] };

/** Walks up and smashes (leaves you weakened). Interrupt it early, or dodge the blow and punish its long recovery. */
export const GOBLIN: UnitTemplate = { hp: 60, speed: 2, skills: [SMASH, SLOW_STEP] };

/** Lines up and shoots (leaves you vulnerable). Unflinching, so only a breaker stops the shot. */
export const ARCHER: UnitTemplate = { hp: 40, speed: 1, skills: [AIMED_SHOT, SLOW_STEP] };

/** Slow and tough; its unflinching crush hits all three front tiles, knocks back and stuns. */
export const BRUTE: UnitTemplate = { hp: 100, speed: 0, skills: [CRUSH, SLOW_STEP] };

/** Stays back and lobs blasts over cover. Fragile up close. */
export const MORTAR: UnitTemplate = { hp: 30, speed: 1, skills: [LOB, SLOW_STEP] };
