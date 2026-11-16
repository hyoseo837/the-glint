// Draws a Battle. Reads state only; never changes it.

import { BlurFilter, Container, Graphics, Text } from 'pixi.js';
import { type Battle, type Obstacle, type Phase, type TickEvent, type Unit, phaseOf, ticksLeft } from '../logic/battle.ts';
import { HEX_DIRECTIONS, type Hex } from '../logic/hex.ts';

const SQRT3 = Math.sqrt(3);

/** Camera elevation in degrees: 90 = straight down, lower = more side-on. */
const CAMERA_PITCH_DEG = 45;
/** Ground depth is foreshortened by this factor. */
const SQUASH = Math.sin((CAMERA_PITCH_DEG * Math.PI) / 180);
/** How far a unit's body floats above its tile, in hex sizes. */
export const UNIT_LIFT = 0.55;

// ponytail: placeholder colors; real postures come with sprites.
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
function hexToGround(h: Hex): { x: number; y: number } {
  return { x: SQRT3 * (h.q + h.r / 2), y: 1.5 * h.r };
}

/** Screen-space corners of a tile for hex size 1. */
function tileCorners(h: Hex, scale = 1): number[] {
  const c = hexToGround(h);
  const points: number[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    points.push(c.x + scale * Math.cos(angle), (c.y + scale * Math.sin(angle)) * SQUASH);
  }
  return points;
}

/** Hex size and offset that fit the board, plus unit headroom, in a width x height box. */
function fit(tiles: Hex[], width: number, height: number) {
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

/** Text in board units that stays crisp at the board's scale. */
function boardText(text: string, size: number, fill: number, scale = 0.28): Text {
  const t = new Text({ text, style: { fill, fontSize: Math.max(10, size * scale), fontFamily: 'monospace', align: 'center' } });
  t.scale.set(1 / size);
  return t;
}

/**
 * Redraws everything into `root`, fitted to a width x height screen.
 * `event` is the action being shown right now (one step of a tick), drawn on top.
 */
export function drawBattle(
  root: Container,
  battle: Battle,
  width: number,
  height: number,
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

  // ponytail: threat tiles shown plainly for now; the posture/glint readability pass replaces this.
  const threats = new Graphics();
  for (const unit of battle.units) {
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
  for (const thing of things) {
    if ('id' in thing) drawUnit(root, thing, size, event);
    else root.addChild(drawBlock(thing));
  }
}

/** A tall obstacle as a hex block: side silhouette, then the raised top face. */
function drawBlock(o: Obstacle): Graphics {
  const look = obstacleLook(o);
  const bottom = tileCorners(o.pos, 0.9);
  const top = bottom.map((v, i) => (i % 2 ? v - look.height : v));
  const pt = (pts: number[], i: number) => [pts[i * 2]!, pts[i * 2 + 1]!];
  // Corners go -30°, 30°, 90°, 150°, 210°, 270°; 0, 4, 5 are the back half.
  const silhouette = [4, 5, 0].flatMap((i) => pt(top, i)).concat([0, 1, 2, 3, 4].flatMap((i) => pt(bottom, i)));
  return new Graphics().poly(silhouette).fill(look.side).poly(top).fill(look.top).stroke({ width: 0.03, color: look.side });
}

function drawUnit(root: Container, unit: Unit, size: number, event: TickEvent | undefined): void {
  const g = hexToGround(unit.pos);
  const x = g.x;
  const y = g.y * SQUASH;
  const phase = phaseOf(unit);

  // Facing: a ground arrow pointing in the direction of the unit's last action.
  const f = hexToGround(HEX_DIRECTIONS[unit.facing]!);
  const len = Math.hypot(f.x, f.y);
  const [ux, uy] = [f.x / len, f.y / len];
  const ground = (along: number, side: number) => [x + ux * along - uy * side, y + (uy * along + ux * side) * SQUASH];

  const body = new Graphics();
  if (unit.id === event?.unitId) {
    body.ellipse(x, y, 0.62, 0.62 * SQUASH).stroke({ width: 0.08, color: 0xffffff }); // who is acting
  }
  body
    .ellipse(x, y, 0.45, 0.45 * SQUASH)
    .fill({ color: 0x000000, alpha: 0.35 })
    .poly([...ground(0.85, 0), ...ground(0.5, 0.2), ...ground(0.5, -0.2)])
    .fill(TEAM_COLOR[unit.team])
    .circle(x, y - UNIT_LIFT, 0.45)
    .fill(TEAM_COLOR[unit.team]);
  if (phase) body.stroke({ width: 0.1, color: PHASE_COLOR[phase] });
  root.addChild(body);

  const doing = phase ? `${unit.current?.action.id}: ${phase} ${ticksLeft(unit)}` : 'idle';
  // ponytail: statuses as text for now; icons come with the visual pass.
  const statuses = unit.statuses.map((s) => `${s.id} ${s.ticks}`).join(' ');
  const label = boardText(`hp ${unit.hp}/${unit.stats.maxHp}\n${doing}${statuses ? `\n${statuses}` : ''}`, size, 0xffffff);
  label.anchor.set(0.5, 0);
  label.position.set(x, y + 0.3);
  root.addChild(label);
}
