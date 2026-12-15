// What the Warrior nodes do in a fight (docs/design/tree.md → 1. Warrior). Numbers are stand-ins; the percentages of
// tree.md count against Punch, so they're doubled here (Punch is 200% of Power).

import type { ActionDef } from '../logic/battle.ts';
import type { StatusApplication } from '../logic/statuses.ts';
import type { Build } from './brawl.ts';

const VULNERABLE: StatusApplication = { id: 'vulnerable', ticks: 999 };
const DAZED: StatusApplication = { id: 'dazed', ticks: 1 };

/** Swift: less damage, a little Block and no pushes until the turn ends. */
export const GRIP_STANCE: ActionDef = { id: 'grip stance', windup: 0, active: 1, recovery: 0, cooldown: 2, tags: ['swift'], effect: { type: 'block', powerPercent: 60, pattern: [{ q: 0, r: 0 }], stance: 20 } };

export const WARRIOR_BUILDS: Build[] = [
  { id: 'w-2', name: 'Sturdy Legs', text: 'Block you gain is 15% more. A push moves you 1 tile less.', perks: { blockGain: 15, knockbackResist: 1 } },

  // --- Axis 1: Hold the Line ---
  { id: 'w-stance', name: 'Grip Stance', text: 'A skill. Swift: until the turn ends you take 20% less damage, gain 6 Block and nothing pushes you. Ready every third turn.', adds: GRIP_STANCE, mastery: { goal: 30, when: { on: 'hurt', when: 'stance' }, counts: 'hits taken in Grip Stance', gives: 'Grip Stance takes 35% less damage', skills: { 'grip stance': { effect: { stance: 35 } } } } },
  { id: 'w-breathe', name: 'Breathing', text: 'At the end of a turn, heal 15% of the HP you lost in it.', triggers: [{ on: 'turn', do: [{ type: 'recover', percent: 15 }] }] },
  { id: 'w-immovable', name: 'Immovable King', text: 'Nothing pushes or Dazes you, and you take 15% less damage. Step is ready every other turn, and Shadow Leap reaches 1 tile less.', skills: { step: { cooldown: 1 }, 'shadow leap': { add: { range: -1 } } }, perks: { knockbackResist: 9 }, mastery: { goal: 25, when: { on: 'hurt' }, counts: 'hits taken', gives: 'each hit taken gives 8 Block', triggers: [{ on: 'hurt', do: [{ type: 'block', amount: 8 }] }] } },
  { id: 'w-thorns', name: 'Rebound', text: 'Whoever hits you with a melee attack takes Blunt damage: half your Defense.', triggers: [{ on: 'hurt', when: 'melee', do: [{ type: 'strikeBack', defensePercent: 50 }] }] },
  { id: 'w-counter-trip', name: 'Outer Trip', text: 'In Grip Stance, a melee hit your Block or a shield stops pushes the attacker 1 tile and makes it Vulnerable.', triggers: [{ on: 'blocked', when: 'stance', do: [{ type: 'push' }, { type: 'status', status: VULNERABLE }] }] },
  { id: 'w-reversal', name: 'Inner Trip', text: 'A melee hit your Block or a shield stops leaves the attacker Dazed and Vulnerable, and your next crit on it gets 50% more Crit Damage.', triggers: [{ on: 'blocked', do: [{ type: 'status', status: DAZED }, { type: 'status', status: { id: 'tripped', ticks: 999 } }] }], mastery: { goal: 20, when: { on: 'crit' }, counts: 'crits', gives: 'each reversal gives 5 Block', triggers: [{ on: 'blocked', do: [{ type: 'block', amount: 5 }] }] } },
  { id: 'w-grudge', name: 'Grit', text: 'Damage you reduced or Blocked in a turn is added to your next melee hit.', perks: { grit: 1 } },
  { id: 'w-shockwave-body', name: 'Echoing Body', text: 'When you are hit, every enemy next to you takes the whole hit as Internal damage, double with half your HP or less. Your attacks have 30% less Crit Damage.', triggers: [{ on: 'hurt', do: [{ type: 'echo' }] }], mastery: { goal: 15, when: { on: 'kill', skills: ['echo'] }, counts: 'kills with the echo', gives: 'the echo reaches 2 tiles', perks: { echoRadius: 1 } } },
];
