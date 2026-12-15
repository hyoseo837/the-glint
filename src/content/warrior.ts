// What the Warrior nodes do in a fight (docs/design/tree.md → 1. Warrior). Numbers are stand-ins; the percentages of
// tree.md count against Punch, so they're doubled here (Punch is 200% of Power).

import type { ActionDef } from '../logic/battle.ts';
import type { StatusApplication } from '../logic/statuses.ts';
import type { Build } from './brawl.ts';

const VULNERABLE: StatusApplication = { id: 'vulnerable', ticks: 999 };
const DAZED: StatusApplication = { id: 'dazed', ticks: 1 };

export const LIFT_SLAM: ActionDef = { id: 'lift slam', windup: 0, active: 1, recovery: 0, keywords: ['chip'], tags: ['melee', 'blunt'], effect: { type: 'line', powerPercent: 200, range: 1, knockback: 1, collide: 100, wallStatuses: [DAZED] } };
/** The finisher: only standing your ground, and it leaves you slow the turn after. */
export const OVERLORD_SLAM: ActionDef = { id: 'overlord slam', windup: 0, active: 1, recovery: 0, cooldown: 2, planted: true, winded: true, keywords: ['chip'], tags: ['melee', 'blunt'], effect: { type: 'line', powerPercent: 840, range: 1, knockback: 3, collide: 100, wallStatuses: [DAZED] } };

/** `runUp`: tiles it can run first, along its line, to get there (Bull Charge gives them). */
export const SHOULDER_RAM: ActionDef = { id: 'shoulder ram', windup: 0, active: 1, recovery: 0, charges: 2, recharge: 3, keywords: ['chip'], tags: ['melee', 'blunt'], effect: { type: 'line', powerPercent: 200, range: 1, knockback: 3, collide: 100 } };
const ROOTED: StatusApplication = { id: 'rooted', ticks: 1 };
const RAM = ['shoulder ram'];

/** Swift: less damage, a little Block and no pushes until the turn ends. */
export const GRIP_STANCE: ActionDef = { id: 'grip stance', windup: 0, active: 1, recovery: 0, cooldown: 2, tags: ['swift'], effect: { type: 'block', powerPercent: 60, pattern: [{ q: 0, r: 0 }], stance: 20 } };

