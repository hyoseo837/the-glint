// Depths (D-144): each one keeps the rules of the ones before it and adds one. The player picks the depth of each run
// among the open ones; winning at the deepest open depth opens the next. More depths are more entries here.
// ponytail: placeholder rules; balance comes with playtesting.

import type { ActConfig, FoeRule } from '../logic/run.ts';
import type { DepthPoints } from '../logic/tree.ts';
import { ACT_1 } from './acts.ts';

export interface Depth {
  /** The rule it adds, in plain words; none at depth 1. */
  adds?: string;
  /** What the rule changes in the act; never mutates its input. */
  apply?: (act: ActConfig) => ActConfig;
  /** What a run at this depth pays in meta points. */
  points: DepthPoints;
}

/** A rule for the enemies, added to the act's. */
const foes = (rule: FoeRule) => (act: ActConfig): ActConfig => ({ ...act, foes: [...(act.foes ?? []), rule] });

export const DEPTHS: Depth[] = [
  { points: { room: 1, win: 5, first: 10 } },
  { adds: 'Rests heal 20% instead of 30%.', apply: (act) => ({ ...act, healFraction: 0.2 }), points: { room: 2, win: 10, first: 20 } },
  { adds: 'Shops sell 1 item instead of 2.', apply: (act) => ({ ...act, shopItems: 1 }), points: { room: 2, win: 10, first: 20 } },
  { adds: 'More elites on the map.', apply: (act) => ({ ...act, weights: { ...act.weights, elite: 3, fight: 5 } }), points: { room: 2, win: 10, first: 20 } },
  { adds: 'Shieldbearers carry 3 shields.', apply: foes({ text: 'Depth 5: carries 3 shields.', kinds: ['shieldbearer'], shield: 3 }), points: { room: 3, win: 15, first: 30 } },
  {
    adds: "In elite fights, big wound-up hits can't be interrupted.",
    apply: foes({ text: "Depth 6: its big hit can't be interrupted; only a kick into something stops it.", tiers: ['elite'], unflinching: true }),
    points: { room: 3, win: 15, first: 30 },
  },
  { adds: 'A Sentry stands in every normal fight from floor 4.', apply: foes({ text: 'Depth 7: stands in every normal fight from floor 4.', tiers: ['fight'], fromFloor: 4, add: 'sentry', near: 3 }), points: { room: 3, win: 15, first: 30 } },
  {
    adds: 'Goblins hit 10% harder every turn they live, up to +50%.',
    apply: foes({ text: 'Depth 8: hits 10% harder every turn it lives, up to +50%.', kinds: ['goblin'], triggers: [{ on: 'turn', do: [{ type: 'grow', percent: 10, max: 50 }] }] }),
    points: { room: 4, win: 20, first: 40 },
  },
  { adds: 'Enemies hit 20% harder.', apply: foes({ text: 'Depth 9: hits 20% harder.', power: 20 }), points: { room: 4, win: 20, first: 40 } },
  { adds: 'The boss brings a Summoner.', apply: foes({ text: 'Depth 10: came with the boss.', tiers: ['boss'], add: 'summoner', near: 6 }), points: { room: 4, win: 20, first: 40 } },
];

/** The act at depth `n` (1-based): every rule up to it, applied in order. */
export const depthAct = (n: number): ActConfig => DEPTHS.slice(0, n).reduce((act, d) => d.apply?.(act) ?? act, ACT_1);

/** Everything depth `n` adds, earlier depths' rules included. */
export function depthRules(n: number): string[] {
  const rules = DEPTHS.slice(0, n).flatMap((d) => d.adds ?? []);
  return rules.length ? rules : ['No extra rules: the game as it is.'];
}
