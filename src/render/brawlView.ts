// Draws a fight. Reads state only, and redraws from scratch on every change; hovering changes what's shown without a redraw.

import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import { type Battle, type Effect, type Obstacle, type TickEvent, type Unit, blastArea, isVulnerable, guardReady, kegAt, phaseOf, pushedByMe, ticksToStrike, knifeAt, knivesOf } from '../logic/battle.ts';
import type { Shove } from '../logic/turn.ts';
import { HEX_DIRECTIONS, type Hex, hexEquals, hexNeighbors, hexAdd } from '../logic/hex.ts';
import { hexKey } from '../logic/path.ts';
import { hitDamage } from '../logic/stats.ts';
import { dealtPercent, hasRule } from '../logic/statuses.ts';
import { MAX_MOMENTUM } from '../logic/triggers.ts';
import { SQUASH, UNIT_LIFT, drawBlock, fit, hexToGround, tileCenter, tileCorners } from './board.ts';
import { BOARD, GOLD, GREY, drawGlintHero, enemyOutline, swingOf } from './glint.ts';
import type { GlintSpec } from '../ui/glintSpec.ts';
import { KNOCK_MS, leanOf, nudgeOf } from './brawlMotion.ts';
import { hoverable } from './hover.ts';
import { type Project, drawPosture, lookOf } from './postures.ts';
import { type Tween, retarget, tweenNow, tweenTo } from './tween.ts';

const SLIDE_MS = 130;
const FLASH_MS = 200;
const DANGER = 0xe0402f;
/** Hits on it crit: gold. */
const CRIT = 0xffd23c;
/** Mana: blue. */
const MANA = 0x5aa8ff;
/** Shield pips and the shieldbearer's shield. */
const SHIELD = 0x8fc8ff;
/** The snarer's net. */
const NET = 0xd8e8c8;
/** A sentry's reach and eye. */
const GUARD = 0xc77dff;
/** Where a summoner's call will appear. */
const CALL = 0xff8ad8;
/** Block: a silver plate (D-133, D-163). Not the move arrows' grey, nor the shield's blue. */
const BLOCK = 0xeef3fb;
const BLOCK_EDGE = 0x56627a;
/** Recently pushed: cyan. */
const PUSHED = 0x3ce6e0;
/** A keg's blast: orange, so it reads apart from where enemies swing. */
const BLAST = 0xffa63c;

/** A tile the player can tap. `cost` shows all the time (empty unless the learning aid is on); the rest only while it's hovered or held. */
export interface Tap {
  tile: Hex;
  kind: 'attack' | 'move' | 'dash';
  cost: string;
  /** Shown on the tile while hovered: the action's name, then a word for what else it does (DAZE, BOOM). */
  gain: string;
  /** HP each enemy would lose, by id: shown as a white part of its HP bar. */
  dealt: Record<string, number>;
  /** What its Block would soak, by id: the plate's number shows what would be left. */
  absorbed: Record<string, number>;
  /** The tiles a wide attack covers, outlined while hovered. */
  area?: Hex[];
  /** Enemies it moves or Dazes: paths, ghosts and collisions, drawn while hovered. */
  shoves?: Shove[];
  /** Where a rush would leave the hero. */
  end?: Hex;
  /** Tiles a keg it sets off would blast: shown while hovered, so walking into your own blast is a visible choice. */
  blast: Hex[];
  onTap: () => void;
  onHover: (over: boolean) => void;
}

export interface BrawlShow {
  taps: Tap[];
  /** What's being shown right now, all at once. */
  events: TickEvent[];
  /** Waiting for the player: show what enemies are about to do. */
  waiting: boolean;
  /** HP to show, where it isn't the real one yet (during playback). */
  hp: ReadonlyMap<string, number> | null;
  /** Where to draw units that haven't moved yet on screen (during playback). */
  at: ReadonlyMap<string, Hex> | null;
  /** The enemy acting right now, and everyone who already has this turn. */
  acting: string | null;
  acted: ReadonlySet<string>;
  /** Who hit the hero last turn. */
  blamed: ReadonlySet<string>;
  /** A unit or a keg is hovered or held (null: not any more). */
  onInspect: (thing: Unit | Obstacle | null) => void;
  /** The glint look, when its switch is on (a prove experiment): what the hero's blade carries. */
  glint?: GlintSpec | null;
}

/** What changes while something is hovered, without redrawing. */
export interface BrawlHandles {
  inspect: (unit: Unit | null) => void;
  /** Shows what an action would take off each enemy's HP bar, and out of its Block (null: stop). */
  preview: (dealt: Record<string, number> | null, absorbed?: Record<string, number>) => void;
}

const TAP_COLOR = { attack: 0xffa040, move: 0x5fb4ff, dash: 0x4fe0c0 } as const;
const LOOK: Record<string, { color: number; edge: number; radius: number }> = {
  hero: { color: 0x4f8cff, edge: 0xcfe0ff, radius: 0.45 },
  goblin: { color: 0x7fb04f, edge: 0x4f7a2e, radius: 0.45 },
  flailer: { color: 0xd98a3a, edge: 0x7d4a17, radius: 0.42 },
  archer: { color: 0xa678d6, edge: 0x5b3a82, radius: 0.36 },
  brute: { color: 0xb5484f, edge: 0x64222a, radius: 0.66 },
  chief: { color: 0x8a2f6e, edge: 0xf2c94c, radius: 0.75 },
  shieldbearer: { color: 0x7a93a8, edge: 0x34485a, radius: 0.46 },
  snarer: { color: 0x4fa89a, edge: 0x24564f, radius: 0.38 },
  duelist: { color: 0xc7b8e0, edge: 0x5a4a78, radius: 0.4 },
  glutton: { color: 0xa8845a, edge: 0x5a3f22, radius: 0.62 },
  sentry: { color: 0x6e7684, edge: 0xc77dff, radius: 0.5 },
  summoner: { color: 0xd9c25a, edge: 0x6b5a14, radius: 0.4 },
};
const lookFor = (unit: Unit) => LOOK[unit.team === 'player' ? 'hero' : (unit.kind ?? 'goblin')]!;

/** Where each unit is on screen while it slides; survives redraws. */
const slides = new WeakMap<Unit, Tween>();

