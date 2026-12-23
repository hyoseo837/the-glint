// The ground's board (179 tiles; 88 at the Fast tempo), and what a tile is to someone standing or flying there.

import { type Direction, HEX_DIRECTIONS, type Hex, hexAdd, hexBoard, hexDistance, hexNeighbors } from '../hex.ts';

export const key = (h: Hex) => `${h.q},${h.r}`;
const board = (a: number, b: number, c: number) => {
  const tiles = hexBoard(a, b, c);
  return { tiles, on: new Set(tiles.map(key)), q: a + c - 2, r: b + c - 2, low: c - 1, high: a + b + c - 3 };
};
const SLOW = board(11, 7, 7);
const FAST = board(8, 5, 5);
let current = SLOW;
export let TILES: Hex[] = SLOW.tiles;
/** Which board the questions below are about. Every way into a fight's rules says so first. */
export function useBoard(fast: boolean): void {
  current = fast ? FAST : SLOW;
  TILES = current.tiles;
}
export const onBoard = (h: Hex) => current.on.has(key(h));
export const step = (h: Hex, d: Direction, n = 1): Hex => ({ q: h.q + HEX_DIRECTIONS[d]!.q * n, r: h.r + HEX_DIRECTIONS[d]!.r * n });
export const turned = (d: Direction, by: number) => ((((d + by) % 6) + 6) % 6) as Direction;
export const DIRECTIONS: readonly Direction[] = [0, 1, 2, 3, 4, 5];

/**
 * Where something flying in direction `d` goes after hitting the board's edge at the off-board tile `out`:
 * mirrored in the wall it hit (a corner sends it straight back).
 */
export function reflect(out: Hex, d: Direction): Direction {
  const walls = [
    [out.q < 0 || out.q > current.q, 2],
    [out.r < 0 || out.r > current.r, 0],
    [out.q + out.r < current.low || out.q + out.r > current.high, 1],
  ].filter(([hit]) => hit);
  return walls.length === 1 ? turned(0, 2 * (walls[0]![1] as number) - d) : turned(d, 3);
}

/** Steps from `start` to every tile reachable through tiles that `free` allows, at most `max` away. A `stuck` tile can be walked onto, not on from. */
export function flood(start: Hex[], free: (h: Hex) => boolean, max = Infinity, stuck: (h: Hex) => boolean = () => false): Map<string, { tile: Hex; steps: number; from: string | null }> {
  const seen = new Map(start.map((h) => [key(h), { tile: h, steps: 0, from: null as string | null }]));
  const queue = [...start];
  for (let i = 0; i < queue.length; i++) {
    const h = queue[i]!;
    const at = seen.get(key(h))!;
    if (at.steps >= max || (at.steps > 0 && stuck(h))) continue;
    for (const n of hexNeighbors(h)) {
      if (seen.has(key(n)) || !onBoard(n) || !free(n)) continue;
      seen.set(key(n), { tile: n, steps: at.steps + 1, from: key(h) });
      queue.push(n);
    }
  }
  return seen;
}

/** The tiles walked to reach `to` in a flood, start excluded. */
export function pathTo(found: ReturnType<typeof flood>, to: Hex): Hex[] {
  const path: Hex[] = [];
  for (let at = found.get(key(to)); at && at.from !== null; at = found.get(at.from)) path.unshift(at.tile);
  return path;
}

/** Whether `point`, seen from `from`, lies within `half` degrees of the direction `facing`. */
export function inArc(from: Hex, facing: Direction, point: Hex, half: number): boolean {
  if (hexDistance(from, point) === 0) return false;
  const x = point.q - from.q + (point.r - from.r) / 2;
  const y = ((point.r - from.r) * Math.sqrt(3)) / 2;
  const f = HEX_DIRECTIONS[facing]!;
  const fx = f.q + f.r / 2;
  const fy = (f.r * Math.sqrt(3)) / 2;
  const cos = (x * fx + y * fy) / Math.hypot(x, y);
  return Math.acos(Math.max(-1, Math.min(1, cos))) <= ((half + 1) * Math.PI) / 180;
}

export { hexAdd };
