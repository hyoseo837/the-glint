// Draws the brawl prototype. Reads state only. Like battleView, it redraws from scratch on every change.

import { Container, Graphics, Text } from 'pixi.js';
import { type Battle, type TickEvent, type Unit, phaseOf, ticksToStrike } from '../logic/battle.ts';
import { HEX_DIRECTIONS, type Hex } from '../logic/hex.ts';
import { hexKey } from '../logic/path.ts';
import { MAX_MOMENTUM } from '../logic/triggers.ts';
import { SQUASH, UNIT_LIFT, drawBlock, fit, hexToGround, tileCenter, tileCorners } from './battleView.ts';
import { type Project, drawPosture, lookOf } from './postures.ts';
import { type Tween, retarget, tweenNow, tweenTo } from './tween.ts';

const SLIDE_MS = 130;
const FLASH_MS = 200;
const DANGER = 0xe0402f;

/** A tile the player can tap, what it costs and what it gets. */
export interface Tap {
  tile: Hex;
  kind: 'attack' | 'move' | 'dash' | 'self';
  cost: string;
  gain: string;
  onTap: () => void;
  onHover: (over: boolean) => void;
}

const TAP_COLOR = { attack: 0xffa040, move: 0x5fb4ff, dash: 0x4fe0c0, self: 0xcfd6e6 } as const;
const LOOK: Record<string, { color: number; edge: number; radius: number }> = {
  hero: { color: 0x4f8cff, edge: 0xcfe0ff, radius: 0.45 },
  goblin: { color: 0x7fb04f, edge: 0x4f7a2e, radius: 0.45 },
  flailer: { color: 0xd98a3a, edge: 0x7d4a17, radius: 0.42 },
  archer: { color: 0xa678d6, edge: 0x5b3a82, radius: 0.36 },
  brute: { color: 0xb5484f, edge: 0x64222a, radius: 0.66 },
};

/** Where each unit is on screen while it slides; survives redraws. */
const slides = new WeakMap<Unit, Tween>();

/**
 * `events` is what's being shown right now, all at once. `danger` shows where enemies will hit:
 * strong = this turn (stronger where several overlap), outlined = the turn after.
 */
