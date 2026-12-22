// The meta tree's nodes. The trunk, the Warrior and the Rogue are built from docs/design/tree.md; the other four
// directions are empty until their turn. A node is one line of data. Where it's drawn is in treeLayout.ts. Rules:
// src/logic/tree.ts. What it says (and so its keywords, src/content/keywords.ts) comes from its stats or its build's text.

import { type Character, type TreeNode, makeTree, refundGone } from '../logic/tree.ts';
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

/**
 * The kinds of node in a direction's path (docs/plans/warrior-tree.md), with their stand-in costs: `way` is a minor on
 * the way, `twig` one on a side branch, which ends in a notable.
 */
const STEPS = { free: ['minor', 0], way: ['minor', 1], twig: ['minor', 2], notable: ['notable', 4], major: ['major', 4], oath: ['oath', 0], capstone: ['capstone', 10] } as const;
type Row = [id: string, step: keyof typeof STEPS, parent: string, extra?: Partial<TreeNode>];
const DIRECTION_OF = { w: 'Warrior', r: 'Rogue', a: 'Archer', m: 'Mage', c: 'Cleric' } as const;
/** A direction's nodes, one line each. A node's build has its id (the first node is only stats). */
const path = (letter: keyof typeof DIRECTION_OF, entry: string, rows: Row[]): TreeNode[] =>
  rows.map(([id, step, parent, extra]) => {
    const [kind, cost] = STEPS[step];
    return node(id, kind, parent, cost, { direction: DIRECTION_OF[letter], ...(parent !== entry || step !== 'free' ? { build: id } : {}), ...extra });
  });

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

  // Warrior (docs/plans/warrior-tree.md). Entry:
  ...path('w', 't-4', [
    ['w-1', 'free', 't-4', { name: "Wrestler's Build", modifiers: [maxHp(15), { stat: 'critDamage', add: 15 }] }],
    ['w-2', 'way', 'w-1', { modifiers: [defense(10)] }],
    ['w-4', 'notable', 'w-2'],
    ['w-5', 'way', 'w-1'],
    ['w-3', 'way', 'w-5'],
    ['w-6', 'notable', 'w-3'],
  ]),
  // Axis 1, Hold the Line.
  ...path('w', 't-4', [
    ['w-stance', 'major', 'w-2'],
    ['w-practised', 'way', 'w-stance'],
    ['w-steel-muscle', 'notable', 'w-practised'],
    // Gatekeeper.
    ['w-provoke', 'major', 'w-practised'],
    ['w-firm-line', 'way', 'w-provoke'],
    ['w-raise-shields', 'twig', 'w-firm-line'],
    ['w-unmoving', 'notable', 'w-raise-shields'],
    ['w-iron-skin', 'major', 'w-firm-line', { modifiers: [maxHp(20), defense(20)] }],
    ['w-stone-body', 'way', 'w-iron-skin', { modifiers: [defense(20)] }],
    ['w-heavy-armour', 'twig', 'w-stone-body', { modifiers: [maxHp(25)] }],
    ['w-iron-jaw', 'notable', 'w-heavy-armour'],
    ['w-bulwark', 'major', 'w-stone-body'],
    ['w-hold-gate', 'way', 'w-bulwark'],
    ['w-oath-still', 'oath', 'w-hold-gate'],
    ['w-gatekeeper', 'capstone', 'w-oath-still'],
    // Inner Trip.
    ['w-low-centre', 'way', 'w-stance'],
    ['w-glare', 'notable', 'w-low-centre'],
    ['w-thorns', 'major', 'w-low-centre', { modifiers: [defense(20)] }],
    ['w-shock-absorb', 'way', 'w-thorns'],
    ['w-counter-trip', 'major', 'w-shock-absorb'],
    ['w-ready-guard', 'way', 'w-counter-trip'],
    ['w-off-balance', 'twig', 'w-ready-guard'],
    ['w-exploit', 'notable', 'w-off-balance'],
    ['w-read', 'major', 'w-ready-guard'],
    ['w-gap-kick', 'way', 'w-read'],
    ['w-reversal', 'capstone', 'w-gap-kick'],
    // Echoing Body: short and dear.
    ['w-sharp-studs', 'way', 'w-thorns', { cost: 2 }],
    ['w-grudge', 'major', 'w-sharp-studs'],
    ['w-boiling-blood', 'way', 'w-grudge'],
    ['w-price-pain', 'twig', 'w-boiling-blood'],
    ['w-unyielding', 'notable', 'w-price-pain'],
    ['w-grudge-blow', 'major', 'w-boiling-blood'],
    ['w-overwhelming', 'way', 'w-grudge-blow'],
    ['w-oath-reckless', 'oath', 'w-overwhelming'],
    ['w-shockwave-body', 'capstone', 'w-oath-reckless'],
  ]),
  // Axis 2, Lift and Slam.
  ...path('w', 't-4', [
    ['w-slam', 'major', 'w-5'],
    ['w-strong-back', 'way', 'w-slam'],
    ['w-crushing-impact', 'notable', 'w-strong-back'],
    // Earthquake.
    ['w-hip-toss', 'major', 'w-strong-back'],
    ['w-domino', 'way', 'w-hip-toss', { cost: 2 }],
    ['w-stomp', 'major', 'w-domino'],
    ['w-spreading', 'way', 'w-stomp'],
    ['w-resonance-tremor', 'way', 'w-spreading'],
    ['w-roar', 'notable', 'w-resonance-tremor'],
    ['w-aftershock', 'major', 'w-resonance-tremor'],
    ['w-collapse', 'way', 'w-aftershock'],
    ['w-earthquake', 'capstone', 'w-collapse'],
    // Champion's Guillotine: short and dear.
    ['w-battle-surge', 'way', 'w-hip-toss'],
    ['w-heavy-slam', 'notable', 'w-battle-surge'],
    ['w-bone-breaker', 'major', 'w-battle-surge'],
    ['w-vital-blow', 'way', 'w-bone-breaker', { cost: 2 }],
    ['w-armour-crush', 'twig', 'w-vital-blow'],
    ['w-bloodlust', 'notable', 'w-armour-crush'],
    ['w-finisher', 'major', 'w-vital-blow'],
    ['w-crushing-blow', 'way', 'w-finisher'],
    ['w-execution-slam', 'capstone', 'w-crushing-blow'],
    // Heavenly Throw.
    ['w-big-throw', 'way', 'w-slam'],
    ['w-repeat-slam', 'notable', 'w-big-throw'],
    ['w-shield', 'major', 'w-big-throw'],
    ['w-bear-hug', 'way', 'w-shield'],
    ['w-tight-grip', 'twig', 'w-bear-hug'],
    ['w-lever', 'notable', 'w-tight-grip'],
    ['w-clinch', 'major', 'w-bear-hug'],
    ['w-brace-against', 'way', 'w-clinch'],
    ['w-plant-feet', 'notable', 'w-brace-against'],
    ['w-throw', 'major', 'w-brace-against'],
    ['w-gather', 'way', 'w-throw'],
    ['w-oath-open', 'oath', 'w-gather'],
    ['w-heavenly', 'capstone', 'w-oath-open'],
  ]),
  // Axis 3, Ram and Charge. Grown unevenly on purpose: some stretches are long and cheap, some short and dear.
  ...path('w', 't-4', [
    ['w-charge', 'major', 'w-3'],
    // Billiards: long and gradual.
    ['w-steel-shoulder', 'way', 'w-charge'],
    ['w-ram', 'major', 'w-steel-shoulder'],
    ['w-accelerated', 'way', 'w-ram'],
    ['w-impact-stun', 'notable', 'w-accelerated'],
    ['w-bank-off', 'way', 'w-accelerated'],
    ['w-shatter-rock', 'major', 'w-bank-off'],
    ['w-chasing', 'way', 'w-shatter-rock'],
    ['w-rubble', 'notable', 'w-chasing'],
    ['w-disable', 'way', 'w-chasing'],
    ['w-breaker-lines', 'major', 'w-disable'],
    ['w-breakthrough', 'way', 'w-breaker-lines'],
    ['w-billiards', 'capstone', 'w-breakthrough'],
    // Siege Juggernaut: short and dear.
    ['w-charge-momentum', 'way', 'w-charge', { cost: 2 }],
    ['w-advance', 'notable', 'w-charge-momentum'],
    ['w-bulldoze', 'major', 'w-charge-momentum'],
    ['w-unstoppable-stride', 'way', 'w-bulldoze', { cost: 3 }],
    ['w-trample', 'major', 'w-unstoppable-stride'],
    ['w-impact-armour', 'way', 'w-trample', { cost: 2 }],
    ['w-line-pressure', 'twig', 'w-impact-armour'],
    ['w-vanguard', 'notable', 'w-line-pressure'],
    ['w-hard-stop', 'major', 'w-impact-armour'],
    ['w-crushing-advance', 'way', 'w-hard-stop', { cost: 2 }],
    ['w-siege', 'capstone', 'w-crushing-advance'],
    // Bull Charge.
    ['w-kick-follow', 'way', 'w-bulldoze'],
    ['w-frenzied', 'major', 'w-kick-follow'],
    ['w-raging', 'way', 'w-frenzied'],
    ['w-endless-drive', 'notable', 'w-raging'],
    ['w-bloody-charge', 'way', 'w-raging'],
    ['w-pile-driver', 'major', 'w-bloody-charge'],
    ['w-double-ram', 'way', 'w-pile-driver'],
    ['w-oath-charge', 'oath', 'w-double-ram'],
    ['w-bull-charge', 'capstone', 'w-oath-charge'],
  ]),

  // --- Archer (docs/plans/archer-tree.md): Entry and Hundred-Step Shot ---
  ...path('a', 't-4', [
    ['a-1', 'free', 't-4', { name: 'Keen Sight', build: 'a-1', modifiers: [{ stat: 'critDamage', add: 15 }] }],
    ['a-bow', 'major', 'a-1'],
    ['a-barbed-heads', 'way', 'a-bow'],
    ['a-light-quiver', 'notable', 'a-barbed-heads'],
    ['a-gilded-broadheads', 'way', 'a-bow'],
    ['a-aim-for-the-vitals', 'major', 'a-barbed-heads'],
    // Pierce.
    ['a-true-zero', 'way', 'a-aim-for-the-vitals'],
    ['a-heavy-draw', 'major', 'a-true-zero'],
    ['a-steel-string', 'way', 'a-heavy-draw'],
    ['a-armour-piercer', 'major', 'a-steel-string'],
    ['a-pierced-ankles', 'way', 'a-armour-piercer'],
    ['a-chain-exposure', 'twig', 'a-pierced-ankles'],
    ['a-terrain-breaker', 'notable', 'a-chain-exposure'],
    ['a-shatter-warhead', 'way', 'a-pierced-ankles'],
    ['a-piercing-arrow', 'major', 'a-shatter-warhead'],
    ['a-long-shaft', 'way', 'a-piercing-arrow'],
    ['a-snipers-recoil', 'oath', 'a-long-shaft'],
    ['a-hundred-step-strike', 'capstone', 'a-snipers-recoil'],
    // Ricochet.
    ['a-perfect-draw', 'way', 'a-heavy-draw'],
    ['a-still-sniper', 'twig', 'a-perfect-draw'],
    ['a-shock-warhead', 'notable', 'a-still-sniper'],
    ['a-bank-shot', 'major', 'a-perfect-draw'],
    ['a-ricochet-spin', 'way', 'a-bank-shot'],
    ['a-hidden-line', 'twig', 'a-ricochet-spin'],
    ['a-cornered', 'notable', 'a-hidden-line'],
    ['a-angle-read', 'way', 'a-ricochet-spin'],
    ['a-split-arrow', 'major', 'a-angle-read'],
    ['a-third-head', 'way', 'a-split-arrow'],
    ['a-trick-shot-master', 'capstone', 'a-third-head'],
    // Light Bow.
    ['a-opening-aim', 'way', 'a-aim-for-the-vitals'],
    ['a-focused-breath', 'twig', 'a-opening-aim'],
    ['a-spot-the-vital', 'notable', 'a-focused-breath'],
    ['a-light-bow', 'major', 'a-opening-aim'],
    ['a-quick-pulls', 'way', 'a-light-bow'],
    ['a-weak-spot-flurry', 'twig', 'a-quick-pulls'],
    ['a-light-steps', 'notable', 'a-weak-spot-flurry'],
    ['a-volley-guard', 'way', 'a-quick-pulls'],
    ['a-snap-reload', 'major', 'a-volley-guard'],
    ['a-gap-shot', 'way', 'a-snap-reload'],
    ['a-retrieve-round', 'twig', 'a-gap-shot'],
    ['a-lethal-reload', 'notable', 'a-retrieve-round'],
    ['a-building-intent', 'way', 'a-gap-shot'],
    ['a-arrow-rain', 'major', 'a-building-intent'],
    ['a-heavy-rain', 'way', 'a-arrow-rain'],
    ['a-light-shafts', 'oath', 'a-heavy-rain'],
    ['a-gale-volley', 'capstone', 'a-light-shafts'],
    // --- Short Arrow and Strong Bow ---
    ['a-short-arrow', 'major', 'a-gilded-broadheads'],
    ['a-keen-short-arrow', 'way', 'a-short-arrow'],
    // Strong Bow.
    ['a-blunt-head', 'major', 'a-keen-short-arrow'],
    ['a-impact-arrow', 'way', 'a-blunt-head'],
    ['a-counterweight', 'twig', 'a-impact-arrow'],
    ['a-splinters', 'notable', 'a-counterweight'],
    ['a-off-balance', 'way', 'a-impact-arrow'],
    ['a-pinning-shot', 'major', 'a-off-balance'],
    ['a-crush-arrow', 'way', 'a-pinning-shot'],
    ['a-tactical-distance', 'twig', 'a-crush-arrow'],
    ['a-nailed', 'notable', 'a-tactical-distance'],
    ['a-wall-breaker', 'way', 'a-crush-arrow'],
    ['a-rope-arrow', 'major', 'a-wall-breaker'],
    ['a-strong-rope', 'way', 'a-rope-arrow'],
    ['a-armour-breaker-bow', 'capstone', 'a-strong-rope'],
    // Feather Recall.
    ['a-barrel-boost', 'way', 'a-short-arrow'],
    ['a-quick-exit', 'twig', 'a-barrel-boost'],
    ['a-ambush-arrow', 'notable', 'a-quick-exit'],
    ['a-barbed-arrow', 'major', 'a-barrel-boost'],
    ['a-deep-barbs', 'way', 'a-barbed-arrow'],
    ['a-reckless-archer', 'oath', 'a-deep-barbs', { modifiers: [{ stat: 'maxHp', add: -15 }] }],
    ['a-feather-recall', 'major', 'a-reckless-archer'],
    ['a-sharp-extraction', 'way', 'a-feather-recall'],
    ['a-lingering-barb', 'twig', 'a-sharp-extraction'],
    ['a-recall-leap', 'notable', 'a-lingering-barb'],
    ['a-blood-shield', 'way', 'a-sharp-extraction'],
    ['a-bloody-quiver', 'capstone', 'a-blood-shield'],
    // Pin Cushion.
    ['a-painful-steps', 'way', 'a-barbed-arrow'],
    ['a-bleeding-barbs', 'twig', 'a-painful-steps'],
    ['a-expose', 'notable', 'a-bleeding-barbs'],
    ['a-lead-shaft', 'major', 'a-painful-steps'],
    ['a-heavy-steps', 'way', 'a-lead-shaft'],
    ['a-heavy-barbs', 'twig', 'a-heavy-steps'],
    ['a-splinter-spread', 'notable', 'a-heavy-barbs'],
    ['a-overload', 'way', 'a-heavy-steps'],
    ['a-pin-cushion', 'capstone', 'a-overload'],
    // --- Hunting Ground ---
    ['a-weakness-sight', 'way', 'a-gilded-broadheads'],
    ['a-wind-reader', 'notable', 'a-weakness-sight'],
    ['a-snare-leap', 'major', 'a-weakness-sight'],
    ['a-flexible-landing', 'way', 'a-snare-leap'],
    ['a-overwatch', 'major', 'a-flexible-landing'],
    ['a-precise-watch', 'way', 'a-overwatch'],
    ['a-watchful', 'twig', 'a-precise-watch'],
    ['a-weak-point-watch', 'notable', 'a-watchful'],
    ['a-stopping-shot', 'way', 'a-precise-watch'],
    ['a-ambush-sights', 'major', 'a-stopping-shot'],
    ['a-concealment', 'way', 'a-ambush-sights'],
    ['a-camouflage', 'twig', 'a-concealment'],
    ['a-opening-shot', 'notable', 'a-camouflage'],
    ['a-blind-spot', 'way', 'a-concealment'],
    ['a-fixed-position', 'oath', 'a-blind-spot'],
    ['a-shadow-ambush', 'capstone', 'a-fixed-position'],
    ['a-emergency-dodge', 'way', 'a-snare-leap'],
    ['a-double-snare', 'twig', 'a-emergency-dodge'],
    ['a-leaping-shot', 'notable', 'a-double-snare'],
    ['a-net-snare', 'major', 'a-emergency-dodge'],
    ['a-tough-net', 'way', 'a-net-snare'],
    ['a-prey-spotted', 'twig', 'a-tough-net'],
    ['a-reuse-snare', 'notable', 'a-prey-spotted'],
    ['a-driving-snare', 'major', 'a-tough-net'],
    ['a-funnel', 'way', 'a-driving-snare'],
    ['a-rusty-teeth', 'twig', 'a-funnel'],
    ['a-spare-snares', 'notable', 'a-rusty-teeth'],
    ['a-chain-snares', 'way', 'a-funnel'],
    ['a-bait', 'major', 'a-chain-snares'],
    ['a-fresh-bait', 'way', 'a-bait'],
    ['a-kill-zone', 'capstone', 'a-fresh-bait'],
    ['a-entangle', 'way', 'a-net-snare'],
    ['a-wind-step', 'major', 'a-entangle'],
    ['a-circling-shot', 'way', 'a-wind-step'],
    ['a-gale-steps', 'twig', 'a-circling-shot'],
    ['a-pursuit-shot', 'notable', 'a-gale-steps'],
    ['a-winds-blessing', 'way', 'a-circling-shot'],
    ['a-parting-shot', 'major', 'a-winds-blessing'],
    ['a-light-landing', 'way', 'a-parting-shot'],
    ['a-light-armour', 'oath', 'a-light-landing'],
    ['a-elusive-hunter', 'capstone', 'a-light-armour'],
  ]),
  // --- Mage (docs/plans/mage-tree.md) ---
  ...path('m', 't-4', [
    ['m-1', 'free', 't-4', { modifiers: [{ stat: 'maxMana', add: 2 }], build: 'm-1' }],
    ['m-elemental-affinity', 'way', 'm-1'],
    ['m-mana-flow', 'notable', 'm-elemental-affinity'],
    ['m-gilded-catalyst', 'way', 'm-1'],
    ['m-five-element-talisman', 'major', 'm-elemental-affinity'],
    ['m-double-carve', 'way', 'm-five-element-talisman'],
    ['m-quick-script', 'twig', 'm-double-carve'],
    ['m-drawing-seal', 'notable', 'm-quick-script'],
    ['m-fire-seal', 'major', 'm-double-carve'],
    ['m-fierce-flame', 'way', 'm-fire-seal'],
    ['m-backfire', 'twig', 'm-fierce-flame'],
    ['m-heat-wall', 'notable', 'm-backfire'],
    ['m-chain-blast', 'major', 'm-fierce-flame'],
    ['m-residual-mana', 'way', 'm-chain-blast'],
    ['m-blast-pressure', 'twig', 'm-residual-mana'],
    ['m-remote-trigger', 'notable', 'm-blast-pressure'],
    ['m-armour-melt', 'way', 'm-residual-mana'],
    ['m-drawing-wind', 'major', 'm-armour-melt'],
    ['m-gust', 'way', 'm-drawing-wind'],
    ['m-great-mana-drain', 'oath', 'm-gust'],
    ['m-samadhi-fire', 'capstone', 'm-great-mana-drain'],
    ['m-ember-keep', 'way', 'm-fire-seal'],
    ['m-spreading-flame', 'major', 'm-ember-keep'],
    ['m-fanned-flames', 'way', 'm-spreading-flame'],
    ['m-scorched-armour', 'twig', 'm-fanned-flames'],
    ['m-flare', 'notable', 'm-scorched-armour'],
    ['m-painful-fire', 'way', 'm-fanned-flames'],
    ['m-fireball', 'major', 'm-painful-fire'],
    ['m-dry-tinder', 'way', 'm-fireball'],
    ['m-wildfire', 'capstone', 'm-dry-tinder'],
    ['m-lasting-seal', 'way', 'm-five-element-talisman'],
    ['m-frost-seal', 'major', 'm-lasting-seal'],
    ['m-permafrost', 'way', 'm-frost-seal'],
    ['m-frostbite', 'twig', 'm-permafrost'],
    ['m-frost-armour', 'notable', 'm-frostbite'],
    ['m-cold-spread', 'way', 'm-permafrost'],
    ['m-shatter', 'major', 'm-cold-spread'],
    ['m-ice-spike', 'way', 'm-shatter'],
    ['m-cold-return', 'twig', 'm-ice-spike'],
    ['m-brittle', 'notable', 'm-cold-return'],
    ['m-frozen-shards', 'way', 'm-ice-spike'],
    ['m-frost-nova', 'major', 'm-frozen-shards'],
    ['m-cold-air', 'way', 'm-frost-nova'],
    ['m-endless-snowfield', 'capstone', 'm-cold-air'],
    // Time and the Forbidden.
    ['m-arcane-focus', 'way', 'm-gilded-catalyst'],
    ['m-yin-and-yang', 'notable', 'm-arcane-focus'],
    ['m-fleeting-moment', 'major', 'm-arcane-focus'],
    ['m-quickened-mind', 'way', 'm-fleeting-moment'],
    ['m-borrowed-time', 'major', 'm-quickened-mind'],
    ['m-free-loan', 'way', 'm-borrowed-time'],
    ['m-debt-forgiven', 'twig', 'm-free-loan'],
    ['m-hasty-mana', 'notable', 'm-debt-forgiven'],
    ['m-prepaid-guard', 'way', 'm-free-loan'],
    ['m-clockwork-tuning', 'major', 'm-prepaid-guard'],
    ['m-repeating-hand', 'way', 'm-clockwork-tuning'],
    ['m-stored-time', 'twig', 'm-repeating-hand'],
    ['m-clockwork-haste', 'notable', 'm-stored-time'],
    ['m-fine-gears', 'way', 'm-repeating-hand'],
    ['m-echo', 'major', 'm-fine-gears'],
    ['m-clear-echo', 'way', 'm-echo'],
    ['m-clockwork-sage', 'capstone', 'm-clear-echo'],
    ['m-saved-time', 'way', 'm-fleeting-moment'],
    ['m-time-ripple', 'twig', 'm-saved-time'],
    ['m-rift', 'notable', 'm-time-ripple'],
    ['m-forbidden-chant', 'major', 'm-saved-time'],
    ['m-abyssal-mana', 'way', 'm-forbidden-chant', { modifiers: [{ stat: 'maxMana', add: 1 }] }],
    ['m-price-of-blood', 'oath', 'm-abyssal-mana', { modifiers: [{ stat: 'maxHp', add: -15 }] }],
    ['m-blood-chant', 'major', 'm-price-of-blood'],
    ['m-blood-shield', 'way', 'm-blood-chant'],
    ['m-pain-to-power', 'twig', 'm-blood-shield'],
    ['m-life-extraction', 'notable', 'm-pain-to-power'],
    ['m-cursed-blood', 'way', 'm-blood-shield'],
    ['m-blood-spear', 'major', 'm-cursed-blood'],
    ['m-thirst', 'way', 'm-blood-spear'],
    ['m-blood-frenzy', 'capstone', 'm-thirst'],
    ['m-condense', 'way', 'm-forbidden-chant'],
    ['m-overload-seal', 'twig', 'm-condense'],
    ['m-forbidden-recoil', 'notable', 'm-overload-seal'],
    ['m-empty-vessel', 'oath', 'm-condense'],
    ['m-crimson-surge', 'major', 'm-empty-vessel'],
    ['m-mana-release', 'way', 'm-crimson-surge'],
    ['m-quick-recharge', 'twig', 'm-mana-release'],
    ['m-last-spark', 'notable', 'm-quick-recharge'],
    ['m-drained-armour', 'way', 'm-mana-release'],
    ['m-mana-surge', 'major', 'm-drained-armour'],
    ['m-deep-well', 'way', 'm-mana-surge'],
    ['m-mana-backlash', 'capstone', 'm-deep-well'],
    // Mirrors and Spell Blade.
    ['m-water-mirror', 'major', 'm-gilded-catalyst'],
    ['m-clear-mirror', 'way', 'm-water-mirror'],
    ['m-refraction', 'major', 'm-clear-mirror'],
    ['m-dazzling-flash', 'way', 'm-refraction'],
    ['m-piercing-reflection', 'twig', 'm-dazzling-flash'],
    ['m-wide-refraction', 'notable', 'm-piercing-reflection'],
    ['m-refracted-power', 'way', 'm-dazzling-flash'],
    ['m-mirror-image', 'major', 'm-refracted-power'],
    ['m-phantom-step', 'way', 'm-mirror-image'],
    ['m-shard-burst', 'twig', 'm-phantom-step'],
    ['m-mirror-copy', 'notable', 'm-shard-burst'],
    ['m-water-skin', 'way', 'm-phantom-step'],
    ['m-light-ray', 'major', 'm-water-skin'],
    ['m-prism', 'way', 'm-light-ray'],
    ['m-glass-body', 'oath', 'm-prism', { modifiers: [{ stat: 'maxHp', add: -20 }] }],
    ['m-kaleidoscope', 'capstone', 'm-glass-body'],
    ['m-mirror-wall', 'way', 'm-water-mirror'],
    ['m-double-reflection', 'twig', 'm-mirror-wall'],
    ['m-taunting-gleam', 'notable', 'm-double-reflection'],
    ['m-rune-blade', 'major', 'm-mirror-wall'],
    ['m-keen-blade', 'way', 'm-rune-blade'],
    ['m-erode', 'twig', 'm-keen-blade'],
    ['m-spell-guard', 'notable', 'm-erode'],
    ['m-yin-yang-strike', 'major', 'm-keen-blade'],
    ['m-seal-fencing', 'way', 'm-yin-yang-strike'],
    ['m-yin-yang-guard', 'twig', 'm-seal-fencing'],
    ['m-charged-strike', 'notable', 'm-yin-yang-guard'],
    ['m-taiji-cycle', 'way', 'm-seal-fencing'],
    ['m-flying-slash', 'major', 'm-taiji-cycle'],
    ['m-keen-arc', 'way', 'm-flying-slash'],
    ['m-demon-slaying-sword', 'capstone', 'm-keen-arc'],
    ['m-arcane-edge', 'way', 'm-rune-blade'],
    ['m-phase-swap', 'major', 'm-arcane-edge'],
    ['m-long-swap', 'way', 'm-phase-swap'],
    ['m-ambush-swap', 'twig', 'm-long-swap'],
    ['m-rift-mark', 'notable', 'm-ambush-swap'],
    ['m-phase-guard', 'way', 'm-long-swap'],
    ['m-banish', 'major', 'm-phase-guard'],
    ['m-dizzy-landing', 'way', 'm-banish'],
    ['m-space-weaver', 'capstone', 'm-dizzy-landing'],
  ]),
  // Rogue. Entry: Light Feet, the side minors, and the two axes built (Smoke comes in the second rework).
  ...path('c', 't-4', [
    ['c-1', 'free', 't-4', { build: 'c-1', modifiers: [maxHp(15), { stat: 'healingBonus', add: 15 }] }],
    ['c-ascetic-endurance', 'way', 'c-1'],
    ['c-merciful-touch', 'notable', 'c-ascetic-endurance', { modifiers: [{ stat: 'critDamage', add: 15 }] }],
    ['c-sacred-weight', 'way', 'c-1'],
    // Karma and Penance.
    ['c-blessing-and-brand', 'major', 'c-sacred-weight'],
    ['c-holy-brand', 'way', 'c-blessing-and-brand'],
    ['c-penance-brand', 'major', 'c-holy-brand'],
    ['c-silent-practice', 'way', 'c-penance-brand'],
    ['c-resonance-of-pain', 'major', 'c-silent-practice'],
    ['c-wider-pain', 'way', 'c-resonance-of-pain'],
    ['c-iron-spirit', 'twig', 'c-wider-pain'],
    ['c-contagious-pain', 'notable', 'c-iron-spirit'],
    ['c-holy-penance', 'way', 'c-wider-pain'],
    ['c-cursed-touch', 'major', 'c-holy-penance'],
    ['c-heavy-curse', 'way', 'c-cursed-touch'],
    ['c-refuse-healing', 'oath', 'c-heavy-curse'],
    ['c-vessel-of-calamity', 'capstone', 'c-refuse-healing'],
    ['c-ascetic-vigour', 'way', 'c-penance-brand'],
    ['c-painful-power', 'twig', 'c-ascetic-vigour'],
    ['c-flagellation', 'notable', 'c-painful-power'],
    ['c-karma-ledger', 'major', 'c-ascetic-vigour'],
    ['c-heavy-karma', 'way', 'c-karma-ledger'],
    ['c-quick-atonement', 'twig', 'c-heavy-karma'],
    ['c-karma-shield', 'notable', 'c-quick-atonement'],
    ['c-weight-of-sin', 'way', 'c-heavy-karma'],
    ['c-bitter-lash', 'major', 'c-weight-of-sin'],
    ['c-sting', 'way', 'c-bitter-lash'],
    ['c-open-atonement', 'oath', 'c-sting'],
    ['c-karma-release', 'capstone', 'c-open-atonement'],
    ['c-warm-guard', 'way', 'c-blessing-and-brand'],
    ['c-double-brand', 'twig', 'c-warm-guard'],
    ['c-afterglow', 'notable', 'c-double-brand'],
    ['c-vow-of-protection', 'major', 'c-warm-guard'],
    ['c-comradeship', 'way', 'c-vow-of-protection'],
    ['c-devoted-guard', 'twig', 'c-comradeship'],
    ['c-shared-strike', 'notable', 'c-devoted-guard'],
    ['c-bond-wall', 'way', 'c-comradeship'],
    ['c-guiding-light', 'major', 'c-bond-wall'],
    ['c-holy-wind', 'way', 'c-guiding-light'],
    ['c-shining-charge', 'twig', 'c-holy-wind'],
    ['c-radiant-shield', 'notable', 'c-shining-charge'],
    ['c-light-of-judgement', 'way', 'c-holy-wind'],
    ['c-radiant-beam', 'major', 'c-light-of-judgement'],
    ['c-bright-path', 'way', 'c-radiant-beam'],
    ['c-high-priests-mandate', 'capstone', 'c-bright-path'],
    // Smite.
    ['c-alms-of-grace', 'way', 'c-sacred-weight'],
    ['c-firm-faith', 'notable', 'c-alms-of-grace'],
    ['c-smite', 'major', 'c-alms-of-grace'],
    ['c-holy-strike', 'way', 'c-smite'],
    ['c-divine-punishment', 'twig', 'c-holy-strike'],
    ['c-faithful-flurry', 'notable', 'c-divine-punishment'],
    ['c-consecrated-mace', 'major', 'c-holy-strike'],
    ['c-holy-armour', 'way', 'c-consecrated-mace', { modifiers: [maxHp(25), defense(10)] }],
    ['c-holy-shockwave', 'twig', 'c-holy-armour'],
    ['c-healing-tremor', 'notable', 'c-holy-shockwave'],
    ['c-weight-of-life', 'way', 'c-holy-armour'],
    ['c-merciful-beating', 'major', 'c-weight-of-life'],
    ['c-harsh-lesson', 'way', 'c-merciful-beating'],
    ['c-saving-hand', 'twig', 'c-harsh-lesson'],
    ['c-penitent-blow', 'notable', 'c-saving-hand'],
    ['c-disabling-blow', 'way', 'c-harsh-lesson'],
    ['c-holy-leap', 'major', 'c-disabling-blow'],
    ['c-heavy-fall', 'way', 'c-holy-leap'],
    ['c-saints-hammer', 'capstone', 'c-heavy-fall'],
    ['c-breaking-smite', 'way', 'c-smite'],
    ['c-shield-bash', 'major', 'c-breaking-smite'],
    ['c-heavy-shield', 'way', 'c-shield-bash'],
    ['c-shield-shove', 'twig', 'c-heavy-shield'],
    ['c-shield-counter', 'notable', 'c-shield-shove'],
    ['c-bastion', 'major', 'c-heavy-shield'],
    ['c-solid-blow', 'way', 'c-bastion'],
    ['c-hold-formation', 'twig', 'c-solid-blow'],
    ['c-fortify', 'notable', 'c-hold-formation'],
    ['c-guard-focus', 'way', 'c-solid-blow'],
    ['c-shield-wall', 'major', 'c-guard-focus'],
    ['c-thick-plate', 'way', 'c-shield-wall'],
    ['c-heavy-plate', 'oath', 'c-thick-plate'],
    ['c-unbreakable-judge', 'capstone', 'c-heavy-plate'],
    ['c-keep-the-wall', 'way', 'c-shield-bash'],
    ['c-desperate-strength', 'major', 'c-keep-the-wall'],
    ['c-berserker-rage', 'way', 'c-desperate-strength'],
    ['c-last-stand', 'twig', 'c-berserker-rage'],
    ['c-deaths-door', 'notable', 'c-last-stand'],
    ['c-blood-joy', 'way', 'c-berserker-rage'],
    ['c-reckless-vow', 'major', 'c-blood-joy'],
    ['c-no-regrets', 'way', 'c-reckless-vow'],
    ['c-blood-oath', 'oath', 'c-no-regrets'],
    ['c-mad-martyr', 'capstone', 'c-blood-oath'],
    // Healing Turned Around.
    ['c-battle-heal', 'major', 'c-ascetic-endurance'],
    ['c-swift-prayer', 'way', 'c-battle-heal'],
    ['c-lingering-vigour', 'twig', 'c-swift-prayer'],
    ['c-cleansing-touch', 'notable', 'c-lingering-vigour'],
    ['c-healing-wave', 'major', 'c-swift-prayer'],
    ['c-holy-impact', 'way', 'c-healing-wave'],
    ['c-holy-ring', 'twig', 'c-holy-impact'],
    ['c-wide-wave', 'notable', 'c-holy-ring'],
    ['c-dazzling-wave', 'way', 'c-holy-impact'],
    ['c-overflowing-life', 'major', 'c-dazzling-wave'],
    ['c-spring-of-grace', 'way', 'c-overflowing-life'],
    ['c-grace-burst', 'twig', 'c-spring-of-grace'],
    ['c-holy-shield', 'notable', 'c-grace-burst'],
    ['c-blessed-surplus', 'way', 'c-spring-of-grace'],
    ['c-holy-burst', 'major', 'c-blessed-surplus'],
    ['c-afterglow-prayer', 'way', 'c-holy-burst'],
    ['c-vow-of-peace', 'oath', 'c-afterglow-prayer'],
    ['c-life-overload', 'capstone', 'c-vow-of-peace'],
    ['c-healing-momentum', 'way', 'c-battle-heal'],
    ['c-pain-deferred', 'major', 'c-healing-momentum'],
    ['c-endure', 'way', 'c-pain-deferred'],
    ['c-chalice-of-endurance', 'major', 'c-endure'],
    ['c-chalice-blessing', 'way', 'c-chalice-of-endurance'],
    ['c-focused-pain', 'twig', 'c-chalice-blessing'],
    ['c-cycle-prayer', 'notable', 'c-focused-pain'],
    ['c-blood-and-tears', 'way', 'c-chalice-blessing'],
    ['c-offering', 'major', 'c-blood-and-tears'],
    ['c-willing-heart', 'way', 'c-offering'],
    ['c-soul-link', 'capstone', 'c-willing-heart'],
    ['c-patient-strike', 'way', 'c-pain-deferred'],
    ['c-purge-pain', 'twig', 'c-patient-strike'],
    ['c-pain-shield', 'notable', 'c-purge-pain'],
    ['c-radiance-of-grace', 'major', 'c-patient-strike'],
    ['c-keep-grace', 'way', 'c-radiance-of-grace'],
    ['c-halo', 'twig', 'c-keep-grace'],
    ['c-holy-steps', 'notable', 'c-halo'],
    ['c-armour-of-light', 'way', 'c-keep-grace'],
    ['c-consecrate', 'major', 'c-armour-of-light'],
    ['c-wide-circle', 'way', 'c-consecrate'],
    ['c-sanctuary', 'capstone', 'c-wide-circle'],
  ]),
  ...path('r', 't-4', [
    ['r-1', 'free', 't-4', { name: 'Light Feet', build: 'r-1', modifiers: [{ stat: 'backAttack', add: 15 }, { stat: 'critDamage', add: 15 }] }],
    ['r-3', 'way', 'r-1'],
    ['r-2', 'notable', 'r-3'],
    ['r-4', 'way', 'r-1'],
    ['r-powder', 'way', 'r-4', { modifiers: [{ stat: 'maxHp', add: 10 }] }],
    ['r-6', 'notable', 'r-powder'],
    ['r-5', 'way', 'r-4'],
  ]),
  // Axis 1, Shadows.
  ...path('r', 't-4', [
    ['r-dash', 'major', 'r-3'],
    // Endless Shadow.
    ['r-swift-step', 'way', 'r-dash'],
    ['r-feint', 'notable', 'r-swift-step'],
    ['r-snap', 'major', 'r-swift-step'],
    ['r-flash-chain', 'way', 'r-snap'],
    ['r-cutting-arc', 'twig', 'r-flash-chain'],
    ['r-harvest', 'notable', 'r-cutting-arc'],
    ['r-pierce', 'major', 'r-flash-chain'],
    ['r-wind-cut', 'way', 'r-pierce'],
    ['r-sprint', 'major', 'r-wind-cut'],
    ['r-thrust', 'way', 'r-sprint'],
    ['r-deadly-exit', 'notable', 'r-thrust'],
    ['r-pact', 'oath', 'r-thrust'],
    ['r-endless', 'capstone', 'r-pact'],
    // Phantom Counter.
    ['r-shadow-wall', 'way', 'r-dash'],
    ['r-backstab-flow', 'notable', 'r-shadow-wall', { modifiers: [{ stat: 'backAttack', add: 25 }] }],
    ['r-mirage', 'major', 'r-shadow-wall'],
    ['r-lingering', 'way', 'r-mirage'],
    ['r-decoy', 'major', 'r-lingering'],
    ['r-double', 'way', 'r-decoy'],
    ['r-taunt', 'twig', 'r-double'],
    ['r-decoy-burst', 'notable', 'r-taunt'],
    ['r-swap', 'major', 'r-double'],
    ['r-quick-reset', 'way', 'r-swap'],
    ['r-counter', 'capstone', 'r-quick-reset'],
    // Master Thief.
    ['r-keen', 'way', 'r-mirage'],
    ['r-pickpocket', 'major', 'r-keen'],
    ['r-fingers', 'way', 'r-pickpocket'],
    ['r-fence', 'twig', 'r-fingers'],
    ['r-heavy-loot', 'notable', 'r-fence'],
    ['r-second-hand', 'major', 'r-fingers'],
    ['r-long-arm', 'way', 'r-second-hand'],
    ['r-thief', 'capstone', 'r-long-arm'],
  ]),
  // Axis 2, Smoke.
  ...path('r', 't-4', [
    ['r-smoke', 'major', 'r-powder'],
    ['r-opening', 'way', 'r-smoke'],
    ['r-thick', 'notable', 'r-opening'],
    // Fog of Betrayal.
    ['r-mist', 'major', 'r-opening'],
    ['r-distrust', 'way', 'r-mist'],
    ['r-whisper', 'major', 'r-distrust'],
    ['r-contagion', 'way', 'r-whisper'],
    ['r-incite-blood', 'twig', 'r-contagion'],
    ['r-misfire', 'notable', 'r-incite-blood'],
    ['r-incite', 'major', 'r-contagion'],
    ['r-bystander', 'way', 'r-incite'],
    ['r-betrayal', 'capstone', 'r-bystander'],
    // Choking Cloud.
    ['r-concentrate', 'way', 'r-mist'],
    ['r-venom', 'major', 'r-concentrate'],
    ['r-choke', 'way', 'r-venom'],
    ['r-erosion', 'twig', 'r-choke'],
    ['r-aftermath', 'notable', 'r-erosion'],
    ['r-ignite', 'major', 'r-choke'],
    ['r-embers', 'way', 'r-ignite'],
    ['r-choking', 'capstone', 'r-embers'],
    // Unseen.
    ['r-footprints', 'way', 'r-smoke'],
    ['r-smoke-rest', 'notable', 'r-footprints'],
    ['r-veil', 'major', 'r-footprints'],
    ['r-ambush-step', 'way', 'r-veil'],
    ['r-vanish', 'major', 'r-ambush-step'],
    ['r-patience', 'way', 'r-vanish'],
    ['r-quiet', 'twig', 'r-patience'],
    ['r-mark-prey', 'notable', 'r-quiet'],
    ['r-assassinate', 'major', 'r-patience'],
    ['r-fangs', 'way', 'r-assassinate'],
    ['r-exposed', 'oath', 'r-fangs'],
    ['r-unseen', 'capstone', 'r-exposed'],
    // Gilded Trickster.
    ['r-lucky', 'way', 'r-veil'],
    ['r-coin', 'major', 'r-lucky'],
    ['r-gold-shield', 'way', 'r-coin'],
    ['r-bribe', 'twig', 'r-gold-shield'],
    ['r-high-roller', 'notable', 'r-bribe'],
    ['r-ricochet', 'major', 'r-gold-shield'],
    ['r-called', 'way', 'r-ricochet'],
    ['r-trickster', 'capstone', 'r-called'],
  ]),
  // Axis 3, Blood: thin and winding, splitting often.
  ...path('r', 't-4', [
    ['r-flurry', 'major', 'r-5'],
    // Blood Storm.
    ['r-cuts', 'way', 'r-flurry'],
    ['r-gale', 'notable', 'r-cuts'],
    ['r-serrated', 'major', 'r-cuts'],
    ['r-bleed-edge', 'way', 'r-serrated'],
    ['r-trail', 'twig', 'r-bleed-edge'],
    ['r-overbleed', 'notable', 'r-trail'],
    ['r-rupture', 'major', 'r-bleed-edge'],
    ['r-clot', 'way', 'r-rupture'],
    ['r-flow', 'major', 'r-clot'],
    ['r-adrenaline', 'way', 'r-flow'],
    ['r-battle-rhythm', 'notable', 'r-adrenaline'],
    ['r-seal', 'oath', 'r-adrenaline'],
    ['r-storm', 'capstone', 'r-seal'],
    // Burst Vein.
    ['r-gap', 'way', 'r-flurry'],
    ['r-rhythm', 'notable', 'r-gap'],
    ['r-sidestep', 'major', 'r-gap'],
    ['r-do-or-die', 'way', 'r-sidestep'],
    ['r-vital', 'major', 'r-do-or-die'],
    ['r-resonance', 'way', 'r-vital'],
    ['r-backflow', 'twig', 'r-resonance'],
    ['r-meridian', 'notable', 'r-backflow'],
    ['r-pressure', 'major', 'r-resonance'],
    ['r-chain-wound', 'way', 'r-pressure'],
    ['r-selfharm', 'oath', 'r-chain-wound'],
    ['r-burst', 'capstone', 'r-selfharm'],
    // Shadow Needle.
    ['r-poisoned', 'way', 'r-sidestep'],
    ['r-knife', 'major', 'r-poisoned'],
    ['r-extra-knife', 'way', 'r-knife'],
    ['r-retrieve', 'twig', 'r-extra-knife'],
    ['r-vital-knife', 'notable', 'r-retrieve'],
    ['r-blink', 'major', 'r-extra-knife'],
    ['r-landing', 'way', 'r-blink'],
    ['r-needle', 'capstone', 'r-landing'],
  ]),
];

