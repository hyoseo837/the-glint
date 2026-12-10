// How fighters move when they strike or get hit in the brawl. Only looks: nothing here affects the fight.

import { type Container, Graphics, type Ticker } from 'pixi.js';
import type { Unit } from '../logic/battle.ts';
import { HEX_DIRECTIONS, type Hex } from '../logic/hex.ts';
import { UNIT_LIFT, tileCenter } from './board.ts';

type Point = [x: number, y: number];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/** A quick move out and back, on top of wherever the unit is. Survives redraws. */
interface Nudge {
  to: Point;
  start: number;
  out: number;
  back: number;
}
const nudges = new WeakMap<Unit, Nudge>();

function nudge(unit: Unit, to: Point, out: number, back: number): void {
  if (!reducedMotion.matches) nudges.set(unit, { to, start: performance.now(), out, back });
}

/** How far the unit is from its tile right now, in hex sizes. */
export function nudgeOf(unit: Unit): Point {
  const n = nudges.get(unit);
  if (!n) return [0, 0];
  const t = performance.now() - n.start;
  const k = t < n.out ? t / n.out : Math.max(0, 1 - (t - n.out) / n.back);
  return [n.to[0] * k, n.to[1] * k];
}

/** How a unit waiting to strike leans and shivers towards `target`, in hex sizes. */
export function leanOf(unit: Unit, target: Unit): Point {
  const [x, y] = towards(unit, target);
  const shiver = reducedMotion.matches ? 0 : 0.025 * Math.sin(performance.now() / 18);
  return [x * 0.15 + shiver, y * 0.15];
}

function towards(a: Unit, b: Unit): [x: number, y: number, distance: number] {
  const [p, q] = [tileCenter(a.pos), tileCenter(b.pos)];
  const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  return [(q.x - p.x) / d, (q.y - p.y) / d, d];
}

const chest = (u: Unit): Point => {
  const c = tileCenter(u.pos);
  return [c.x, c.y - UNIT_LIFT];
};

/** Draws into `layer` for `ms`, then removes itself. `t` goes from 0 to 1. */
function animate(layer: Container, ticker: Ticker, ms: number, draw: (g: Graphics, t: number) => void): void {
  const g = new Graphics();
  layer.addChild(g);
  const born = performance.now();
  const update = () => {
    const t = (performance.now() - born) / ms;
    if (g.destroyed || t >= 1) {
      ticker.remove(update);
      if (!g.destroyed) g.destroy();
      return;
    }
    g.clear();
    draw(g, t);
  };
  ticker.add(update);
  draw(g, 0);
}

/** A tapered streak from one point to another that fades. */
function streak(layer: Container, ticker: Ticker, [ax, ay]: Point, [bx, by]: Point, color: number, width: number, ms: number): void {
  const d = Math.hypot(bx - ax, by - ay) || 1;
  const [nx, ny] = [((by - ay) / d) * width, (-(bx - ax) / d) * width];
  animate(layer, ticker, ms, (g, t) => g.poly([ax, ay, bx + nx, by + ny, bx - nx, by - ny]).fill({ color, alpha: 0.75 * (1 - t) }));
}

/** An enemy's attack. `landed`: it hit `target`. */
export function enemyStrike(layer: Container, ticker: Ticker, unit: Unit, target: Unit, landed: boolean): void {
  const stomps = unit.kind === 'brute' || unit.kind === 'chief';
  if (!landed && !stomps) {
    const f = tileCenter(HEX_DIRECTIONS[unit.facing]!);
    const d = Math.hypot(f.x, f.y);
    nudge(unit, [(f.x / d) * 0.35, (f.y / d) * 0.35], 60, 120);
    return;
  }
  const [x, y, d] = towards(unit, target);
  if (unit.kind === 'archer' || unit.kind === 'snarer') {
    nudge(unit, [-x * 0.12, -y * 0.12], 40, 120);
    streak(layer, ticker, chest(unit), chest(target), unit.kind === 'snarer' ? 0xd8e8c8 : 0xffffff, unit.kind === 'snarer' ? 0.14 : 0.06, 220);
  } else if (stomps) {
    nudge(unit, [0, -0.5], 70, 60);
    const c = tileCenter(unit.pos);
    animate(layer, ticker, 260, (g, t) => g.ellipse(c.x, c.y, 3.6 * t, 2.5 * t).stroke({ width: 0.25 * (1 - t) + 0.03, color: 0xff8a5c, alpha: 1 - t }));
  } else if (unit.kind === 'flailer') {
    nudge(unit, [x * d * 0.35, y * d * 0.35], 60, 120);
    const [a, b] = [chest(unit), chest(target)];
    animate(layer, ticker, 160, (g, t) => {
      const k = t < 0.5 ? t * 2 : 2 - t * 2;
      const [bx, by] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      g.moveTo(...a).lineTo(bx, by).stroke({ width: 0.07, color: 0xb8a58a }).circle(bx, by, 0.22).fill(0x8a8f9c).stroke({ width: 0.05, color: 0x3a3d46 });
    });
  } else {
    const reach = Math.max(0.3, d - 0.9);
    nudge(unit, [x * reach, y * reach], 60, 120);
  }
  if (!landed) return;
  nudge(target, [x * 0.18, y * 0.18], 30, 90);
  if (unit.kind !== 'archer' && unit.kind !== 'snarer') streak(layer, ticker, chest(unit), chest(target), 0xff4a36, 0.16, 250);
}