export function drawBrawl(root: Container, battle: Battle, width: number, height: number, show: { taps: Tap[]; events: TickEvent[]; danger: boolean }): void {
  root.removeChildren().forEach((c) => c.destroy({ children: true }));
  const { size, x, y } = fit(battle.tiles, width, height);
  root.position.set(x, y);
  root.scale.set(size);

  const field = new Graphics();
  for (const t of battle.tiles) field.poly(tileCorners(t, 0.95)).fill(0x262631);
  root.addChild(field);

  if (show.danger) {
    const [now, next] = [new Map<string, { tile: Hex; hits: number }>(), new Map<string, Hex>()];
    for (const u of battle.units) {
      const ticks = u.team === 'enemy' ? ticksToStrike(u) : null;
      for (const tile of u.current?.tiles ?? []) {
        if (ticks === 0) now.set(hexKey(tile), { tile, hits: (now.get(hexKey(tile))?.hits ?? 0) + 1 });
        else if (ticks === 1) next.set(hexKey(tile), tile);
      }
    }
    const red = new Graphics();
    for (const { tile, hits } of now.values()) red.poly(tileCorners(tile, 0.95)).fill({ color: DANGER, alpha: Math.min(0.75, 0.16 + 0.14 * hits) });
    for (const tile of next.values()) red.poly(tileCorners(tile, 0.72)).stroke({ width: 0.05, color: DANGER, alpha: 0.75 });
    root.addChild(red);
  }

  const flash = new Graphics();
  const lit = new Set<string>();
  for (const e of show.events) {
    if (e.type === 'move' && e.moved) {
      const [a, b] = [tileCenter(e.from), tileCenter(e.to)];
      flash.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: 0.14, color: 0xffffff, alpha: 0.4 });
    }
    if (e.type !== 'hit' && e.type !== 'strike') continue;
    const byHero = !battle.units.some((u) => u.id === e.unitId && u.team === 'enemy');
    for (const t of e.tiles) {
      if (lit.has(hexKey(t))) continue;
      lit.add(hexKey(t));
      flash.poly(tileCorners(t, 0.95)).fill({ color: byHero ? 0xffffff : 0xff5a3c, alpha: byHero ? 0.6 : 0.5 });
    }
  }
  root.addChild(flash);

  const labels = new Container();
  labels.eventMode = 'none';
  for (const tap of show.taps) {
    const color = TAP_COLOR[tap.kind];
    const target = new Graphics().poly(tileCorners(tap.tile, 0.9)).fill({ color, alpha: 0.1 }).stroke({ width: 0.06, color });
    target.eventMode = 'static';
    target.cursor = 'pointer';
    target.on('pointertap', tap.onTap);
    target.on('pointerover', () => {
      halo.visible = true;
      tap.onHover(true);
    });
    target.on('pointerout', () => {
      halo.visible = false;
      tap.onHover(false);
    });
    const halo = new Graphics().poly(tileCorners(tap.tile, 0.95)).fill({ color, alpha: 0.35 }).stroke({ width: 0.08, color: 0xffffff });
    halo.visible = false;
    halo.eventMode = 'none';
    root.addChild(target, halo);
    const c = tileCenter(tap.tile);
    const at = (text: string, fill: number, dy: number, scale: number) => {
      const t = new Text({ text, style: { fill, fontSize: size * scale, fontFamily: 'system-ui, sans-serif', fontWeight: '800', stroke: { color: 0x0c0c12, width: size * 0.1 } } });
      t.anchor.set(0.5);
      t.scale.set(1 / size);
      t.position.set(c.x, c.y + dy);
      labels.addChild(t);
    };
    if (tap.cost) at(tap.cost, 0xff6b5c, 0.3, 0.42);
    if (tap.gain) at(tap.gain, 0xffd76a, tap.cost ? 0.62 : 0.36, 0.3);
  }

  const units = new Container();
  units.eventMode = 'none';
  root.addChild(units, labels);
  const things = [...battle.units, ...battle.obstacles].sort((a, b) => a.pos.r - b.pos.r);
  for (const t of things) units.addChild('id' in t ? drawUnit(t, battle, size, show.events) : drawBlock(t));
}

