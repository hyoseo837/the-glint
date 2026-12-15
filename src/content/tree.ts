// The meta tree's nodes. The trunk and the Rogue direction are built from docs/design/tree.md; the other five
// directions are empty until their turn. A node is one line of data. Where it's drawn is in treeLayout.ts. Rules:
// src/logic/tree.ts. What it says (and so its keywords, src/content/keywords.ts) comes from its stats or its build's text.

import { type TreeNode, makeTree } from '../logic/tree.ts';
import type { Modifier } from '../logic/stats.ts';

/**
 * Placeholder names (D-096), in ring order around the trunk: neighbours are drawn closer, opposites (Warrior/Mage,
 * Rogue/Cleric, Archer/Engineer) far apart (D-103). On screen only: no links between directions (D-105). The sixth places things: traps, barricades,
 * turrets or summons. (idea) Folklore names once the theme is set: Mudang for Cleric, Blacksmith for Engineer, a
 * scholar-official for Mage.
 */
export const DIRECTIONS = ['Warrior', 'Rogue', 'Archer', 'Mage', 'Cleric', 'Engineer'] as const;
export type Direction = (typeof DIRECTIONS)[number];
/** Stand-in costs in meta points. Trunk stat nodes and each direction's first minor are free (D-180). */
export const COST = { free: 0, kick: 1, minor: 4, major: 6, capstone: 10 };
/** What finishing (or skipping) the tutorial gives: Kick and Catch Your Breath, or a direction's first major. */
export const TUTORIAL_POINTS = 6;

/** The shared trunk. Kick and Catch Your Breath branch off the line from Sturdy Body to Training. */
export const TRUNK = ['t-1', 't-kick', 't-3', 't-4'];

const node = (id: string, kind: TreeNode['kind'], parent: string, cost: number, extra: Partial<TreeNode> = {}): TreeNode => ({ id, kind, parents: [parent], cost, ...extra });
const stats = (maxHp: number, power = 0): Modifier[] => [...(power ? [{ stat: 'power' as const, add: power }] : []), { stat: 'maxHp' as const, add: maxHp }];

/** A Warrior node: its build has its id (w-1 and Iron Skin are only stats). */
const warrior = (id: string, kind: 'minor' | 'major' | 'capstone', parent: string, cost = COST[kind], extra: Partial<TreeNode> = {}) =>
  node(id, kind, parent, cost, { direction: 'Warrior', build: id, ...extra });

/** A Rogue node: its build has its id. */
const rogue = (id: string, kind: 'minor' | 'major' | 'capstone', parent: string, cost = COST[kind], extra: Partial<TreeNode> = {}) =>
  node(id, kind, parent, cost, { direction: 'Rogue', ...(id !== 'r-1' && { build: id }), ...extra });

