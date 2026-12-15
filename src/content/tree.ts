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
export const COST = { free: 0, kick: 1, minor: 4, major: 6, capstone: 10, oath: 0 };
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
const rogue = (id: string, kind: 'minor' | 'major' | 'capstone' | 'oath', parent: string, cost = COST[kind], extra: Partial<TreeNode> = {}) =>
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
  // Axis 3, Ram and Charge: the collisions, and the charge.
  warrior('w-ram', 'major', 'w-1'),
  warrior('w-shatter-rock', 'minor', 'w-ram'),
  warrior('w-boulder-storm', 'capstone', 'w-shatter-rock'),
  warrior('w-bulldoze', 'minor', 'w-ram'),
  warrior('w-bull-charge', 'capstone', 'w-bulldoze'),

  // Rogue. Entry: Light Feet, the side minors, and the two axes built (Smoke comes in the second rework).
  rogue('r-1', 'minor', 't-4', COST.free, { name: 'Light Feet', modifiers: [{ stat: 'backAttack', add: 15 }, { stat: 'critDamage', add: 15 }] }),
  rogue('r-2', 'minor', 'r-1'),
  rogue('r-3', 'minor', 'r-1'),
  rogue('r-4', 'minor', 'r-1'),
  rogue('r-5', 'minor', 'r-1', COST.minor, { modifiers: [{ stat: 'maxHp', add: 10 }] }),
  rogue('r-6', 'minor', 'r-1'),
  // Axis 1, Shadow Leap.
  rogue('r-dash', 'major', 'r-1'),
  rogue('r-swift-step', 'minor', 'r-dash'),
  rogue('r-backstab-flow', 'minor', 'r-dash', COST.minor, { modifiers: [{ stat: 'backAttack', add: 25 }] }),
  rogue('r-feint', 'minor', 'r-dash'),
  rogue('r-shadow-wall', 'minor', 'r-dash'),
  // 1-A, chain pierce.
  rogue('r-pierce', 'major', 'r-dash'),
  rogue('r-flash-chain', 'minor', 'r-pierce'),
  rogue('r-harvest', 'minor', 'r-pierce'),
  rogue('r-wind-cut', 'minor', 'r-pierce'),
  rogue('r-cutting-arc', 'minor', 'r-pierce'),
  rogue('r-sprint', 'major', 'r-pierce'),
  rogue('r-quick-step', 'minor', 'r-sprint'),
  rogue('r-thrust', 'minor', 'r-sprint'),
  rogue('r-deadly-exit', 'minor', 'r-sprint'),
  rogue('r-pact', 'oath', 'r-sprint'),
  rogue('r-endless', 'capstone', 'r-pact'),
  // 1-B, Mirage, which branches into the Decoy and the Pickpocket.
  rogue('r-mirage', 'major', 'r-dash'),
  rogue('r-lingering', 'minor', 'r-mirage'),
  rogue('r-quick-reset', 'minor', 'r-mirage'),
  rogue('r-keen', 'minor', 'r-mirage'),
  rogue('r-taunt', 'minor', 'r-mirage'),
  rogue('r-decoy', 'major', 'r-mirage'),
  rogue('r-swap', 'minor', 'r-decoy'),
  rogue('r-decoy-burst', 'minor', 'r-decoy'),
  rogue('r-double', 'minor', 'r-decoy'),
  rogue('r-counter', 'capstone', 'r-decoy'),
  rogue('r-pickpocket', 'major', 'r-mirage'),
  rogue('r-fingers', 'minor', 'r-pickpocket'),
  rogue('r-fence', 'minor', 'r-pickpocket'),
  rogue('r-heavy-loot', 'minor', 'r-pickpocket'),
  rogue('r-long-arm', 'minor', 'r-pickpocket'),
  rogue('r-thief', 'capstone', 'r-pickpocket'),
  // Axis 3, Flurry and Blood.
  rogue('r-flurry', 'major', 'r-1'),
  rogue('r-cuts', 'minor', 'r-flurry'),
  rogue('r-gap', 'minor', 'r-flurry'),
  rogue('r-rhythm', 'minor', 'r-flurry'),
  // 3-A, the Bleed engine.
  rogue('r-serrated', 'major', 'r-flurry'),
  rogue('r-bleed-edge', 'minor', 'r-serrated'),
  rogue('r-overbleed', 'minor', 'r-serrated'),
  rogue('r-trail', 'minor', 'r-serrated'),
  rogue('r-clot', 'minor', 'r-serrated'),
  rogue('r-flow', 'major', 'r-serrated'),
  rogue('r-release', 'minor', 'r-flow'),
  rogue('r-adrenaline', 'minor', 'r-flow'),
  rogue('r-execution', 'minor', 'r-flow'),
  rogue('r-battle-rhythm', 'minor', 'r-flow'),
  rogue('r-gale', 'minor', 'r-flow'),
  rogue('r-seal', 'oath', 'r-flow'),
  rogue('r-storm', 'capstone', 'r-seal'),
  // 3-B, vitals: the self-harm, then Burst or Knives.
  rogue('r-selfharm', 'oath', 'r-flurry'),
  rogue('r-vital', 'major', 'r-selfharm'),
  rogue('r-sublimation', 'minor', 'r-vital'),
  rogue('r-resonance', 'minor', 'r-vital'),
  rogue('r-do-or-die', 'minor', 'r-vital'),
  rogue('r-blood-guard', 'minor', 'r-vital'),
  rogue('r-pressure', 'major', 'r-vital'),
  rogue('r-meridian', 'minor', 'r-pressure'),
  rogue('r-backflow', 'minor', 'r-pressure'),
  rogue('r-chain-wound', 'minor', 'r-pressure'),
  rogue('r-stiffen', 'minor', 'r-pressure'),
  rogue('r-burst', 'capstone', 'r-pressure'),
  rogue('r-knife', 'major', 'r-vital'),
  rogue('r-poisoned', 'minor', 'r-knife'),
  rogue('r-retrieve', 'minor', 'r-knife'),
  rogue('r-extra-knife', 'minor', 'r-knife'),
  rogue('r-vital-knife', 'minor', 'r-knife'),
  rogue('r-needle', 'capstone', 'r-knife'),
];

export const TREE = makeTree(NODES);

/** What the placeholder tree's nodes cost, to pay old characters back (everything not listed cost 4). */
export const OLD_COSTS: Record<string, number> = { 't-hp': 0, 't-power': 0, kick: 1, brace: 6, dash: 6, arcane: 6, bow: 10, pierce: 10, 'bow-aim': 10, unleash: 10, reaper: 10 };
export const oldCost = (id: string) => OLD_COSTS[id] ?? 4;

/** The Rogue nodes that changed or left in the rework (version 7): what they cost. Their points come back. */
export const REWORKED_COSTS: Record<string, number> = {
  'r-afterimage': 4, 'r-crit-momentum': 4, 'r-chi-strike': 4, 'r-rupture': 4, 'r-dart': 4,
  'r-endless-shadow': 10, 'r-phantom-counter': 10, 'r-blood-storm': 10, 'r-heart-piercer': 10, 'r-shadow-needle': 10,
};
