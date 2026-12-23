// Pushing and crashing: the Push bough's rules, and the chains its builds make.

import type { Direction } from '../hex.ts';
import { hexDistance, hexEquals } from '../hex.ts';
import { onBoard, reflect, step, turned } from './board.ts';
import { type Foe, type State, foeAt, has, hurtFoe, isHeavy, rockAt } from './state.ts';

/** One action's crashes: later ones can depend on earlier ones. */
export interface Chain {
  crashes: number;
  /** Extra damage waiting for the next crash (Side Pocket, Cushion). */
  next: number;
  /** Damage every crash of this action gets (Planted). */
  extra: number;
  /** Who this action hit, and who crashed: each is 1 Momentum at the Fast tempo. */
  hit: Set<number>;
  crashed: Set<number>;
}

export const chain = (extra = 0): Chain => ({ crashes: 0, next: 0, extra, hit: new Set(), crashed: new Set() });

/** A chain can't go on for ever (two enemies and a wall with free bounces). */
const MAX_CRASHES = 30;
const MAX_BOUNCES = 8;

/** A crash: `a` into the edge or a rock (`b` null), or into `b`. */
export function crash(s: State, c: Chain, a: Foe, b: Foe | null, edge = false): void {
  let amount = 10 + c.extra + c.next;
  if (has(s, 'harder')) amount += 4;
  if (edge && has(s, 'edgeWork')) amount += 5;
  if (c.crashes > 0 && has(s, 'clatter')) amount += 3;
  if (has(s, 'billiards3')) amount += 5 * c.crashes;
  c.crashes++;
  c.next = 0;
  const both = b ? [a, b] : [a];
  for (const f of both) c.crashed.add(f.id);
  if (has(s, 'looseBlades')) jump(s, both);
  s.log.push({ t: 'text', at: a.pos, text: 'crash!' });
  for (const f of both) {
    const alive = f.hp > 0;
    hurtFoe(s, f, amount);
    if (alive && f.hp <= 0 && has(s, 'sidePocket')) c.next += 5;
  }
  if (has(s, 'bruise')) for (const f of both) if (f.hp > 0) f.vulnerable = true;
  if (has(s, 'loud')) for (const f of s.foes) if (both.some((x) => adjacent(x, f))) f.weak = true;
}

/** Loose Blades: a knife leaves each one that crashes for the nearest other enemy. */
function jump(s: State, crashing: Foe[]): void {
  const moves = crashing.flatMap((f) => {
    const i = s.knives.findIndex((k) => k.in === f.id);
    const to = s.foes.filter((o) => o !== f && o.hp > 0).sort((a, b) => hexDistance(a.pos, f.pos) - hexDistance(b.pos, f.pos))[0];
    return i >= 0 && to ? [{ i, to }] : [];
  });
  for (const { i, to } of moves) {
    s.knives[i] = { in: to.id };
    s.log.push({ t: 'text', at: to.pos, text: '†' });
  }
}

const adjacent = (a: Foe, b: Foe) => a !== b && hexDistance(a.pos, b.pos) === 1;

/** How far an enemy flies when crashed into, given what the mover had left. */
export function flyOn(s: State, left: number): number {
  if (has(s, 'billiards2') || has(s, 'billiards3')) return left;
  if (has(s, 'billiards')) return 3;
  return has(s, 'knockOn') ? 1 : 0;
}

/** Pushes `f` in direction `d`. `bounces`: it comes off walls and rocks and goes on (Break Shot). */
export function push(s: State, c: Chain, f: Foe, d: Direction, distance: number, bounces = false): void {
  let left = isHeavy(f) ? distance - 2 : distance;
  if (left <= 0 || f.hp <= 0) return;
  f.pushedTurn = s.turn;
  let path = [f.pos];
  const flush = () => {
    if (path.length > 1) s.log.push({ t: 'move', id: f.id, path });
    path = [f.pos];
  };
  let bounced = 0;
  while (left > 0 && f.hp > 0 && c.crashes < MAX_CRASHES) {
    const next = step(f.pos, d);
    if (!onBoard(next) || rockAt(s, next)) {
      flush();
      const edge = !onBoard(next);
      crash(s, c, f, null, edge);
      if (!bounces || ++bounced > MAX_BOUNCES) break;
      d = edge ? reflect(next, d) : turned(d, 3);
      if (!has(s, 'smoothCloth')) left--;
      if (has(s, 'cushion')) c.next += 4;
      continue;
    }
    if (hexEquals(next, s.hero.pos)) break;
    const other = foeAt(s, next);
    if (other) {
      flush();
      crash(s, c, f, other);
      if (other.hp > 0 && !isHeavy(other)) push(s, c, other, d, flyOn(s, left), bounces);
      break;
    }
    f.pos = next;
    path.push(next);
    left--;
  }
  flush();
}
