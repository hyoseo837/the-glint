// The glint look (docs/plans/visual-direction.md), a prove experiment behind a menu switch: the hero as a golden blade
// with the shapes its tree adds, enemies as grey shapes with a front, and the beats of a hit. Only looks.

import { type Container, Graphics, type Ticker } from 'pixi.js';
import type { Unit } from '../logic/battle.ts';
import { HEX_DIRECTIONS, type Hex } from '../logic/hex.ts';
import type { GlintPart, GlintSpec } from '../ui/glintSpec.ts';
import { SQUASH, UNIT_LIFT, hexToGround, tileCenter } from './board.ts';

export const GOLD = 0xf2c14b;
export const IVORY = 0xebe6d8;
export const GREY = 0x8b92a8;
export const BOARD = 0x121319;

type Point = [x: number, y: number];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// --- The hero -----------------------------------------------------------------------------------

/** A blade's outline, centred on 0,0; sizes in hex sizes. */
const blade = (x = 0, y = 0, turn = 0, h = 0.55, w = 0.13): number[] =>
  [[0, -h], [w, 0], [0, h], [-w, 0]].flatMap(([a, b]) => [x + a! * Math.cos(turn) - b! * Math.sin(turn), y + a! * Math.sin(turn) + b! * Math.cos(turn)]);

const line = (g: Graphics, color: number, width: number, ...points: Point[]) => {
  g.moveTo(...points[0]!);
  for (const p of points.slice(1)) g.lineTo(...p);
  g.stroke({ width, color });
};

/** Weight: two thick brackets. Axis 0 closes into a wall, 1 drops below as a base, 2 joins into a chevron in front. */
function warrior(g: Graphics, p: GlintPart, front: Point): void {
  const thick = [0, 0.05, 0.08, 0.13, 0.13][p.stage]! + Math.min(p.nodes, 20) * 0.001;
  const tone = p.stage === 4 ? GOLD : IVORY;
  if (p.stage === 1) return line(g, IVORY, thick, [-0.3, -0.2], [-0.38, 0], [-0.3, 0.2]);
  const tall = 0.4 + Math.min(p.nodes, 20) * 0.006;
  if (p.axis === 0) {
    for (const s of [-1, 1]) {
      const cap: Point[] = p.stage >= 3 ? [[s * 0.14, -tall]] : [];
      const foot: Point[] = p.stage >= 3 ? [[s * 0.14, tall]] : [];
      // Inner Trip: one bracket faces the other way.
      const flip = p.capstone === 'w-reversal' && s === 1 ? -1 : 1;
      line(g, IVORY, thick, ...cap, [s * (0.36 - (flip < 0 ? 0.12 : 0)), -tall], [s * (0.36 + (flip < 0 ? 0.1 : 0.12)) * (flip < 0 ? 0.65 : 1), 0], [s * (0.36 - (flip < 0 ? 0.12 : 0)), tall], ...foot);
    }
    // Gatekeeper: the wall shuts, gold across top and bottom.
    if (p.capstone === 'w-gatekeeper') for (const y of [-tall - 0.1, tall + 0.1]) line(g, GOLD, thick, [-0.4, y], [0.4, y]);
    if (p.capstone === 'w-reversal') line(g, GOLD, thick * 0.8, [0.34, -0.1], [0.5, 0], [0.34, 0.1]);
    // Mad Martyr: the wall is cracked through.
    if (p.capstone === 'w-shockwave-body') for (const s of [-1, 1]) line(g, BOARD, 0.05, [s * 0.25, -0.2], [s * 0.6, 0.05]), line(g, GOLD, thick * 0.7, [s * 0.58, -0.3], [s * 0.68, -0.4]), line(g, GOLD, thick * 0.7, [s * 0.58, 0.3], [s * 0.68, 0.4]);
    return;
  }
  if (p.axis === 1) {
    const y = 0.62;
    const wide = p.capstone === 'w-execution-slam' ? 0.75 : 0.45;
    for (const s of [-1, 1]) line(g, IVORY, thick, [s * wide, y - 0.18], [s * (wide - 0.12), y + 0.04], [s * 0.04, y + 0.04]);
    if (p.stage >= 3) line(g, IVORY, thick * 1.4, [-wide * 0.6, y + 0.2], [wide * 0.6, y + 0.2]);
    // Earthquake: the base grows teeth into the ground.
    if (p.capstone === 'w-earthquake') for (const x of [-0.36, -0.12, 0.12, 0.36]) g.poly([x - 0.09, y + 0.27, x + 0.09, y + 0.27, x, y + 0.5]).fill(GOLD);
    // Guillotine: one broad edge.
    if (p.capstone === 'w-execution-slam') g.poly([-0.75, y + 0.26, 0.75, y + 0.26, 0.55, y + 0.46]).fill(GOLD);
    // Heavenly Drop: a second, smaller pair held high above.
    if (p.capstone === 'w-heavenly') for (const s of [-1, 1]) line(g, GOLD, thick * 0.8, [s * 0.34, -0.66], [s * 0.24, -0.84], [s * 0.02, -0.84]);
    return;
  }
  // Axis 2: a chevron ahead of the blade, pointing where the hero faces.
  const [fx, fy] = front;
  const chevron = (reach: number, half: number, color: number, width: number) =>
    line(g, color, width, [fx * (reach - 0.25) - fy * half, fy * (reach - 0.25) + fx * half], [fx * reach, fy * reach], [fx * (reach - 0.25) + fy * half, fy * (reach - 0.25) - fx * half]);
  chevron(0.66, 0.4 + Math.min(p.nodes, 20) * 0.006, IVORY, thick);
  if (p.stage >= 3) chevron(0.86, 0.26, tone, thick * 0.8);
  if (p.capstone === 'w-billiards') g.circle(fx * 1.08, fy * 1.08, 0.13).fill(GOLD);
  if (p.capstone === 'w-siege') chevron(1.06, 0.4, GOLD, thick);
  if (p.capstone === 'w-bull-charge') for (const s of [-1, 1]) line(g, GOLD, thick * 0.8, [fx * 0.3 - fy * s * 0.45, fy * 0.3 + fx * s * 0.45], [fx * 0.75 - fy * s * 0.58, fy * 0.75 + fx * s * 0.58], [fx * 1.05 - fy * s * 0.4, fy * 1.05 + fx * s * 0.4]);
}