export function drawBrawl(root: Container, battle: Battle, width: number, height: number, show: BrawlShow): BrawlHandles {
  root.removeChildren().forEach((c) => c.destroy({ children: true }));
  const { size, x, y } = fit(battle.tiles, width, height);
  root.position.set(x, y);
  root.scale.set(size);
  const hero = battle.units.find((u) => u.team === 'player' && !u.decoy);

  const ground = new Graphics();
  for (const t of battle.tiles) ground.poly(tileCorners(t, 0.95)).fill(show.glint ? BOARD : 0x262631);
  if (show.glint) for (const t of battle.tiles) ground.poly(tileCorners(t, 0.95)).stroke({ width: 0.035, color: 0x343848 });
  for (const o of battle.obstacles.filter((o) => o.kind === 'mine')) {
    const c = tileCenter(o.pos);
    ground.ellipse(c.x, c.y, 0.32, 0.32 * SQUASH).fill(0x50545f).stroke({ width: 0.05, color: 0x8e93a0 }).circle(c.x, c.y, 0.07).fill(0xff5a4a);
  }
  // The Engineer's mines and charges.
  for (const m of battle.mines ?? []) {
    ground.poly(tileCorners(m.pos, 0.45)).fill({ color: 0xff8a3a, alpha: 0.75 });
    if (m.dir !== undefined) ground.poly(tileCorners({ q: m.pos.q + HEX_DIRECTIONS[m.dir]!.q * 0.5, r: m.pos.r + HEX_DIRECTIONS[m.dir]!.r * 0.5 }, 0.15)).fill(0xffe38a);
  }
  for (const b of battle.bombs ?? []) ground.poly(tileCorners(b.pos, 0.95)).stroke({ width: 3 + 2 * b.stack, color: 0xff5a2a });
  // Holy ground.
  if (battle.holy && battle.tick < battle.holy.until) for (const t of battle.holy.tiles) ground.poly(tileCorners(t, 0.95)).fill({ color: 0xffe38a, alpha: 0.2 });
  // Fire and ice on the floor, and talismans.
  for (const f of battle.floor ?? []) ground.poly(tileCorners(f.pos, 0.95)).fill({ color: f.kind === 'fire' ? 0xff7a2a : 0x8fd8ff, alpha: 0.3 });
  for (const t of battle.talismans ?? []) {
    const c = tileCenter(t.pos);
    ground.poly([c.x, c.y - 0.3, c.x + 0.34, c.y, c.x, c.y + 0.3, c.x - 0.34, c.y]).fill({ color: 0xffd76a, alpha: 0.25 }).stroke({ width: 0.07, color: 0xffd76a });
  }
  // Snares (a Driving Snare has a tick the way it throws) and bait.
  for (const s of battle.snares ?? []) {
    const c = tileCenter(s.pos);
    ground.ellipse(c.x, c.y, 0.42, 0.42 * SQUASH).stroke({ width: 0.07, color: 0x7ee08a }).ellipse(c.x, c.y, 0.18, 0.18 * SQUASH).stroke({ width: 0.05, color: 0x7ee08a });
    if (s.dir !== undefined) {
      const to = tileCenter(hexAdd(s.pos, HEX_DIRECTIONS[s.dir]!));
      ground.moveTo(c.x, c.y).lineTo(c.x + (to.x - c.x) * 0.45, c.y + (to.y - c.y) * 0.45).stroke({ width: 0.09, color: 0x7ee08a });
    }
  }
  if (battle.bait) {
    const c = tileCenter(battle.bait.pos);
    ground.circle(c.x, c.y - 0.15, 0.2).fill(0xff8a6a).stroke({ width: 0.05, color: 0x7a2a1a });
  }
  for (const s of battle.smoke ?? []) ground.poly(tileCorners(s.pos, 0.95)).fill({ color: 0x9aa0b4, alpha: 0.32 });
  for (const o of battle.obstacles.filter((o) => o.kind === 'coin')) {
    const c = tileCenter(o.pos);
    ground.circle(c.x, c.y - 0.2, 0.16).fill(0xffc94a).stroke({ width: 0.04, color: 0x8a6a1a });
  }
  for (const o of knivesOf(battle)) {
    const c = tileCenter(knifeAt(battle, o));
    ground.poly([c.x, c.y - 0.42, c.x + 0.09, c.y - 0.22, c.x, c.y - 0.02, c.x - 0.09, c.y - 0.22]).fill(0xdfe7f2).stroke({ width: 0.04, color: 0x6fe0ff });
  }
  root.addChild(ground);

  // Where enemies will hit: filled = this turn (stronger where several overlap), outlined = the turn after.
  const danger = new Graphics();
  if (show.waiting) {
    const [now, next] = [new Map<string, { tile: Hex; hits: number }>(), new Map<string, Hex>()];
    const blasts = new Map<string, Hex>();
    for (const u of battle.units) {
      // A call isn't damage: its tile gets the newcomer's outline instead (D-121).
      if (u.current?.action.effect?.type === 'summon' && phaseOf(u) === 'windup') {
        for (const tile of u.current.tiles) danger.poly(tileCorners(tile, 0.8)).fill({ color: CALL, alpha: 0.12 }).stroke({ width: 0.06, color: CALL, alpha: 0.9 });
        continue;
      }
      const ticks = u.team === 'enemy' ? ticksToStrike(u) : null;
      if (ticks !== 0 && ticks !== 1) continue;
      // An attack that reaches a keg sets it off: its blast is danger too (D-108).
      const swing = u.current?.tiles ?? [];
      const blast = blastArea(battle, swing);
      for (const tile of [...swing, ...blast]) {
        if (ticks === 0) now.set(hexKey(tile), { tile, hits: (now.get(hexKey(tile))?.hits ?? 0) + 1 });
        else next.set(hexKey(tile), tile);
      }
      if (ticks === 0) for (const tile of blast) blasts.set(hexKey(tile), tile);
    }
    for (const { tile, hits } of now.values()) danger.poly(tileCorners(tile, 0.95)).fill({ color: DANGER, alpha: Math.min(0.34, 0.1 + 0.06 * hits) });
    for (const tile of blasts.values()) danger.poly(tileCorners(tile, 0.8)).stroke({ width: 0.05, color: BLAST, alpha: 0.8 });
    for (const tile of next.values()) danger.poly(tileCorners(tile, 0.72)).stroke({ width: 0.04, color: DANGER, alpha: 0.5 });
    if (hero && now.has(hexKey(hero.pos))) danger.poly(tileCorners(hero.pos, 0.95)).stroke({ width: 0.07, color: DANGER });
    // A ready sentry's reach, always shown: whatever comes in gets hit (D-120). Resting: faint.
    for (const s of battle.units.filter((u) => u.guards)) {
      const ready = guardReady(s);
      for (const tile of hexNeighbors(s.pos).filter((h) => battle.tiles.some((t) => hexEquals(t, h)))) danger.poly(tileCorners(tile, 0.86)).stroke({ width: ready ? 0.06 : 0.03, color: GUARD, alpha: ready ? 0.85 : 0.3 });
    }
  }
  const focus = new Graphics();
  const focusText = new Container();
  focusText.eventMode = 'none';
  root.addChild(danger, focus, drawFlashes(battle, show.events));

  const labels = new Container();
  labels.eventMode = 'none';
  // Above everyone: where a hovered push would leave them.
  const ghosts = new Container();
  ghosts.eventMode = 'none';
  const unitOn = (h: Hex) => battle.units.find((u) => u.team === 'enemy' && hexEquals(u.pos, h));
  for (const tap of show.taps) {
    const color = TAP_COLOR[tap.kind];
    const target = new Graphics().poly(tileCorners(tap.tile, 0.9)).fill({ color, alpha: 0.1 }).stroke({ width: 0.06, color });
    const halo = new Graphics().poly(tileCorners(tap.tile, 0.95)).fill({ color, alpha: 0.3 }).stroke({ width: 0.08, color: 0xffffff });
    halo.visible = false;
    halo.eventMode = 'none';
    const c = tileCenter(tap.tile);
    if (tap.cost) labels.addChild(boldText(tap.cost, 0xff6b5c, 0.42, size, c.x, c.y + 0.3));
    const gain = boldText(tap.gain, 0xffd76a, 0.3, size, c.x, c.y + (tap.cost ? 0.62 : 0.36));
    gain.visible = false;
    labels.addChild(gain);
    const thing = unitOn(tap.tile) ?? battle.obstacles.find((o) => hexEquals(o.pos, tap.tile) && o.kind === 'keg');
    // The blast this tap would set off, and a ring on you if you'd be in it.
    const blast = new Graphics();
    for (const t of tap.blast) blast.poly(tileCorners(t, 0.95)).fill({ color: BLAST, alpha: 0.28 }).stroke({ width: 0.04, color: BLAST });
    if (hero && tap.blast.some((t) => hexEquals(t, hero.pos))) blast.poly(tileCorners(hero.pos, 0.95)).stroke({ width: 0.09, color: DANGER });
    blast.visible = false;
    blast.eventMode = 'none';
    // Everything a wide Ram covers.
    const area = new Graphics();
    for (const t of tap.area ?? []) area.poly(tileCorners(t, 0.9)).stroke({ width: 0.08, color: 0xffffff });
    area.visible = false;
    area.eventMode = 'none';
    const ghost = drawShoves(tap, battle, size);
    ghost.visible = false;
    ghosts.addChild(ghost);
    const hovering = (on: boolean) => {
      halo.visible = gain.visible = blast.visible = area.visible = ghost.visible = on;
      tap.onHover(on);
      if (thing) show.onInspect(on ? thing : null);
      handles.preview(on ? tap.dealt : null, tap.absorbed);
    };
    hoverable(target, { over: () => hovering(true), out: () => hovering(false), tap: tap.onTap });
    root.addChild(target, halo, blast, area);
  }
  // Enemies and kegs out of reach can be hovered too.
  if (show.waiting) {
    for (const thing of [...battle.units.filter((u) => u.team === 'enemy'), ...battle.obstacles.filter((o) => o.kind === 'keg' || o.breakable)]) {
      if (show.taps.some((t) => hexEquals(t.tile, thing.pos))) continue;
      const target = new Graphics().poly(tileCorners(thing.pos, 0.95)).fill({ color: 0xffffff, alpha: 0.001 });
      hoverable(target, { over: () => show.onInspect(thing), out: () => show.onInspect(null) });
      root.addChild(target);
    }
  }

  const units = new Container();
  units.eventMode = 'none';
  const badges = new Container();
  root.addChild(units, focusText, labels, badges, ghosts);
  const views = new Map<Unit, Drawn>();
  const things = [...battle.units, ...battle.obstacles.filter((o) => o.kind !== 'mine' && o.kind !== 'coin')].sort((a, b) => a.pos.r - b.pos.r);
  for (const t of things) {
    if (!('id' in t)) units.addChild(t.kind === 'keg' ? slidingKeg(t, show.events) : drawBlock(t));
    else {
      const drawn = drawUnit(t, battle, size, show, hero);
      views.set(t, drawn);
      units.addChild(drawn.view);
      if (show.waiting && t.team === 'enemy' && hero) {
        const badge = drawBadge(t, hero, size);
        const tap = show.taps.find((k) => hexEquals(k.tile, t.pos))?.onTap;
        if (badge) {
          hoverable(badge, { over: () => show.onInspect(t), out: () => show.onInspect(null), tap });
          badges.addChild(badge);
        }
      }
    }
  }

  const handles: BrawlHandles = {
    // Only this enemy's attack: its tiles, each with the damage it would do to you there.
    inspect: (unit) => {
      danger.visible = !unit;
      focus.clear();
      focusText.removeChildren().forEach((c) => c.destroy());
      const ticks = unit ? ticksToStrike(unit) : null;
      const effect = unit?.current?.action.effect;
      // A Block skill: the tiles it covers, and how much each gets.
      if (unit && effect?.type === 'block') {
        const amount = String(blockAmount(unit, effect));
        for (const tile of unit.current!.tiles) {
          focus.poly(tileCorners(tile, 0.95)).fill({ color: BLOCK, alpha: 0.35 }).stroke({ width: 0.04, color: BLOCK });
          if (battle.units.some((u) => u.team === unit.team && hexEquals(u.pos, tile))) focusText.addChild(boldText(amount, 0xffffff, 0.34, size, tileCenter(tile).x, tileCenter(tile).y));
        }
      }
      if (unit && hero && ticks !== null && effect?.type === 'hit') {
        const damage = String(hitDamage(effect.powerPercent, unit.stats, hero.stats, false, dealtPercent(unit.statuses)));
        for (const tile of unit.current!.tiles) {
          focus.poly(tileCorners(tile, 0.95)).fill({ color: ticks === 0 ? DANGER : 0xff9a3c, alpha: 0.5 });
          const c = tileCenter(tile);
          focusText.addChild(boldText(damage, 0xffffff, 0.34, size, c.x, c.y));
        }
        // A keg it would hit: its blast, with what it would do to you there.
        const keg = unit.current!.tiles.map((t) => kegAt(battle, t)).find((o) => o);
        if (keg) {
          const boom = String(hitDamage(keg.blastPercent!, unit.stats, hero.stats, false));
          for (const tile of blastArea(battle, unit.current!.tiles)) {
            if (unit.current!.tiles.some((t) => hexEquals(t, tile))) continue;
            focus.poly(tileCorners(tile, 0.95)).fill({ color: BLAST, alpha: 0.4 });
            const c = tileCenter(tile);
            focusText.addChild(boldText(boom, 0xffffff, 0.34, size, c.x, c.y));
          }
        }
      }
      for (const [u, { view, bar }] of views) {
        view.alpha = !unit || u === unit || u.team === 'player' ? 1 : 0.45;
        bar.visible = restingBar(u) || u === unit;
      }
      badges.alpha = unit ? 0.55 : 1;
    },
    // Only the enemies the action would hurt keep a bar, so a big fight stays readable.
    preview: (dealt, absorbed = {}) => {
      for (const [u, { view, bar, mark, block }] of views) {
        if (u.team !== 'enemy') continue;
        const [loss, soaked] = [dealt?.[u.id] ?? 0, absorbed[u.id] ?? 0];
        mark(loss);
        block?.(Math.max(0, (u.block ?? 0) - (dealt ? soaked : 0)));
        bar.visible = dealt ? loss > 0 || soaked > 0 : restingBar(u);
        if (loss > 0 || soaked > 0) view.alpha = 1; // even while another enemy is inspected
      }
    },
  };
  return handles;
}