/** A node mastered (D-125): a gold ring and rays burst from the hero. It plays over the turn, never holds it up. */
export function masteredBurst(layer: Container, ticker: Ticker, at: Hex): void {
  const c = tileCenter(at);
  const y = c.y - UNIT_LIFT;
  animate(layer, ticker, 1100, (g, t) => {
    const r = 0.35 + 1.5 * t;
    g.circle(c.x, y, r).stroke({ width: 0.14 * (1 - t) + 0.02, color: 0xffd23c, alpha: 1 - t });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + t;
      g.moveTo(c.x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55).lineTo(c.x + Math.cos(a) * r, y + Math.sin(a) * r).stroke({ width: 0.07, color: 0xfff0a0, alpha: 1 - t });
    }
  });
}

/** An explosion's ring. */
export function boom(layer: Container, ticker: Ticker, at: Hex): void {
  const c = tileCenter(at);
  animate(layer, ticker, 320, (g, t) => g.ellipse(c.x, c.y, 0.4 + 1.6 * t, 0.28 + 1.1 * t).fill({ color: 0xffb43c, alpha: 0.35 * (1 - t) }).stroke({ width: 0.2 * (1 - t) + 0.02, color: 0xfff0c0, alpha: 1 - t }));
}

/** The hero attacking or kicking in a direction; what's far away gets a streak all the way there. */
export function heroStrike(layer: Container, ticker: Ticker, unit: Unit, dir: number, far: { x: number; y: number } | null, color: number): void {
  const f = tileCenter(HEX_DIRECTIONS[dir]!);
  const d = Math.hypot(f.x, f.y);
  nudge(unit, [(f.x / d) * 0.7, (f.y / d) * 0.7], 50, 100);
  if (far) streak(layer, ticker, chest(unit), [far.x, far.y - UNIT_LIFT], color, 0.22, 220);
}

/** How long a pushed unit takes to slide to its new tile: its beat in playback (`knock`) is just longer. */
export const KNOCK_MS = 180;

/**
 * A pushed unit slamming into something (a rock, a keg, the edge, another unit): it squashes into the blocker and
 * bounces back, and a burst flashes where they meet. `at`: where it ended up; `from`: the pusher's tile; `victim`:
 * gone if the slam killed it.
 */
export function impact(layer: Container, ticker: Ticker, victim: Unit | undefined, at: Hex, from: Hex): void {
  const [p, q] = [tileCenter(from), tileCenter(at)];
  const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  const [x, y] = [(q.x - p.x) / d, (q.y - p.y) / d];
  if (victim) nudge(victim, [x * 0.35, y * 0.35], 35, 160);
  // Where the two tiles meet, at chest height.
  const [cx, cy] = [q.x + x * 0.85, q.y + y * 0.85 - UNIT_LIFT];
  animate(layer, ticker, 240, (g, t) => {
    const r = 0.25 + 0.6 * t;
    g.circle(cx, cy, r * 0.8).fill({ color: 0xffffff, alpha: 0.7 * (1 - t) });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r).lineTo(cx + Math.cos(a) * (r + 0.45), cy + Math.sin(a) * (r + 0.45));
    }
    g.stroke({ width: 0.09 * (1 - t) + 0.02, color: 0xfff0c0, alpha: 1 - t });
  });
}
