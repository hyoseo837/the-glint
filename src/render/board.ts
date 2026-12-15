// The board's geometry, shared by everything drawn on it: hex size, camera tilt, tiles and rocks.

import { Graphics } from 'pixi.js';
import type { Obstacle } from '../logic/battle.ts';
import type { Hex } from '../logic/hex.ts';

const SQRT3 = Math.sqrt(3);

/** Camera elevation in degrees: 90 = straight down, lower = more side-on. */
const CAMERA_PITCH_DEG = 45;
/** Ground depth is foreshortened by this factor. */
export const SQUASH = Math.sin((CAMERA_PITCH_DEG * Math.PI) / 180);
/** How far a unit's body floats above its tile, in hex sizes. */
export const UNIT_LIFT = 0.55;
/** How each obstacle kind looks. Tall ones are drawn as blocks, depth-sorted with units. */
const OBSTACLE_LOOK: Record<string, { top: number; side: number; height: number }> = {
  rock: { top: 0x7a7f8c, side: 0x4a4e58, height: 0.45 },
  /** Stand-in (enemy redesign): a lower, browner rock with a crack across its top. */
  cracked: { top: 0x8a7a66, side: 0x55483a, height: 0.3 },
};
function obstacleLook(o: Obstacle) {
  return OBSTACLE_LOOK[o.kind] ?? { top: 0x666666, side: 0x444444, height: o.blocksProjectiles ? 0.45 : 0 };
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

/** A tall obstacle as a hex block: side silhouette, then the raised top face. */
export function drawBlock(o: Obstacle): Graphics {
  const look = obstacleLook(o);
  const bottom = tileCorners(o.pos, 0.9);
  const top = bottom.map((v, i) => (i % 2 ? v - look.height : v));
  const pt = (pts: number[], i: number) => [pts[i * 2]!, pts[i * 2 + 1]!];
  // Corners go -30°, 30°, 90°, 150°, 210°, 270°; 0, 4, 5 are the back half.
  const silhouette = [4, 5, 0].flatMap((i) => pt(top, i)).concat([0, 1, 2, 3, 4].flatMap((i) => pt(bottom, i)));
  const block = new Graphics().poly(silhouette).fill(look.side).poly(top).fill(look.top).stroke({ width: 0.03, color: look.side });
  if (o.breakable) {
    const c = tileCenter(o.pos);
    const y = c.y - look.height;
    block.moveTo(c.x - 0.45, y - 0.12).lineTo(c.x - 0.08, y + 0.03).lineTo(c.x - 0.16, y + 0.24).moveTo(c.x - 0.08, y + 0.03).lineTo(c.x + 0.2, y - 0.09).lineTo(c.x + 0.45, y + 0.11).stroke({ width: 0.07, color: 0x2a2018 });
  }
  return block;
}
