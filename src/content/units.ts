// Unit content: stats and skills. Encounters place these on a board.

import type { UnitSpec } from '../logic/battle.ts';
import { AIMED_SHOT, BASH, CRUSH, SLASH, SLOW_STEP, SMASH, STEP } from './actions.ts';

export type UnitTemplate = Pick<UnitSpec, 'hp' | 'speed' | 'skills'>;

export const HERO: UnitTemplate = { hp: 10, skills: [STEP, SLASH, BASH] };

/** Walks up and smashes. Its long windup is the opening to interrupt. */
export const GOBLIN: UnitTemplate = { hp: 6, speed: 2, skills: [SMASH, SLOW_STEP] };

/** Lines up and shoots. Unflinching, so only a breaker stops the shot. */
export const ARCHER: UnitTemplate = { hp: 4, speed: 1, skills: [AIMED_SHOT, SLOW_STEP] };

/** Slow and tough; its unflinching crush hits all three front tiles. */
export const BRUTE: UnitTemplate = { hp: 10, speed: 0, skills: [CRUSH, SLOW_STEP] };
