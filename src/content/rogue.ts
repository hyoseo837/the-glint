// What the Rogue nodes do in a fight (docs/design/tree.md → 2. Rogue: axes 1 and 3). Numbers are stand-ins; the
// percentages of tree.md count against Punch, so they're doubled here (Punch is 200% of Power).

import type { ActionDef } from '../logic/battle.ts';
import type { Trigger, TriggerEffect } from '../logic/triggers.ts';
import type { StatusApplication } from '../logic/statuses.ts';
import { INSTANT, lineAttack } from './actions.ts';
import type { Build } from './brawl.ts';

const VULNERABLE: StatusApplication = { id: 'vulnerable', ticks: 999 };

/** Two cuts that add up to one punch; mastery adds a third. */
export const FLURRY = lineAttack('flurry', ['melee', 'sharp'], { powerPercent: 100, range: 1, hits: 2, chained: true });
export const RUPTURE: ActionDef = { id: 'rupture', ...INSTANT, cooldown: 2, tags: ['swift'], effect: { type: 'rupture', radius: 2 } };
export const SIDESTEP: ActionDef = { id: 'sidestep', ...INSTANT, cooldown: 3, tags: ['swift'], effect: { type: 'sidestep' } };
export const PRESSURE: ActionDef = { id: 'pressure strike', ...INSTANT, cooldown: 1, tags: ['melee', 'internal', 'swift'], effect: { type: 'line', powerPercent: 120, range: 1, pressing: true } };
export const BLINK: ActionDef = { id: 'blink', ...INSTANT, cooldown: 1, keywords: ['chip'], tags: ['melee', 'sharp', 'swift'], effect: { type: 'blink', powerPercent: 120 } };
/** A skill that attacks. Reaches any enemy within range, or a free tile; the knife stays where it lands. */
export const KNIFE: ActionDef = { ...lineAttack('throwing knife', ['projectile', 'sharp', 'swift'], { powerPercent: 120, range: 4, seeks: true, knife: true }), pp: 2 };
/** Through enemies, cutting each one passed. */
export const SHADOW_LEAP: ActionDef = { id: 'shadow leap', ...INSTANT, cost: 1, pp: 2, cooldown: 2, keywords: ['chip'], tags: ['sharp'], effect: { type: 'dash', range: 3, powerPercent: 170 } };
export const DECOY: ActionDef = { id: 'phantom decoy', ...INSTANT, cost: 1, cooldown: 3, tags: ['swift'], effect: { type: 'decoy' } };
export const SHADOW_SWAP: ActionDef = { id: 'shadow swap', ...INSTANT, cost: 1, extra: true, tags: ['swift'], effect: { type: 'swap' } };
/** Takes its nature from the Loot thrown. */
export const THROW_LOOT: ActionDef = { ...lineAttack('throw loot', ['projectile'], { powerPercent: 240, range: 3, seeks: true, loot: true }), extra: true };

const leap = (effect: object) => ({ 'shadow leap': { effect } });
const flurry = (effect: object) => ({ flurry: { effect } });
const skill = (id: string, add: Record<string, number>) => ({ [id]: { add } });
const on = (event: Trigger['on'], effects: TriggerEffect[], more: Partial<Trigger> = {}): Trigger => ({ on: event, ...more, do: effects });
const mastery = (goal: number, event: Trigger['on'], counts: string, gives: string, gain: Pick<Build, 'skills' | 'triggers' | 'perks'>, when: Omit<Trigger, 'do' | 'on'> = {}) => ({ goal, when: { on: event, ...when }, counts, gives, ...gain });

