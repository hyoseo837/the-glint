// Walking distances on the board, around obstacles.

import { type Battle, isPassable } from './battle.ts';
import { type Hex, hexNeighbors } from './hex.ts';

export const hexKey = (h: Hex) => `${h.q},${h.r}`;

const cache = new WeakMap<Hex[], Map<string, Map<string, number>>>();

/**
 * Steps needed to walk from every reachable tile to `goal`, avoiding movement-blocking obstacles.
 * Units are ignored, so a unit stuck behind an ally waits instead of taking a long detour.
 */
/** Steps to the nearest of several goals (none cached: goals change every turn). Units are ignored, as above. */
export function walkDistancesTo(battle: Battle, goals: Hex[]): Map<string, number> {
  const dist = new Map(goals.map((g) => [hexKey(g), 0]));
  const queue = [...goals];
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

export function walkDistances(battle: Battle, goal: Hex): Map<string, number> {
  // Worked out once per goal, until something in the way appears or disappears (e.g. a keg explodes).
  let known = cache.get(battle.tiles);
  if (!known) cache.set(battle.tiles, (known = new Map()));
  const key = [goal, ...battle.obstacles.filter((o) => o.blocksMovement).map((o) => o.pos)].map(hexKey).join(' ');
  const found = known.get(key);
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
  known.set(key, dist);
  return dist;
}
