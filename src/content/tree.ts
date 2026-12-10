// The meta tree's nodes: placeholders that prove the structure, not the real content.
// A node is one line of data. Where it's drawn is in treeLayout.ts. Rules: src/logic/tree.ts. What it says (and so
// its keywords, src/content/keywords.ts) comes from its stats or its build's text.

import { type TreeNode, makeTree } from '../logic/tree.ts';
import { BUILDS } from './brawl.ts';
import type { Modifier } from '../logic/stats.ts';

/**
 * Placeholder names (D-096), in ring order around the trunk: neighbours are drawn closer, opposites (Warrior/Mage,
 * Rogue/Cleric, Archer/Engineer) far apart (D-103). On screen only: no links between directions (D-105). The sixth places things: traps, barricades,
 * turrets or summons. (idea) Folklore names once the theme is set: Mudang for Cleric, Blacksmith for Engineer, a
 * scholar-official for Mage.
 */
export const DIRECTIONS = ['Warrior', 'Rogue', 'Archer', 'Mage', 'Cleric', 'Engineer'] as const;
export type Direction = (typeof DIRECTIONS)[number];
/** Placeholder costs in meta points. The first trunk nodes are free and Kick costs 1, so any first run buys it (D-103). */
const COST = { free: 0, kick: 1, minor: 2, skill: 2, major: 5 };

/** The shared trunk, in order: what every character picks before the ring opens. */
export const TRUNK = ['t-hp', 't-power', 'kick', 't-hp2', 't-mana', 't-power2'];
/** The last trunk node: every direction grows from it. */
const HUB = 't-power2';

/** A big node: a new skill or a rule. */
/** A skill or rule node. It's major only if its build has mastery (D-125); the others are drawn small until they get one. */
const major = (id: string, parents: string[], direction: Direction | undefined, cost = COST.major): TreeNode => ({ id, kind: BUILDS.find((b) => b.id === id)?.mastery ? 'major' : 'minor', parents, ...(direction && { direction }), cost, build: id });
/** A small step: stats... */
const stat = (id: string, parents: string[], direction: Direction | undefined, modifier: Modifier, cost = COST.minor): TreeNode => ({ id, kind: 'minor', parents, ...(direction && { direction }), cost, modifiers: [modifier] });
/** ...or a small change to one skill. */
const step = (id: string, parents: string[], direction: Direction): TreeNode => ({ id, kind: 'minor', parents, direction, cost: COST.minor, build: id });

export const NODES: TreeNode[] = [
  // Every character starts here with Step and Punch. The trunk: two free stat nodes to pick right away, Kick, two more.
  { id: 'root', kind: 'root', cost: 0 },
  stat('t-hp', ['root'], undefined, { stat: 'maxHp', add: 5 }, COST.free),
  stat('t-power', ['t-hp'], undefined, { stat: 'power', add: 1 }, COST.free),
  major('kick', ['t-power'], undefined, COST.kick),
  stat('t-hp2', ['kick'], undefined, { stat: 'maxHp', add: 10 }),
  // Mana for everyone (D-116); only directions spend it (Arcane Bolt in Mage), so its bar stays hidden until then.
  stat('t-mana', ['t-hp2'], undefined, { stat: 'maxMana', add: 3 }, COST.kick),
  stat(HUB, ['t-mana'], undefined, { stat: 'power', add: 2 }),

  // Each direction gives its own skills (D-105); mixing means picking from two. Placeholders, all of it.
  // Warrior: Brace.
  stat('w-hp', [HUB], 'Warrior', { stat: 'maxHp', add: 10 }),
  stat('w-defense', ['w-hp'], 'Warrior', { stat: 'defense', add: 10 }),
  major('brace', ['w-hp'], 'Warrior', COST.skill),
  // Rogue: Dash and the Dash chain, small steps for one skill that split and rejoin at Flowing Dash.
  stat('r-power', [HUB], 'Rogue', { stat: 'power', add: 2 }),
  stat('r-crit', ['r-power'], 'Rogue', { stat: 'critDamage', add: 20 }),
  major('dash', ['r-power'], 'Rogue', COST.skill),
  step('dash-cut', ['dash'], 'Rogue'),
  step('dash-edge', ['dash-cut'], 'Rogue'),
  step('dash-reach', ['dash-cut'], 'Rogue'),
  step('dash-flow', ['dash-edge', 'dash-reach'], 'Rogue'),
  // Archer: a weapon and a tag modifier (to be split).
  stat('a-power', [HUB], 'Archer', { stat: 'power', add: 2 }),
  major('bow', ['a-power'], 'Archer'),
  major('pierce', ['bow'], 'Archer'),
  step('bow-range', ['bow'], 'Archer'),
  major('bow-aim', ['bow-range'], 'Archer'),
  // Mage: Unleash (to be redesigned as a Momentum spender) and a rule change through the triggered effects (to be split).
  stat('m-power', [HUB], 'Mage', { stat: 'power', add: 2 }),
  major('unleash', ['m-power'], 'Mage'),
  major('arcane', ['m-power'], 'Mage', COST.skill),
  stat('m-mana', ['arcane'], 'Mage', { stat: 'maxMana', add: 1 }),
  stat('m-lifesteal', ['m-power'], 'Mage', { stat: 'lifesteal', add: 5 }),
  major('reaper', ['m-lifesteal'], 'Mage'),
  // Cleric and Engineer: stubs.
  stat('c-lifesteal', [HUB], 'Cleric', { stat: 'lifesteal', add: 5 }),
  stat('c-hp', ['c-lifesteal'], 'Cleric', { stat: 'maxHp', add: 10 }),
  stat('e-defense', [HUB], 'Engineer', { stat: 'defense', add: 10 }),
  stat('e-hp', ['e-defense'], 'Engineer', { stat: 'maxHp', add: 10 }),
];

export const TREE = makeTree(NODES);
