// Depths (D-144): each one keeps the rules of the ones before it and adds one. The player picks the depth of each run
// among the open ones; winning at the deepest open depth opens the next. More depths are more entries here.
// ponytail: placeholder rules; balance comes with playtesting.

import type { ActConfig, FoeRule } from '../logic/run.ts';
import type { DepthPoints } from '../logic/tree.ts';
import { ACT_1, ACTS } from './acts.ts';

export interface Depth {
  /** The rule it adds, in plain words; none at depth 1. */
  adds?: string;
  /** What the rule changes in the act; never mutates its input. */
  apply?: (act: ActConfig) => ActConfig;
  /** What a run at this depth pays in meta points. */
  points: DepthPoints;
}

/** Rules for the enemies, added to the act's. */
const foes = (...rules: FoeRule[]) => (act: ActConfig): ActConfig => ({ ...act, foes: [...(act.foes ?? []), ...rules] });

const UNSTOPPABLE = "can't be interrupted; only a push into a rock, a keg or the edge stops it.";
/**
 * Depth 5 (D-154): every enemy kind gets one upgrade of its own, named on its card. Called goblins are goblins too.
 */
const UPGRADES: FoeRule[] = [
  { text: 'Depth 5: 80 HP instead of 60.', kinds: ['goblin'], hp: 80 },
  // Its shot's line starts next to it, not 2 tiles out (the archer's usual pattern in src/content/brawl.ts, plus one tile).
  { text: 'Depth 5: shoots you up close too: its arrows also hit the tile next to it.', kinds: ['archer'], skills: { shot: { effect: { pattern: [1, 2, 3, 4, 5].map((q) => ({ q, r: 0 })) } } } },
  { text: 'Depth 5: its flail pushes you 1 tile away. Pushed into something, you take 20 more.', kinds: ['flailer'], skills: { flail: { effect: { knockback: 1, collide: 200, radial: true } } } },
  { text: `Depth 5: its stomp ${UNSTOPPABLE}`, kinds: ['brute'], unflinching: true },
  { text: 'Depth 5: carries 3 shields.', kinds: ['shieldbearer'], shield: 3 },
  { text: 'Depth 5: its nets hold you 2 turns.', kinds: ['snarer'], skills: { net: { effect: { statuses: [{ id: 'rooted', ticks: 2 }] } } } },
  { text: `Depth 5: its lunge ${UNSTOPPABLE}`, kinds: ['duelist'], unflinching: true },
  { text: `Depth 5: its bite ${UNSTOPPABLE}`, kinds: ['glutton'], unflinching: true },
  { text: 'Depth 5: guards every turn, with no rest.', kinds: ['sentry'], skills: { guard: { recovery: 0 } } },
  { text: 'Depth 5: keeps up to 3 goblins.', kinds: ['summoner'], skills: { call: { effect: { max: 3 } } } },
  { text: 'Depth 5: 250 HP instead of 200.', kinds: ['chief'], hp: 250 },
];

/** Every fight's floors 2 sooner, never below 1; a range reaching the last floor keeps reaching it, so no floor runs out of fights. */
const sooner = (act: ActConfig): ActConfig => ({
  ...act,
  encounterFloors: Object.fromEntries(Object.entries(act.encounterFloors ?? {}).map(([name, [from, to]]) => [name, [Math.max(1, from - 2), to >= act.floors ? to : Math.max(1, to - 2)]])),
});

/** Fights pay a third less gold. */
const lessGold = (act: ActConfig): ActConfig => ({
  ...act,
  rewards: Object.fromEntries(Object.entries(act.rewards).map(([tier, r]) => [tier, { ...r, gold: Math.round((r.gold * 2) / 3) }])) as ActConfig['rewards'],
});

export const DEPTHS: Depth[] = [
  { points: { room: 1, win: 5, first: 10 } },
  { adds: 'Rests heal 20% instead of 30%.', apply: (act) => ({ ...act, healFraction: 0.2 }), points: { room: 2, win: 10, first: 20 } },
  { adds: 'Shops sell 1 item instead of 2.', apply: (act) => ({ ...act, shopItems: 1 }), points: { room: 2, win: 10, first: 20 } },
  { adds: 'More elites on the map.', apply: (act) => ({ ...act, weights: { ...act.weights, elite: 3, fight: 5 } }), points: { room: 2, win: 10, first: 20 } },
  { adds: 'Enemies come upgraded: each kind has its own upgrade, named on its card.', apply: foes(...UPGRADES), points: { room: 3, win: 15, first: 30 } },
  { adds: 'Harder fights come 2 floors sooner.', apply: sooner, points: { room: 3, win: 15, first: 30 } },
  { adds: 'A Sentry stands in every normal fight from floor 4.', apply: foes({ text: 'Depth 7: stands in every normal fight from floor 4.', tiers: ['fight'], fromFloor: 4, add: 'sentry', near: 3 }), points: { room: 3, win: 15, first: 30 } },
  { adds: 'Fights pay a third less gold.', apply: lessGold, points: { room: 4, win: 20, first: 40 } },
  { adds: 'Every enemy starts each of your turns with 5 Block.', apply: foes({ text: 'Depth 9: starts each of your turns with 5 Block.', block: 5 }), points: { room: 4, win: 20, first: 40 } },
  { adds: 'The boss brings a Summoner.', apply: foes({ text: 'Depth 10: came with the boss.', tiers: ['boss'], add: 'summoner', near: 6 }), points: { room: 4, win: 20, first: 40 } },
];

/** An act (act 1 if unset) at depth `n` (1-based): every rule up to it, applied in order. */
export const depthAct = (n: number, base: ActConfig = ACT_1): ActConfig => DEPTHS.slice(0, n).reduce((act, d) => d.apply?.(act) ?? act, base);

/** A run's acts at depth `n`: the rules apply in every one. */
export const depthActs = (n: number): ActConfig[] => ACTS.map((act) => depthAct(n, act));

/** Everything depth `n` adds, earlier depths' rules included. */
export function depthRules(n: number): string[] {
  const rules = DEPTHS.slice(0, n).flatMap((d) => d.adds ?? []);
  return rules.length ? rules : ['No extra rules: the game as it is.'];
}
