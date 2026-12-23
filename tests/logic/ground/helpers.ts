import { newFight } from '../../../src/logic/ground/turn.ts';
import type { Foe, State } from '../../../src/logic/ground/state.ts';
import { GROUND_FIGHTS } from '../../../src/content/ground/fights.ts';
import { FOES, type FoeKind } from '../../../src/content/ground/foes.ts';

/** An empty board with the hero in the middle (8, 6) and these enemies. */
export function board(nodes: string[], foes: [FoeKind, number, number][]): State {
  const s = newFight(GROUND_FIGHTS[0]!, nodes, 1, 1);
  s.rocks = [];
  s.stones = [];
  s.hero.pos = { q: 8, r: 6 };
  s.foes = foes.map(([kind, q, r], i): Foe => ({ id: i + 1, kind, pos: { q, r }, hp: FOES[kind].hp, maxHp: FOES[kind].hp, facing: 3, beat: 0, intent: { t: 'none' }, vulnerable: false, weak: false, slow: null, pushedTurn: -9, rammed: false, dazed: false }));
  return s;
}
export const lost = (s: State, i = 0) => s.foes[i]!.maxHp - s.foes[i]!.hp;
