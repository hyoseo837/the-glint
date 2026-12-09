// The meta tree's nodes: placeholders that prove the structure, not the real content.
// A node is one line of data. Where it's drawn is in treeLayout.ts. Rules: src/logic/tree.ts.

import { type TreeNode, makeTree } from '../logic/tree.ts';
import type { Modifier } from '../logic/stats.ts';

/** Placeholder names (D-096); the sixth places things: traps, barricades, turrets or summons. */
export const DIRECTIONS = ['Warrior', 'Rogue', 'Archer', 'Mage', 'Cleric', 'Engineer'] as const;
export type Direction = (typeof DIRECTIONS)[number];

/** Combo hints: hovering a node lights up the others that share one. */
export type Keyword = 'Projectile' | 'Area' | 'Knockback' | 'Daze' | 'Pierce' | 'Explosion' | 'Momentum' | 'Mobility' | 'Defense' | 'Healing';

/** Placeholder costs in meta points (progression.md draft). The trunk is cheap: it's the way in. */
const COST = { minor: 2, major: 5, trunk: 2 };

/** The shared trunk, in order: the basics every character picks before the tree splits. */
export const TRUNK = ['kick', 'dash', 'brace', 'unleash'];

const trunk = (id: string, parent: string, keywords: Keyword[]): TreeNode => ({ id, kind: 'major', parents: [parent], cost: COST.trunk, build: id, keywords });
/** A big node: changes a rule. */
const major = (id: string, parents: string[], direction: Direction, keywords: Keyword[]): TreeNode => ({ id, kind: 'major', parents, direction, cost: COST.major, build: id, keywords });
/** A small step: stats... */
const stat = (id: string, parents: string[], direction: Direction, modifier: Modifier, keywords: Keyword[] = []): TreeNode => ({ id, kind: 'minor', parents, direction, cost: COST.minor, modifiers: [modifier], keywords });
/** ...or a small change to one skill. */
const step = (id: string, parents: string[], direction: Direction, keywords: Keyword[]): TreeNode => ({ id, kind: 'minor', parents, direction, cost: COST.minor, build: id, keywords });

export const NODES: TreeNode[] = [
  // Every character starts here with Step and Punch.
  { id: 'root', kind: 'root', cost: 0, keywords: [] },
  trunk('kick', 'root', ['Knockback', 'Daze']),
  trunk('dash', 'kick', ['Mobility', 'Momentum']),
  trunk('brace', 'dash', ['Defense']),
  trunk('unleash', 'brace', ['Momentum', 'Area']),

  // Warrior. A stub.
  stat('w-hp', ['unleash'], 'Warrior', { stat: 'maxHp', add: 10 }, ['Defense']),
  stat('w-defense', ['w-hp'], 'Warrior', { stat: 'defense', add: 10 }, ['Defense']),

  // Rogue: the Dash chain, small steps for one skill. It splits and rejoins: Flowing Dash opens from either side.
  step('dash-cut', ['unleash'], 'Rogue', ['Mobility']),
  step('dash-edge', ['dash-cut'], 'Rogue', ['Mobility']),
  step('dash-reach', ['dash-cut'], 'Rogue', ['Mobility']),
  step('dash-flow', ['dash-edge', 'dash-reach'], 'Rogue', ['Momentum']),

  // Archer: a weapon and a tag modifier (placeholders, to be split).
  stat('a-power', ['unleash'], 'Archer', { stat: 'power', add: 2 }),
  major('bow', ['a-power'], 'Archer', ['Projectile']),
  major('pierce', ['bow'], 'Archer', ['Projectile', 'Pierce']),

  // Mage: a rule change through the triggered-effect layer (placeholder, to be split).
  stat('m-power', ['unleash'], 'Mage', { stat: 'power', add: 2 }),
  stat('m-lifesteal', ['m-power'], 'Mage', { stat: 'lifesteal', add: 5 }, ['Healing']),
  major('reaper', ['m-lifesteal'], 'Mage', ['Explosion']),

  // Cleric and Engineer. Stubs.
  stat('c-lifesteal', ['unleash'], 'Cleric', { stat: 'lifesteal', add: 5 }, ['Healing']),
  stat('e-defense', ['unleash'], 'Engineer', { stat: 'defense', add: 10 }, ['Defense']),
];

export const TREE = makeTree(NODES);
