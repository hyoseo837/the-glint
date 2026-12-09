// The meta tree: nodes, picking them with points, and what a character's picks make of the hero.
// Rules only. Where nodes are drawn is layout data the rules never read. See docs/design/progression.md.

import type { Run } from './run.ts';
import { type Modifier, type Stats, withModifiers } from './stats.ts';

export interface TreeNode {
  id: string;
  /** root: where every character starts, always picked. minor: a small step (stats, or a small change to one skill). major: changes a rule. */
  kind: 'root' | 'minor' | 'major';
  /**
   * Its inward neighbours, closer to the root: owning any one of them opens it. Links only point outward, so owning
   * a node never opens one closer to the root. Several parents: paths that merge, e.g. a border node reached from
   * either neighbouring direction (D-103).
   */
  parents?: string[];
  /** None: the shared trunk. One: a direction. Two neighbours on the ring: the border zone between them. */
  directions?: string[];
  /** Meta points to pick it. */
  cost: number;
  /** Stat changes. */
  modifiers?: Modifier[];
  /** What else it does, by Build id in src/content/brawl.ts: a small change to one skill, or a big rule. */
  build?: string;
}

/** Nodes by id. */
export type Tree = Map<string, TreeNode>;

export const makeTree = (nodes: TreeNode[]): Tree => new Map(nodes.map((n) => [n.id, n]));

/** One saved tree and its points. Picks are permanent once a run has started with them. */
export interface Character {
  id: string;
  points: number;
  /** Picked node ids, in the order they were picked (the root isn't listed). */
  picked: string[];
  /** Picked since the last run started: these can still be refunded for free. */
  fresh: string[];
  // (idea) usage-based evolution: counters per node would live here, e.g. uses: Record<string, number>.
}

export const newCharacter = (id: string, points = 0): Character => ({ id, points, picked: [], fresh: [] });

export function rootOf(tree: Tree): TreeNode {
  for (const n of tree.values()) if (n.kind === 'root') return n;
  throw new Error('The tree has no root');
}

export const isPicked = (tree: Tree, c: Character, id: string) => id === rootOf(tree).id || c.picked.includes(id);

/** Connected to what's picked: one of its parents is picked. */
export const isReachable = (tree: Tree, c: Character, id: string) => !!tree.get(id)?.parents?.some((p) => isPicked(tree, c, p));

/** Every picked node still connects to the root through picked nodes. */
function allConnected(tree: Tree, picked: string[]): boolean {
  const on = new Set(picked);
  const linked = new Set([rootOf(tree).id]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const id of on) {
      if (linked.has(id) || !tree.get(id)?.parents?.some((p) => linked.has(p))) continue;
      linked.add(id);
      grew = true;
    }
  }
  return picked.every((id) => linked.has(id));
}

export function canPick(tree: Tree, c: Character, id: string): boolean {
  const n = tree.get(id);
  // (idea) a cap on picked nodes would be one more check here.
  return !!n && !isPicked(tree, c, id) && isReachable(tree, c, id) && c.points >= n.cost;
}

export function pick(tree: Tree, c: Character, id: string): void {
  if (!canPick(tree, c, id)) throw new Error(`${id} can't be picked now`);
  c.points -= tree.get(id)!.cost;
  c.picked.push(id);
  c.fresh.push(id);
}

/** Free refunds: only picks made since the last run, and only if everything else picked stays connected. */
export function canRefund(tree: Tree, c: Character, id: string): boolean {
  return c.fresh.includes(id) && allConnected(tree, c.picked.filter((p) => p !== id));
}

export function refund(tree: Tree, c: Character, id: string): void {
  if (!canRefund(tree, c, id)) throw new Error(`${id} can't be refunded`);
  c.points += tree.get(id)!.cost;
  c.picked = c.picked.filter((p) => p !== id);
  c.fresh = c.fresh.filter((p) => p !== id);
}
// (idea) paid removal: like refund, for any picked node whose removal keeps the rest connected, at a price.

/** A run starts: picks so far become permanent. */
export function lockPicks(c: Character): void {
  c.fresh = [];
}

/** The hero a character's picks make: base stats plus every minor's modifiers, and every major's build. All of it is always on. */
export function heroFrom(tree: Tree, c: Character, base: Stats): { stats: Stats; builds: string[] } {
  const nodes = c.picked.map((id) => tree.get(id)).filter((n) => n !== undefined);
  return { stats: withModifiers(base, nodes.flatMap((n) => n.modifiers ?? [])), builds: nodes.flatMap((n) => n.build ?? []) };
}

/**
 * Meta points a run pays when it ends (depth 1, D-098, D-102): 1 per room fought in, win or lose, the room you fell in
 * too, so any first run buys Kick (D-104). A won run of 10 rooms pays 10. Abandoning pays only the rooms left alive.
 */
export function runPoints(run: Run, abandoned = false): number {
  return Math.max(0, run.path.length - (abandoned && run.state === 'fight' ? 1 : 0));
}

/**
 * Everything wrong with a tree, as sentences (empty: fine): one root, unique ids, real parents, directions on the
 * `ring` (a border between two neighbours), links that keep their parent's directions (so a border never leads into the
 * next direction and far directions never meet), no border straight off the trunk, every node reachable from the root
 * with no loop of parents, every build known, every node placed.
 */
export function treeProblems(nodes: TreeNode[], ring: readonly string[], builds: Set<string>, layout: Map<string, unknown>): string[] {
  const problems: string[] = [];
  const tree = makeTree(nodes);
  if (tree.size !== nodes.length) problems.push('duplicate node ids');
  const roots = nodes.filter((n) => n.kind === 'root');
  if (roots.length !== 1) problems.push(`${roots.length} roots`);
  const on = (d: string) => ring.indexOf(d);
  for (const n of nodes) {
    if (n.kind !== 'root' && !n.parents?.length) problems.push(`${n.id}: no parent`);
    const dirs = n.directions ?? [];
    if (dirs.some((d) => on(d) < 0) || dirs.length > 2) problems.push(`${n.id}: directions not on the ring`);
    else if (dirs.length === 2 && ![1, ring.length - 1].includes(Math.abs(on(dirs[0]!) - on(dirs[1]!)))) problems.push(`${n.id}: a border between directions that aren't neighbours`);
    for (const p of n.parents ?? []) {
      const parent = tree.get(p);
      const from = parent?.directions ?? [];
      if (!parent) problems.push(`${n.id}: no parent ${p}`);
      // Outward, a node keeps its parent's directions: trunk to anything, a direction to itself or a border with it.
      else if (!from.every((d) => dirs.includes(d))) problems.push(`${n.id}: linked to ${p} in another direction`);
      else if (dirs.length === 2 && from.length === 0) problems.push(`${n.id}: a border straight off the trunk`);
    }
    if (n.build && !builds.has(n.build)) problems.push(`${n.id}: no build ${n.build}`);
    if (!layout.has(n.id)) problems.push(`${n.id}: no position`);
  }
  // Take nodes whose parents are all taken, from the root on: whatever is left is cut off or in a loop.
  const done = new Set<string>();
  for (let grew = true; grew; ) {
    grew = false;
    for (const n of nodes) {
      if (done.has(n.id) || !(n.kind === 'root' || n.parents?.every((p) => done.has(p)))) continue;
      done.add(n.id);
      grew = true;
    }
  }
  for (const n of nodes) if (!done.has(n.id)) problems.push(`${n.id}: not reachable from the root, or in a loop`);
  return problems;
}
