// What the Rogue nodes do in a fight (docs/design/tree.md → 2. Rogue). Numbers are stand-ins; the percentages of
// tree.md count against Punch, so they're doubled here (Punch is 200% of Power).

import type { ActionDef } from '../logic/battle.ts';
import type { StatusApplication } from '../logic/statuses.ts';
import { INSTANT, lineAttack } from './actions.ts';
import type { Build } from './brawl.ts';

const VULNERABLE: StatusApplication = { id: 'vulnerable', ticks: 999 };

/** Rogue: two cuts that add up to one punch; mastery adds a third. */
export const FLURRY = lineAttack('flurry', ['melee', 'sharp'], { powerPercent: 100, range: 1, hits: 2 });
/** Rogue: a skill that attacks. Reaches any enemy within range. */
export const KNIFE: ActionDef = { ...lineAttack('throwing knife', ['projectile', 'internal', 'swift'], { powerPercent: 120, range: 4, seeks: true }), pp: 2 };
/** Rogue: through enemies, cutting each one passed. */
export const SHADOW_LEAP: ActionDef = { id: 'shadow leap', ...INSTANT, cost: 1, pp: 2, cooldown: 2, keywords: ['chip'], tags: ['sharp'], effect: { type: 'dash', range: 3, powerPercent: 170 } };

const leap = (effect: object) => ({ 'shadow leap': { effect } });

export const ROGUE_BUILDS: Build[] = [
  { id: 'r-2', name: 'Weak Spot, Pommel Strike', text: 'Back attacks make the enemy Vulnerable. Kick deals 4 more.', triggers: [{ on: 'hit', when: 'back', do: [{ type: 'status', status: VULNERABLE }] }], skills: { kick: { add: { powerPercent: 40 } } } },
  // Shadow Leap.
  { id: 'r-dash', name: 'Shadow Leap', text: 'Spend 1 Momentum: Dash 2 or 3 tiles in a straight line, through enemies, with 17 Sharp damage to each one passed. 2 PP. Ready every third turn.', adds: SHADOW_LEAP, mastery: { goal: 30, when: { on: 'hit', skills: ['shadow leap'] }, counts: 'enemies passed with Shadow Leap', gives: 'Shadow Leap reaches 4 tiles', skills: { 'shadow leap': { add: { range: 1 } } } } },
  { id: 'r-swift-step', name: 'Instant Footwork', text: 'Shadow Leap is Swift.', skills: { 'shadow leap': { tags: ['sharp', 'swift'] } } },
  { id: 'r-backstab-flow', name: 'Behind the Lines', text: 'Stopping behind an enemy you passed with Shadow Leap makes it Vulnerable.', skills: leap({ behind: true }) },
  { id: 'r-endless-shadow', name: 'Endless Shadow', text: 'A crit or kill on the way of Shadow Leap gives back its Momentum and 1 PP, once per enemy per turn. In fights your Defense is 0.', skills: leap({ refund: true }), perks: { noDefense: 1 }, mastery: { goal: 15, when: { on: 'use', skills: ['shadow leap'], nth: 3 }, counts: 'turns with 3 Shadow Leaps', gives: "passing an enemy lowers its Defense by 2 for the fight", skills: leap({ shred: 2 }) } },
  // Afterimage.
  { id: 'r-afterimage', name: 'Mirage', text: 'A turn you move gives 1 shield, every other turn. It stops one whole hit.', triggers: [{ on: 'move', cooldown: 1, do: [{ type: 'shield', amount: 1 }] }] },
  { id: 'r-phantom-counter', name: 'Phantom Counter', text: 'When a shield stops a melee hit, you appear behind the attacker, make it Vulnerable and counter for 30 Sharp.', triggers: [{ on: 'shielded', when: 'melee', do: [{ type: 'counter', powerPercent: 300 }] }], mastery: { goal: 20, when: { on: 'hit', skills: ['phantom counter'] }, counts: 'counters', gives: 'each counter gives 1 more Momentum', triggers: [{ on: 'hit', skills: ['phantom counter'], do: [{ type: 'momentum', amount: 1 }] }] } },
  // Flurry.
  { id: 'r-flurry', name: 'Flurry', text: '', weapon: FLURRY, mastery: { goal: 40, when: { on: 'crit', skills: ['flurry'] }, counts: 'crits with Flurry', gives: 'Flurry hits 3 times', skills: { flurry: { add: { hits: 1 } } } } },
  { id: 'r-bleed-edge', name: 'Saw Blade', text: 'Each further hit on the same enemy in a turn deals 6 more, with 15% more Crit Damage.', perks: { sawFlat: 6, sawCrit: 15 } },
  { id: 'r-crit-momentum', name: 'Killing Flow', text: 'Every 2 crits give 1 more Momentum, at most 2 a turn.', triggers: [{ on: 'crit', every: 2, perTurn: 2, do: [{ type: 'momentum', amount: 1 }] }] },
  { id: 'r-blood-storm', name: 'Blood Storm', text: "Flurry's last hit keeps the enemy Vulnerable, then strikes again for 8 once per hit landed this turn. Attacks with a single hit deal 30% less.", skills: { flurry: { effect: { storm: 80 } } }, perks: { singleHitPenalty: 30 }, mastery: { goal: 20, when: { on: 'kill', skills: ['flurry'] }, counts: 'kills with Flurry', gives: 'the extra strikes are Internal', skills: { flurry: { effect: { stormInternal: true } } } } },
  // Blood letting.
  { id: 'r-chi-strike', name: 'Vital Point', text: 'The last hit of a melee attack is Internal, ignores Defense and Block, and deals 25% more. At each turn start you lose 6% of your HP.', perks: { vitalPoint: 25 }, triggers: [{ on: 'turn', do: [{ type: 'drain', percent: 6 }] }] },
  { id: 'r-rupture', name: 'Pressure Point', text: "An enemy hit by Internal damage gains half Block for 2 turns. With half your HP or less, every attack's first hit is Internal too.", perks: { pressurePoint: 1 } },
  { id: 'r-heart-piercer', name: 'Burst Vein', text: 'Every 3 Internal hits on one enemy burst it: 16% of its Max HP (8% for a boss), past its Defense, and it is Dazed. You gain Block worth half the burst. Sharp and Blunt attacks deal 35% less.', perks: { burstEvery: 3, burstPenalty: 35 }, mastery: { goal: 15, when: { on: 'burst', hpBelow: 40 }, counts: 'bursts with 40% HP or less', gives: 'a burst every 2 Internal hits', perks: { burstEvery: -1 } } },
  { id: 'r-dart', name: 'Throwing Knife', text: 'A skill. Swift, 2 PP: 12 Internal damage to any enemy within 4 tiles.', adds: KNIFE },
  { id: 'r-shadow-needle', name: 'Shadow Needle', text: 'A Throwing Knife from behind, or into a Vulnerable enemy, spends no PP (once per enemy per turn) and bounces to an enemy next to it: Internal damage, and it is Vulnerable.', skills: { 'throwing knife': { effect: { needle: true } } }, mastery: { goal: 25, when: { on: 'crit', skills: ['throwing knife'] }, counts: 'crits with Throwing Knife', gives: 'Throwing Knife reaches 5 tiles', skills: { 'throwing knife': { add: { range: 1 } } } } },
];