/** Copies: afterimages of the blade. Axis 0 trails behind, 1 is cut into offset slices, 2 fans out and crosses. */
function rogue(g: Graphics, p: GlintPart, front: Point): void {
  const count = [0, 1, 2, 3, 3][p.stage]!;
  const long = 0.5 + Math.min(p.nodes, 20) * 0.004;
  const [fx, fy] = front;
  const copy = (x: number, y: number, turn: number, alpha: number, color = IVORY, w = 0.12, h = long) => g.poly(blade(x, y, turn, h, w)).fill({ color, alpha });
  const tip = (i: number) => (p.stage === 4 && i === count - 1 ? GOLD : IVORY);
  if (p.stage === 1) return void copy(-0.24, 0.05, 0, 0.45, IVORY, 0.07, 0.34);
  if (p.axis === 0) {
    const n = p.capstone === 'r-endless' ? 6 : count;
    for (let i = 0; i < n; i++) {
      // Phantom Counter: the last copy faces the other way.
      const back = p.capstone === 'r-counter' && i === n - 1;
      const [x, y] = back ? [fx * 0.36, fy * 0.36] : [-fx * 0.14 * (i + 1.3), -fy * 0.14 * (i + 1.3) - 0.02 * i];
      copy(x, y, back ? Math.PI / 2 : 0, back ? 0.95 : 0.6 - i * 0.08, back || (p.capstone === 'r-endless' && i === n - 1) ? GOLD : tip(i), 0.11, long - i * 0.035);
    }
    if (p.capstone === 'r-thief') g.circle(-fx * 0.75, -fy * 0.75, 0.12).fill(GOLD).circle(-fx * 0.75, -fy * 0.75, 0.05).fill(BOARD);
    return;
  }
  if (p.axis === 1) {
    const gap = p.capstone === 'r-choking' ? 0.34 : 0.24;
    for (let i = 0; i < count; i++) {
      // Slices of a copy, each pushed sideways.
      const y = (i - (count - 1) / 2) * gap;
      const x = (i % 2 ? 1 : -1) * (0.28 + i * 0.03);
      const shape = [x - 0.16, y - 0.06, x + 0.2, y - 0.09, x + 0.16, y + 0.06, x - 0.2, y + 0.09];
      // Unseen: only outlines are left.
      if (p.capstone === 'r-unseen') g.poly(shape).stroke({ width: 0.035, color: i === 1 ? GOLD : IVORY, alpha: 0.9 });
      else g.poly(shape).fill({ color: tip(i), alpha: 0.75 });
    }
    if (p.capstone === 'r-betrayal') copy(fx * 0.5, fy * 0.5, Math.PI, 0.8, GOLD, 0.1, 0.34);
    if (p.capstone === 'r-choking') for (const x of [-0.55, 0.55]) g.circle(x, 0.36, 0.11).stroke({ width: 0.04, color: GOLD });
    if (p.capstone === 'r-trickster') for (const [x, y] of [[-0.55, -0.35], [0.55, -0.05], [-0.4, 0.45]] as Point[]) g.circle(x, y, 0.09).fill(GOLD);
    return;
  }
  const fan = p.capstone === 'r-storm' ? 7 : count;
  for (let i = 0; i < fan; i++) {
    const turn = p.capstone === 'r-storm' ? (i / 7) * Math.PI : (i - (fan - 1) / 2) * 0.55 + (fan === 2 ? 0 : 0.12);
    // Burst: the copies stand off from the centre.
    const out = p.capstone === 'r-burst' ? 0.3 : 0;
    copy(Math.sin(turn) * out, -Math.cos(turn) * out, turn, 0.6, tip(i), p.capstone === 'r-needle' ? 0.035 : 0.08, p.capstone === 'r-needle' ? 0.95 : long * (out ? 0.8 : 1.4));
  }
  if (p.capstone === 'r-burst') g.circle(0, 0, 0.66).stroke({ width: 0.035, color: GOLD, alpha: 0.8 });
  if (p.capstone === 'r-needle') copy(0, 0, Math.PI / 2, 1, GOLD, 0.035, 0.7);
}

