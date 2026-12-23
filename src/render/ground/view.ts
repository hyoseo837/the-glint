// Draws a ground fight: the board, what the enemies showed, what a hovered tap would do, and everyone on it.
// Reads state only. Units are kept between draws so they can slide.

import { Container, Graphics, type Ticker, Text } from 'pixi.js';
import { FOES, type FoeKind } from '../../content/ground/foes.ts';
import { type Hex, HEX_DIRECTIONS, hexDistance } from '../../logic/hex.ts';
import { TILES, onBoard, useBoard } from '../../logic/ground/board.ts';
import { dangers } from '../../logic/ground/danger.ts';
import { type Foe, type GroundEvent, type State, has, isHidden, knivesIn } from '../../logic/ground/state.ts';
import { moonTiles } from '../../logic/ground/moon.ts';
import { SQUASH, UNIT_LIFT, drawBlock, fit, tileCenter, tileCorners } from '../board.ts';
import { hoverable } from '../hover.ts';
import { spawnText } from '../popups.ts';
import { type Tween, retarget, tweenNow, tweenTo } from '../tween.ts';

const DANGER = 0xe0402f;
const WALK = 0x5fb4ff;
const TARGET = 0xffa040;
const BREATH = 0x8fd8ff;
/** Time a slide takes per tile. */
const STEP_MS = 70;
const FAST_STEP_MS = 40;

const LOOK: Record<FoeKind | 'hero', { color: number; radius: number; mark: string }> = {
  hero: { color: 0x4f8cff, radius: 0.5, mark: '' },
  club: { color: 0xd98a3a, radius: 0.52, mark: 'C' },
  sling: { color: 0xa678d6, radius: 0.4, mark: 'S' },
  potLid: { color: 0x5f8a6a, radius: 0.55, mark: 'L' },
  wisp: { color: 0x6fd6e8, radius: 0.34, mark: 'W' },
  drummer: { color: 0x8a5a3a, radius: 0.5, mark: 'D' },
  taffy: { color: 0xe07aa8, radius: 0.5, mark: 'T' },
  pickpocket: { color: 0xd9c25a, radius: 0.34, mark: 'P' },
  champion: { color: 0xb5484f, radius: 0.72, mark: 'SS' },
  hat: { color: 0x8e93a0, radius: 0.5, mark: 'H' },
  band: { color: 0x3fa89a, radius: 0.5, mark: '♪' },
  bulgasari: { color: 0x3a3d46, radius: 0.62, mark: 'B' },
  king: { color: 0xc9982f, radius: 0.75, mark: 'K' },
  dokgakgwi: { color: 0x6f8f3a, radius: 0.68, mark: 'DG' },
};
const TAFFY = 0xe58ab8;

export interface Highlight {
  tile: Hex;
  /** `faint`: a throw at bare floor. */
  kind: 'walk' | 'target' | 'faint' | 'picked';
}

/** What a hovered tap would do. */
export interface Hovered {
  /** Each one that moves: its whole way. `mine`: the hero's. */
  paths: { path: Hex[]; mine: boolean }[];
  /** Damage by enemy id, and where each is after. */
  damage: { at: Hex; amount: number; dies: boolean }[];
  /** Tiles it would newly cover, outlined. */
  lost: number;
}

