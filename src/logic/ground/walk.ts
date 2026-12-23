// The hero's walking: plain, or through enemies (Weight, Trample and the Siege Juggernaut line).

import { type Direction, type Hex, hexDistance, hexEquals, hexNeighbors, hexToward } from '../hex.ts';
import { flood, key, onBoard, pathTo, step, turned } from './board.ts';
import { gather } from './knives.ts';
import { type Chain, push } from './push.ts';
import { type Foe, type State, foeAt, has, hurtFoe, isFree, isHeavy, rockAt, taffyAt } from './state.ts';

export const MOBILITY = 3;

/** How far a walked-through enemy is shoved aside. */
const aside = (s: State) => (has(s, 'stampede') ? 3 : has(s, 'trample') ? 2 : 1);
export const through = (s: State) => has(s, 'weight') || has(s, 'trample');
const pushable = (s: State, f: Foe) => through(s) && aside(s) - (isHeavy(f) ? 2 : 0) > 0;

/** Turns taken on the way. */
function turns(from: Hex, path: Hex[]): number {
  let [at, last, n] = [from, -1, 0];
  for (const t of path) {
    const d = hexToward(at, t);
    if (last >= 0 && d !== last) n++;
    [at, last] = [t, d];
  }
  return n;
}
export const isStraight = (s: State, from: Hex, path: Hex[]) => path.length >= 2 && turns(from, path) <= (has(s, 'wheel') ? 1 : 0);

/** How many tiles this path may be, having hit `hits` on the way. A free step gets no bonuses. */
const allowed = (s: State, from: Hex, path: Hex[], max: number, hits: number) =>
  max < 2 ? max : max + (has(s, 'longLegs') && isStraight(s, from, path) ? 1 : 0) + (has(s, 'stampede') ? hits : 0);

/** The side a walked-through enemy goes: the one it crashes sooner on, else the left. */
function side(s: State, f: Foe, heading: Direction, distance: number): Direction {
  const room = (d: Direction) => {
    for (let i = 1; i <= distance; i++) if (!isFree(s, step(f.pos, d, i))) return i - 1;
    return distance;
  };
  const [left, right] = [turned(heading, 2), turned(heading, -2)];
  return room(right) < room(left) ? right : left;
}

/**
 * Walks `path` (each tile next to the one before), doing what walking through does.
 * Returns how many enemies it hit, or null if that walk can't be made (then `s` is spoilt: copy first).
 */
export function walk(s: State, c: Chain, path: Hex[], max: number): { hits: number } | null {
  const from = s.hero.pos;
  const hit = new Set<number>();
  let inRow = 0;
  let trail = [from];
  const flush = () => {
    if (trail.length > 1) s.log.push({ t: 'move', id: 0, path: trail });
    trail = [s.hero.pos];
  };
  const strike = (f: Foe, origin: Hex) => {
    hit.add(f.id);
    if (has(s, 'trample')) hurtFoe(s, f, 8 + (has(s, 'straightLine') ? 3 * inRow : 0), origin);
    inRow++;
  };
  let heading: Direction | null = null;
  for (let i = 0; i < path.length; i++) {
    const at = s.hero.pos;
    const next = path[i]!;
    // Stuck in the taffy.
    if (i > 0 && taffyAt(s, at)) return null;
    if (!onBoard(next) || hexDistance(at, next) !== 1) return null;
    const d = hexToward(at, next);
    if (heading !== null && d !== heading) inRow = 0;
    heading = d;
    if (rockAt(s, next)) {
      if (!has(s, 'bigBoots')) return null;
      s.rocks = s.rocks.filter((r) => !hexEquals(r, next));
      s.log.push({ t: 'text', at: next, text: 'smash!' });
    }
    const f = foeAt(s, next);
    if (f && !pushable(s, f)) return null;
    s.hero.pos = next;
    trail.push(next);
    gather(s);
    s.iron = s.iron.filter((x) => !hexEquals(x, next));
    if (f) {
      flush();
      if (!hit.has(f.id)) strike(f, at);
      if (has(s, 'footing')) hurtFoe(s, f, 5, at);
      if (f.hp > 0) push(s, c, f, side(s, f, d, aside(s)), aside(s));
    }
    if (has(s, 'rampage')) {
      const ahead = path[i + 1];
      for (const near of hexNeighbors(next).flatMap((h) => foeAt(s, h) ?? [])) {
        if (hit.has(near.id) || (ahead && hexEquals(near.pos, ahead))) continue;
        flush();
        strike(near, next);
        if (near.hp > 0) push(s, c, near, hexToward(next, near.pos), aside(s));
      }
    }
  }
  flush();
  if (path.length === 0 || path.length > allowed(s, from, path, max, hit.size) || foeAt(s, s.hero.pos)) return null;
  return { hits: hit.size };
}

/** One way to each tile the hero can walk to, `max` tiles of its own: for walk-through kits, the one that hits most. */
export function walkOptions(s: State, max: number): Hex[][] {
  if (!through(s)) {
    const found = flood([s.hero.pos], (t) => isFree(s, t), max, (t) => taffyAt(s, t));
    return [...found.values()].filter((v) => v.steps > 0).map((v) => pathTo(found, v.tile));
  }
  const start = s.hero.pos;
  const best = new Map<string, { path: Hex[]; score: number }>();
  const visited = new Set([key(start)]);
  const path: Hex[] = [];
  const go = (at: Hex, hits: number) => {
    for (const next of hexNeighbors(at)) {
      if (!onBoard(next) || visited.has(key(next)) || (rockAt(s, next) && !has(s, 'bigBoots'))) continue;
      const f = foeAt(s, next);
      if (f && !pushable(s, f)) continue;
      path.push(next);
      const n = hits + (f ? 1 : 0);
      if (path.length > 1 && taffyAt(s, at)) {
        path.pop();
        continue;
      }
      if (path.length <= allowed(s, start, path, max, n)) {
        const score = n * 100 - path.length * 2 + (isStraight(s, start, path) ? 1 : 0);
        if (score > (best.get(key(next))?.score ?? -Infinity)) best.set(key(next), { path: [...path], score });
        visited.add(key(next));
        go(next, n);
        visited.delete(key(next));
      } else if (path.length < max + (has(s, 'longLegs') ? 1 : 0) + (has(s, 'stampede') ? s.foes.length : 0) && max >= 2) {
        visited.add(key(next));
        go(next, n);
        visited.delete(key(next));
      }
      path.pop();
    }
  };
  go(start, 0);
  return [...best.values()].map((v) => v.path);
}
