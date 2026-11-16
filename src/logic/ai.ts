// Enemy decision-making. Deterministic, so enemies stay readable.

import { type ActionDef, type Battle, type Unit, canStep, hitTiles, isFreeToAct } from './battle.ts';
import { type Direction, HEX_DIRECTIONS, hexAdd, hexDistance, hexEquals } from './hex.ts';

const DIRECTIONS: Direction[] = [0, 1, 2, 3, 4, 5];

export interface Choice {
  action: ActionDef;
  dir: Direction;
}

/**
 * What an idle unit does next:
 * 1. a hit skill that would land on the nearest foe from here (skills in listed order, facing first),
 * 2. otherwise a step that gets closer to that foe,
 * 3. otherwise nothing (wait a tick).
 */
export function chooseAction(battle: Battle, unit: Unit): Choice | null {
  if (!isFreeToAct(unit)) return null;
  const foes = battle.units.filter((u) => u.team !== unit.team);
  if (foes.length === 0) return null;
  const foe = foes.reduce((a, b) => (hexDistance(unit.pos, b.pos) < hexDistance(unit.pos, a.pos) ? b : a));

  // Try the current facing first, so an enemy already lined up doesn't turn for no reason.
  const dirs = [unit.facing, ...DIRECTIONS.filter((d) => d !== unit.facing)];
  for (const action of unit.skills) {
    for (const dir of dirs) {
      if (hitTiles(battle, unit.pos, action, dir).some((h) => hexEquals(h, foe.pos))) return { action, dir };
    }
  }

  const step = unit.skills.find((a) => a.effect?.type === 'move');
  if (!step) return null;
  const now = hexDistance(unit.pos, foe.pos);
  let best: Direction | null = null;
  let bestDist = now;
  for (const dir of dirs) {
    if (!canStep(battle, unit, dir)) continue;
    const d = hexDistance(hexAdd(unit.pos, HEX_DIRECTIONS[dir]!), foe.pos);
    if (d < bestDist) [best, bestDist] = [dir, d];
  }
  // ponytail: greedy one-step approach; no pathfinding around blockers. Add BFS when arenas get obstacles.
  return best === null ? null : { action: step, dir: best };
}
