// Draws a Battle. Reads state only; never changes it.

import { BlurFilter, Container, Graphics, Text } from 'pixi.js';
import { type Battle, type Obstacle, type Phase, type TickEvent, type Unit, phaseOf, ticksLeft } from '../logic/battle.ts';
import { HEX_DIRECTIONS, type Hex } from '../logic/hex.ts';
import { type Project, drawPosture, lookOf } from './postures.ts';
import { type Tween, retarget, tweenNow, tweenTo } from './tween.ts';

const SQRT3 = Math.sqrt(3);

/** Camera elevation in degrees: 90 = straight down, lower = more side-on. */
const CAMERA_PITCH_DEG = 45;
/** Ground depth is foreshortened by this factor. */
export const SQUASH = Math.sin((CAMERA_PITCH_DEG * Math.PI) / 180);
/** How far a unit's body floats above its tile, in hex sizes. */
export const UNIT_LIFT = 0.55;
/** How long a unit takes to slide to its new tile. */
const SLIDE_MS = 180;
/** How long a hurt unit flashes white. */
const FLASH_MS = 220;
/** Where each unit is on screen while it slides; survives redraws. */
const slides = new WeakMap<Unit, Tween>();

// ponytail: placeholder colors; real looks come with sprites.
const TEAM_COLOR = { player: 0x4f8cff, enemy: 0xe05a47 } as const;
const PHASE_COLOR: Record<Phase, number> = { windup: 0xf2c94c, active: 0xffffff, recovery: 0x6b6b7a };
const INPUT_COLOR = { move: { tile: 0x4f8cff, glow: 0x9cc4ff }, attack: { tile: 0xff8a3d, glow: 0xffc48a } } as const;
/** How each obstacle kind looks. Tall ones are drawn as blocks, depth-sorted with units. */
const OBSTACLE_LOOK: Record<string, { top: number; side: number; height: number }> = {
  rock: { top: 0x7a7f8c, side: 0x4a4e58, height: 0.45 },
  pond: { top: 0x2d6ea8, side: 0x1f4f7a, height: 0 },
};
function obstacleLook(o: Obstacle) {
  return OBSTACLE_LOOK[o.kind] ?? { top: 0x666666, side: 0x444444, height: o.blocksProjectiles ? 0.45 : 0 };
}

/** Shared by every hover glow, so redraws don't create new filters. */
const GLOW_BLUR = new BlurFilter({ strength: 8, quality: 3 });

/** Tiles the player can tap right now, and what to do when one is tapped. */
export interface TileInput {
  kind: 'move' | 'attack';
  tiles: Hex[];
  onTap: (tile: Hex) => void;
  /** Tiles to glow while `tile` is hovered (e.g. everything an attack in that direction would hit). Default: the tile itself. */
  preview?: (tile: Hex) => Hex[];
}

/** Ground position of a tile center for hex size 1, before the camera tilt. */
export function hexToGround(h: Hex): { x: number; y: number } {
  return { x: SQRT3 * (h.q + h.r / 2), y: 1.5 * h.r };
}

/** Screen-space corners of a tile for hex size 1. */
export function tileCorners(h: Hex, scale = 1): number[] {
  const c = hexToGround(h);
  const points: number[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    points.push(c.x + scale * Math.cos(angle), (c.y + scale * Math.sin(angle)) * SQUASH);
  }
  return points;
}

/** Hex size and offset that fit the board, plus unit headroom, in a width x height box. */
export function fit(tiles: Hex[], width: number, height: number) {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const t of tiles) {
    const pts = tileCorners(t);
    for (let i = 0; i < pts.length; i += 2) {
      xs.push(pts[i]!);
      ys.push(pts[i + 1]!);
    }
  }
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys) - UNIT_LIFT - 0.5; // room for units on the back row
  const maxY = Math.max(...ys);
  const size = 0.9 * Math.min(width / (maxX - minX), height / (maxY - minY));
  return {
    size,
    x: width / 2 - ((minX + maxX) / 2) * size,
    y: height / 2 - ((minY + maxY) / 2) * size,
  };
}

/** Screen position of a tile center for hex size 1 (after the camera tilt). */
export function tileCenter(h: Hex): { x: number; y: number } {
  const g = hexToGround(h);
  return { x: g.x, y: g.y * SQUASH };
}

/**
 * Redraws everything into `root`, fitted to a width x height screen.
 * `event` is the action being shown right now (one step of a tick), drawn on top.
 * `showIntent` shows what enemies intend (threat tiles, action text); without it, postures have to be read.
 */
