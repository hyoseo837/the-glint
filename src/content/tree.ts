// The meta tree's nodes: placeholders that prove the structure, not the real content.
// A node is one line of data. Where it's drawn is in treeLayout.ts. Rules: src/logic/tree.ts. What it says (and so
// its keywords, src/content/keywords.ts) comes from its stats or its build's text.

import { type TreeNode, makeTree } from '../logic/tree.ts';
import type { Modifier } from '../logic/stats.ts';

/**
 * Placeholder names (D-096), in ring order: each is a neighbour of the next, and the last of the first (D-103).
 * Opposites (Warrior/Mage, Rogue/Cleric, Archer/Engineer) are far apart. The sixth places things: traps, barricades,
 * turrets or summons. (idea) Folklore names once the theme is set: Mudang for Cleric, Blacksmith for Engineer, a
 * scholar-official for Mage.
 */
export const DIRECTIONS = ['Warrior', 'Rogue', 'Archer', 'Mage', 'Cleric', 'Engineer'] as const;
export type Direction = (typeof DIRECTIONS)[number];
/** A direction, or the border zone between two neighbours. */
type Zone = Direction | [Direction, Direction];

/** Placeholder costs in meta points. The first trunk nodes are free and Kick costs 1, so any first run buys it (D-103). */
const COST = { free: 0, kick: 1, minor: 2, skill: 2, major: 5 };

/** The shared trunk, in order: what every character picks before the ring opens. */
export const TRUNK = ['t-hp', 't-power', 'kick', 't-hp2', 't-power2'];
/** The last trunk node: every direction grows from it. */
const HUB = 't-power2';

const where = (zone?: Zone) => (zone === undefined ? {} : { directions: typeof zone === 'string' ? [zone] : zone });
/** A big node: a new skill or a rule. */
const major = (id: string, parents: string[], zone: Zone | undefined, cost = COST.major): TreeNode => ({ id, kind: 'major', parents, ...where(zone), cost, build: id });
/** A small step: stats... */
const stat = (id: string, parents: string[], zone: Zone | undefined, modifier: Modifier, cost = COST.minor): TreeNode => ({ id, kind: 'minor', parents, ...where(zone), cost, modifiers: [modifier] });
/** ...or a small change to one skill. */
const step = (id: string, parents: string[], zone: Zone): TreeNode => ({ id, kind: 'minor', parents, ...where(zone), cost: COST.minor, build: id });

export const NODES: TreeNode[] = [
  // Every character starts here with Step and Punch. The trunk: two free stat nodes to pick right away, Kick, two more.
  { id: 'root', kind: 'root', cost: 0 },
  stat('t-hp', ['root'], undefined, { stat: 'maxHp', add: 5 }, COST.free),
  stat('t-power', ['t-hp'], undefined, { stat: 'power', add: 1 }, COST.free),
  major('kick', ['t-power'], undefined, COST.kick),
  stat('t-hp2', ['kick'], undefined, { stat: 'maxHp', add: 10 }),
  stat(HUB, ['t-hp2'], undefined, { stat: 'power', add: 2 }),

  // The six directions, stubs. Archer and Mage hold placeholders for a weapon, a tag modifier and a rule change.
  stat('w-hp', [HUB], 'Warrior', { stat: 'maxHp', add: 10 }),
  stat('w-defense', ['w-hp'], 'Warrior', { stat: 'defense', add: 10 }),
  stat('r-power', [HUB], 'Rogue', { stat: 'power', add: 2 }),
  stat('r-crit', ['r-power'], 'Rogue', { stat: 'critDamage', add: 20 }),
  stat('a-power', [HUB], 'Archer', { stat: 'power', add: 2 }),
  major('bow', ['a-power'], 'Archer'),
  major('pierce', ['bow'], 'Archer'),
  stat('m-power', [HUB], 'Mage', { stat: 'power', add: 2 }),
  stat('m-lifesteal', ['m-power'], 'Mage', { stat: 'lifesteal', add: 5 }),
  major('reaper', ['m-lifesteal'], 'Mage'),
  stat('c-lifesteal', [HUB], 'Cleric', { stat: 'lifesteal', add: 5 }),
  stat('c-hp', ['c-lifesteal'], 'Cleric', { stat: 'maxHp', add: 10 }),
  stat('e-defense', [HUB], 'Engineer', { stat: 'defense', add: 10 }),
  stat('e-hp', ['e-defense'], 'Engineer', { stat: 'maxHp', add: 10 }),

  // Border zones, reached from either neighbour. Rogue/Archer: Dash, mobility and Momentum. Dash starts the Dash chain
  // (small steps for one skill, splitting and rejoining at Flowing Dash); Unleash spends Momentum (placeholder).
  major('dash', ['r-power', 'a-power'], ['Rogue', 'Archer'], COST.skill),
  major('unleash', ['dash'], ['Rogue', 'Archer']),
  step('dash-cut', ['dash'], ['Rogue', 'Archer']),
  step('dash-edge', ['dash-cut'], ['Rogue', 'Archer']),
  step('dash-reach', ['dash-cut'], ['Rogue', 'Archer']),
  step('dash-flow', ['dash-edge', 'dash-reach'], ['Rogue', 'Archer']),
  // Engineer/Warrior: bracing and holding ground.
  major('brace', ['e-defense', 'w-hp'], ['Engineer', 'Warrior'], COST.skill),
  // The other borders, one stub each. Warrior/Rogue: bleed and back attacks. Archer/Mage: explosions at range.
  // Mage/Cleric: mana skills ((idea) mana as the second resource). Cleric/Engineer: wards.
  stat('wr-crit', ['w-hp', 'r-power'], ['Warrior', 'Rogue'], { stat: 'critDamage', add: 20 }),
  stat('am-power', ['a-power', 'm-power'], ['Archer', 'Mage'], { stat: 'power', add: 3 }),
  stat('mc-lifesteal', ['m-power', 'c-lifesteal'], ['Mage', 'Cleric'], { stat: 'lifesteal', add: 5 }),
  stat('ce-defense', ['c-lifesteal', 'e-defense'], ['Cleric', 'Engineer'], { stat: 'defense', add: 5 }),
];

export const TREE = makeTree(NODES);
