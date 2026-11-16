// Hex grid math in axial coordinates (q, r), pointy-top layout.
// See https://www.redblobgames.com/grids/hexagons/

export interface Hex {
  q: number;
  r: number;
}

const DIRECTIONS: readonly Hex[] = [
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

export function hexDistance(a: Hex, b: Hex): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

export function hexNeighbors(h: Hex): Hex[] {
  return DIRECTIONS.map((d) => ({ q: h.q + d.q, r: h.r + d.r }));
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