export function drawBattle(
  root: Container,
  battle: Battle,
  width: number,
  height: number,
  showIntent: boolean,
  input?: TileInput,
  event?: TickEvent,
): void {
  root.removeChildren().forEach((c) => c.destroy({ children: true }));
  const { size, x: ox, y: oy } = fit(battle.tiles, width, height);
  root.position.set(ox, oy);
  root.scale.set(size);

  const field = new Graphics();
  for (const tile of battle.tiles) {
    field.poly(tileCorners(tile, 0.95)).fill(0x2a2a35).stroke({ width: 1 / size, color: 0x3d3d4d });
  }
  for (const o of battle.obstacles) {
    const look = obstacleLook(o);
    if (look.height === 0) field.poly(tileCorners(o.pos, 0.95)).fill(look.top).stroke({ width: 2 / size, color: look.side });
  }
  root.addChild(field);

  // Enemies without a posture yet keep their threat tiles either way.
  const threats = new Graphics();
  for (const unit of battle.units) {
    if (!showIntent && lookOf(unit)) continue;
    const phase = phaseOf(unit);
    if (phase !== 'windup' && phase !== 'active') continue;
    for (const tile of unit.current?.tiles ?? []) {
      threats
        .poly(tileCorners(tile, 0.8))
        .fill({ color: TEAM_COLOR[unit.team], alpha: phase === 'active' ? 0.6 : 0.25 })
        .stroke({ width: 2 / size, color: TEAM_COLOR[unit.team] });
    }
  }
  root.addChild(threats);

  // ponytail: the event being shown is a flash (text popups live in popups.ts); sprite animations replace this later.
  if (event?.type === 'hit') {
    const flash = new Graphics();
    for (const tile of event.tiles) {
      flash.poly(tileCorners(tile, 0.95)).fill({ color: 0xffffff, alpha: 0.55 }).stroke({ width: 3 / size, color: 0xffffff });
    }
    root.addChild(flash);
  } else if (event?.type === 'move' && event.moved) {
    const a = tileCenter(event.from);
    const b = tileCenter(event.to);
    root.addChild(new Graphics().moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: 0.12, color: 0xffffff, alpha: 0.5 }));
  }

  // Glows sit above all targets so a neighbor tile can't cover them; they never take input.
  const glows = new Container();
  glows.eventMode = 'none';
  const colors = INPUT_COLOR[input?.kind ?? 'move'];
  for (const tile of input?.tiles ?? []) {
    const corners = tileCorners(tile, 0.95);
    const target = new Graphics()
      .poly(corners)
      .fill({ color: colors.tile, alpha: 0.3 })
      .stroke({ width: 2 / size, color: colors.tile });
    target.eventMode = 'static';
    target.cursor = 'pointer';
    target.on('pointertap', () => input?.onTap(tile));
    root.addChild(target);

    const glow = new Container();
    for (const lit of input?.preview?.(tile) ?? [tile]) {
      const litCorners = tileCorners(lit, 0.95);
      const halo = new Graphics().poly(litCorners).stroke({ width: 0.2, color: colors.glow });
      halo.filters = [GLOW_BLUR];
      glow.addChild(
        halo,
        new Graphics()
          .poly(litCorners)
          .fill({ color: colors.glow, alpha: 0.35 })
          .stroke({ width: 2 / size, color: 0xffffff }),
      );
    }
    glow.visible = false;
    glows.addChild(glow);
    target.on('pointerover', () => (glow.visible = true));
    target.on('pointerout', () => (glow.visible = false));
  }
  root.addChild(glows);

  // Back rows first, so nearer units and blocks overlap farther ones.
  const tall = battle.obstacles.filter((o) => obstacleLook(o).height > 0);
  const things: (Unit | Obstacle)[] = [...battle.units, ...tall].sort((a, b) => a.pos.r - b.pos.r);
  // Glints go on top of everything, so nothing can hide them.
  const layers = { units: new Container(), glints: new Container() };
  for (const layer of Object.values(layers)) layer.eventMode = 'none';
  root.addChild(layers.units, layers.glints);
  for (const thing of things) {
    if ('id' in thing) drawUnit(layers, thing, battle, size, event, showIntent);
    else layers.units.addChild(drawBlock(thing));
  }
}