/** A hovered push: each path, a ghost where it ends, a spark on each collision, and DAZE and the HP lost by the ghost. */
function drawShoves(tap: Omit<Tap, 'tile'>, battle: Battle, size: number): Container {
  const c = new Container();
  const g = new Graphics();
  c.addChild(g);
  for (const s of tap.shoves ?? []) {
    const unit = battle.units.find((u) => u.id === s.unitId)!;
    const look = lookFor(unit);
    for (const { from, to, bump } of s.path) {
      const [a, b] = [tileCenter(from), tileCenter(to)];
      g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: 0.09, color: 0xffffff, alpha: 0.8 });
      if (!bump) continue;
      // A spark between it and what it runs into.
      const h = tileCenter(bump);
      const [x, y] = [(b.x + h.x) / 2, (b.y + h.y) / 2 - UNIT_LIFT];
      const star = Array.from({ length: 16 }, (_, i) => {
        const r = i % 2 ? 0.09 : 0.24;
        return [x + r * Math.cos((i * Math.PI) / 8), y + r * Math.sin((i * Math.PI) / 8)];
      }).flat();
      g.poly(star).fill(0xffd23c).stroke({ width: 0.03, color: 0x0c0c12 });
    }
    const end = tileCenter(s.end);
    if (s.path.length) g.circle(end.x, end.y - UNIT_LIFT, look.radius).fill({ color: look.color, alpha: 0.45 }).stroke({ width: 0.06, color: 0xffffff });
    const lost = tap.dealt[s.unitId] ?? 0;
    const step = s.killed ? 'KO' : s.dazed ? 'DAZE' : !s.stagger ? '' : s.held ? (s.clash ? 'VULN' : 'HOLDS') : s.clash ? 'STAGGER+VULN' : 'STAGGER';
    const text = [step, lost ? `-${lost}` : ''].filter(Boolean).join('\n');
    if (text) c.addChild(boldText(text, 0xffffff, 0.32, size, end.x, end.y - UNIT_LIFT));
  }
  const hero = battle.units.find((u) => u.team === 'player' && !u.decoy);
  if (tap.end && hero) {
    const [a, b] = [tileCenter(hero.pos), tileCenter(tap.end)];
    g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: 0.05, color: lookFor(hero).edge, alpha: 0.6 });
    g.circle(b.x, b.y - UNIT_LIFT, lookFor(hero).radius).fill({ color: lookFor(hero).color, alpha: 0.55 }).stroke({ width: 0.08, color: 0xffffff });
  }
  return c;
}