export const TREE = makeTree(NODES);

/** The finished builds, for the ?dev buttons: each capstone and the skills it brings. */
export const DEV_BUILDS: { capstone: string; loadout: string[]; attack?: string; also?: string[] }[] = [
  { capstone: 'r-endless', loadout: ['r-dash', 'r-snap'] },
  { capstone: 'r-counter', loadout: ['r-decoy', 'r-dash'] },
  { capstone: 'r-thief', loadout: ['r-pickpocket', 'r-dash'] },
  { capstone: 'a-hundred-step-strike', attack: 'a-bow', loadout: ['a-heavy-draw', 'a-piercing-arrow'] },
  { capstone: 'a-trick-shot-master', attack: 'a-bow', loadout: ['a-bank-shot', 'a-split-arrow', 'a-heavy-draw'] },
  { capstone: 'a-gale-volley', attack: 'a-bow', loadout: ['a-snap-reload', 'a-arrow-rain'] },
  { capstone: 'a-armour-breaker-bow', attack: 'a-bow', loadout: ['a-short-arrow', 'a-pinning-shot', 'a-rope-arrow'] },
  { capstone: 'a-bloody-quiver', attack: 'a-bow', loadout: ['a-short-arrow', 'a-feather-recall'] },
  { capstone: 'a-pin-cushion', attack: 'a-bow', loadout: ['a-short-arrow', 'a-lead-shaft'] },
  { capstone: 'a-shadow-ambush', attack: 'a-bow', loadout: ['a-snare-leap', 'a-overwatch'] },
  { capstone: 'a-kill-zone', attack: 'a-bow', loadout: ['a-snare-leap', 'a-bait'] },
  { capstone: 'a-elusive-hunter', attack: 'a-bow', loadout: ['a-snare-leap', 'a-parting-shot'] },
  { capstone: 'm-samadhi-fire', loadout: ['m-five-element-talisman', 'm-chain-blast', 'm-drawing-wind'] },
  { capstone: 'm-wildfire', loadout: ['m-five-element-talisman', 'm-spreading-flame', 'm-fireball'] },
  { capstone: 'm-endless-snowfield', loadout: ['m-five-element-talisman', 'm-shatter', 'm-frost-nova'] },
  { capstone: 'm-kaleidoscope', loadout: ['m-water-mirror', 'm-light-ray'] },
  { capstone: 'm-demon-slaying-sword', loadout: ['m-water-mirror', 'm-yin-yang-strike', 'm-flying-slash'] },
  { capstone: 'm-space-weaver', loadout: ['m-water-mirror', 'm-phase-swap', 'm-banish'] },
  { capstone: 'm-clockwork-sage', loadout: ['m-fleeting-moment', 'm-echo'] },
  { capstone: 'm-blood-frenzy', loadout: ['m-fleeting-moment', 'm-forbidden-chant', 'm-blood-spear'] },
  { capstone: 'm-mana-backlash', loadout: ['m-fleeting-moment', 'm-forbidden-chant', 'm-mana-surge'] },
  { capstone: 'c-life-overload', loadout: ['c-battle-heal', 'c-holy-burst'] },
  { capstone: 'c-soul-link', loadout: ['c-battle-heal', 'c-offering'] },
  { capstone: 'c-sanctuary', loadout: ['c-battle-heal', 'c-consecrate'] },
  { capstone: 'c-vessel-of-calamity', loadout: ['c-blessing-and-brand', 'c-penance-brand', 'c-cursed-touch'] },
  { capstone: 'c-karma-release', loadout: ['c-blessing-and-brand', 'c-penance-brand', 'c-bitter-lash'] },
  { capstone: 'c-high-priests-mandate', loadout: ['c-blessing-and-brand', 'c-radiant-beam'] },
  { capstone: 'c-saints-hammer', loadout: ['c-smite', 'c-holy-leap'] },
  { capstone: 'c-unbreakable-judge', loadout: ['c-smite', 'c-shield-bash', 'c-shield-wall'] },
  { capstone: 'c-mad-martyr', loadout: ['c-smite', 'c-shield-bash', 'c-reckless-vow'] },
  { capstone: 'r-betrayal', loadout: ['r-smoke', 'r-whisper'] },
  { capstone: 'r-choking', loadout: ['r-smoke', 'r-venom', 'r-ignite'] },
  { capstone: 'r-unseen', loadout: ['r-smoke', 'r-vanish', 'r-assassinate'] },
  { capstone: 'r-trickster', loadout: ['r-smoke', 'r-coin'] },
  { capstone: 'r-storm', loadout: ['r-rupture'], attack: 'r-flurry' },
  { capstone: 'r-burst', loadout: ['r-pressure', 'r-knife', 'r-sidestep'], attack: 'r-flurry', also: ['r-poisoned', 'r-knife'] },
  { capstone: 'r-needle', loadout: ['r-knife', 'r-blink', 'r-sidestep'], attack: 'r-flurry' },
  { capstone: 'w-gatekeeper', loadout: ['w-stance', 'w-provoke'] },
  { capstone: 'w-reversal', loadout: ['w-counter-trip', 'w-stance'] },
  { capstone: 'w-shockwave-body', loadout: ['w-grudge-blow', 'w-stance'] },
  { capstone: 'w-earthquake', loadout: ['w-stomp', 'w-aftershock', 'w-hip-toss'], attack: 'w-slam' },
  { capstone: 'w-execution-slam', loadout: ['w-finisher', 'w-hip-toss'], attack: 'w-slam' },
  { capstone: 'w-heavenly', loadout: ['w-shield', 'w-throw'], attack: 'w-slam' },
  { capstone: 'w-billiards', loadout: ['w-ram', 'w-breaker-lines', 'w-charge'] },
  { capstone: 'w-siege', loadout: ['w-trample', 'w-hard-stop', 'w-charge'] },
  { capstone: 'w-bull-charge', loadout: ['w-charge', 'w-frenzied', 'w-pile-driver'] },
];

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