export const ROGUE_BUILDS: Build[] = [
  // --- Entry ---
  { id: 'r-1', name: 'Light Feet', text: 'Back attacks and Crit Damage 15% more. Chain: each different skill you use in a turn gives 1 Chain, up to 3; the attack that ends your turn deals 20% more for each.', perks: { chain: 20 } },
  { id: 'r-2', name: 'Weak Spot', text: 'Back attacks make the enemy Vulnerable.', triggers: [{ on: 'hit', when: 'back', do: [{ type: 'status', status: VULNERABLE }] }] },
  { id: 'r-3', name: 'Shadow Cloak', text: 'If you Stepped or Dashed this turn, gain 5 Block when your action ends.', triggers: [{ on: 'end', when: 'moved', do: [{ type: 'block', amount: 5 }] }] },
  { id: 'r-4', name: 'Read Weakness', text: '12% more damage to Vulnerable enemies.', perks: { weakness: 12 } },
  { id: 'r-5', name: 'Nimble Body', text: '15% more Crit Damage from behind.', perks: { backCrit: 15 } },
  { id: 'r-powder', name: 'Loose Powder', text: '10 more Max HP.' },
  { id: 'r-6', name: 'Weight of Gold', text: '1 more damage for every 50 gold you hold (up to 12).', perks: { gold: 1 } },

  // --- Axis 1: Shadow Leap ---
  { id: 'r-dash', name: 'Shadow Leap', text: 'Spend 1 Momentum: Dash 2 or 3 tiles in a straight line, through enemies, with 17 Sharp damage to each one passed. 2 PP. Ready every third turn.', adds: SHADOW_LEAP, mastery: { goal: 30, when: { on: 'hit', skills: ['shadow leap'] }, counts: 'enemies passed with Shadow Leap', gives: 'Shadow Leap reaches 4 tiles', skills: { 'shadow leap': { add: { range: 1 } } } } },
  { id: 'r-swift-step', name: 'Instant Footwork', text: 'Shadow Leap is Swift.', skills: { 'shadow leap': { tags: ['sharp', 'swift'] } } },
  { id: 'r-backstab-flow', name: 'Behind the Lines', text: 'Stopping behind an enemy you passed with Shadow Leap makes it Vulnerable.', skills: leap({ behind: true }) },
  { id: 'r-feint', name: 'Feint', text: 'Enemies you pass with Shadow Leap turn away from where you land, and their attack with them.', skills: leap({ feint: true }) },
  { id: 'r-shadow-wall', name: 'Shadow Wall', text: 'Gain 4 Block for every enemy Shadow Leap passes.', skills: leap({ wall: 4 }) },

  // The Genji path: chain pierce.
  { id: 'r-pierce', name: 'Piercing Slash', text: 'Each further enemy passed in one Shadow Leap takes 25% more. Enemies passed get an afterimage mark for the turn; passing a marked one again makes it Vulnerable just before the hit.', skills: { 'shadow leap': { effect: { marks: true }, add: { ramp: 25 } } }, mastery: { goal: 25, when: { on: 'mark' }, counts: 'marks set off', gives: 'setting off a mark also adds 1 Bleed', skills: leap({ markBleed: true }) } },
  { id: 'r-flash-chain', name: 'Flash Chain', text: 'Passing 2 or more enemies in one Shadow Leap takes 1 turn off its cooldown, once a turn.', skills: leap({ flash: true }) },
  { id: 'r-harvest', name: 'Mark Harvest', text: 'Each mark you set off adds 4 Block when your action ends.', triggers: [{ on: 'end', do: [{ type: 'block', amount: 4, per: 'setoffs' }] }] },
  { id: 'r-wind-cut', name: 'Wind Cut', text: "Marked enemies are Chilled: they can't Step on their next turn.", skills: leap({ markChill: true }) },
  { id: 'r-cutting-arc', name: 'Cutting Arc', text: 'Piercing Slash grows by 40% for each further enemy, not 25%.', skills: { 'shadow leap': { add: { ramp: 15 } } } },
  { id: 'r-sprint', name: 'Sprint', text: 'Moving 2 or more tiles in a turn arms Sprint: your next melee attack makes its target Vulnerable just before it hits, and pushes it 1 tile.', perks: { sprint: 1 }, mastery: { goal: 30, when: { on: 'sprint' }, counts: 'Sprint hits', gives: 'a Sprint push that runs into something leaves it Dazed', perks: { sprintDaze: 1 } } },
  { id: 'r-quick-step', name: 'Quick Step', text: 'Your first Step each turn is Swift.', perks: { quickStep: 1 } },
  { id: 'r-thrust', name: 'Momentum Thrust', text: '12% more damage to melee attacks and Projectiles for every tile you moved this turn.', perks: { thrust: 12 } },
  { id: 'r-deadly-exit', name: 'Deadly Exit', text: 'After a Sprint hit, you step straight back, once a turn.', perks: { deadlyExit: 1 } },
  { id: 'r-pact', name: 'Shadow Pact', text: 'Oath: you take 20% more damage from hits, while Shadow Leap is brought.', needs: ['r-dash'], perks: { taken: 20 }, mastery: { goal: 25, when: { on: 'avoided' }, counts: 'hits a shield or an Evasion Charge stopped', gives: 'only 10% more damage', perks: { taken: -10 } } },
  { id: 'r-endless', name: 'Endless Shadow', text: 'A crit or kill on the way of Shadow Leap gives back its Momentum and 1 PP, once per enemy per turn. Enemies passed lose 1 Defense for the fight (up to 4).', skills: leap({ refund: true, shred: 1 }), mastery: { goal: 15, when: { on: 'use', skills: ['shadow leap'], nth: 3 }, counts: 'turns with 3 Shadow Leaps', gives: 'each kill on a leap adds 35% to your next melee attack or Throwing Knife', skills: leap({ killBoost: 35 }) } },

  // Mirage.
  { id: 'r-mirage', name: 'Mirage', text: 'Start each fight with 1 of 2 Evasion Charges; one comes back every 3 turns. A hit of 8 or more spends one: it does nothing, and you move behind the attacker.', perks: { evadeMax: 2, evadeAt: 8 }, mastery: { goal: 20, when: { on: 'avoided' }, counts: 'hits dodged or shielded', gives: 'whoever you dodge is Vulnerable for a turn', triggers: [{ on: 'avoided', do: [{ type: 'status', status: { id: 'vulnerable', ticks: 1 } }] }] } },
  { id: 'r-lingering', name: 'Lingering Image', text: '1 more of the Evasion Charges you can hold.', perks: { evadeMax: 1 } },
  { id: 'r-quick-reset', name: 'Quick Reset', text: 'Every 2 crits bring the next of your Evasion Charges back 1 turn sooner, once a turn.', triggers: [{ on: 'crit', every: 2, perTurn: 1, do: [{ type: 'hasten' }] }] },
  { id: 'r-keen', name: 'Keen Sense', text: 'Evasion Charges answer a hit of 5 or more.', perks: { evadeAt: -3 } },
  { id: 'r-taunt', name: 'Taunting Feet', text: 'While you hold one of your Evasion Charges, the attacks of enemies next to you turn toward you when your action ends.', triggers: [{ on: 'end', do: [{ type: 'taunt', evading: true }] }] },

  // Mirage → Decoy.
  { id: 'r-decoy', name: 'Phantom Decoy', text: 'A skill. Swift, spend 1 Momentum: leave a Decoy (1 HP, 2 turns) on your tile and Step 1 tile. When you attack in melee, it also hits an enemy next to it for 10 Sharp. Ready every fourth turn.', adds: DECOY, mastery: { goal: 25, when: { on: 'hit', skills: ['phantom decoy'] }, counts: "the Decoy's hits", gives: "the Decoy's hits count as from behind", perks: { decoyBack: 1 } } },
  { id: 'r-swap', name: 'Shadow Swap', text: 'While your Decoy stands: spend 1 Momentum to trade places with it. Swift, once a turn.', needs: ['r-decoy'], grants: [SHADOW_SWAP] },
  { id: 'r-decoy-burst', name: 'Decoy Burst', text: 'A Decoy destroyed or running out deals 14 Sharp damage to the enemies next to it and makes them Vulnerable.', perks: { decoyBurst: 1 } },
  { id: 'r-double', name: 'Double Image', text: 'A new Decoy gives you and it 1 shield each.', perks: { doubleImage: 1 } },
  { id: 'r-counter', name: 'Phantom Counter', text: 'When a shield or an Evasion Charge stops a hit, a Decoy appears behind the attacker and you both counter: it is Vulnerable first, 24 Sharp each.', triggers: [{ on: 'avoided', do: [{ type: 'counter', powerPercent: 240 }] }], mastery: { goal: 20, when: { on: 'hit', skills: ['phantom counter'] }, counts: 'counters', gives: 'each counter gives 1 Momentum, once per enemy per turn', triggers: [{ on: 'hit', skills: ['phantom counter'], eachEnemy: true, do: [{ type: 'momentum', amount: 1 }] }] } },

  // Mirage → Pickpocket.
  { id: 'r-pickpocket', name: 'Pickpocket', text: "Passing an enemy with Shadow Leap, or a back attack, takes its weapon as Loot (up to 2): its attack this turn is off. Once per enemy every 3 turns. Throw Loot hits for 24 with the weapon's nature: Sharp 1 Bleed, Blunt Knockback 1, Internal past Defense.", perks: { lootMax: 2 }, grants: [THROW_LOOT], triggers: [{ on: 'hit', skills: ['shadow leap'], do: [{ type: 'steal' }] }, { on: 'hit', when: 'back', do: [{ type: 'steal' }] }], mastery: { goal: 25, when: { on: 'steal' }, counts: 'weapons taken', gives: 'you can hold 3 Loot', perks: { lootMax: 1 } } },
  { id: 'r-fingers', name: 'Quick Fingers', text: 'Attacks from the side take Loot too.', triggers: [{ on: 'hit', when: 'side', do: [{ type: 'steal' }] }] },
  { id: 'r-fence', name: 'Fence', text: '5% more damage for each Loot you hold.', perks: { fence: 5 } },
  { id: 'r-heavy-loot', name: 'Heavy Loot', text: 'Blunt Loot has Knockback 2.', perks: { heavyLoot: 1 } },
  { id: 'r-long-arm', name: 'Long Arm', text: 'Throw Loot reaches 4 tiles.', skills: { 'throw loot': { add: { range: 1 } } } },
  { id: 'r-thief', name: 'Master Thief', text: 'Throw Loot is Swift. A weapon thrown back at its owner leaves it Dazed. A kill with Loot takes from the nearest enemy, once a turn.', perks: { thief: 1 }, skills: { 'throw loot': { tags: ['projectile', 'swift'] } }, mastery: { goal: 20, when: { on: 'kill', skills: ['throw loot'] }, counts: 'kills with Loot', gives: 'you start each fight holding a rock (Blunt Loot)', perks: { rock: 1 } } },

  // --- Axis 3: Blood ---
  { id: 'r-flurry', name: 'Flurry', text: '', weapon: FLURRY, mastery: mastery(40, 'crit', 'crits with Flurry', 'Flurry hits 3 times', { skills: skill('flurry', { hits: 1 }) }, { skills: ['flurry'] }) },

  // Blood Storm.
  { id: 'r-cuts', name: 'Continuous Cuts', text: 'Each Flurry hit deals 1 more.', skills: { flurry: { add: { powerPercent: 10 } } } },
  { id: 'r-gale', name: 'Gale Dance', text: 'Flurry hits once more.', skills: skill('flurry', { hits: 1 }) },
  { id: 'r-serrated', name: 'Serrated Edge', text: 'Each Flurry hit on a Vulnerable enemy adds 1 Bleed: 3 turns, 5 damage each at the end of the enemy turn, past Block, up to 5.', triggers: [on('hit', [{ type: 'bleed', stacks: 1 }], { skills: ['flurry'], when: 'exposed' })], mastery: mastery(40, 'bleed', 'Bleed added', 'your attacks ignore 3 Defense on enemies with 3 or more Bleed', { perks: { bleedPierce: 3 } }) },
  { id: 'r-bleed-edge', name: 'Saw Blade', text: 'Each further hit on the same enemy in a turn deals 2 more.', perks: { sawFlat: 2 } },
  { id: 'r-trail', name: 'Blood Trail', text: "A Step costs an enemy one Bleed's damage at once.", perks: { bloodTrail: 1 } },
  { id: 'r-overbleed', name: 'Overbleed', text: 'Bleed has no limit and lasts 1 turn more.', perks: { overbleed: 1 } },
  { id: 'r-rupture', name: 'Rupture', text: 'A skill. Swift: all the Bleed left on an enemy within 2 tiles is dealt at once. Your next Flurry this turn hits once more for every 2 Bleed. Ready every third turn.', adds: RUPTURE, mastery: mastery(20, 'use', 'ruptures', 'it reaches 3 tiles', { skills: skill('rupture', { radius: 1 }) }, { skills: ['rupture'] }) },
  { id: 'r-clot', name: 'Clotting', text: 'Enemies with 3 or more Bleed are Chilled on their next turn.', perks: { clot: 1 } },
  { id: 'r-flow', name: 'Killing Flow', text: 'The 4th hit on the same enemy in a turn gives 1 Momentum and 4 Block.', triggers: [on('hit', [{ type: 'momentum', amount: 1 }, { type: 'block', amount: 4 }], { nthOn: 4 })], mastery: mastery(20, 'hit', '4th hits', '3 more Block from it', { triggers: [on('hit', [{ type: 'block', amount: 3 }], { nthOn: 4 })] }, { nthOn: 4 }) },
  { id: 'r-adrenaline', name: 'Adrenaline', text: 'Each Momentum you spend adds 3 Block when your action ends.', triggers: [{ on: 'end', do: [{ type: 'block', amount: 3, per: 'spent' }] }] },
  { id: 'r-battle-rhythm', name: 'Battle Rhythm', text: 'After a turn at 3 Chain, start the next with 1 more Momentum.', triggers: [on('turn', [{ type: 'momentum', amount: 1 }], { when: 'chain3' })] },
  { id: 'r-seal', name: 'Single-Strike Seal', text: 'Oath: attacks with a single hit deal 35% less, while Flurry is brought.', needs: ['r-flurry'], perks: { singleHitPenalty: 35 }, mastery: mastery(25, 'attack', 'attacks of 4 or more hits', 'only 15% less', { perks: { singleHitPenalty: -20 } }, { atLeast: 4 }) },
  { id: 'r-storm', name: 'Blood Storm', text: 'Flurry also hits every other bleeding enemy next to you, with half its hits. A Rupture that kills passes its Bleed to the nearest enemy.', perks: { storm: 50 }, mastery: mastery(20, 'kill', 'kills with Flurry', 'they take all its hits', { perks: { storm: 50 } }, { skills: ['flurry'] }) },

  // Burst Vein.
  { id: 'r-gap', name: 'Find the Gap', text: 'Flurry makes its target Vulnerable just before the last hit.', skills: flurry({ gap: true }) },
  { id: 'r-rhythm', name: 'Rhythm Step', text: 'On the turn after a Flurry, your first Step is Swift.', triggers: [{ on: 'use', skills: ['flurry'], do: [{ type: 'swiftStep' }] }] },
  { id: 'r-sidestep', name: 'Sidestep', text: 'A skill. Swift: step to a free tile next to you. The next hit on you before your next turn misses. Ready every fourth turn.', adds: SIDESTEP, mastery: mastery(20, 'use', 'sidesteps', 'ready every third turn', { skills: { sidestep: { cooldown: 2 } } }, { skills: ['sidestep'] }) },
  { id: 'r-do-or-die', name: 'Do or Die', text: 'After a hit misses you, your next attack deals 25% more.', perks: { doOrDie: 25 } },
  { id: 'r-vital', name: 'Vital Point', text: 'The last hit of every attack is Internal, ignores Defense and Block, and deals 25% more.', perks: { vitalPoint: 25 }, mastery: mastery(20, 'crit', 'last-hit crits', 'it deals 40% more', { perks: { vitalPoint: 15 } }, { when: 'last' }) },
  { id: 'r-resonance', name: 'Resonance', text: '10% more damage to an enemy for each different skill that hit it this turn.', perks: { resonance: 10 } },
  { id: 'r-backflow', name: 'Backflow', text: 'An enemy hit by 2 different skills in a turn deals 20% less with its next attack.', perks: { backflow: 20 } },
  { id: 'r-meridian', name: 'Meridian Block', text: 'An enemy hit by 2 different skills in a turn gains no Block until your next turn ends.', perks: { meridian: 1 } },
  { id: 'r-pressure', name: 'Pressure Strike', text: 'A skill. Swift: 12 Internal damage to an enemy next to you. On one another skill hit this turn, its cooldown is not used (once a turn). Ready every other turn.', adds: PRESSURE, mastery: mastery(30, 'hit', 'Pressure Strikes', 'it deals 4 more', { skills: skill('pressure strike', { powerPercent: 40 }) }, { skills: ['pressure strike'] }) },
  { id: 'r-chain-wound', name: 'Chain Wound', text: 'The second different skill to hit an enemy in a turn makes it Vulnerable.', perks: { chainWound: 1 } },
  { id: 'r-selfharm', name: 'Price of Self-Harm', text: 'Oath: at each turn start you lose 6% of your HP, while Pressure Strike is brought.', needs: ['r-pressure'], perks: { drain: 6 }, triggers: [{ on: 'turn', do: [{ type: 'drain' }] }], mastery: mastery(30, 'turn', 'turns paid', 'you lose only 3%', { perks: { drain: -3 } }) },
  { id: 'r-burst', name: 'Burst Vein', text: 'The third different skill to hit the same enemy in a turn bursts it: 16% of its Max HP (8% for a boss), past Defense and Block. Enemies next to it take half and 2 Bleed.', perks: { burst: 16 }, mastery: mastery(15, 'burst', 'bursts', '20% of its Max HP', { perks: { burstUp: 4 } }) },

  // Shadow Needle.
  { id: 'r-poisoned', name: 'Balanced Blades', text: 'Thrown weapons deal 15% more.', perks: { thrown: 15 } },
  { id: 'r-knife', name: 'Throwing Knife', text: 'A skill. Swift, 2 PP: 12 Sharp damage to an enemy within 4 tiles, or throw it at a free tile. The knife stays where it lands until your next turn ends.', adds: KNIFE, mastery: mastery(25, 'hit', 'knife hits', 'it reaches 5 tiles', { skills: skill('throwing knife', { range: 1 }) }, { skills: ['throwing knife'] }) },
  { id: 'r-extra-knife', name: 'Extra Knife', text: 'Throwing Knife has 3 PP.', skills: { 'throwing knife': { pp: 3 } } },
  { id: 'r-retrieve', name: 'Retrieve', text: 'Stepping or landing on one of your knives picks it up and gives 1 PP back.', perks: { retrieve: 1 } },
  { id: 'r-vital-knife', name: 'Vital Knife', text: 'A Throwing Knife from behind makes its target Vulnerable just before it hits.', skills: { 'throwing knife': { effect: { vital: true } } } },
  { id: 'r-blink', name: 'Blink', text: 'A skill. Swift: appear at one of your knives (next to the enemy it is in), cut everyone next to you for 12 Sharp, and pick it up. Ready every other turn.', adds: BLINK, mastery: mastery(30, 'hit', 'Blink cuts', 'it cuts for 16', { skills: skill('blink', { powerPercent: 40 }) }, { skills: ['blink'] }) },
  { id: 'r-landing', name: 'Clean Landing', text: 'Gain 4 Block for each enemy Blink cuts.', perks: { landing: 4 } },
  { id: 'r-needle', name: 'Shadow Needle', text: 'As Blink lands, every other knife you have out flies at the nearest enemies for 12 each. A kill with a knife or Blink readies Blink, once a turn.', perks: { needle: 120 }, triggers: [on('kill', [{ type: 'ready', skill: 'blink' }], { skills: ['throwing knife', 'blink'], perTurn: 1 })], mastery: mastery(15, 'kill', 'kills with a knife or Blink', 'the flying knives deal 16', { perks: { needleUp: 40 } }, { skills: ['throwing knife', 'blink'] }) },
];
