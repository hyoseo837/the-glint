// The meta tree's nodes: placeholders that prove the structure, not the real content.
// A node is one line of data. Where it's drawn is in treeLayout.ts. Rules: src/logic/tree.ts. What it says (and so
// its keywords, src/content/keywords.ts) comes from its stats or its build's text.

import { type TreeNode, makeTree } from '../logic/tree.ts';
import type { Modifier } from '../logic/stats.ts';

/** Placeholder names (D-096); the sixth places things: traps, barricades, turrets or summons. */
export const DIRECTIONS = ['Warrior', 'Rogue', 'Archer', 'Mage', 'Cleric', 'Engineer'] as const;
export type Direction = (typeof DIRECTIONS)[number];

/** Placeholder costs in meta points (progression.md draft). The trunk is cheap: it's the way in. */
const COST = { minor: 2, major: 5, trunk: 2 };

/** The shared trunk, in order: the basics every character picks before the tree splits. */
export const TRUNK = ['kick', 'dash', 'brace', 'unleash'];

const trunk = (id: string, parent: string): TreeNode => ({ id, kind: 'major', parents: [parent], cost: COST.trunk, build: id });
/** A big node: changes a rule. */
const major = (id: string, parents: string[], direction: Direction): TreeNode => ({ id, kind: 'major', parents, direction, cost: COST.major, build: id });
/** A small step: stats... */
const stat = (id: string, parents: string[], direction: Direction, modifier: Modifier): TreeNode => ({ id, kind: 'minor', parents, direction, cost: COST.minor, modifiers: [modifier] });
/** ...or a small change to one skill. */
const step = (id: string, parents: string[], direction: Direction): TreeNode => ({ id, kind: 'minor', parents, direction, cost: COST.minor, build: id });

export const NODES: TreeNode[] = [
  // Every character starts here with Step and Punch.
  { id: 'root', kind: 'root', cost: 0 },
  trunk('kick', 'root'),
  trunk('dash', 'kick'),
  trunk('brace', 'dash'),
  trunk('unleash', 'brace'),

  // Warrior. A stub.
  stat('w-hp', ['unleash'], 'Warrior', { stat: 'maxHp', add: 10 }),
  stat('w-defense', ['w-hp'], 'Warrior', { stat: 'defense', add: 10 }),

  // Rogue: the Dash chain, small steps for one skill. It splits and rejoins: Flowing Dash opens from either side.
  step('dash-cut', ['unleash'], 'Rogue'),
  step('dash-edge', ['dash-cut'], 'Rogue'),
  step('dash-reach', ['dash-cut'], 'Rogue'),
  step('dash-flow', ['dash-edge', 'dash-reach'], 'Rogue'),

  // Archer: a weapon and a tag modifier (placeholders, to be split).
  stat('a-power', ['unleash'], 'Archer', { stat: 'power', add: 2 }),
  major('bow', ['a-power'], 'Archer'),
  major('pierce', ['bow'], 'Archer'),

  // Mage: a rule change through the triggered-effect layer (placeholder, to be split).
  stat('m-power', ['unleash'], 'Mage', { stat: 'power', add: 2 }),
  stat('m-lifesteal', ['m-power'], 'Mage', { stat: 'lifesteal', add: 5 }),
  major('reaper', ['m-lifesteal'], 'Mage'),

  // Cleric and Engineer. Stubs.
  stat('c-lifesteal', ['unleash'], 'Cleric', { stat: 'lifesteal', add: 5 }),
  stat('e-defense', ['unleash'], 'Engineer', { stat: 'defense', add: 10 }),
];

export const TREE = makeTree(NODES);
