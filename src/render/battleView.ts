// Draws a Battle. Reads state only; never changes it.

import { BlurFilter, Container, Graphics, Text } from 'pixi.js';
import { type Battle, type Phase, phaseOf, ticksLeft } from '../logic/battle.ts';
import type { Hex } from '../logic/hex.ts';

const SQRT3 = Math.sqrt(3);

/** Camera elevation in degrees: 90 = straight down, lower = more side-on. */
const CAMERA_PITCH_DEG = 45;
/** Ground depth is foreshortened by this factor. */
const SQUASH = Math.sin((CAMERA_PITCH_DEG * Math.PI) / 180);
/** How far a unit's body floats above its tile, in hex sizes. */
const UNIT_LIFT = 0.55;

// ponytail: placeholder colors; real postures come with sprites.
const TEAM_COLOR = { player: 0x4f8cff, enemy: 0xe05a47 } as const;
const PHASE_COLOR: Record<Phase, number> = { windup: 0xf2c94c, active: 0xffffff, recovery: 0x6b6b7a };
const TARGET_COLOR = 0x4f8cff;
const GLOW_COLOR = 0x9cc4ff;
/** Shared by every hover glow, so redraws don't create new filters. */
const GLOW_BLUR = new BlurFilter({ strength: 8, quality: 3 });

/** Tiles the player can tap right now, and what to do when one is tapped. */
export interface TileInput {
  tiles: Hex[];
  onTap: (tile: Hex) => void;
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

/** Redraws everything into `root`, fitted to a width x height screen. */
export function drawBattle(root: Container, battle: Battle, width: number, height: number, input?: TileInput): void {
  root.removeChildren().forEach((c) => c.destroy({ children: true }));
  const { size, x: ox, y: oy } = fit(battle.tiles, width, height);
  root.position.set(ox, oy);
  root.scale.set(size);

  const field = new Graphics();
  for (const tile of battle.tiles) {
    field.poly(tileCorners(tile, 0.95)).fill(0x2a2a35).stroke({ width: 1 / size, color: 0x3d3d4d });
  }
  root.addChild(field);

  // Glows sit above all targets so a neighbor tile can't cover them; they never take input.
  const glows = new Container();
  glows.eventMode = 'none';
  for (const tile of input?.tiles ?? []) {
    const corners = tileCorners(tile, 0.95);
    const target = new Graphics()
      .poly(corners)
      .fill({ color: TARGET_COLOR, alpha: 0.3 })
      .stroke({ width: 2 / size, color: TARGET_COLOR });
    target.eventMode = 'static';
    target.cursor = 'pointer';
    target.on('pointertap', () => input?.onTap(tile));
    root.addChild(target);

    const halo = new Graphics().poly(corners).stroke({ width: 0.2, color: GLOW_COLOR });
    halo.filters = [GLOW_BLUR];
    const glow = new Container();
    glow.addChild(
      halo,
      new Graphics()
        .poly(corners)
        .fill({ color: GLOW_COLOR, alpha: 0.35 })
        .stroke({ width: 2 / size, color: 0xffffff }),
    );
    glow.visible = false;
    glows.addChild(glow);
    target.on('pointerover', () => (glow.visible = true));
    target.on('pointerout', () => (glow.visible = false));
  }
  root.addChild(glows);

  // Back rows first, so nearer units overlap farther ones.
  const units = [...battle.units].sort((a, b) => a.pos.r - b.pos.r);
  for (const unit of units) {
    const g = hexToGround(unit.pos);
    const x = g.x;
    const y = g.y * SQUASH;
    const phase = phaseOf(unit);

    const body = new Graphics()
      .ellipse(x, y, 0.45, 0.45 * SQUASH)
      .fill({ color: 0x000000, alpha: 0.35 })
      .circle(x, y - UNIT_LIFT, 0.45)
      .fill(TEAM_COLOR[unit.team]);
    if (phase) body.stroke({ width: 0.1, color: PHASE_COLOR[phase] });
    root.addChild(body);

    const label = new Text({
      text: phase ? `${phase} ${ticksLeft(unit)}` : 'idle',
      style: { fill: 0xffffff, fontSize: Math.max(10, size * 0.28), fontFamily: 'monospace' },
    });
    label.scale.set(1 / size); // keep text crisp at the board's scale
    label.anchor.set(0.5, 0);
    label.position.set(x, y + 0.3);
    root.addChild(label);
  }
}