/** A count (D-133): one icon, its number over the icon's bottom-right corner. Never a row of pips. */
function counted(icon: Graphics, n: string, size: number, x: number, y: number): Container {
  const c = new Container();
  const t = new Text({ text: n, style: { fontFamily: 'system-ui, sans-serif', fontSize: 30, fontWeight: '800', fill: 0xffffff, stroke: { color: 0x0c0c12, width: 7 } } });
  t.anchor.set(0, 0.5);
  t.scale.set(0.011 * size);
  t.position.set(0.05 * size, 0.13 * size);
  c.addChild(icon, t);
  c.position.set(x, y);
  return c;
}
/** What a Block skill gives each unit it covers: a % of its user's Power. */
const blockAmount = (unit: Unit, effect: Extract<Effect, { type: 'block' }>) => Math.round((unit.stats.power * effect.powerPercent) / 100);
/** The Block icon: a silver plate. */
const plate = (size: number) =>
  new Graphics()
    .roundRect(-0.15 * size, -0.18 * size, 0.3 * size, 0.36 * size, 0.07 * size)
    .fill(BLOCK)
    .stroke({ width: 0.035 * size, color: BLOCK_EDGE })
    .roundRect(-0.15 * size, 0.02 * size, 0.3 * size, 0.16 * size, 0.07 * size)
    .fill(0x9aa8bf);
const diamond = (size: number, color: number) => new Graphics().poly([0, -0.19 * size, 0.15 * size, 0, 0, 0.19 * size, -0.15 * size, 0]).fill(color).stroke({ width: 0.03 * size, color: 0x0c0c12 });

function boldText(text: string, fill: number, scale: number, size: number, x: number, y: number): Text {
  const t = new Text({ text, style: { align: 'center', fill, fontSize: Math.max(13, size * scale), fontFamily: 'system-ui, sans-serif', fontWeight: '800', stroke: { color: 0x0c0c12, width: size * 0.1 } } });
  t.anchor.set(0.5);
  t.scale.set(1 / size);
  t.position.set(x, y);
  return t;
}