export const WARRIOR_BUILDS: Build[] = [
  { id: 'w-2', name: 'Sturdy Legs', text: 'Block you gain is 15% more. A push moves you 1 tile less.', perks: { blockGain: 15, knockbackResist: 1 } },

  // --- Axis 1: Hold the Line ---
  { id: 'w-stance', name: 'Grip Stance', text: 'A skill. Swift: until the turn ends you take 20% less damage, gain 6 Block and nothing pushes you. Ready every third turn.', adds: GRIP_STANCE, mastery: { goal: 30, when: { on: 'hurt', when: 'stance' }, counts: 'hits taken in Grip Stance', gives: 'Grip Stance takes 35% less damage', skills: { 'grip stance': { effect: { stance: 35 } } } } },
  { id: 'w-breathe', name: 'Breathing', text: 'At the end of a turn, heal 15% of the HP you lost in it.', triggers: [{ on: 'turn', do: [{ type: 'recover', percent: 15 }] }] },
  { id: 'w-immovable', name: 'Immovable King', text: 'Nothing pushes or Dazes you, and you take 15% less damage. Step is ready every other turn, and Shadow Leap and a Bull Charge run reach 1 tile less.', skills: { step: { cooldown: 1 }, 'shadow leap': { add: { range: -1 } }, 'shoulder ram': { add: { runUp: -1 } } }, perks: { knockbackResist: 9 }, mastery: { goal: 25, when: { on: 'hurt' }, counts: 'hits taken', gives: 'each hit taken gives 8 Block', triggers: [{ on: 'hurt', do: [{ type: 'block', amount: 8 }] }] } },
  { id: 'w-thorns', name: 'Rebound', text: 'Whoever hits you with a melee attack takes Blunt damage: half your Defense.', triggers: [{ on: 'hurt', when: 'melee', do: [{ type: 'strikeBack', defensePercent: 50 }] }] },
  { id: 'w-counter-trip', name: 'Outer Trip', text: 'In Grip Stance, a melee hit your Block or a shield stops pushes the attacker 1 tile and makes it Vulnerable.', triggers: [{ on: 'blocked', when: 'stance', do: [{ type: 'push' }, { type: 'status', status: VULNERABLE }] }] },
  { id: 'w-reversal', name: 'Inner Trip', text: 'A melee hit your Block or a shield stops leaves the attacker Dazed and Vulnerable, and your next crit on it gets 50% more Crit Damage.', triggers: [{ on: 'blocked', do: [{ type: 'status', status: DAZED }, { type: 'status', status: { id: 'tripped', ticks: 999 } }] }], mastery: { goal: 20, when: { on: 'crit' }, counts: 'crits', gives: 'each reversal gives 5 Block', triggers: [{ on: 'blocked', do: [{ type: 'block', amount: 5 }] }] } },
  { id: 'w-grudge', name: 'Grit', text: 'Damage you reduced or Blocked in a turn is added to your next melee hit.', perks: { grit: 1 } },
  { id: 'w-shockwave-body', name: 'Echoing Body', text: 'When you are hit, every enemy next to you takes the whole hit as Internal damage, double with half your HP or less. Your attacks have 30% less Crit Damage.', triggers: [{ on: 'hurt', do: [{ type: 'echo' }] }], mastery: { goal: 15, when: { on: 'kill', skills: ['echo'] }, counts: 'kills with the echo', gives: 'the echo reaches 2 tiles', perks: { echoRadius: 1 } } },

  // --- Axis 2: Lift and Slam ---
  { id: 'w-slam', name: 'Lift Slam', text: '', weapon: LIFT_SLAM, mastery: { goal: 20, when: { on: 'slam', skills: ['lift slam'] }, counts: 'enemies Lift Slam pushed into something', gives: 'Lift Slam deals 26', skills: { 'lift slam': { add: { powerPercent: 60 } } } } },
  { id: 'w-heavy-slam', name: 'Hurl Down', text: 'Lift Slam deals 6 more, has Knockback 2 and deals twice as much when stopped.', skills: { 'lift slam': { add: { powerPercent: 60, knockback: 1, collide: 100 } } } },
  { id: 'w-aftershock', name: 'Tremor', text: 'An enemy Dazed by being pushed into something: every enemy next to it takes 10 Internal damage and is Vulnerable.', triggers: [{ on: 'slam', when: 'wall', do: [{ type: 'around', powerPercent: 100, statuses: [VULNERABLE] }] }] },
  { id: 'w-earthquake', name: 'Earthquake', text: 'Each crit Dazes the enemy and those next to it, and lowers their Defense by 2 for the fight.', triggers: [{ on: 'crit', do: [{ type: 'around', powerPercent: 0, statuses: [DAZED], centre: true, shred: 2 }] }], mastery: { goal: 25, when: { on: 'crit' }, counts: 'crits', gives: 'each crit also deals 16 Internal damage to enemies next to the one hit', triggers: [{ on: 'crit', do: [{ type: 'around', powerPercent: 160 }] }] } },
  { id: 'w-bone-breaker', name: 'Bone Breaker', text: 'Melee attacks on Vulnerable enemies are Internal, ignore Defense, and have 40% more Crit Damage.', perks: { boneBreaker: 40 } },
  { id: 'w-execution-slam', name: "Champion's Guillotine", text: 'A melee crit on a Dazed enemy ignores Defense and Block. If it leaves 30% HP or less, the enemy dies (a boss: half that).', perks: { guillotine: 30 }, mastery: { goal: 15, when: { on: 'execute' }, counts: 'executions', gives: 'it dies at 40% HP or less', perks: { guillotine: 10 } } },
  { id: 'w-plant-feet', name: 'Plant Feet', text: "If you didn't Step last turn: melee attacks deal 35% more.", perks: { plantFeet: 35 } },
  { id: 'w-last-stand', name: 'Monster Strength', text: 'Melee attacks deal 10% more for every 10% HP you have lost. Block you gain is 40% less.', perks: { monster: 10, blockGain: -40 } },
  { id: 'w-one-blow', name: "Overlord's Slam", text: "A skill: 84 Blunt damage to an enemy next to you, with Knockback 3. Only if you didn't Step last turn. Ready every third turn. The turn after: no Swift skills, and your Defense is halved.", adds: OVERLORD_SLAM, mastery: { goal: 15, when: { on: 'crit', skills: ['overlord slam'] }, counts: "crits with Overlord's Slam", gives: 'it is ready every other turn', skills: { 'overlord slam': { cooldown: 1 } } } },

  // --- Axis 3: Ram and Charge (melee) ---
  { id: 'w-ram', name: 'Shoulder Ram', text: 'A skill: 20 Blunt damage to an enemy next to you, with Knockback 3. 2 Charges; one comes back every 3 turns.', adds: SHOULDER_RAM, mastery: { goal: 30, when: { on: 'hit', skills: RAM }, counts: 'Ram hits', gives: 'Shoulder Ram has Knockback 4', skills: { 'shoulder ram': { add: { knockback: 1 } } } } },
  { id: 'w-shatter-rock', name: 'Collision Shrapnel', text: 'An enemy you Ram into something: 12 Sharp damage to the enemies next to it, and it is Vulnerable.', triggers: [{ on: 'slam', skills: RAM, do: [{ type: 'around', powerPercent: 120 }, { type: 'status', status: VULNERABLE }] }] },
  { id: 'w-boulder-storm', name: 'Unstoppable', text: 'A Ram that crits or kills gets its Charge back, once per enemy per turn, and holds the enemy in place for a turn.', triggers: [{ on: 'crit', skills: RAM, do: [{ type: 'refund' }, { type: 'status', status: ROOTED }] }, { on: 'kill', skills: RAM, do: [{ type: 'refund' }] }], mastery: { goal: 20, when: { on: 'crit', skills: RAM }, counts: 'Ram crits', gives: 'Shoulder Ram has 1 more Knockback', skills: { 'shoulder ram': { add: { knockback: 1 } } } } },
  { id: 'w-bulldoze', name: 'Relentless Stride', text: 'After a Ram, your next Step toward that enemy is Swift, or your next melee hit deals 30% more.', triggers: [{ on: 'hit', skills: RAM, do: [{ type: 'stride' }] }] },
  { id: 'w-bull-charge', name: 'Bull Charge', text: "Shoulder Ram can hit an enemy up to 3 tiles away in a straight line: you run up, then ram. A Ram that hits doesn't end your turn; one that hits nobody does. Ranged attacks deal 20% more to you.", skills: { 'shoulder ram': { tags: ['melee', 'blunt', 'swift'], add: { runUp: 2 } } }, perks: { rangedTaken: 20 }, mastery: { goal: 15, when: { on: 'kill' }, counts: 'kills', gives: 'a Ram also makes its target Vulnerable', triggers: [{ on: 'hit', skills: RAM, do: [{ type: 'status', status: VULNERABLE }] }] } },
];