/** Version 10 rebuilt the Warrior with new prices. What a node cost in version 9. */
const V9_MAJORS = ['w-stance', 'w-iron-skin', 'w-bulwark', 'w-thorns', 'w-counter-trip', 'w-grudge', 'w-slam', 'w-heavy-slam', 'w-aftershock', 'w-bone-breaker', 'w-plant-feet', 'w-clinch', 'w-ram', 'w-shatter-rock', 'w-breaker-lines', 'w-follow-through', 'w-bulldoze', 'w-vanguard', 'w-frenzied'];
const V9_CAPSTONES = ['w-gatekeeper', 'w-reversal', 'w-shockwave-body', 'w-earthquake', 'w-execution-slam', 'w-heavenly', 'w-billiards', 'w-siege', 'w-bull-charge'];
export const v9Cost = (id: string) => (id === 'w-1' || id.startsWith('w-oath') ? 0 : V9_CAPSTONES.includes(id) ? 10 : V9_MAJORS.includes(id) ? 6 : 4);

/** Version 10 rebuilt the Rogue's Entry, Shadows and Blood too: every Rogue point back, at what it cost in version 9. */
const V9_ROGUE: Record<string, number> = { majors: 6, capstones: 10 };
const V9_ROGUE_MAJORS = ['r-dash', 'r-pierce', 'r-sprint', 'r-mirage', 'r-decoy', 'r-pickpocket', 'r-flurry', 'r-swap', 'r-serrated', 'r-flow', 'r-vital', 'r-pressure', 'r-knife'];
const V9_ROGUE_CAPSTONES = ['r-endless', 'r-counter', 'r-thief', 'r-storm', 'r-burst', 'r-needle'];
export function rebuildRogue(c: Character): void {
  const mastery = { ...c.mastery };
  const cost = (id: string) => (id === 'r-1' || ['r-pact', 'r-seal', 'r-selfharm'].includes(id) ? 0 : V9_ROGUE_CAPSTONES.includes(id) ? V9_ROGUE.capstones! : V9_ROGUE_MAJORS.includes(id) ? V9_ROGUE.majors! : 4);
  refundGone(TREE, c, c.picked.filter((id) => id.startsWith('r-')), cost);
  // Nodes that are something else now start their mastery over.
  for (const id of ['r-pierce', 'r-sprint', 'r-decoy', 'r-swap', 'r-pickpocket', 'r-endless', 'r-serrated', 'r-flow', 'r-vital', 'r-pressure', 'r-knife', 'r-storm', 'r-burst', 'r-needle']) delete mastery[id];
  c.mastery = mastery;
}

/**
 * Every Warrior point comes back (every price changed, and most connections): the character picks its Warrior again.
 * Mastery stays with the nodes that stayed; Follow Through's moves with it to its new node.
 */
export function rebuildWarrior(c: Character, costOf: (id: string) => number): void {
  const mastery = { ...c.mastery };
  refundGone(TREE, c, c.picked.filter((id) => id.startsWith('w-')), costOf);
  // Nodes that are something else now start their mastery over.
  delete mastery['w-breaker-lines'];
  delete mastery['w-frenzied'];
  delete mastery['w-counter-trip'];
  delete mastery['w-reversal'];
  delete mastery['w-grudge'];
  delete mastery['w-shockwave-body'];
  delete mastery['w-aftershock'];
  delete mastery['w-earthquake'];
  delete mastery['w-execution-slam'];
  if (mastery['w-follow-through']) mastery['w-breaker-lines'] = mastery['w-follow-through'];
  delete mastery['w-follow-through'];
  c.mastery = mastery;
}
