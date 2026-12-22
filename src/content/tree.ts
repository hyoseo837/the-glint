// The meta tree's nodes. The trunk, the Warrior and the Rogue are built from docs/design/tree.md; the other four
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

/** A Warrior node: its build has its id (w-1 is only stats). */
const warrior = (id: string, kind: 'minor' | 'major' | 'capstone' | 'oath', parent: string, cost = COST[kind], extra: Partial<TreeNode> = {}) =>
  node(id, kind, parent, cost, { direction: 'Warrior', ...(id !== 'w-1' && { build: id }), ...extra });
/** A major (or a big node) and the minors that hang off it. */
const hub = (id: string, kind: 'major' | 'capstone' | 'oath', parent: string, minors: (string | [string, Modifier[]])[] = [], extra: Partial<TreeNode> = {}) => [
  warrior(id, kind, parent, COST[kind], extra),
  ...minors.map((m) => (typeof m === 'string' ? warrior(m, 'minor', id) : warrior(m[0], 'minor', id, COST.minor, { modifiers: m[1] }))),
];
const defense = (add: number): Modifier => ({ stat: 'defense', add });
const maxHp = (add: number): Modifier => ({ stat: 'maxHp', add });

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
  warrior('w-1', 'minor', 't-4', COST.free, { name: "Wrestler's Build", modifiers: [maxHp(15), { stat: 'critDamage', add: 15 }] }),
  warrior('w-2', 'minor', 'w-1', COST.minor, { modifiers: [defense(10)] }),
  ...['w-3', 'w-4', 'w-5', 'w-6'].map((id) => warrior(id, 'minor', 'w-1')),
  // Axis 1, Hold the Line.
  ...hub('w-stance', 'major', 'w-1', ['w-practised', 'w-steel-muscle', 'w-low-centre', 'w-glare']),
  ...hub('w-iron-skin', 'major', 'w-stance', [['w-stone-body', [defense(20)]], 'w-unbroken', 'w-iron-jaw', ['w-heavy-armour', [maxHp(25)]]], { modifiers: [maxHp(20), defense(20)] }),
  ...hub('w-bulwark', 'major', 'w-iron-skin', ['w-firm-line', 'w-raise-shields', 'w-focused-guard', 'w-unmoving', 'w-hold-gate']),
  ...hub('w-oath-still', 'oath', 'w-bulwark'),
  ...hub('w-gatekeeper', 'capstone', 'w-oath-still'),
  ...hub('w-thorns', 'major', 'w-stance', ['w-sharp-studs', 'w-shock-absorb', 'w-draw-fire', 'w-spiked-wall'], { modifiers: [defense(20)] }),
  ...hub('w-counter-trip', 'major', 'w-thorns', ['w-gap-kick', 'w-off-balance', 'w-ready-guard', 'w-exploit']),
  ...hub('w-reversal', 'capstone', 'w-counter-trip'),
  ...hub('w-grudge', 'major', 'w-thorns', ['w-boiling-blood', 'w-price-pain', 'w-overwhelming', 'w-unyielding']),
  ...hub('w-oath-reckless', 'oath', 'w-grudge'),
  ...hub('w-shockwave-body', 'capstone', 'w-oath-reckless'),
  // Axis 2, Lift and Slam.
  ...hub('w-slam', 'major', 'w-1', ['w-strong-back', 'w-big-throw', 'w-crushing-impact', 'w-repeat-slam']),
  ...hub('w-heavy-slam', 'major', 'w-slam', ['w-footlock', 'w-domino', 'w-takedown', 'w-battle-surge']),
  ...hub('w-aftershock', 'major', 'w-heavy-slam', ['w-spreading', 'w-resonance-tremor', 'w-collapse', 'w-roar']),
  ...hub('w-earthquake', 'capstone', 'w-aftershock'),
  ...hub('w-bone-breaker', 'major', 'w-heavy-slam', ['w-armour-crush', 'w-vital-blow', 'w-bloodlust', 'w-crushing-blow']),
  ...hub('w-execution-slam', 'capstone', 'w-bone-breaker'),
  ...hub('w-plant-feet', 'major', 'w-slam', ['w-mountain', 'w-gather', 'w-unshaken', 'w-heavy-guard']),
  ...hub('w-clinch', 'major', 'w-plant-feet', ['w-bear-hug', 'w-tight-grip', 'w-lever', 'w-brace-against']),
  ...hub('w-oath-open', 'oath', 'w-clinch'),
  ...hub('w-heavenly', 'capstone', 'w-oath-open'),
  // Axis 3, Ram and Charge.
  ...hub('w-ram', 'major', 'w-1', ['w-steel-shoulder', 'w-quick-breath', 'w-reserve', 'w-shockwave']),
  ...hub('w-shatter-rock', 'major', 'w-ram', ['w-accelerated', 'w-shattered', 'w-bank-off', 'w-impact-stun']),
  ...hub('w-breaker-lines', 'major', 'w-shatter-rock', ['w-chasing', 'w-disable', 'w-rubble', 'w-breakthrough']),
  ...hub('w-follow-through', 'major', 'w-breaker-lines'),
  ...hub('w-billiards', 'capstone', 'w-follow-through'),
  ...hub('w-bulldoze', 'major', 'w-ram', ['w-unstoppable-stride', 'w-charge-momentum', 'w-kick-follow', 'w-advance']),
  ...hub('w-vanguard', 'major', 'w-bulldoze', ['w-impact-armour', 'w-line-pressure', 'w-momentum-guard', 'w-crushing-advance']),
  ...hub('w-siege', 'capstone', 'w-vanguard'),
  ...hub('w-frenzied', 'major', 'w-bulldoze', ['w-double-ram', 'w-raging', 'w-bloody-charge', 'w-endless-drive']),
  ...hub('w-oath-charge', 'oath', 'w-frenzied'),
  ...hub('w-bull-charge', 'capstone', 'w-oath-charge'),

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

/** The Warrior nodes that changed or left in its rework (version 8): what they cost. Their points come back. */
export const WARRIOR_COSTS: Record<string, number> = {
  'w-iron-skin': 4, 'w-breathe': 4, 'w-thorns': 4, 'w-counter-trip': 4, 'w-grudge': 4, 'w-heavy-slam': 4,
  'w-aftershock': 4, 'w-bone-breaker': 4, 'w-plant-feet': 4, 'w-last-stand': 4, 'w-shatter-rock': 4, 'w-bulldoze': 4,
  'w-immovable': 10, 'w-reversal': 10, 'w-shockwave-body': 10, 'w-earthquake': 10, 'w-execution-slam': 10,
  'w-one-blow': 10, 'w-boulder-storm': 10, 'w-bull-charge': 10,
};
