// A made-up tree of about a thousand nodes, the target scale (PoE-sized), for the scale test and the hidden test view.
// Not content: mostly stat nodes, a few big ones, small loops inside each direction.

import type { TreeNode } from '../logic/tree.ts';
import { DIRECTIONS, NODES } from './tree.ts';
import { LAYOUT, type Spot } from './treeLayout.ts';

const ROUTES = 4;
const LENGTH = 40;
const KEYWORDS = ['Projectile', 'Area', 'Knockback', 'Daze', 'Pierce', 'Explosion', 'Momentum', 'Mobility', 'Defense', 'Healing'];

export function stressTree(): { nodes: TreeNode[]; layout: Map<string, Spot> } {
  const trunk = NODES.filter((n) => !n.direction);
  const nodes: TreeNode[] = [...trunk];
  const layout = new Map(trunk.map((n) => [n.id, LAYOUT.get(n.id)!]));
  const hub = LAYOUT.get('unleash')!;
  const at = (deg: number, out: number, side = 0): Spot => {
    const a = (deg * Math.PI) / 180;
    return { x: hub.x + Math.sin(a) * out + Math.cos(a) * side, y: hub.y - Math.cos(a) * out + Math.sin(a) * side };
  };
  const add = (n: TreeNode, spot: Spot) => {
    nodes.push(n);
    layout.set(n.id, spot);
  };
  DIRECTIONS.forEach((direction, d) => {
    const angle = -120 + d * 48;
    const stem = `${direction}-stem`;
    add({ id: stem, kind: 'minor', parents: ['unleash'], direction, cost: 2, modifiers: [{ stat: 'maxHp', add: 5 }], keywords: [] }, at(angle, 130));
    for (let r = 0; r < ROUTES; r++) {
      const deg = angle + (r - (ROUTES - 1) / 2) * 10;
      for (let k = 1; k <= LENGTH; k++) {
        const id = `${direction}-${r}-${k}`;
        const parents = [k === 1 ? stem : `${direction}-${r}-${k - 1}`];
        // Now and then a route rejoins its neighbor: a small loop inside the direction.
        if (r > 0 && k % 15 === 7) parents.push(`${direction}-${r - 1}-${k - 1}`);
        const big = k % 8 === 0;
        const keywords = [KEYWORDS[(d * 7 + r * 3 + k) % KEYWORDS.length]!];
        add(big ? { id, kind: 'major', parents, direction, cost: 5, build: 'reaper', keywords } : { id, kind: 'minor', parents, direction, cost: 2, modifiers: [{ stat: 'power', add: 1 }], keywords }, at(deg, 130 + k * 60));
        if (k % 5 === 2) add({ id: `${id}-twig`, kind: 'minor', parents: [id], direction, cost: 2, modifiers: [{ stat: 'defense', add: 3 }], keywords }, at(deg, 130 + k * 60, 28));
      }
    }
  });
  return { nodes, layout };
}
