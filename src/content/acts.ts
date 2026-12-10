// Act content: how each act's run map is built. Tuning knobs for map size and room mix live here.

import type { ActConfig, FightTier } from '../logic/run.ts';
import { FIGHTS } from './brawl.ts';

const pool = (tier: FightTier) => FIGHTS.filter((f) => f.tier === tier).map((f) => f.name);

// Elites pay more XP, so the next augment comes sooner (D-128). Bosses pay the same.
const ELITE_REWARD = { xp: 40, gold: 35 };

export const ACT_1: ActConfig = {
  name: 'Act 1',
  rewardMult: 1,
  floors: 9, // + the boss = 10 rooms per route
  cols: 5,
  paths: 4,
  specialFrom: 2,
  weights: { fight: 6, elite: 2, heal: 2, shop: 2 },
  healFraction: 0.3,
  encounters: { fight: pool('fight'), elite: pool('elite'), boss: pool('boss') },
  encounterFloors: Object.fromEntries(FIGHTS.flatMap((f) => (f.floors ? [[f.name, f.floors]] : []))),
  // The last act's boss ends the run, so its reward is never paid.
  rewards: { fight: { xp: 10, gold: 15 }, elite: ELITE_REWARD, boss: ELITE_REWARD },
};

// ponytail: acts 2-3 are act 1 again (D-153, D-169); their own fights, bosses and numbers come in the content phase.
export const ACTS: ActConfig[] = [ACT_1, { ...ACT_1, name: 'Act 2' }, { ...ACT_1, name: 'Act 3' }];