/** Trails, and the tiles the hero's side just hit. Enemies' attacks are shown by the enemies themselves. */
function drawFlashes(battle: Battle, events: TickEvent[]): Graphics {
  const g = new Graphics();
  const lit = new Set<string>();
  for (const e of events) {
    if (e.type === 'move' && e.moved) {
      const [a, b] = [tileCenter(e.from), tileCenter(e.to)];
      g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: 0.14, color: 0xffffff, alpha: 0.3 });
    }
    if ((e.type !== 'hit' && e.type !== 'strike') || !battle.units.some((u) => u.id === e.unitId && u.team === 'player')) continue;
    const boom = e.type === 'strike' && (e.kind === 'blast' || e.kind === 'mark');
    for (const t of e.tiles) {
      if (lit.has(hexKey(t))) continue;
      lit.add(hexKey(t));
      g.poly(tileCorners(t, 0.95)).fill({ color: boom ? 0xffb43c : 0xffffff, alpha: 0.6 });
    }
  }
  return g;
}

/** Where each keg is on screen while it slides; survives redraws. */
const kegSlides = new WeakMap<Obstacle, Tween>();

/** A keg that glides to its tile: a steady slide when it was just pushed, like a unit (D-108). */
function slidingKeg(o: Obstacle, events: TickEvent[]): Graphics {
  const g = drawKeg(o);
  const c = tileCenter(o.pos);
  let slide = kegSlides.get(o);
  if (!slide) kegSlides.set(o, (slide = tweenTo([c.x, c.y])));
  const shoved = events.some((e) => e.type === 'shove' && hexEquals(e.to, o.pos));
  retarget(slide, [c.x, c.y], shoved ? KNOCK_MS : SLIDE_MS, shoved);
  const follow = () => {
    const [x, y] = tweenNow(slide);
    g.position.set(x! - c.x, y! - c.y);
  };
  follow();
  g.onRender = follow;
  return g;
}

function drawKeg(o: Obstacle): Graphics {
  const { x, y } = tileCenter(o.pos);
  return new Graphics()
    .ellipse(x, y + 0.05, 0.5, 0.5 * SQUASH)
    .fill({ color: 0x000000, alpha: 0.4 })
    .roundRect(x - 0.4, y - 0.8, 0.8, 0.95, 0.22)
    .fill(0xa8452c)
    .stroke({ width: 0.06, color: 0x5c2214 })
    .rect(x - 0.4, y - 0.62, 0.8, 0.1)
    .rect(x - 0.4, y - 0.12, 0.8, 0.1)
    .fill(0x4a4e58)
    .moveTo(x, y - 0.8)
    .lineTo(x + 0.15, y - 1.02)
    .stroke({ width: 0.06, color: 0xd9c9a0 })
    .star(x + 0.17, y - 1.06, 4, 0.17, 0.06)
    .fill(0xffd76a);
}

/** What the enemy is about to do, above its head. Null if that's nothing (dazed shows as stars). */
function drawBadge(unit: Unit, hero: Unit, size: number): Container | null {
  if (hasRule(unit.statuses, 'preventsActions')) return null;
  const c = tileCenter(unit.pos);
  const badge = new Container();
  // Always above the HP bar, which can show up under it while a tile is hovered.
  badge.position.set(c.x, c.y - UNIT_LIFT - lookFor(unit).radius - 0.5);
  badge.hitArea = new Rectangle(-0.45, -0.3, 0.9, 0.6);
  const ticks = ticksToStrike(unit);
  const effect = unit.current?.action.effect;
  const g = new Graphics();
  badge.addChild(g);
  if (ticks !== null && effect?.type === 'hit') {
    const damage = hitDamage(effect.powerPercent, unit.stats, hero.stats, false, dealtPercent(unit.statuses));
    g.roundRect(-0.42, -0.2, 0.84, 0.4, 0.2);
    if (ticks === 0) {
      g.fill(0xc42f22).stroke({ width: 0.04, color: 0xffd8d0 });
      // A little sword.
      g.poly([-0.31, 0.1, -0.12, -0.13, -0.07, -0.08, -0.26, 0.15]).fill(0xffffff).moveTo(-0.3, -0.01).lineTo(-0.18, 0.13).stroke({ width: 0.04, color: 0xffffff });
    } else {
      g.fill(0x2a1c10).stroke({ width: 0.05, color: 0xff9a3c });
      g.circle(-0.22, 0, 0.1).moveTo(-0.22, -0.06).lineTo(-0.22, 0).lineTo(-0.17, 0.03).stroke({ width: 0.035, color: 0xff9a3c });
    }
    badge.addChild(boldText(String(damage), ticks === 0 ? 0xffffff : 0xffc48a, 0.3, size, 0.14, 0));
  } else if (effect?.type === 'block') {
    // Gaining Block: "Block 20" for itself, "+20" for others it covers (D-157).
    const self = effect.pattern.every((o) => o.q === 0 && o.r === 0);
    badge.hitArea = new Rectangle(-1, -0.3, 2, 0.6);
    g.roundRect(self ? -0.95 : -0.42, -0.2, self ? 1.9 : 0.84, 0.4, 0.2).fill(0x1c2230).stroke({ width: 0.05, color: BLOCK });
    const p = plate(1);
    p.scale.set(0.6);
    p.position.set(self ? -0.72 : -0.24, 0);
    badge.addChild(p, boldText(self ? `Block ${blockAmount(unit, effect)}` : `+${blockAmount(unit, effect)}`, BLOCK, self ? 0.22 : 0.3, size, self ? 0.2 : 0.14, 0));
  } else if (effect?.type === 'move') {
    const d = tileCenter(HEX_DIRECTIONS[unit.current!.dir]!);
    g.poly([0.16, 0, -0.1, -0.13, -0.03, 0, -0.1, 0.13]).fill({ color: 0xc9ccd6, alpha: 0.8 });
    g.rotation = Math.atan2(d.y, d.x);
  } else if (effect?.type === 'summon') {
    // A call: a clock while it's coming, and "+1".
    g.roundRect(-0.42, -0.2, 0.84, 0.4, 0.2).fill(0x14240c).stroke({ width: 0.05, color: CALL });
    g.circle(-0.22, 0, 0.1).moveTo(-0.22, -0.06).lineTo(-0.22, 0).lineTo(-0.17, 0.03).stroke({ width: 0.035, color: CALL });
    badge.addChild(boldText('+1', CALL, 0.3, size, 0.14, 0));
  } else if (guardReady(unit)) {
    // An open eye: ready to strike whatever comes next to it.
    g.ellipse(0, 0, 0.24, 0.13).fill(0x1c1030).stroke({ width: 0.04, color: GUARD }).circle(0, 0, 0.07).fill(GUARD);
  } else for (const i of [-1, 0, 1]) g.circle(i * 0.13, 0, 0.045).fill({ color: 0xc9ccd6, alpha: 0.7 });
  return badge;
}

