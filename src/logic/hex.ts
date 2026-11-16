// Hex grid math in axial coordinates (q, r), pointy-top layout.
// See https://www.redblobgames.com/grids/hexagons/

export interface Hex {
  q: number;
  r: number;
}

/** Index into HEX_DIRECTIONS. */
export type Direction = 0 | 1 | 2 | 3 | 4 | 5;

/** On screen: right, up-right, up-left, left, down-left, down-right (each step turns 60°). */
export const HEX_DIRECTIONS: readonly Hex[] = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
];

export function hexEquals(a: Hex, b: Hex): boolean {
  return a.q === b.q && a.r === b.r;
}

export function hexAdd(a: Hex, b: Hex): Hex {
  return { q: a.q + b.q, r: a.r + b.r };
}

/** Rotates an offset by `steps` × 60°, in HEX_DIRECTIONS order (direction 0 rotated by 1 = direction 1). */
export function hexRotate(h: Hex, steps: number): Hex {
  let { q, r } = h;
  for (let i = 0; i < ((steps % 6) + 6) % 6; i++) [q, r] = [q + r, 0 - q];
  return { q, r };
}

/** Direction from a tile to an adjacent tile, or null if they aren't neighbors. */
export function hexDirection(from: Hex, to: Hex): Direction | null {
  const i = HEX_DIRECTIONS.findIndex((d) => from.q + d.q === to.q && from.r + d.r === to.r);
  return i < 0 ? null : (i as Direction);
}

export function hexDistance(a: Hex, b: Hex): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

export function hexNeighbors(h: Hex): Hex[] {
  return HEX_DIRECTIONS.map((d) => hexAdd(h, d));
}

/**
 * All tiles of a hexagon-shaped board whose opposite sides are `a`, `b` and `c` tiles long:
 * `a` = top and bottom edges (rows), `b` = the ↘ edges, `c` = the ↗ edges.
 * hexBoard(n, n, n) is a regular hexagon. Tiles start at q = 0, r = 0 (not centered).
 */
export function hexBoard(a: number, b: number, c: number): Hex[] {
  const tiles: Hex[] = [];
  for (let q = 0; q <= a + c - 2; q++) {
    for (let r = 0; r <= b + c - 2; r++) {
      if (q + r >= c - 1 && q + r <= a + b + c - 3) tiles.push({ q, r });
    }
  }
  return tiles;
}
