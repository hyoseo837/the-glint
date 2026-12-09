// The meta tree: nodes, picking them with points, and what a character's picks make of the hero.
// Rules only. Where nodes are drawn is layout data the rules never read. See docs/design/progression.md.

import type { Run } from './run.ts';
import { type Modifier, type Stats, withModifiers } from './stats.ts';

export interface TreeNode {
  id: string;
  /** root: where every character starts, always picked. minor: a small step (stats, or a small change to one skill). major: changes a rule. */
  kind: 'root' | 'minor' | 'major';
  /**
   * The nodes it grows from: picking any one of them opens it. Usually one. Two only inside one
   * direction, for a route that splits and rejoins; never across directions (D-096).
   */
  parents?: string[];
  /** Which part of the tree it belongs to; none on the shared trunk. */
  direction?: string;
  /** Meta points to pick it. */
  cost: number;
  /** Stat changes. */
  modifiers?: Modifier[];
  /** What else it does, by Build id in src/content/brawl.ts: a small change to one skill, or a big rule. */
  build?: string;
  /** Hints at combos: hovering a node lights up the others that share one. */
  keywords: string[];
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
 * Meta points a run pays when it ends: 1 per room left alive, so a won run of 10 rooms pays 10.
 * This is the depth 1 rule (D-090): there a lost run pays too. Deeper depths will pay only won runs.
 */
export function runPoints(run: Run): number {
  const inRoom = run.state === 'fight' || run.state === 'lost';
  return Math.max(0, run.path.length - (inRoom ? 1 : 0));
}

/**
 * Everything wrong with a tree, as sentences (empty: fine): one root, unique ids, real parents, no
 * links between directions, every node reachable from the root with no loop of parents, every build
 * known, every node placed.
 */
export function treeProblems(nodes: TreeNode[], builds: Set<string>, layout: Map<string, unknown>): string[] {
  const problems: string[] = [];
  const tree = makeTree(nodes);
  if (tree.size !== nodes.length) problems.push('duplicate node ids');
  const roots = nodes.filter((n) => n.kind === 'root');
  if (roots.length !== 1) problems.push(`${roots.length} roots`);
  for (const n of nodes) {
    if (n.kind !== 'root' && !n.parents?.length) problems.push(`${n.id}: no parent`);
    for (const p of n.parents ?? []) {
      const parent = tree.get(p);
      if (!parent) problems.push(`${n.id}: no parent ${p}`);
      // The trunk leads into every direction; a direction never leads anywhere else.
      else if (parent.direction && parent.direction !== n.direction) problems.push(`${n.id}: linked to ${p} in another direction`);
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
