// The meta tree: nodes, picking them with points, and what a character's picks make of the hero.
// Rules only. Where nodes are drawn is layout data the rules never read. See docs/design/progression.md.

import type { Run } from './run.ts';
import { type Modifier, type Stats, withModifiers } from './stats.ts';

export interface TreeNode {
  id: string;
  /**
   * root: where every character starts, always picked. major and capstone (the end of an axis): have mastery (D-125).
   * oath: a penalty only, the price of what's past it; its mastery shrinks it. minor: no mastery.
   * notable: the end of a twig, more than a minor; no mastery.
   */
  kind: 'root' | 'minor' | 'notable' | 'major' | 'capstone' | 'oath';
  /** For a node that isn't named by its build (a stat node with a name). */
  name?: string;
  /**
   * Its inward neighbours, closer to the root: owning any one of them opens it. Links only point outward, so owning
   * a node never opens one closer to the root. Several parents: paths that merge, only inside one direction (D-105).
   */
  parents?: string[];
  /** Which direction it belongs to; none on the shared trunk. */
  direction?: string;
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
  /** The free attack brought into runs, by build id; null: Punch (D-124). */
  attack: string | null;
  /** The skills brought into runs, by build id, by slot; null: an empty slot (D-124). */
  loadout: (string | null)[];
  /** Progress toward each major node's mastery, by node id, across runs (D-125). Mastered at its goal. */
  mastery: Record<string, number>;
  /** The deepest depth won, 0 = none (D-144). */
  cleared: number;
  /** The depth picked last: the lobby's default. */
  depth: number;
  /** The tutorial's points were given. */
  taught: boolean;
}

export const newCharacter = (id: string, points = 0): Character => ({ id, points, picked: [], fresh: [], attack: null, loadout: [], mastery: {}, cleared: 0, depth: 1, taught: false });

/** Finishing or skipping the tutorial pays once. True if it did. */
export function grantTutorial(c: Character, points: number): boolean {
  if (c.taught) return false;
  c.points += points;
  c.taught = true;
  return true;
}

/** The tree was replaced: every point spent comes back, and the character starts it over. It already had its tutorial. */
export function refundAll(c: Character, costOf: (id: string) => number): void {
  c.points += c.picked.reduce((sum, id) => sum + costOf(id), 0);
  Object.assign(c, { picked: [], fresh: [], attack: null, loadout: [], taught: true });
}

/** The deepest depth the character can pick, out of `depths`: one past the deepest won (D-102). */
export const openDepth = (c: Character, depths: number) => Math.min(c.cleared + 1, depths);

/**
 * A won run clears its depth; the first win at a depth opens the next, and the lobby picks it (out of `depths`).
 * True on a first clear.
 */
export function clearDepth(c: Character, run: Run, depths: number): boolean {
  if (run.state !== 'won' || run.depth <= c.cleared) return false;
  c.cleared = run.depth;
  if (run.depth < depths) c.depth = run.depth + 1;
  return true;
}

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

/**
 * Some nodes are gone or changed: their price comes back, and so does the price of every pick that no longer connects
 * to the root. `costOf` prices the gone ones.
 */
export function refundGone(tree: Tree, c: Character, gone: string[], costOf: (id: string) => number): void {
  const back = new Set(c.picked.filter((id) => gone.includes(id) || !tree.has(id)));
  c.points += [...back].reduce((sum, id) => sum + costOf(id), 0);
  let kept = c.picked.filter((id) => !back.has(id));
  const linked = new Set([rootOf(tree).id]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const id of kept) {
      if (linked.has(id) || !tree.get(id)!.parents?.some((p) => linked.has(p))) continue;
      linked.add(id);
      grew = true;
    }
  }
  for (const id of kept.filter((id) => !linked.has(id))) {
    c.points += tree.get(id)!.cost;
    back.add(id);
  }
  kept = kept.filter((id) => linked.has(id));
  c.picked = kept;
  c.fresh = c.fresh.filter((id) => !back.has(id));
  c.loadout = c.loadout.map((id) => (id && back.has(id) ? null : id));
  while (c.loadout.length && c.loadout[c.loadout.length - 1] === null) c.loadout.pop();
  if (c.attack && back.has(c.attack)) c.attack = null;
  for (const id of gone) delete c.mastery[id];
}

/**
 * A finished build's picks (the ?dev buttons): the path from the root to its capstone, and every side branch off it
 * that leads to no big node.
 */
export function buildPicks(tree: Tree, capstone: string): string[] {
  const path: string[] = [];
  for (let n = tree.get(capstone); n && n.kind !== 'root'; n = tree.get(n.parents![0]!)) path.unshift(n.id);
  const children = (id: string) => [...tree.values()].filter((n) => n.parents?.[0] === id);
  const small = (n: TreeNode): boolean => (n.kind === 'minor' || n.kind === 'notable') && children(n.id).every(small);
  // The list grows as it's read, so a side branch is taken to its end.
  for (const id of path) path.push(...children(id).filter((n) => !path.includes(n.id) && small(n)).map((n) => n.id));
  return path;
}

/** The hero a character's picks make: base stats plus every minor's modifiers, and every major's build it owns (what a run brings is the loadout's business, D-124). */
export function heroFrom(tree: Tree, c: Character, base: Stats): { stats: Stats; builds: string[] } {
  const nodes = c.picked.map((id) => tree.get(id)).filter((n) => n !== undefined);
  return { stats: withModifiers(base, nodes.flatMap((n) => n.modifiers ?? [])), builds: nodes.flatMap((n) => n.build ?? []) };
}

/** Meta points the character put in each direction (the trunk counts for none): augment offers lean toward them. */
export function investment(tree: Tree, c: Character): Record<string, number> {
  const out: Record<string, number> = {};
  for (const n of c.picked.map((id) => tree.get(id))) if (n?.direction) out[n.direction] = (out[n.direction] ?? 0) + n.cost;
  return out;
}

/**
 * The rooms a run pays for when it ends (D-098, D-102): every room fought in, win or lose, the room you fell in too, so
 * any first run buys Kick (D-104). Abandoning pays only the rooms left alive. `runPay` prices them by depth.
 */
export function runPoints(run: Run, abandoned = false): number {
  return Math.max(0, run.roomsBefore + run.path.length - (abandoned && run.state === 'fight' ? 1 : 0));
}

/** What a depth pays (D-144): points per room, win or lose, a bonus for a win, and one more for the first win there. */
export interface DepthPoints {
  room: number;
  win: number;
  first: number;
}

/** What a run pays at its end, by part: its rooms at the depth's value; a won run adds the win bonus, a first clear its bonus too. */
export function runPay(run: Run, points: DepthPoints, firstClear: boolean, abandoned = false) {
  const won = run.state === 'won';
  return { rooms: runPoints(run, abandoned) * points.room, win: won ? points.win : 0, first: won && firstClear ? points.first : 0 };
}

/**
 * Everything wrong with a tree, as sentences (empty: fine): one root, unique ids, real parents, no links between
 * directions, every node reachable from the root with no loop of parents, every build known, every node placed.
 */
export function treeProblems(nodes: TreeNode[], builds: Set<string>, layout: Map<string, unknown>, mastery: Set<string>): string[] {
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
    // A major, capstone or oath node is one with mastery (D-125).
    const big = n.kind === 'major' || n.kind === 'capstone' || n.kind === 'oath';
    if (n.kind !== 'root' && big !== (!!n.build && mastery.has(n.build))) problems.push(`${n.id}: ${big ? 'big node without mastery' : 'mastery on a minor node'}`);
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