/** A tall obstacle as a hex block: side silhouette, then the raised top face. */
export function drawBlock(o: Obstacle): Graphics {
  const look = obstacleLook(o);
  const bottom = tileCorners(o.pos, 0.9);
  const top = bottom.map((v, i) => (i % 2 ? v - look.height : v));
  const pt = (pts: number[], i: number) => [pts[i * 2]!, pts[i * 2 + 1]!];
  // Corners go -30°, 30°, 90°, 150°, 210°, 270°; 0, 4, 5 are the back half.
  const silhouette = [4, 5, 0].flatMap((i) => pt(top, i)).concat([0, 1, 2, 3, 4].flatMap((i) => pt(bottom, i)));
  return new Graphics().poly(silhouette).fill(look.side).poly(top).fill(look.top).stroke({ width: 0.03, color: look.side });
}

function drawUnit(
  layers: { units: Container; glints: Container },
  unit: Unit,
  battle: Battle,
  size: number,
  event: TickEvent | undefined,
  showIntent: boolean,
): void {
  const phase = phaseOf(unit);
  const look = lookOf(unit);
  const intentShown = showIntent || !look;

  // Everything about the unit is drawn in pixels around its tile center, and slides when it changes tile.
  const c = tileCenter(unit.pos);
  let slide = slides.get(unit);
  if (!slide) slides.set(unit, (slide = tweenTo([c.x, c.y])));
  retarget(slide, [c.x, c.y], SLIDE_MS);
  const [view, glint] = [new Container(), new Container()];
  const follow = () => {
    const [x, y] = tweenNow(slide);
    for (const part of [view, glint]) part.position.set(x!, y!);
  };
  for (const part of [view, glint]) part.scale.set(1 / size);
  follow();
  view.onRender = follow;
  layers.units.addChild(view);
  layers.glints.addChild(glint);

  // Facing: a ground arrow pointing in the direction of the unit's last action.
  const f = hexToGround(HEX_DIRECTIONS[unit.facing]!);
  const len = Math.hypot(f.x, f.y);
  const [ux, uy] = [f.x / len, f.y / len];
  const project: Project = (along, side, up) => [ux * along - uy * side, (uy * along + ux * side) * SQUASH - up];
  const ground = (along: number, side: number) => project(along, side, 0).map((v) => v * size);

  const base = new Graphics();
  if (unit.id === event?.unitId) {
    base.ellipse(0, 0, 0.62 * size, 0.62 * SQUASH * size).stroke({ width: 0.08 * size, color: 0xffffff }); // who is acting
  }
  base
    .ellipse(0, 0, 0.45 * size, 0.45 * SQUASH * size)
    .fill({ color: 0x000000, alpha: 0.35 })
    .poly([...ground(1.05, 0), ...ground(0.5, 0.13), ...ground(0.5, -0.13)])
    .fill(TEAM_COLOR[unit.team]);
  view.addChild(base);

  if (look) drawPosture(view, glint, unit, look, battle, event, size, project, ux, uy);
  else {
    const body = new Graphics().circle(0, -UNIT_LIFT * size, 0.45 * size).fill(TEAM_COLOR[unit.team]);
    if (phase) body.stroke({ width: 0.1 * size, color: PHASE_COLOR[phase] });
    view.addChild(body);
  }

  // A white flash on whoever the shown action hurt.
  if (event?.type === 'hit' && event.hits.some((h) => h.unitId === unit.id)) {
    const flash = new Graphics().circle(0, -UNIT_LIFT * size, 0.5 * size).fill(0xffffff);
    const born = performance.now();
    flash.onRender = () => (flash.alpha = Math.max(0, 1 - (performance.now() - born) / FLASH_MS));
    view.addChild(flash);
  }

  const doing = phase ? `${unit.current?.action.id}: ${phase} ${ticksLeft(unit)}` : 'idle';
  // ponytail: statuses as text for now; icons come with the visual pass.
  const statuses = unit.statuses.map((s) => `${s.id} ${s.ticks}`).join(' ');
  const lines = [`hp ${unit.hp}/${unit.stats.maxHp}`, ...(intentShown ? [doing] : []), ...(statuses ? [statuses] : [])];
  const text = new Text({
    text: lines.join('\n'),
    style: { fill: 0xffffff, fontSize: Math.max(10, size * 0.28), fontFamily: 'monospace', align: 'center', stroke: { color: 0x15151c, width: 4 } },
  });
  text.anchor.set(0.5, 0);
  text.position.set(0, 0.45 * size);
  view.addChild(text);
}
