// Act content: how each act's run map is built. Tuning knobs for map size and room mix live here.

import type { ActConfig, FightTier } from '../logic/run.ts';
import { FIGHTS } from './brawl.ts';

const pool = (tier: FightTier) => FIGHTS.filter((f) => f.tier === tier).map((f) => f.name);

export const ACT_1: ActConfig = {
  floors: 9, // + the boss = 10 rooms per route
  cols: 5,
  paths: 4,
  specialFrom: 2,
  weights: { fight: 6, elite: 2, heal: 2, shop: 2 },
  healFraction: 0.3,
  encounters: { fight: pool('fight'), elite: pool('elite'), boss: pool('boss') },
  // The boss ends the run, so it pays nothing.
  rewards: { fight: { xp: 10, gold: 15 }, elite: { xp: 25, gold: 35 }, boss: { xp: 0, gold: 0 } },
};

/**
 * Until a character has the trunk's basics, runs are quietly easier, so the first ones can be won with
 * Step and Punch alone (D-097): a quarter of each kind of enemy (at least one), at half HP.
 */
export const EASIER = { share: 25, hp: 50 };
export const ACT_1_EASY: ActConfig = { ...ACT_1, easier: EASIER };
