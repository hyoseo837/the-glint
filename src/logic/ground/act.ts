// The short act: six fights in a row. HP and gold carry over; a rest before the elite and before the boss.

import { GROUND_FIGHTS, type GroundFight } from '../../content/ground/fights.ts';
import { createRng, shuffled } from '../random.ts';
import { newFight } from './turn.ts';
import type { State } from './state.ts';

const PLAN: GroundFight['floors'][] = ['1-3', '1-3', '3-6', 'elite', '6-9', 'boss'];
/** The share of Max HP a rest gives back. */
const REST = 0.3;

export interface Act {
  fights: GroundFight[];
  index: number;
  seed: number;
  hp: number;
  gold: number;
}

export function newAct(seed: number): Act {
  const rng = createRng(seed);
  const pools = new Map(PLAN.map((floors) => [floors, shuffled(rng, GROUND_FIGHTS.filter((f) => f.floors === floors))]));
  return { fights: PLAN.map((floors) => pools.get(floors)!.pop()!), index: 0, seed, hp: 100, gold: 100 };
}

export const restsBefore = (a: Act) => ['elite', 'boss'].includes(a.fights[a.index]!.floors);

/** The act's current fight, rested first if a rest comes before it. */
export function actFight(a: Act, nodes: string[], strength: number, main: string): State {
  const s = newFight(a.fights[a.index]!, nodes, strength, a.seed + a.index, main);
  s.hero.hp = Math.min(s.hero.maxHp, a.hp + (restsBefore(a) ? Math.round(s.hero.maxHp * REST) : 0));
  s.gold = a.gold;
  return s;
}

/** The act after winning `s`. */
export const wonFight = (a: Act, s: State): Act => ({ ...a, index: a.index + 1, hp: s.hero.hp, gold: s.gold });
