// Walking distances on the board, around obstacles.

import { type Battle, type Obstacle, isPassable } from './battle.ts';
import { type Hex, hexNeighbors } from './hex.ts';

export const hexKey = (h: Hex) => `${h.q},${h.r}`;

const cache = new WeakMap<Obstacle[], Map<string, Map<string, number>>>();

/**
 * Steps needed to walk from every reachable tile to `goal`, avoiding movement-blocking obstacles.
 * Units are ignored, so a unit stuck behind an ally waits instead of taking a long detour.
 */
export function walkDistances(battle: Battle, goal: Hex): Map<string, number> {
  // Obstacles never change during a fight, so each goal is worked out once.
  let known = cache.get(battle.obstacles);
  if (!known) cache.set(battle.obstacles, (known = new Map()));
  const found = known.get(hexKey(goal));
  if (found) return found;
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
  known.set(hexKey(goal), dist);
  return dist;
}
