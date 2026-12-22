// Draws the tree and writes src/content/treeSpots.ts. Run it after adding or re-wiring nodes: node scripts/layout-tree.ts
// Each direction keeps its own 60° slice and grows outward to about the same reach. Nothing is random: the unevenness
// comes from the node ids, so the same tree always looks the same.

import { writeFileSync } from 'node:fs';
import { DIRECTIONS, NODES } from '../src/content/tree.ts';
import { ANGLE } from '../src/content/treeLayout.ts';

/** How far out the first and the last node of a path sit. */
const FIRST = 170;
const REACH = 1700;
/** Half the slice, less a margin at the edges. */
const HALF = 28;
/** The space nodes keep from each other, the length a link likes, and the space a node keeps from other links. */
const APART = 62;
const LINK = 82;
const CLEAR = 36;

/** Each direction's character: how far its paths swing (degrees), how long a swing is, and how uneven its steps are. */
const SHAPE: Record<(typeof DIRECTIONS)[number], { swing: number; wave: number; uneven: number; mirrored?: boolean; zig?: number }> = {
  Warrior: { swing: 2, wave: 220, uneven: 0.35 }, // thick and short side branches
  Rogue: { swing: 9, wave: 130, uneven: 0.45, zig: 30 }, // thin, winding
  Archer: { swing: 0, wave: 1, uneven: 0.15 }, // long straight reaches
  Mage: { swing: 7, wave: 210, uneven: 0.2, mirrored: true }, // curling, symmetrical
  Cleric: { swing: 3, wave: 90, uneven: 0.6 }, // round and dense
  Engineer: { swing: 0, wave: 1, uneven: 0 }, // angular (its links turn at right angles on screen)
};

/** A fixed number in [-1, 1) from a node's id. */
function hash(id: string): number {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 2000) / 1000 - 1;
}

interface P {
  x: number;
  y: number;
}
const at = (deg: number, out: number): P => ({ x: Math.sin((deg * Math.PI) / 180) * out, y: -Math.cos((deg * Math.PI) / 180) * out });
const polarAngle = (p: P) => (Math.atan2(p.x, -p.y) * 180) / Math.PI;
const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const side = (a: P, b: P, c: P) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
const crosses = (a: P, b: P, c: P, d: P) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;

const spots = new Map<string, P>();

