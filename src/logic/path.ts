// Walking distances on the board, around obstacles.

import { type Battle, isPassable } from './battle.ts';
import { type Hex, hexNeighbors } from './hex.ts';

export const hexKey = (h: Hex) => `${h.q},${h.r}`;

/**
 * Steps needed to walk from every reachable tile to `goal`, avoiding movement-blocking obstacles.
 * Units are ignored, so a unit stuck behind an ally waits instead of taking a long detour.
 */
export function walkDistances(battle: Battle, goal: Hex): Map<string, number> {
  const dist = new Map([[hexKey(goal), 0]]);
  const queue = [goal];
  for (let i = 0; i < queue.length; i++) {
    const h = queue[i]!;
    for (const n of hexNeighbors(h)) {
      if (dist.has(hexKey(n)) || !isPassable(battle, n)) continue;
      dist.set(hexKey(n), dist.get(hexKey(h))! + 1);
      queue.push(n);
    }
  }
  return dist;
}