const SHAPES: Record<string, (g: Graphics, p: GlintPart, front: Point) => void> = { Warrior: warrior, Rogue: rogue };

/**
 * The hero: the second direction's shape inside, the main one around, the blade on top. The blade never changes.
 * ponytail: only Warrior and Rogue have shapes; the other four show the bare blade until the look is kept.
 */
export function drawGlintHero(body: Container, spec: GlintSpec, size: number, facing: number): void {
  const f = hexToGround(HEX_DIRECTIONS[facing]!);
  const d = Math.hypot(f.x, f.y * SQUASH);
  const front: Point = [f.x / d, (f.y * SQUASH) / d];
  for (const [p, scale] of [[spec.second, 0.68], [spec.main, 1]] as const) {
    const shape = p && SHAPES[p.direction];
    if (!shape) continue;
    const g = new Graphics();
    // A capstone's change belongs to the awakened shape only.
    shape(g, p.stage === 4 ? p : { ...p, capstone: undefined }, front);
    const s = size * scale;
    g.scale.set(s);
    g.position.set(0, -UNIT_LIFT * size);
    // Full and awakened shapes breathe on their own.
    if (p.stage >= 3 && !reducedMotion.matches) g.onRender = () => g.scale.set(s * (1 + 0.04 * Math.sin(performance.now() / 420)));
    body.addChild(g);
  }
  const g = new Graphics().poly(blade()).fill(GOLD).stroke({ width: 0.03, color: BOARD });
  g.scale.set(size);
  g.position.set(0, -UNIT_LIFT * size);
  body.addChild(g);
}

