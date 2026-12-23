// Knives: what's in the hand, throwing them, and getting them back.

import { type Hex, hexDistance, hexEquals, hexLine, hexNeighbors } from '../hex.ts';
import { TILES, inArc, onBoard, turned } from './board.ts';
import { type Foe, type State, foeAt, has, hurtFoe, isFree, knivesIn, rockAt } from './state.ts';

export const maxKnives = (s: State) => (has(s, 'fan') ? 5 : has(s, 'twin') ? 3 : has(s, 'knife') ? 2 : 0) + (has(s, 'longSleeves') ? 1 : 0) + (has(s, 'morePins') ? 2 : 0);
export const inHand = (s: State) => Math.max(0, maxKnives(s) - s.knives.length);
export const knifeRange = (s: State) => 5 + (has(s, 'lightKnife') ? 2 : 0);
const knifeDamage = (s: State) => 8 + (has(s, 'heavyKnife') ? 3 : 0);
/** How many of your knives fit in one enemy. */
const holds = (s: State) => (has(s, 'pincushion') ? Infinity : 3);
export const knifeTile = (s: State, i: number): Hex => {
  const k = s.knives[i]!;
  return k.at ?? s.foes.find((f) => f.id === k.in)!.pos;
};

const clear = (s: State, from: Hex, to: Hex) => hexLine(from, to).slice(1, -1).every((t) => !rockAt(s, t) && !foeAt(s, t));
/** Whether a throw can get there: a clear line, or with Curve one corner. */
export function canThrow(s: State, to: Hex, range = knifeRange(s)): boolean {
  const from = s.hero.pos;
  const far = hexDistance(from, to);
  if (far === 0 || far > range || rockAt(s, to)) return false;
  if (clear(s, from, to)) return true;
  return has(s, 'curve') && TILES.some((c) => !hexEquals(c, from) && !hexEquals(c, to) && isFree(s, c) && hexDistance(from, c) + hexDistance(c, to) <= range && clear(s, from, c) && clear(s, c, to));
}
export const throwable = (s: State, range?: number) => TILES.filter((t) => canThrow(s, t, range));

export const behind = (f: Foe, from: Hex) => inArc(f.pos, turned(f.facing, 3), from, 60);

/** A hit with a weapon in hand or thrown: what "from behind" and a sharp arrival add to. */
export function weaponHit(s: State, f: Foe, amount: number, from: Hex, fromBehind = behind(f, from)): boolean {
  if (has(s, 'inBack') && (fromBehind || s.now.behind === f.id)) amount = Math.round(amount * 1.5);
  if (s.now.arrived) {
    amount += 5;
    s.now.arrived = false;
  }
  s.now.attacked = true;
  return hurtFoe(s, f, amount, from);
}

/** Puts a knife that didn't stick on the floor by `at`, on the side of `from`. */
function drop(s: State, at: Hex, from: Hex): void {
  const tile = isFree(s, at) || hexEquals(at, s.hero.pos) ? at : hexNeighbors(at).filter((h) => isFree(s, h)).sort((a, b) => hexDistance(a, from) - hexDistance(b, from))[0];
  if (tile) s.knives.push({ at: tile });
}

/** A knife reaches `f`: it hurts, then stays in it, falls, or (Balanced) flies on. */
export function stick(s: State, f: Foe, from: Hex, bonus = 0, fromBehind?: boolean, flown = new Set<number>()): void {
  const already = knivesIn(s, f);
  let amount = knifeDamage(s) + bonus + (has(s, 'deepCut') ? 2 * already : 0);
  if (has(s, 'stings') && already >= 3) amount *= 2;
  const landed = weaponHit(s, f, amount, from, fromBehind);
  if (landed && f.hp > 0 && already < holds(s)) {
    s.knives.push({ in: f.id });
    return;
  }
  if (f.hp > 0) return drop(s, f.pos, from);
  if (has(s, 'needle2')) {
    delete s.wait['line'];
    delete s.used['line'];
  }
  flown.add(f.id);
  const next = has(s, 'balanced') ? nearest(s, f.pos, 3, flown) : undefined;
  if (!next) return drop(s, f.pos, from);
  s.log.push({ t: 'text', at: next.pos, text: 'flies on' });
  stick(s, next, f.pos, bonus, fromBehind, flown);
}

export const nearest = (s: State, at: Hex, within = Infinity, not = new Set<number>()) =>
  s.foes.filter((f) => !not.has(f.id) && hexDistance(f.pos, at) <= within).sort((a, b) => hexDistance(a.pos, at) - hexDistance(b.pos, at))[0];

/** Whatever lies where the hero stands (Whistle: or next to it) comes back to hand. */
export function gather(s: State): void {
  const near = has(s, 'whistle') ? 1 : 0;
  const left = s.knives.filter((k) => !k.at || hexDistance(k.at, s.hero.pos) > near);
  const got = s.knives.length - left.length;
  if (!got) return;
  s.knives = left;
  if (has(s, 'dodge')) s.hero.block += 3 * got;
  s.log.push({ t: 'text', at: s.hero.pos, text: got > 1 ? `${got} knives back` : 'knife back' });
}

/** Barbed: what pulling a knife out of an enemy does. */
export function pulled(s: State, f: Foe): void {
  if (has(s, 'barbed')) hurtFoe(s, f, 5);
}

/** A knife (or a blade) flying from `a` to `b` cuts everyone on the way. */
export function cutAlong(s: State, a: Hex, b: Hex, amount: number): void {
  for (const tile of hexLine(a, b).slice(1, -1)) {
    const f = foeAt(s, tile);
    if (f && onBoard(tile)) weaponHit(s, f, amount, a);
  }
}

