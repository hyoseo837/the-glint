// The Shadow Needle line: becoming your own knife.

import { type Hex, hexEquals, hexNeighbors } from '../hex.ts';
import { attackTiles } from './danger.ts';
import { cutAlong, knifeTile, pulled } from './knives.ts';
import { type State, foeAt, foeById, has, hurtFoe, isFree } from './state.ts';

/** Cut the Thread: leaving a place next to an enemy. */
export function cutThread(s: State, left: Hex): void {
  if (!has(s, 'cutThread')) return;
  for (const f of hexNeighbors(left).flatMap((h) => foeAt(s, h) ?? [])) hurtFoe(s, f, 5, left);
}

export const landings = (s: State, knife: number) => hexNeighbors(knifeTile(s, knife)).filter((h) => isFree(s, h));

/** Appear at `to`, next to knife `i`, and pick it up. */
export function blink(s: State, i: number, to: Hex): void {
  const from = s.hero.pos;
  const knife = s.knives[i]!;
  const holder = knife.in === undefined ? undefined : foeById(s, knife.in);
  s.knives.splice(i, 1);
  s.hero.pos = to;
  s.log.push({ t: 'move', id: 0, path: [from, to] });
  s.now.blinked = true;
  if (has(s, 'sharpArrival')) s.now.arrived = true;
  if (holder && has(s, 'behindYou')) s.now.behind = holder.id;
  cutThread(s, from);
  if (holder) pulled(s, holder);
  if (has(s, 'dodge')) s.hero.block += 3;
  if (!has(s, 'homecoming') && !has(s, 'thereAndBack')) return;
  const others = s.knives.map((_, j) => knifeTile(s, j));
  for (const at of others) cutAlong(s, at, to, 9);
  if (has(s, 'thereAndBack')) for (const at of others) cutAlong(s, to, at, 9);
  else {
    for (const k of s.knives) if (k.in !== undefined && foeById(s, k.in)) pulled(s, foeById(s, k.in)!);
    s.knives = [];
  }
}

/** Shadow Needle III: about to be hit, blink to the nearest knife that leads out of danger. */
export function escape(s: State): void {
  if (!has(s, 'needle3') || s.now.escaped) return;
  const danger = [...s.foes.flatMap(attackTiles), ...s.stones.flatMap((x) => x.tiles)];
  if (!danger.some((t) => hexEquals(t, s.hero.pos))) return;
  const at = s.hero.pos;
  const ways = s.knives.flatMap((_, i) => landings(s, i).filter((to) => !danger.some((t) => hexEquals(t, to))).map((to) => ({ i, to })));
  const far = (h: Hex) => Math.abs(h.q - at.q) + Math.abs(h.r - at.r);
  const way = ways.sort((a, b) => far(a.to) - far(b.to))[0];
  if (!way) return;
  s.now.escaped = true;
  blink(s, way.i, way.to);
}