// --- Enemies ------------------------------------------------------------------------------------

/** Outlines in (along the facing, to the side), in hex sizes: every one has a point or a notch at its front. */
const ENEMY: Record<string, Point[]> = {
  goblin: [[0.44, 0], [-0.3, -0.38], [-0.14, 0], [-0.3, 0.38]],
  flailer: [[0.48, 0], [0.05, -0.4], [-0.38, -0.25], [-0.38, 0.25], [0.05, 0.4]],
  archer: [[0.52, 0], [0, -0.17], [-0.36, 0], [0, 0.17]],
  brute: [[0.72, 0], [0.34, -0.6], [-0.34, -0.6], [-0.6, 0], [-0.34, 0.6], [0.34, 0.6]],
  chief: [[0.86, 0], [0.4, -0.3], [0.4, -0.7], [-0.4, -0.7], [-0.7, 0], [-0.4, 0.7], [0.4, 0.7], [0.4, 0.3]],
  shieldbearer: [[0.36, -0.46], [0.36, -0.1], [0.55, 0], [0.36, 0.1], [0.36, 0.46], [-0.34, 0.3], [-0.34, -0.3]],
  snarer: [[0.34, -0.36], [0.08, 0], [0.34, 0.36], [-0.42, 0]],
  duelist: [[0.66, 0], [0, -0.14], [-0.2, -0.34], [-0.34, 0], [-0.2, 0.34], [0, 0.14]],
  glutton: [[0.3, -0.54], [0.56, -0.22], [0.2, 0], [0.56, 0.22], [0.3, 0.54], [-0.28, 0.54], [-0.56, 0.2], [-0.56, -0.2], [-0.28, -0.54]],
  sentry: [[0.62, 0], [0.34, -0.4], [-0.4, -0.4], [-0.4, 0.4], [0.34, 0.4]],
  summoner: [[0.5, 0], [0.08, -0.14], [0.02, -0.46], [-0.18, -0.14], [-0.46, 0], [-0.18, 0.14], [0.02, 0.46], [0.08, 0.14]],
};

/** An enemy's outline in pixels around its tile, lifted like a body. */
export function enemyOutline(unit: Unit, size: number): number[] {
  const f = hexToGround(HEX_DIRECTIONS[unit.facing]!);
  const d = Math.hypot(f.x, f.y);
  const [ux, uy] = [f.x / d, f.y / d];
  return (ENEMY[unit.kind ?? 'goblin'] ?? ENEMY.goblin!).flatMap(([a, s]) => [(ux * a - uy * s) * size, ((uy * a + ux * s) * SQUASH - UNIT_LIFT) * size]);
}

// --- The beats of a hit -------------------------------------------------------------------------

export const WINDUP_MS = 90;
export const STRIKE_MS = 70;
const BREAK_MS = 380;

/** The hero's own movement through a strike, on top of where it stands (hex sizes). Survives redraws. */
const swings = new WeakMap<Unit, { dir: Point; start: number }>();

export function swingOf(unit: Unit): Point {
  const s = swings.get(unit);
  if (!s) return [0, 0];
  const t = performance.now() - s.start;
  // Back, fast through, held on contact, then springing back.
  const frames: [number, number][] = [[0, 0], [WINDUP_MS, -0.28], [WINDUP_MS + STRIKE_MS, 0.6], [WINDUP_MS + STRIKE_MS + 70, 0.6], [WINDUP_MS + STRIKE_MS + 250, 0]];
  const i = frames.findIndex(([at]) => at > t);
  if (i < 1) return [0, 0];
  const [[a, p], [b, q]] = [frames[i - 1]!, frames[i]!];
  const k = p + ((q - p) * (t - a)) / (b - a);
  return [s.dir[0] * k, s.dir[1] * k];
}

