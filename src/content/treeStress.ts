// A made-up tree of about a thousand nodes, the target scale (PoE-sized), for the scale test and the hidden test view.
// Not content: mostly stat nodes, a few big ones. The real tree's shape (D-105): six directions around the trunk,
// routes that merge only inside their direction, no links between directions.

import type { TreeNode } from '../logic/tree.ts';
import { DIRECTIONS, NODES } from './tree.ts';
import { ANGLE, LAYOUT, type Spot, polar } from './treeLayout.ts';

const RING = { first: 130, step: 60 };

const ROUTES = 4;
const LENGTH = 40;
const STEP = 40;
/** How far each route curves away from its direction's spoke, in degrees, by the time it's far out. */
const SPREAD = [-24, -8, 8, 24];
/** And how far apart routes sit across the spoke from the start, so they never pile up near it. */
const ACROSS = [-45, -15, 15, 45];

export function stressTree(): { nodes: TreeNode[]; layout: Map<string, Spot> } {
  const trunk = NODES.filter((n) => !n.direction);
  const nodes: TreeNode[] = [...trunk];
  const layout = new Map(trunk.map((n) => [n.id, LAYOUT.get(n.id)!]));
  const add = (n: TreeNode, spot: Spot) => {
    nodes.push(n);
    layout.set(n.id, spot);
  };
  const out = (k: number) => RING.first + k * STEP;
  const route = (direction: string, r: number, k: number) => `${direction}-${r}-${k}`;
  for (const direction of DIRECTIONS) {
    const angle = ANGLE[direction];
    const stem = `${direction}-stem`;
    add({ id: stem, kind: 'minor', parents: ['t-4'], direction, cost: 2, modifiers: [{ stat: 'maxHp', add: 5 }] }, polar(angle, out(0)));
    for (let r = 0; r < ROUTES; r++) {
      for (let k = 1; k <= LENGTH; k++) {
        // Routes leave the spoke together and curve apart, filling their direction's slice of the ring.
        const deg = angle + SPREAD[r]! * (1 - Math.exp(-k / 10));
        const id = route(direction, r, k);
        const parents = [k === 1 ? stem : route(direction, r, k - 1)];
        // Now and then a route merges with its neighbour: two paths in, inside one direction.
        if (r > 0 && k % 15 === 7) parents.push(route(direction, r - 1, k - 1));
        const big = k % 8 === 0;
        add(big ? { id, kind: 'major', parents, direction, cost: 5, build: 'kick' } : { id, kind: 'minor', parents, direction, cost: 2, modifiers: [{ stat: 'power', add: 1 }] }, polar(deg, out(k), ACROSS[r]));
        // Twigs sit between two routes and two steps, clear of both.
        if (k % 5 === 2) add({ id: `${id}-twig`, kind: 'minor', parents: [id], direction, cost: 2, modifiers: [{ stat: 'defense', add: 3 }] }, polar(deg, out(k) + STEP / 2, ACROSS[r]! + 15));
      }
    }
  }
  return { nodes, layout };
}