for (const direction of DIRECTIONS) {
  const nodes = NODES.filter((n) => n.direction === direction);
  if (!nodes.length) continue;
  const centre = ANGLE[direction];
  const shape = SHAPE[direction];
  const own = new Set(nodes.map((n) => n.id));
  const parent = new Map(nodes.map((n) => [n.id, n.parents!.find((p) => own.has(p))]));
  const children = (id: string | undefined) => nodes.filter((n) => parent.get(n.id) === id);
  const leaves = (id: string): number => Math.max(1, children(id).reduce((sum, c) => sum + leaves(c.id), 0));
  const depth = (id: string): number => (parent.get(id) ? depth(parent.get(id)!) + 1 : 0);
  const deepest = Math.max(...nodes.map((n) => depth(n.id)));
  const step = (REACH - FIRST) / deepest;

  // First pass: each subtree gets its own wedge, so no two links can cross.
  const angle = new Map<string, number>();
  const radius = new Map<string, number>();
  const wedge = (ids: string[], from: number, to: number): void => {
    const total = ids.reduce((sum, id) => sum + leaves(id), 0);
    let low = from;
    for (const id of ids) {
      const high = low + ((to - from) * leaves(id)) / total;
      angle.set(id, (low + high) / 2);
      radius.set(id, FIRST + depth(id) * step + hash(id) * step * shape.uneven);
      wedge(children(id).map((c) => c.id), low, high);
      low = high;
    }
  };
  wedge(children(undefined).map((n) => n.id), -HALF, HALF);

  // The swing: the same bend for everything at one distance, so it can't cross anything either.
  const P = new Map<string, P>();
  const wanted = new Map<string, P>();
  for (const n of nodes) {
    const a = angle.get(n.id)!;
    const r = radius.get(n.id)!;
    const weight = shape.mirrored ? Math.sin((Math.PI * a) / HALF) : 1 - (a / HALF) ** 2;
    const zig = ((shape.zig ?? 0) * (depth(n.id) % 2 ? 1 : -1) * 180) / Math.PI / r;
    P.set(n.id, at(centre + a + Math.min(shape.swing, HALF / 3.5) * Math.sin(r / shape.wave) * weight, r));
    // The zigzag is only where a node wants to be, so it can't tie a knot getting there.
    wanted.set(n.id, at(polarAngle(P.get(n.id)!) + zig * (1 - (a / (HALF + 2)) ** 2), r));
  }
  const middle = { x: 0, y: 0 };
  const edges = nodes.map((n) => [parent.get(n.id), n.id] as const);
  const end = (id: string | undefined) => (id ? P.get(id)! : middle);

  /** The angle from the slice's middle, and the distance out. */
  const polarOf = (p: P) => ({ a: ((((Math.atan2(p.x, -p.y) * 180) / Math.PI - centre + 540) % 360) - 180), r: Math.hypot(p.x, p.y) });

  // Second pass: ease crowding, never letting a move make two links cross or leave the slice.
  for (let round = 0; round < 500; round++) {
    for (const n of nodes) {
      const p = P.get(n.id)!;
      let dx = (wanted.get(n.id)!.x - p.x) * (shape.zig ? 0.03 : 0.004);
      let dy = (wanted.get(n.id)!.y - p.y) * (shape.zig ? 0.03 : 0.004);
      const push = (from: P, keep: number, by: number) => {
        const gap = dist(p, from) || 1;
        if (gap >= keep) return;
        dx += ((p.x - from.x) / gap) * (keep - gap) * by;
        dy += ((p.y - from.y) / gap) * (keep - gap) * by;
      };
      for (const [id, q] of P) if (id !== n.id) push(q, APART, 0.2);
      for (const [a, b] of edges) {
        if (a === n.id || b === n.id) continue;
        const A = end(a);
        const B = end(b);
        const len = (B.x - A.x) ** 2 + (B.y - A.y) ** 2 || 1;
        const t = Math.max(0, Math.min(1, ((p.x - A.x) * (B.x - A.x) + (p.y - A.y) * (B.y - A.y)) / len));
        push({ x: A.x + t * (B.x - A.x), y: A.y + t * (B.y - A.y) }, CLEAR, 0.2);
      }
      // Links like one length.
      const mine = edges.filter(([a, b]) => a === n.id || b === n.id);
      for (const [a, b] of mine) {
        const other = end(a === n.id ? b : a);
        const gap = dist(p, other) || 1;
        dx += ((other.x - p.x) / gap) * (gap - LINK) * 0.02;
        dy += ((other.y - p.y) / gap) * (gap - LINK) * 0.02;
      }
      const far = Math.hypot(dx, dy);
      if (far > 8) [dx, dy] = [(dx * 8) / far, (dy * 8) / far];
      const to = polarOf({ x: p.x + dx, y: p.y + dy });
      const r = Math.max(FIRST - 20, Math.min(REACH + 80, to.r));
      const most = 30 - (Math.asin(Math.min(1, 24 / r)) * 180) / Math.PI;
      const next = at(centre + Math.max(-most, Math.min(most, to.a)), r);
      const was = { ...p };
      Object.assign(p, next);
      const tangled = mine.some(([a, b]) => edges.some(([c, d]) => a !== c && a !== d && b !== c && b !== d && crosses(end(a), end(b), end(c), end(d))));
      if (tangled) Object.assign(p, was);
    }
  }
  for (const [id, p] of P) spots.set(id, p);
  const close = [...P].flatMap(([a, p], i) => [...P].slice(i + 1).filter(([, q]) => dist(p, q) < 44).map(([b, q]) => `${a} ${b} ${Math.round(dist(p, q))}`));
  console.log(direction, `${nodes.length} nodes, depth ${deepest}, reach ${Math.round(Math.max(...[...P.values()].map((p) => Math.hypot(p.x, p.y))))}, close: ${close.slice(0, 6).join(', ') || 'none'}`);
}

writeFileSync(
  new URL('../src/content/treeSpots.ts', import.meta.url),
  `// Written by scripts/layout-tree.ts. Don't edit: run it again.\n\nexport const SPOTS: Record<string, [x: number, y: number]> = {\n${[...spots].map(([id, p]) => `  '${id}': [${Math.round(p.x)}, ${Math.round(p.y)}],\n`).join('')}};\n`,
);