export const NODES: TreeNode[] = [
  // Every character starts here with Step and Punch.
  { id: 'root', kind: 'root', cost: 0 },
  node('t-1', 'minor', 'root', COST.free, { name: 'Sturdy Body', modifiers: stats(10) }),
  node('t-kick', 'major', 't-1', COST.kick, { build: 'kick' }),
  node('t-3', 'minor', 't-kick', COST.minor, { build: 't-3' }),
  // The ring opens here.
  node('t-4', 'minor', 't-1', COST.free, { name: 'Training', modifiers: stats(10, 1) }),

  // Warrior. Entry:
  warrior('w-1', 'minor', 't-4', COST.free, { name: "Wrestler's Build", build: undefined, modifiers: [{ stat: 'maxHp', add: 15 }, { stat: 'critDamage', add: 15 }] }),
  warrior('w-2', 'minor', 'w-1', COST.minor, { modifiers: [{ stat: 'defense', add: 10 }] }),
  // Axis 1, Hold the Line: the diamond body, then the counters, which branch.
  warrior('w-stance', 'major', 'w-1'),
  warrior('w-iron-skin', 'minor', 'w-stance', COST.minor, { name: 'Iron Skin', build: undefined, modifiers: [{ stat: 'maxHp', add: 20 }, { stat: 'defense', add: 20 }] }),
  warrior('w-breathe', 'minor', 'w-iron-skin'),
  warrior('w-immovable', 'capstone', 'w-breathe', COST.capstone, { modifiers: [{ stat: 'damageTaken', add: -15 }] }),
  warrior('w-thorns', 'minor', 'w-stance'),
  warrior('w-counter-trip', 'minor', 'w-thorns'),
  warrior('w-reversal', 'capstone', 'w-counter-trip'),
  warrior('w-grudge', 'minor', 'w-thorns'),
  warrior('w-shockwave-body', 'capstone', 'w-grudge', COST.capstone, { modifiers: [{ stat: 'critDamage', add: -30 }] }),
  // Axis 2, Lift and Slam: the earth slam, which branches, and all on one blow.
  warrior('w-slam', 'major', 'w-1'),
  warrior('w-heavy-slam', 'minor', 'w-slam', COST.minor, { modifiers: [{ stat: 'critDamage', add: 25 }] }),
  warrior('w-aftershock', 'minor', 'w-heavy-slam'),
  warrior('w-earthquake', 'capstone', 'w-aftershock'),
  warrior('w-bone-breaker', 'minor', 'w-heavy-slam'),
  warrior('w-execution-slam', 'capstone', 'w-bone-breaker'),
  warrior('w-plant-feet', 'minor', 'w-slam'),
  warrior('w-last-stand', 'minor', 'w-plant-feet'),
  warrior('w-one-blow', 'capstone', 'w-last-stand'),
  // Axis 3, Boulders and Charge: the barrage, and the charge.
  warrior('w-boulder', 'major', 'w-1'),
  warrior('w-shatter-rock', 'minor', 'w-boulder'),
  warrior('w-boulder-storm', 'capstone', 'w-shatter-rock'),
  warrior('w-bulldoze', 'minor', 'w-boulder'),
  warrior('w-bull-charge', 'capstone', 'w-bulldoze'),

  // Rogue. Entry:
  rogue('r-1', 'minor', 't-4', COST.free, { name: 'Light Feet', modifiers: [{ stat: 'backAttack', add: 15 }, { stat: 'critDamage', add: 15 }] }),
  rogue('r-2', 'minor', 'r-1'),
  // Axis 1, Shadow Leap: the swift assassin, then the afterimage.
  rogue('r-dash', 'major', 'r-1'),
  rogue('r-swift-step', 'minor', 'r-dash'),
  rogue('r-backstab-flow', 'minor', 'r-swift-step', COST.minor, { modifiers: [{ stat: 'backAttack', add: 25 }] }),
  rogue('r-endless-shadow', 'capstone', 'r-backstab-flow', COST.capstone, { modifiers: [{ stat: 'damageTaken', add: 20 }] }),
  rogue('r-afterimage', 'minor', 'r-dash'),
  rogue('r-phantom-counter', 'capstone', 'r-afterimage'),
  // Axis 3, Flurry and Blood.
  rogue('r-flurry', 'major', 'r-1'),
  rogue('r-bleed-edge', 'minor', 'r-flurry'),
  rogue('r-crit-momentum', 'minor', 'r-bleed-edge'),
  rogue('r-blood-storm', 'capstone', 'r-crit-momentum'),
  rogue('r-chi-strike', 'minor', 'r-flurry'),
  rogue('r-rupture', 'minor', 'r-chi-strike'),
  rogue('r-heart-piercer', 'capstone', 'r-rupture'),
  rogue('r-dart', 'minor', 'r-chi-strike'),
  rogue('r-shadow-needle', 'capstone', 'r-dart'),
];

export const TREE = makeTree(NODES);

/** What the placeholder tree's nodes cost, to pay old characters back (everything not listed cost 4). */
export const OLD_COSTS: Record<string, number> = { 't-hp': 0, 't-power': 0, kick: 1, brace: 6, dash: 6, arcane: 6, bow: 10, pierce: 10, 'bow-aim': 10, unleash: 10, reaper: 10 };
export const oldCost = (id: string) => OLD_COSTS[id] ?? 4;