export function createView(stage: Container, ticker: Ticker) {
  const root = new Container();
  const ground = new Graphics();
  const marks = new Graphics();
  const over = new Graphics();
  const units = new Container();
  const texts = new Container();
  const fixed = new Container();
  const popups = new Container();
  const taps = new Container();
  units.eventMode = fixed.eventMode = texts.eventMode = popups.eventMode = over.eventMode = marks.eventMode = 'none';
  root.addChild(ground, marks, taps, fixed, over, units, texts);
  // The pop-ups take their size from their own layer's scale, so it sits beside the board, moved with it.
  stage.addChild(root, popups);
  let size = 1;
  const sprites = new Map<number, { box: Container; tween: Tween }>();
  /** Bumped by every full draw: a slide still queued from before it is dropped. */
  let drawn = 0;
  const rocks = new Container();
  rocks.eventMode = 'none';
  root.addChildAt(rocks, 2);

  ticker.add(() => {
    for (const { box, tween } of sprites.values()) {
      const [x, y] = tweenNow(tween);
      box.position.set(x!, y!);
      box.zIndex = y!;
    }
  });
  units.sortableChildren = true;

  const label = (text: string, color: number, scale: number, x: number, y: number) => {
    const t = new Text({ text, style: { fill: color, fontSize: Math.max(12, size * scale), fontFamily: 'monospace', fontWeight: 'bold', stroke: { color: 0x000000, width: Math.max(3, size * 0.08) } } });
    t.scale.set(1 / size);
    t.anchor.set(0.5);
    t.position.set(x, y);
    return t;
  };

  function body(id: number, kind: FoeKind | 'hero', hp: number, maxHp: number, foe: Foe | null, block: number, knives = 0): Container {
    const look = LOOK[kind];
    const box = new Container();
    const g = new Graphics();
    const breath = foe?.intent.t === 'breath';
    const y = -UNIT_LIFT;
    g.ellipse(0, 0, look.radius, look.radius * SQUASH).fill({ color: 0x000000, alpha: 0.4 });
    g.circle(0, y, look.radius).fill({ color: look.color, alpha: breath ? 0.45 : 1 }).stroke({ width: 0.07, color: id === 0 ? 0xcfe0ff : 0x20202a });
    if (breath) g.circle(0, y, look.radius + 0.14).stroke({ width: 0.09, color: BREATH });
    if (foe) {
      const to = tileCenter(HEX_DIRECTIONS[foe.facing]!);
      const len = Math.hypot(to.x, to.y / SQUASH);
      const [dx, dy] = [to.x / len, to.y / SQUASH / len];
      const tip = look.radius + 0.22;
      g.poly([dx * tip, y + dy * tip, dx * look.radius - dy * 0.16, y + dy * look.radius + dx * 0.16, dx * look.radius + dy * 0.16, y + dy * look.radius - dx * 0.16]).fill(0xf0f0f6);
      // The lid: a plate across its front, down in its breath.
      if (kind === 'potLid') {
        const angle = Math.atan2(dy, dx);
        if (breath) g.ellipse(0.45, 0.05, 0.3, 0.14).fill(0x9aa0b4);
        else g.moveTo(Math.cos(angle - 1.1) * 0.68, y + Math.sin(angle - 1.1) * 0.68).arc(0, y, 0.68, angle - 1.1, angle + 1.1).stroke({ width: 0.2, color: 0xb9bfd0 });
      }
      if (kind === 'club') g.moveTo(0.25, y + 0.1).lineTo(0.7, y - 0.5).stroke({ width: 0.14, color: 0x7d4a17 });
      if (kind === 'sling') g.moveTo(0.55, y).lineTo(0.55, y - 0.3).moveTo(0.55, y - 0.3).lineTo(0.4, y - 0.55).moveTo(0.55, y - 0.3).lineTo(0.72, y - 0.55).stroke({ width: 0.08, color: 0xe6e6ee });
    }
    const w = 1.2;
    g.rect(-w / 2, y - look.radius - 0.34, w, 0.16).fill(0x3a1f24).rect(-w / 2, y - look.radius - 0.34, (w * hp) / maxHp, 0.16).fill(id === 0 ? 0x4fae5c : 0xe0564f);
    box.addChild(g);
    if (look.mark) box.addChild(label(foe?.kind === 'band' ? ['Drum', 'Gong', 'Flute', 'Dance'][(foe.id - 1) % 4]! : look.mark, 0xffffff, foe?.kind === 'band' ? 0.32 : 0.5, 0, y));
    if (foe?.kind === 'bulgasari' && foe.eaten) {
      // A spike for each piece eaten.
      for (let i = 0; i < foe.eaten; i++) {
        const a = -Math.PI / 2 + (i - (foe.eaten - 1) / 2) * 0.45;
        g.moveTo(Math.cos(a) * look.radius, y + Math.sin(a) * look.radius).lineTo(Math.cos(a) * (look.radius + 0.28), y + Math.sin(a) * (look.radius + 0.28)).stroke({ width: 0.1, color: 0xb9bfd0 });
      }
      box.scale.set(1 + 0.06 * foe.eaten);
    }
    if (foe?.intent.t === 'drum') box.addChild(label('drums', 0xffb37a, 0.3, 0, 0.3));
    if (foe?.intent.t === 'hop') box.addChild(label('crouch', 0xffb37a, 0.3, 0, 0.3));
    if (foe?.gone !== undefined) box.addChild(label(`gone in ${foe.gone}`, 0xffe38a, 0.3, 0, 0.3));
    box.addChild(label(`${hp}${block ? ` +${block}` : ''}`, 0xffffff, 0.34, 0, y - look.radius - 0.55));
    if (breath) box.addChild(label('breath', BREATH, 0.34, 0, 0.28));
    if (foe?.vulnerable) box.addChild(label('vuln', 0xffd23c, 0.32, -0.6, y));
    if (foe?.weak) box.addChild(label('weak', 0xc8c8d0, 0.32, 0.6, y));
    if (foe?.dazed) box.addChild(label('dazed', 0xffd23c, 0.32, 0, y + 0.45));
    if (knives) box.addChild(label(`†${knives}`, 0x9fefff, 0.42, 0.65, y - 0.35));
    return box;
  }

  function place(id: number, pos: Hex, box: Container): void {
    const c = tileCenter(pos);
    const old = sprites.get(id);
    old?.box.destroy({ children: true });
    const tween = old?.tween ?? tweenTo([c.x, c.y]);
    retarget(tween, [c.x, c.y], STEP_MS);
    units.addChild(box);
    const [x, y] = tweenNow(tween);
    box.position.set(x!, y!);
    sprites.set(id, { box, tween });
  }

  function remove(id: number): void {
    sprites.get(id)?.box.destroy({ children: true });
    sprites.delete(id);
  }

  function drawUnits(s: State): void {
    place(0, s.hero.pos, body(0, 'hero', s.hero.hp, s.hero.maxHp, null, s.hero.block));
    for (const f of s.foes) if (!isHidden(s, f)) place(f.id, f.pos, body(f.id, f.kind, f.hp, f.maxHp, f, 0, knivesIn(s, f)));
    for (const id of [...sprites.keys()]) if (id !== 0 && !s.foes.some((f) => f.id === id && !isHidden(s, f))) remove(id);
  }

  /** The board as it stands: tiles, rocks, what's shown, units. `quiet`: while a turn plays, show nothing coming. */
  function draw(s: State, width: number, height: number, quiet = false): void {
    useBoard(s.fast);
    drawn++;
    const f = fit(TILES, width, height);
    // As large as fits: the shared fit leaves a wider margin than this board needs.
    size = f.size * 1.07;
    root.position.set(width / 2 - (width / 2 - f.x) * 1.07, height / 2 - (height / 2 - f.y) * 1.07);
    root.scale.set(size);
    popups.position.copyFrom(root.position);
    popups.scale.set(size);
    ground.clear();
    for (const t of TILES) ground.poly(tileCorners(t, 0.95)).fill(0x262631);
    rocks.removeChildren().forEach((c) => c.destroy());
    for (const r of [...s.rocks].sort((a, b) => a.r - b.r)) rocks.addChild(drawBlock({ kind: 'rock', pos: r, blocksMovement: true, blocksProjectiles: true } as never));
    marks.clear();
    over.clear();
    fixed.removeChildren().forEach((c) => c.destroy());
    taps.removeChildren().forEach((c) => c.destroy());
    if (!quiet) {
      const hits = new Map<string, { tile: Hex; n: number }>();
      const mark = (tile: Hex) => {
        const k = `${tile.q},${tile.r}`;
        hits.set(k, { tile, n: (hits.get(k)?.n ?? 0) + 1 });
      };
      for (const tiles of dangers(s)) tiles.forEach(mark);
      for (const { tile, n } of hits.values()) marks.poly(tileCorners(tile, 0.95)).fill({ color: DANGER, alpha: Math.min(0.55, 0.18 + 0.12 * n) });
      for (const stone of s.stones) {
        const c = tileCenter(stone.tiles[0]!);
        marks.circle(c.x, c.y, 0.22).fill(0x9a9fae).stroke({ width: 0.07, color: DANGER });
      }
      if (hits.has(`${s.hero.pos.q},${s.hero.pos.r}`)) marks.poly(tileCorners(s.hero.pos, 0.95)).stroke({ width: 0.11, color: DANGER });
    }
    for (const t of s.taffy) marks.poly(tileCorners(t.at, 0.8)).fill({ color: TAFFY, alpha: 0.4 });
    for (const at of s.iron) marks.poly(tileCorners(at, 0.42)).fill(0x8e93a0).stroke({ width: 0.07, color: 0x3a3d46 });
    if (s.club) {
      const c = tileCenter(s.club);
      marks.moveTo(c.x - 0.35, c.y + 0.15).lineTo(c.x + 0.35, c.y - 0.25).stroke({ width: 0.22, color: 0xc9982f });
    }
    for (const f of s.foes) {
      // The drummer's reach.
      if (f.intent.t === 'drum') for (const t of TILES) if (hexDistance(t, f.pos) === 4) marks.poly(tileCorners(t, 0.35)).stroke({ width: 0.04, color: 0xffb37a, alpha: 0.6 });
      // Footprints of the unseen.
      if (isHidden(s, f)) for (const t of f.trail ?? []) {
        const c = tileCenter(t);
        marks.ellipse(c.x - 0.14, c.y, 0.09, 0.14 * SQUASH).ellipse(c.x + 0.14, c.y - 0.1, 0.09, 0.14 * SQUASH).fill({ color: 0xc8c8d0, alpha: 0.7 });
      }
    }
    // Knives and coins on the floor, and the blade in the air.
    for (const k of s.knives) {
      if (!k.at) continue;
      const c = tileCenter(k.at);
      marks.poly([c.x, c.y - 0.45, c.x + 0.12, c.y - 0.2, c.x, c.y + 0.15, c.x - 0.12, c.y - 0.2]).fill(0xdfe7f2).stroke({ width: 0.05, color: 0x6fe0ff });
    }
    for (const coin of s.coins) {
      const c = tileCenter(coin.at);
      marks.circle(c.x, c.y - 0.1, 0.24).fill(0xffc94a).stroke({ width: 0.05, color: 0x8a6a1a });
      if (coin.gold) fixed.addChild(label(`${coin.gold}`, 0xffe9a8, 0.32, c.x, c.y + 0.25));
    }
    if (s.moon) {
      const c = tileCenter(s.moon.from);
      marks.circle(c.x, c.y, 0.55).stroke({ width: 0.1, color: 0xc0d8ff });
      if (has(s, 'moonlight')) for (const t of moonTiles(s, s.moon.from, s.moon.dir)) marks.poly(tileCorners(t, 0.7)).stroke({ width: 0.05, color: 0xc0d8ff, alpha: 0.7 });
    }
    drawUnits(s);
  }

  /** The tiles that can be tapped now. A direction's tile may be off the board. */
  function targets(list: Highlight[], onHover: (tile: Hex | null) => void, onTap: (tile: Hex) => void): void {
    taps.removeChildren().forEach((c) => c.destroy());
    const lit = new Map(list.map((h) => [`${h.tile.q},${h.tile.r}`, h]));
    const tiles = [...TILES, ...list.map((h) => h.tile).filter((t) => !onBoard(t))];
    for (const tile of tiles) {
      const h = lit.get(`${tile.q},${tile.r}`);
      const color = h?.kind === 'walk' ? WALK : TARGET;
      const g = new Graphics().poly(tileCorners(tile, 0.92)).fill({ color, alpha: h ? (h.kind === 'walk' ? 0.13 : h.kind === 'faint' ? 0.07 : 0.22) : 0.001 });
      if (h?.kind === 'target') g.stroke({ width: 0.08, color });
      if (h?.kind === 'picked') g.stroke({ width: 0.14, color: 0xffffff });
      hoverable(g, {
        over: () => onHover(tile),
        out: () => onHover(null),
        tap: () => onTap(tile),
      });
      taps.addChild(g);
    }
  }

  /** What a tap would do, drawn over the board (null: nothing hovered). */
  function preview(h: Hovered | null): void {
    over.clear();
    texts.removeChildren().forEach((c) => c.destroy());
    if (!h) return;
    for (const { path, mine } of h.paths) {
      const color = mine ? WALK : 0xffffff;
      const points = path.map((t) => tileCenter(t));
      over.moveTo(points[0]!.x, points[0]!.y - 0.2);
      for (const p of points.slice(1)) over.lineTo(p.x, p.y - 0.2);
      over.stroke({ width: mine ? 0.16 : 0.12, color, alpha: 0.85 });
      const end = points.at(-1)!;
      over.circle(end.x, end.y - UNIT_LIFT, 0.42).stroke({ width: 0.07, color, alpha: 0.9 });
      over.poly(tileCorners(path.at(-1)!, 0.8)).stroke({ width: mine ? 0.1 : 0.06, color, alpha: 0.85 });
    }
    for (const d of h.damage) {
      const c = tileCenter(d.at);
      texts.addChild(label(`-${d.amount}${d.dies ? ' ✕' : ''}`, 0xff6b5c, 0.5, c.x, c.y + 0.15));
    }
  }

  /** Plays one event on the board and says how long to wait before the next. `s` is the state before the action. */
  function event(e: GroundEvent, hp: Map<number, number>, s: State, after: State): number {
    if (e.t === 'move') {
      const sprite = sprites.get(e.id);
      if (!sprite) return 0;
      const [ms, now] = [s.fast ? FAST_STEP_MS : STEP_MS, drawn];
      e.path.slice(1).forEach((tile, i) => {
        setTimeout(() => {
          if (now !== drawn) return;
          const c = tileCenter(tile);
          retarget(sprite.tween, [c.x, c.y], ms, true);
        }, i * ms);
      });
      return (e.path.length - 1) * ms + 30;
    }
    if (e.t === 'hurt') {
      spawnText(popups, ticker, `-${e.amount}`, e.at, 'damage');
      hp.set(e.id, Math.max(0, (hp.get(e.id) ?? 0) - e.amount));
      const foe = s.foes.find((f) => f.id === e.id) ?? after.foes.find((f) => f.id === e.id);
      place(e.id, e.at, body(e.id, foe?.kind ?? 'hero', hp.get(e.id)!, foe?.maxHp ?? s.hero.maxHp, foe ?? null, 0));
      return 110;
    }
    if (e.t === 'die') {
      remove(e.id);
      spawnText(popups, ticker, 'KO', e.at, 'status');
      return 120;
    }
    if (e.t === 'text') {
      spawnText(popups, ticker, e.text, e.at, e.text === 'crash!' ? 'triumph' : 'quiet');
      return 60;
    }
    if (e.t === 'swing' || e.t === 'land') {
      over.clear();
      for (const t of e.tiles) over.poly(tileCorners(t, 0.95)).fill({ color: DANGER, alpha: 0.6 });
      setTimeout(() => over.clear(), 170);
      return 190;
    }
    // The enemies' turn starts.
    return 160;
  }

  /** A walk being drawn. */
  function route(path: Hex[]): void {
    for (const t of path.slice(1)) marks.poly(tileCorners(t, 0.55)).fill({ color: WALK, alpha: 0.7 });
  }

  return { draw, targets, preview, route, event, clearPopups: () => popups.removeChildren().forEach((c) => c.destroy()), reset: () => [...sprites.keys()].forEach(remove) };
}