function animate(layer: Container, ticker: Ticker, ms: number, delay: number, draw: (g: Graphics, t: number) => void): void {
  const g = new Graphics();
  layer.addChild(g);
  const born = performance.now() + delay;
  const update = () => {
    const t = (performance.now() - born) / ms;
    if (g.destroyed || t >= 1) {
      ticker.remove(update);
      if (!g.destroyed) g.destroy();
      return;
    }
    g.clear();
    if (t >= 0) draw(g, t);
  };
  ticker.add(update);
}

const towards = (from: Hex, to: Hex): Point => {
  const [p, q] = [tileCenter(from), tileCenter(to)];
  const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  return [(q.x - p.x) / d, (q.y - p.y) / d];
};

/** Beats 1 and 2: the hero pulls back, then goes through, leaving a gold streak. Call the contact `WINDUP_MS + STRIKE_MS` later. */
export function windUp(layer: Container, ticker: Ticker, hero: Unit, at: Hex): void {
  if (reducedMotion.matches) return;
  const dir = towards(hero.pos, at);
  swings.set(hero, { dir, start: performance.now() });
  const [a, b] = [tileCenter(hero.pos), tileCenter(at)];
  const [nx, ny] = [-dir[1] * 0.13, dir[0] * 0.13];
  animate(layer, ticker, 240, WINDUP_MS, (g, t) => {
    const reach = Math.min(1, (t * 240) / STRIKE_MS);
    const [x, y] = [a.x + (b.x - a.x) * reach, a.y + (b.y - a.y) * reach - UNIT_LIFT];
    const w = 1 - t;
    g.poly([a.x, a.y - UNIT_LIFT, x + nx * w - (x - a.x) * 0.25, y + ny * w - (y - a.y + UNIT_LIFT) * 0.25, x, y, x - nx * w - (x - a.x) * 0.25, y - ny * w - (y - a.y + UNIT_LIFT) * 0.25]).fill({ color: GOLD, alpha: 0.9 * w });
  });
}

/** Splits a flat outline by the line through (cx, cy) with normal (nx, ny): the part on the normal's side. */
function half(poly: number[], cx: number, cy: number, nx: number, ny: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < poly.length; i += 2) {
    const [ax, ay, bx, by] = [poly[i]!, poly[i + 1]!, poly[(i + 2) % poly.length]!, poly[(i + 3) % poly.length]!];
    const [da, db] = [(ax - cx) * nx + (ay - cy) * ny, (bx - cx) * nx + (by - cy) * ny];
    if (da >= 0) out.push(ax, ay);
    if (da * db < 0) out.push(ax + ((bx - ax) * da) / (da - db), ay + ((by - ay) * da) / (da - db));
  }
  return out;
}

/** Beats 3 and 4 of a kill: the enemy's own shape holds white, then is cut along the hit and flies that way. */
export function shatter(layer: Container, ticker: Ticker, victim: Unit, at: Hex, from: Hex): void {
  const c = tileCenter(at);
  const [x, y] = towards(from, at);
  const shape = enemyOutline(victim, 1).map((v, i) => v + (i % 2 ? c.y : c.x));
  const cy = c.y - UNIT_LIFT;
  const pieces = [-1, 1].flatMap((side) => {
    const piece = half(shape, c.x, cy, -y * side, x * side);
    // Each side is cut once more, across the hit.
    return [{ p: half(piece, c.x, cy, x, y), side, speed: 1 }, { p: half(piece, c.x, cy, -x, -y), side, speed: 0.55 }];
  });
  const still = reducedMotion.matches;
  animate(layer, ticker, BREAK_MS, 0, (g, t) => {
    const hold = 0.2;
    const k = still ? 0 : Math.max(0, (t - hold) / (1 - hold));
    const out = 1 - (1 - k) ** 3;
    for (const { p, side, speed } of pieces) {
      if (p.length < 6) continue;
      const [dx, dy] = [(x * 0.9 - y * side * 0.4) * out * speed, (y * 0.9 + x * side * 0.4) * out * speed];
      g.poly(p.map((v, i) => v + (i % 2 ? dy : dx))).fill({ color: t < hold && !still ? 0xffffff : GREY, alpha: 1 - k * k });
    }
  });
}
