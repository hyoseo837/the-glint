// A made-up tree of about a thousand nodes, the target scale (PoE-sized), for the scale test and the hidden test view.
// Not content: mostly stat nodes, a few big ones. The real tree's shape (D-103): six directions around a ring, routes
// that merge inside a direction, and border zones between neighbours, each route reached from either side.

import type { TreeNode } from '../logic/tree.ts';
import { DIRECTIONS, NODES } from './tree.ts';
import { ANGLE, LAYOUT, type Spot, polar } from './treeLayout.ts';

const ROUTES = 3;
const LENGTH = 40;
const STEP = 55;
/** Where a border route starts, by how deep the direction routes it grows from are; and how long it runs. */
const BORDER_STARTS = [5, 20];
const BORDER_LENGTH = 18;

export function stressTree(): { nodes: TreeNode[]; layout: Map<string, Spot> } {
  const trunk = NODES.filter((n) => !n.directions);
  const nodes: TreeNode[] = [...trunk];
  const layout = new Map(trunk.map((n) => [n.id, LAYOUT.get(n.id)!]));
  const add = (n: TreeNode, spot: Spot) => {
    nodes.push(n);
    layout.set(n.id, spot);
  };
  const out = (k: number) => 150 + k * STEP;
  const route = (direction: string, r: number, k: number) => `${direction}-${r}-${k}`;
  for (const direction of DIRECTIONS) {
    const angle = ANGLE[direction];
    const directions = [direction];
    const stem = `${direction}-stem`;
    add({ id: stem, kind: 'minor', parents: ['t-power2'], directions, cost: 2, modifiers: [{ stat: 'maxHp', add: 5 }] }, polar(angle, 150));
    for (let r = 0; r < ROUTES; r++) {
      const deg = angle + (r - (ROUTES - 1) / 2) * 9;
      for (let k = 1; k <= LENGTH; k++) {
        const id = route(direction, r, k);
        const parents = [k === 1 ? stem : route(direction, r, k - 1)];
        // Now and then a route merges with its neighbour: two paths in.
        if (r > 0 && k % 15 === 7) parents.push(route(direction, r - 1, k - 1));
        const big = k % 8 === 0;
        add(big ? { id, kind: 'major', parents, directions, cost: 5, build: 'reaper' } : { id, kind: 'minor', parents, directions, cost: 2, modifiers: [{ stat: 'power', add: 1 }] }, polar(deg, out(k)));
        if (k % 5 === 2) add({ id: `${id}-twig`, kind: 'minor', parents: [id], directions, cost: 2, modifiers: [{ stat: 'defense', add: 3 }] }, polar(deg, out(k), 28));
      }
    }
  }
  // Border zones: each route grows from the outer route of both neighbours, at the same depth.
  DIRECTIONS.forEach((a, i) => {
    const b = DIRECTIONS[(i + 1) % DIRECTIONS.length]!;
    const mid = ANGLE[a] + 30;
    BORDER_STARTS.forEach((start, j) => {
      for (let k = 1; k <= BORDER_LENGTH; k++) {
        const id = `${a}/${b}-${j}-${k}`;
        const parents = k === 1 ? [route(a, ROUTES - 1, start), route(b, 0, start)] : [`${a}/${b}-${j}-${k - 1}`];
        add({ id, kind: 'minor', parents, directions: [a, b], cost: 2, modifiers: [{ stat: 'lifesteal', add: 1 }] }, polar(mid + (j - 0.5) * 6, out(start + k)));
      }
    });
  });
  return { nodes, layout };
}