interface Drawn {
  view: Container;
  bar: Graphics;
  /** Marks this much HP white at the end of the bar (0: none). */
  mark: (hp: number) => void;
  /** Shows this much Block on its plate, while a preview says what would be left. Only if it has Block. */
  block?: (left: number) => void;
}

/** Bars show when there's something to see: the hero's, and hurt enemies'. */
const restingBar = (u: Unit) => u.team === 'player' || u.hp < u.stats.maxHp || !!u.block;

function drawUnit(unit: Unit, battle: Battle, size: number, show: BrawlShow, hero: Unit | undefined): Drawn {
  const { events } = show;
  const c = tileCenter(show.at?.get(unit.id) ?? unit.pos);
  let slide = slides.get(unit);
  if (!slide) slides.set(unit, (slide = tweenTo([c.x, c.y])));
  // Pushed: a steady slide along its path that arrives as the next beat (the impact) starts.
  const knocked = events.some((e) => e.type === 'move' && e.actionId === 'push' && e.unitId === unit.id);
  retarget(slide, [c.x, c.y], knocked ? KNOCK_MS : SLIDE_MS, knocked);
  const look = lookFor(unit);
  const kind = unit.team === 'player' ? 'hero' : (unit.kind ?? 'goblin');
  const dazed = hasRule(unit.statuses, 'preventsActions');
  const poised = unit.team === 'enemy' && !show.acted.has(unit.id);
  const striking = poised && ticksToStrike(unit) === 0;
  const winding = poised && phaseOf(unit) === 'windup';
  const spent = unit.team === 'enemy' && phaseOf(unit) === 'recovery';

  // `view` stays on the tile; `body` is what lunges and leans.
  const [view, body] = [new Container(), new Container()];
  const follow = () => {
    const [x, y] = tweenNow(slide);
    view.position.set(x!, y!);
    const [nx, ny] = nudgeOf(unit);
    const [sx, sy] = show.glint ? swingOf(unit) : [0, 0];
    const [lx, ly] = striking && hero ? leanOf(unit, hero) : [0, 0];
    body.position.set((nx + sx + lx) * size, (ny + sy + ly) * size);
  };
  view.scale.set(1 / size);
  follow();
  view.onRender = follow;

  const f = hexToGround(HEX_DIRECTIONS[unit.facing]!);
  const len = Math.hypot(f.x, f.y);
  const [ux, uy] = [f.x / len, f.y / len];
  const project: Project = (along, side, up) => [ux * along - uy * side, (uy * along + ux * side) * SQUASH - up];
  const px = (along: number, side: number, up: number) => project(along, side, up).map((v) => v * size) as [number, number];
  const up = UNIT_LIFT * size;

  const base = new Graphics();
  if (show.blamed.has(unit.id)) base.ellipse(0, 0, 0.7 * size, 0.7 * SQUASH * size).stroke({ width: 0.09 * size, color: 0xff4a36 });
  // Vulnerable (the next hit on it crits): a gold ring at its feet (D-115).
  if (show.waiting && unit.team === 'enemy' && isVulnerable(unit)) base.ellipse(0, 0, 0.62 * size, 0.62 * SQUASH * size).stroke({ width: 0.08 * size, color: CRIT });
  // Recently pushed: what Follow Through would hit, so only shown to a hero who has it.
  if (show.waiting && unit.team === 'enemy' && hero && hero.skills.some((a) => a.effect?.type === 'pushed') && pushedByMe(battle, hero, unit)) base.ellipse(0, 0, 0.52 * size, 0.52 * SQUASH * size).stroke({ width: 0.07 * size, color: PUSHED });
  if (show.acting === unit.id) base.ellipse(0, 0, 0.75 * size, 0.75 * SQUASH * size).fill({ color: 0xffffff, alpha: 0.25 }).stroke({ width: 0.07 * size, color: 0xffffff });
  base
    .ellipse(0, 0, look.radius * size, look.radius * SQUASH * size)
    .fill({ color: 0x000000, alpha: 0.4 })
    .poly([...px(0.95, 0, 0), ...px(0.5, 0.15, 0), ...px(0.5, -0.15, 0)])
    .fill({ color: show.glint ? (unit.team === 'player' ? GOLD : GREY) : unit.team === 'player' ? 0x9cc4ff : 0xe05a47, alpha: 0.9 });
  // Grip Stance: a planted ring until the turn ends.
  if (unit.turn?.stance) base.ellipse(0, 0, 0.66 * size, 0.66 * SQUASH * size).stroke({ width: 0.11 * size, color: 0xc9a46a });
  view.addChild(base, body);
  // The Shadow Decoy: the hero, seen through.
  if (unit.decoy && !unit.construct) body.alpha = 0.45;
  // Chilled, and Shadow Leap's afterimage mark: rings at the feet.
  for (const [id, color, at] of [['chilled', 0x8fd8ff, 0.5], ['afterimage', 0xb98cff, 0.58]] as const) {
    if (unit.statuses.some((s) => s.id === id)) base.ellipse(0, 0, at * size, at * SQUASH * size).stroke({ width: 0.07 * size, color });
  }

  const posture = lookOf(unit);
  const own = events.find((e) => e.type === 'hit' && e.unitId === unit.id);
  if (unit.construct) {
    // The Engineer's: a square turret, a pointed beacon, a plain crate.
    const g = new Graphics();
    const [w, y] = [0.3 * size, -up];
    if (unit.construct === 'beacon') g.poly([0, y - w * 1.5, w, y, 0, y + w, -w, y]).fill(0x8fe3ff);
    else g.rect(-w * (unit.construct === 'barricade' ? 1.6 : 1), y - w, w * (unit.construct === 'barricade' ? 3.2 : 2), w * 2).fill(unit.construct === 'turret' ? 0xb8a26a : unit.construct === 'barricade' ? 0x6d6d78 : 0x8a6a48);
    g.stroke({ width: 0.07 * size, color: 0x1a1a1a });
    for (let i = 1; i < (unit.level ?? 1); i++) g.circle(-w + i * w * 0.7, y - w * 1.8, 0.06 * size).fill(0xffe38a);
    body.addChild(g);
  } else if (show.glint && unit.team === 'player') {
    // The hero, and its decoys, as the blade.
    drawGlintHero(body, show.glint, size, unit.facing);
  } else if (show.glint) {
    const g = new Graphics().poly(enemyOutline(unit, size)).fill(GREY);
    if (striking) g.stroke({ width: 0.09 * size, color: 0xffffff });
    if (spent) g.tint = 0x9a9a9a;
    body.addChild(g);
  } else if (posture) drawPosture(body, unit, posture, battle, own, size, project, ux, uy);
  else {
    const g = new Graphics();
    g.circle(0, -up, look.radius * size).fill(look.color).stroke({ width: (striking ? 0.1 : 0.07) * size, color: striking ? 0xfff3c8 : look.edge });
    if (unit.team === 'enemy' && hero) {
      // Eyes on you.
      const h = tileCenter(hero.pos);
      const d = Math.hypot(h.x - c.x, h.y - c.y) || 1;
      const [ex, ey] = [((h.x - c.x) / d) * look.radius * 0.4 * size, ((h.y - c.y) / d) * look.radius * 0.35 * size];
      for (const side of [-1, 1]) g.circle(ex + side * look.radius * 0.34 * size, -up + ey, look.radius * 0.18 * size);
      g.fill(0xfff0b0);
      for (const side of [-1, 1]) g.circle(ex * 1.2 + side * look.radius * 0.34 * size, -up + ey * 1.2, look.radius * 0.08 * size);
      g.fill(0x1a1a1a);
    }
    if (kind === 'archer') {
      const [ax, ay] = px(0.4, 0.4, UNIT_LIFT);
      const [cx, cy] = px(0.4, -0.4, UNIT_LIFT);
      const [tx, ty] = px(0.85, 0, UNIT_LIFT);
      g.moveTo(ax, ay).quadraticCurveTo(tx, ty, cx, cy).stroke({ width: 0.08 * size, color: 0xd9b98a });
      const [sx, sy] = striking ? px(0.05, 0, UNIT_LIFT) : px(0.4, 0, UNIT_LIFT);
      g.moveTo(ax, ay).lineTo(sx, sy).lineTo(cx, cy).stroke({ width: 0.03 * size, color: 0xe8e0d0 });
      if (striking) g.moveTo(sx, sy).lineTo(...px(1.05, 0, UNIT_LIFT)).stroke({ width: 0.06 * size, color: 0xffffff });
    }
    if (kind === 'shieldbearer') {
      // A spear along its facing, and the shield in front while it has pips.
      const [sx, sy] = px(striking ? 1.15 : 0.85, -0.3, UNIT_LIFT);
      g.moveTo(...px(-0.2, -0.3, UNIT_LIFT)).lineTo(sx, sy).stroke({ width: 0.06 * size, color: 0xd9c9a8 });
      if (unit.shield) g.ellipse(...px(0.45, 0.15, UNIT_LIFT - 0.05), 0.22 * size, 0.3 * size).fill(SHIELD).stroke({ width: 0.05 * size, color: 0x1f3550 });
    }
    if (kind === 'duelist') {
      // A thin blade, held out further on each step of the combo.
      const reach = 0.7 + 0.2 * (unit.combo ?? 0) + (striking ? 0.25 : 0);
      g.moveTo(...px(0.1, 0.35, UNIT_LIFT)).lineTo(...px(reach, 0.35, UNIT_LIFT)).stroke({ width: 0.04 * size, color: 0xe8e8f0 });
    }
    if (kind === 'snarer') {
      // A rolled net at its side.
      const [nx, ny] = px(0.3, 0.45, UNIT_LIFT - 0.1);
      g.circle(nx, ny, 0.17 * size).stroke({ width: 0.04 * size, color: NET });
      g.moveTo(nx - 0.12 * size, ny).lineTo(nx + 0.12 * size, ny).moveTo(nx, ny - 0.12 * size).lineTo(nx, ny + 0.12 * size).stroke({ width: 0.03 * size, color: NET });
    }
    if (kind === 'brute' || kind === 'chief') {
      // One foot up while the stomp is coming.
      const lift = striking ? 0.5 : winding ? 0.3 : 0;
      g.ellipse(-0.3 * size, 0, 0.22 * size, 0.14 * size).ellipse(0.34 * size, -lift * size, 0.24 * size, 0.16 * size).fill(look.edge);
    }
    if (spent) g.tint = 0x9a9a9a;
    body.addChild(g);
    if (kind === 'flailer') {
      const chain = new Graphics();
      const swing = () => {
        const a = striking ? performance.now() / 80 : 0.6;
        const [bx, by] = [Math.cos(a) * 0.85 * size, -up + Math.sin(a) * 0.5 * size];
        chain.clear().moveTo(0, -up).lineTo(bx, by).stroke({ width: 0.05 * size, color: 0xb8a58a }).circle(bx, by, 0.2 * size).fill(0x8a8f9c).stroke({ width: 0.04 * size, color: 0x3a3d46 });
      };
      swing();
      if (striking) chain.onRender = swing;
      body.addChildAt(chain, 0);
    }
  }
  if (dazed) {
    body.rotation = 0.22;
    const stars = new Graphics();
    const spin = () => {
      stars.clear();
      for (let i = 0; i < 3; i++) {
        const a = performance.now() / 260 + (i * Math.PI * 2) / 3;
        stars.star(Math.cos(a) * 0.42 * size, -up - (look.radius + 0.18) * size + Math.sin(a) * 0.13 * size, 5, 0.15 * size, 0.07 * size);
      }
      stars.fill(0xffd94a).stroke({ width: 0.025 * size, color: 0x6b5200 });
    };
    spin();
    stars.onRender = spin;
    view.addChild(stars);
  }
  // Just over Dazed: it can't be Dazed this turn. White chevrons where the stars were.
  if (unit.statuses.some((s) => s.id === 'steadied')) {
    const steady = new Graphics();
    const top = -up - (look.radius + 0.18) * size;
    for (const y of [0, 0.14]) steady.moveTo(-0.18 * size, top + y * size).lineTo(0, top + (y - 0.09) * size).lineTo(0.18 * size, top + y * size);
    steady.stroke({ width: 0.06 * size, color: 0xffffff });
    view.addChild(steady);
  }
  // Netted: can't step this turn (D-118). A net over its feet.
  if (unit.statuses.some((s) => s.id === 'rooted')) {
    const net = new Graphics();
    const r = 0.55 * size;
    net.ellipse(0, 0, r, r * SQUASH);
    for (let k = -2; k <= 2; k++) net.moveTo(k * 0.2 * size - 0.3 * size, -0.25 * size).lineTo(k * 0.2 * size + 0.3 * size, 0.25 * size).moveTo(k * 0.2 * size + 0.3 * size, -0.25 * size).lineTo(k * 0.2 * size - 0.3 * size, 0.25 * size);
    net.stroke({ width: 0.035 * size, color: NET, alpha: 0.9 });
    view.addChild(net);
  }
  if (unit.statuses.some((s) => s.id === 'marked')) {
    const mark = new Graphics().star(0, 0, 4, 0.26 * size, 0.13 * size).fill(0xff8a1f).stroke({ width: 0.05 * size, color: 0xfff0d0 });
    mark.position.set(0, -up + 0.05 * size);
    mark.onRender = () => mark.scale.set(1 + 0.15 * Math.sin(performance.now() / 180));
    body.addChild(mark);
  }

  if (events.some((e) => (e.type === 'hit' || e.type === 'strike') && e.hits.some((h) => h.unitId === unit.id))) {
    const flash = new Graphics();
    if (show.glint) flash.poly(unit.team === 'player' ? [0, -up - 0.55 * size, 0.13 * size, -up, 0, -up + 0.55 * size, -0.13 * size, -up] : enemyOutline(unit, size)).fill(0xffffff);
    else flash.circle(0, -up, (look.radius + 0.05) * size).fill(0xffffff);
    const born = performance.now();
    flash.onRender = () => (flash.alpha = Math.max(0, 1 - (performance.now() - born) / FLASH_MS));
    body.addChild(flash);
  }

  const [w, h] = [Math.max(0.9, look.radius * 2) * size, 0.15 * size];
  const top = -(UNIT_LIFT + look.radius + 0.24) * size;
  const hp = show.hp?.get(unit.id) ?? unit.hp;
  const bar = new Graphics().rect(-w / 2 - 1, top - 1, w + 2, h + 2).fill(0x0c0c12);
  bar.rect(-w / 2, top, (w * hp) / unit.stats.maxHp, h).fill(unit.team === 'player' ? 0x4fae5c : 0xd9483b);
  const marked = new Graphics();
  // A notch per 20 HP: a Punch's worth.
  for (let n = 20; n < unit.stats.maxHp; n += 20) bar.rect(-w / 2 + (w * n) / unit.stats.maxHp, top, 1.5, h).fill(0x0c0c12);
  // Momentum left of the HP bar, Mana right of it, each an icon with its number (D-133); only once something spends it.
  // Block (D-157) takes the left end; the hero's Momentum moves out one place when it has some.
  const plateIcon = unit.block ? counted(plate(size), String(unit.block), size, -w / 2 - 0.4 * size, top + h / 2) : null;
  if (plateIcon) bar.addChild(plateIcon);
  if (unit.team === 'player' && unit.skills.some((a) => a.cost)) bar.addChild(counted(diamond(size, unit.momentum >= MAX_MOMENTUM ? 0xffc94a : 0xb08a30), String(unit.momentum), size, -w / 2 - (plateIcon ? 0.85 : 0.4) * size, top + h / 2));
  if (unit.team === 'player' && unit.skills.some((a) => a.mana)) bar.addChild(counted(new Graphics().circle(0, 0, 0.14 * size).fill(MANA).stroke({ width: 0.03 * size, color: 0x0c0c12 }), String(unit.mana), size, w / 2 + 0.2 * size, top + h / 2));
  // Evasion Charges: a violet count, right of the HP bar (past Mana, if shown).
  if (unit.evade) bar.addChild(counted(diamond(size, 0xb98cff), String(unit.evade), size, w / 2 + (unit.skills.some((a) => a.mana) ? 0.65 : 0.2) * size, top + h / 2));
  // Grudge: what's stored for the next melee hit, an orange count at the right.
  if (unit.grudge) bar.addChild(counted(new Graphics().circle(0, 0, 0.15 * size).fill(0xe08a2a).stroke({ width: 0.03 * size, color: 0x0c0c12 }), String(unit.grudge), size, w / 2 + (unit.evade ? 0.65 : 0.2) * size, top + h / 2));
  // Bleed: its stacks, a red count at the right.
  const stacks = unit.statuses.find((s) => s.id === 'bleed')?.potency;
  if (stacks) bar.addChild(counted(new Graphics().circle(0, 0, 0.15 * size).fill(0xc0283c).stroke({ width: 0.03 * size, color: 0x0c0c12 }), String(stacks), size, w / 2 + 0.2 * size, top + h / 2));
  bar.visible = restingBar(unit) || hp < unit.stats.maxHp || !!stacks || !!unit.grudge;
  // Lasting states sit just left of the intent badge, level with it, so the two never cover each other.
  const BADGE_Y = -(UNIT_LIFT + look.radius + 0.5) * size;
  const SIDE_MARK = -0.62 * size;
  // Its combo: the next step of how many, e.g. 2/3 (D-119, D-133).
  const steps = unit.skills.find((a) => a.combo)?.combo?.[1];
  if (steps) view.addChild(counted(diamond(size, CRIT), `${(unit.combo ?? 0) + 1}/${steps}`, size, SIDE_MARK - 0.35 * size, BADGE_Y));
  // Growth: how many times it has grown, on its body (D-119).
  const rage = unit.statuses.find((s) => s.id === 'rage');
  if (rage?.potency) {
    const n = new Text({ text: `+${rage.potency / 10}`, style: { fontFamily: 'system-ui, sans-serif', fontSize: 30, fontWeight: '800', fill: 0xffb03a, stroke: { color: 0x2a1600, width: 6 } } });
    n.anchor.set(0.5);
    n.scale.set((0.012 * size) / 1);
    n.position.set(0, -up + 0.05 * size);
    body.addChild(n);
  }
  // Shields left of the badge, always shown: a shield with the hits it still blocks (D-118, D-133).
  if (unit.shield) {
    const s = new Graphics().poly([-0.17 * size, -0.19 * size, 0.17 * size, -0.19 * size, 0.17 * size, 0.03 * size, 0, 0.21 * size, -0.17 * size, 0.03 * size]).fill(SHIELD).stroke({ width: 0.03 * size, color: 0x1f3550 });
    view.addChild(counted(s, String(unit.shield), size, SIDE_MARK - 0.15 * size, BADGE_Y));
  }
  bar.addChild(marked);
  view.addChild(bar);
  const mark = (loss: number) => {
    const lost = Math.min(loss, hp);
    marked.clear();
    if (lost > 0) marked.rect(-w / 2 + (w * (hp - lost)) / unit.stats.maxHp, top, (w * lost) / unit.stats.maxHp, h).fill(0xffffff);
  };
  const block = plateIcon && ((left: number) => ((plateIcon.children[1] as Text).text = String(left)));
  return { view, bar, mark, ...(block ? { block } : {}) };
}