function drawUnit(unit: Unit, battle: Battle, size: number, events: TickEvent[]): Container {
  const c = tileCenter(unit.pos);
  let slide = slides.get(unit);
  if (!slide) slides.set(unit, (slide = tweenTo([c.x, c.y])));
  retarget(slide, [c.x, c.y], SLIDE_MS);
  const view = new Container();
  const follow = () => {
    const [x, y] = tweenNow(slide);
    view.position.set(x!, y!);
  };
  view.scale.set(1 / size);
  follow();
  view.onRender = follow;

  const f = hexToGround(HEX_DIRECTIONS[unit.facing]!);
  const len = Math.hypot(f.x, f.y);
  const [ux, uy] = [f.x / len, f.y / len];
  const project: Project = (along, side, up) => [ux * along - uy * side, (uy * along + ux * side) * SQUASH - up];
  const px = (along: number, side: number, up: number) => project(along, side, up).map((v) => v * size) as [number, number];

  const kind = unit.team === 'player' ? 'hero' : (unit.kind ?? 'goblin');
  const look = LOOK[kind]!;
  const striking = unit.team === 'enemy' && ticksToStrike(unit) === 0;
  const spent = unit.team === 'enemy' && phaseOf(unit) === 'recovery';
  const edge = striking ? 0xfff3c8 : look.edge;
  view.addChild(
    new Graphics()
      .ellipse(0, 0, look.radius * size, look.radius * SQUASH * size)
      .fill({ color: 0x000000, alpha: 0.4 })
      .poly([...px(0.95, 0, 0), ...px(0.5, 0.15, 0), ...px(0.5, -0.15, 0)])
      .fill({ color: unit.team === 'player' ? 0x9cc4ff : 0xe05a47, alpha: 0.9 }),
  );

  const posture = lookOf(unit);
  const own = events.find((e) => e.type === 'hit' && e.unitId === unit.id);
  // The glint's star goes nowhere: with this many attackers, the pale outline says enough.
  if (posture) drawPosture(view, new Container(), unit, posture, battle, own, size, project, ux, uy);
  else {
    const g = new Graphics();
    const up = UNIT_LIFT * size;
    if (kind === 'flailer' && (striking || own)) g.ellipse(0, -up, 0.85 * size, 0.5 * size).stroke({ width: 0.07 * size, color: 0xb8a58a });
    g.circle(0, -up, look.radius * size).fill(look.color).stroke({ width: (striking ? 0.1 : 0.07) * size, color: edge });
    if (kind === 'flailer') g.circle(striking || own ? 0.85 * size : 0.5 * size, -up + 0.15 * size, 0.2 * size).fill(0x8a8f9c).stroke({ width: 0.04 * size, color: 0x3a3d46 });
    if (kind === 'archer') {
      const [bx, by] = px(0.5, 0, UNIT_LIFT);
      const [ax, ay] = px(0.4, 0.4, UNIT_LIFT);
      const [cx, cy] = px(0.4, -0.4, UNIT_LIFT);
      const [tx, ty] = px(0.85, 0, UNIT_LIFT);
      g.moveTo(ax, ay).quadraticCurveTo(tx, ty, cx, cy).stroke({ width: 0.08 * size, color: 0xd9b98a });
      if (striking) g.moveTo(0, -up).lineTo(tx + (tx - bx), ty + (ty - by)).stroke({ width: 0.06 * size, color: 0xffffff });
    }
    if (kind === 'brute') {
      // One foot up while the stomp is coming.
      const lift = phaseOf(unit) === 'windup' ? 0.3 : striking ? 0.45 : 0;
      g.ellipse(-0.3 * size, 0, 0.2 * size, 0.13 * size).ellipse(0.3 * size, -lift * size, 0.22 * size, 0.15 * size).fill(look.edge);
      g.circle(-0.2 * size, -up - 0.1 * size, 0.08 * size).circle(0.2 * size, -up - 0.1 * size, 0.08 * size).fill(0xffe06a);
    }
    if (spent) g.tint = 0x9a9a9a;
    view.addChild(g);
  }

  if (events.some((e) => (e.type === 'hit' || e.type === 'strike') && e.hits.some((h) => h.unitId === unit.id))) {
    const flash = new Graphics().circle(0, -UNIT_LIFT * size, (look.radius + 0.05) * size).fill(0xffffff);
    const born = performance.now();
    flash.onRender = () => (flash.alpha = Math.max(0, 1 - (performance.now() - born) / FLASH_MS));
    view.addChild(flash);
  }

  const [w, h] = [Math.max(0.9, look.radius * 2) * size, 0.15 * size];
  const top = -(UNIT_LIFT + look.radius + 0.3) * size;
  const bar = new Graphics().rect(-w / 2 - 1, top - 1, w + 2, h + 2).fill(0x0c0c12);
  bar.rect(-w / 2, top, (w * unit.hp) / unit.stats.maxHp, h).fill(unit.team === 'player' ? 0x4fae5c : 0xd9483b);
  // A notch per 20 HP: a swing's worth.
  for (let hp = 20; hp < unit.stats.maxHp; hp += 20) bar.rect(-w / 2 + (w * hp) / unit.stats.maxHp, top, 1.5, h).fill(0x0c0c12);
  if (unit.team === 'player') {
    for (let i = 0; i < MAX_MOMENTUM; i++) bar.circle((i - (MAX_MOMENTUM - 1) / 2) * 0.2 * size, top - 0.17 * size, 0.08 * size).fill(i < unit.momentum ? 0xffc94a : 0x3a3a48);
  }
  view.addChild(bar);
  return view;
}
