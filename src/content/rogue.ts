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
export const SHADOW_LEAP: ActionDef = { id: 'shadow leap', ...INSTANT, cost: 1, cooldown: 2, keywords: ['chip'], tags: ['sharp', 'swift'], effect: { type: 'dash', range: 3, powerPercent: 140 } };
export const SNAP_BACK: ActionDef = { id: 'snap back', ...INSTANT, pp: 1, tags: ['sharp', 'swift'], effect: { type: 'snap', powerPercent: 140 } };
export const STEAL: ActionDef = { id: 'steal', ...INSTANT, cooldown: 2, tags: ['swift'], effect: { type: 'filch' } };
export const DECOY: ActionDef = { id: 'phantom decoy', ...INSTANT, cost: 1, cooldown: 3, tags: ['swift'], effect: { type: 'decoy' } };
export const SHADOW_SWAP: ActionDef = { id: 'shadow swap', ...INSTANT, pp: 1, extra: true, tags: ['swift'], effect: { type: 'swap' } };
/** Takes its nature from the Loot thrown. */
export const THROW_LOOT: ActionDef = { ...lineAttack('throw loot', ['projectile', 'swift'], { powerPercent: 240, range: 3, seeks: true, loot: true }), extra: true };

const smokeSkill = (id: string, cooldown: number | undefined, effect: ActionDef['effect'], more: Partial<ActionDef> = {}): ActionDef => ({ id, ...INSTANT, ...(cooldown && { cooldown }), tags: ['swift'], effect, ...more });
export const SMOKE_BOMB = smokeSkill('smoke bomb', 3, { type: 'smoke', turns: 2 });
export const WHISPER = smokeSkill('whisper', 2, { type: 'whisper' });
export const VENOM = smokeSkill('venom', 2, { type: 'venom' });
export const IGNITE: ActionDef = { id: 'ignite', ...INSTANT, cooldown: 3, tags: ['internal'], effect: { type: 'ignite', powerPercent: 120 } };
export const VANISH = smokeSkill('vanish', 3, { type: 'vanish' });
export const ASSASSINATE: ActionDef = { id: 'assassinate', ...INSTANT, cooldown: 2, tags: ['melee', 'sharp'], effect: { type: 'assassinate', powerPercent: 300 } };
export const COIN_TOSS = smokeSkill('coin toss', undefined, { type: 'coin' }, { pp: 2 });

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

  // --- Axis 1: Shadows ---
  { id: 'r-dash', name: 'Shadow Leap', text: 'A skill. Swift, spend 1 Momentum: Dash 2 or 3 tiles in a straight line, through enemies, with 14 Sharp damage to each one passed. Ready every third turn.', adds: SHADOW_LEAP, mastery: mastery(30, 'hit', 'enemies passed with Shadow Leap', 'it deals 4 more', { skills: skill('shadow leap', { powerPercent: 40 }) }, { skills: ['shadow leap'] }) },

  // Endless Shadow.
  { id: 'r-swift-step', name: 'Instant Footwork', text: 'Shadow Leap reaches 4 tiles.', skills: skill('shadow leap', { range: 1 }) },
  { id: 'r-feint', name: 'Feint', text: 'Enemies you pass with Shadow Leap turn away from where you land, and their attack with them.', skills: leap({ feint: true }) },
  { id: 'r-snap', name: 'Snap Back', text: 'A skill. Swift, once a turn, only after you moved: return to where you started your turn, cutting everyone on the straight way for 14 Sharp.', adds: SNAP_BACK, mastery: mastery(30, 'use', 'snaps back', 'it cuts for 18', { skills: skill('snap back', { powerPercent: 40 }) }, { skills: ['snap back'] }) },
  { id: 'r-flash-chain', name: 'Flash Chain', text: 'Passing 2 or more enemies in one Shadow Leap takes 1 turn off its cooldown, once a turn.', skills: leap({ flash: true }) },
  { id: 'r-cutting-arc', name: 'Cutting Arc', text: 'Each further enemy passed in one Shadow Leap takes 20% more.', skills: skill('shadow leap', { ramp: 20 }) },
  { id: 'r-harvest', name: 'Mark Harvest', text: 'Each mark you set off adds 4 Block when your action ends.', triggers: [{ on: 'end', do: [{ type: 'block', amount: 4, per: 'setoffs' }] }] },
  { id: 'r-pierce', name: 'Piercing Slash', text: 'Enemies you pass get an afterimage mark for the turn. Passing or hitting a marked one makes it Vulnerable just before the hit.', perks: { marks: 1 }, skills: leap({ marks: true }), mastery: mastery(25, 'mark', 'marks set off', 'passing a marked one also adds 1 Bleed', { skills: leap({ markBleed: true }) }) },
  { id: 'r-wind-cut', name: 'Wind Cut', text: 'Marked enemies deal 15% less with their next attack.', skills: leap({ markWeak: 15 }) },
  { id: 'r-sprint', name: 'Sprint', text: 'Having moved 3 or more tiles this turn, the attack that ends your turn pushes 1 and counts as from behind.', perks: { sprint: 1 }, mastery: mastery(30, 'sprint', 'Sprint hits', 'a Sprint push that runs into something leaves it Dazed', { perks: { sprintDaze: 1 } }) },
  { id: 'r-thrust', name: 'Momentum Thrust', text: '12% more damage to melee attacks and Projectiles for every tile you moved this turn.', perks: { thrust: 12 } },
  { id: 'r-deadly-exit', name: 'Deadly Exit', text: 'After a Sprint hit, you step straight back, once a turn.', perks: { deadlyExit: 1 } },
  { id: 'r-pact', name: 'Shadow Pact', text: 'Oath: you take 20% more damage from hits, while Shadow Leap is brought.', needs: ['r-dash'], perks: { taken: 20 }, mastery: mastery(25, 'avoided', 'hits a shield or an Evasion Charge stopped', 'only 10% more damage', { perks: { taken: -10 } }) },
  { id: 'r-endless', name: 'Endless Shadow', text: 'A kill with Shadow Leap or Snap Back makes the other ready again, and each Dash after the first in a turn deals 30% more.', perks: { endless: 30 }, triggers: [on('kill', [{ type: 'ready', skill: 'snap back' }], { skills: ['shadow leap'] }), on('kill', [{ type: 'ready', skill: 'shadow leap' }], { skills: ['snap back'] })], mastery: mastery(15, 'kill', 'kills by Dash or Snap Back', 'later ones deal 45% more', { perks: { endless: 15 } }, { skills: ['shadow leap', 'snap back'] }) },

  // Phantom Counter.
  { id: 'r-shadow-wall', name: 'Shadow Wall', text: 'Gain 4 Block for every enemy Shadow Leap passes.', skills: leap({ wall: 4 }) },
  { id: 'r-backstab-flow', name: 'Behind the Lines', text: 'Stopping behind an enemy you passed with Shadow Leap makes it Vulnerable.', skills: leap({ behind: true }) },
  { id: 'r-mirage', name: 'Mirage', text: 'Start each fight with 1 of 2 Evasion Charges; one comes back every 3 turns. A hit of 8 or more spends one: it does nothing, and you move behind the attacker.', perks: { evadeMax: 2, evadeAt: 8 }, mastery: mastery(20, 'avoided', 'hits dodged or shielded', 'whoever you dodge is Vulnerable for a turn', { triggers: [{ on: 'avoided', do: [{ type: 'status', status: { id: 'vulnerable', ticks: 1 } }] }] }) },
  { id: 'r-lingering', name: 'Lingering Image', text: '1 more of the Evasion Charges you can hold.', perks: { evadeMax: 1 } },
  { id: 'r-decoy', name: 'Phantom Decoy', text: 'A skill. Swift, spend 1 Momentum: put a Decoy (1 HP, 2 turns) on a free tile within 2. When you attack in melee, it also hits an enemy next to it for 10 Sharp. Ready every fourth turn.', adds: DECOY, mastery: mastery(25, 'hit', "the Decoy's hits", "the Decoy's hits count as from behind", { perks: { decoyBack: 1 } }, { skills: ['phantom decoy'] }) },
  { id: 'r-double', name: 'Double Image', text: 'A new Decoy gives you and it 1 shield each.', perks: { doubleImage: 1 } },
  { id: 'r-taunt', name: 'Taunting Feet', text: 'A new Decoy turns the attacks of enemies next to it toward it.', perks: { tauntDecoy: 1 } },
  { id: 'r-decoy-burst', name: 'Decoy Burst', text: 'A Decoy destroyed or running out deals 14 Sharp damage to the enemies next to it and makes them Vulnerable.', perks: { decoyBurst: 1 } },
  { id: 'r-swap', name: 'Shadow Swap', text: 'While your Decoy stands: Swift, once a turn, trade places with it. An enemy between the two of you, or next to both, is attacked by both for 12 Sharp each, from behind. Takes no slot.', needs: ['r-decoy'], grants: [SHADOW_SWAP], mastery: mastery(20, 'hit', 'swap hits', 'a swap that hits gives 1 Momentum, once a turn', { triggers: [on('hit', [{ type: 'momentum', amount: 1 }], { skills: ['shadow swap'], perTurn: 1 })] }, { skills: ['shadow swap'] }) },
  { id: 'r-quick-reset', name: 'Quick Reset', text: 'A Shadow Swap that hits brings your next Evasion Charge back 1 turn sooner.', triggers: [on('hit', [{ type: 'hasten' }], { skills: ['shadow swap'], perTurn: 1 })] },
  { id: 'r-counter', name: 'Phantom Counter', text: 'When a shield or an Evasion Charge stops a hit, a Decoy appears behind the attacker and you both counter: it is Vulnerable first, 24 Sharp each.', triggers: [{ on: 'avoided', do: [{ type: 'counter', powerPercent: 240 }] }], mastery: mastery(20, 'hit', 'counters', 'each counter gives 1 Momentum, once per enemy per turn', { triggers: [{ on: 'hit', skills: ['phantom counter'], eachEnemy: true, do: [{ type: 'momentum', amount: 1 }] }] }, { skills: ['phantom counter'] }) },

  // Master Thief.
  { id: 'r-keen', name: 'Keen Sense', text: 'Evasion Charges answer a hit of 5 or more.', perks: { evadeAt: -3 } },
  { id: 'r-pickpocket', name: 'Steal', text: 'A skill. Swift: take the weapon of an enemy next to you. Its attack this turn is gone, and you hold the weapon as Loot (up to 2). Ready every third turn.', adds: STEAL, perks: { lootMax: 2 }, mastery: mastery(25, 'steal', 'weapons taken', 'you can hold 3 Loot', { perks: { lootMax: 1 } }) },
  { id: 'r-fingers', name: 'Quick Fingers', text: 'Steal also deals 10 Sharp damage, and reaches an enemy you passed this turn.', perks: { fingers: 100 } },
  { id: 'r-fence', name: 'Fence', text: '5% more damage for each Loot you hold.', perks: { fence: 5 } },
  { id: 'r-heavy-loot', name: 'Heavy Loot', text: 'A thrown club pushes 3, not 2.', perks: { heavyLoot: 1 } },
  { id: 'r-second-hand', name: 'Throw Loot', text: 'While you hold Loot: Swift, throw it at an enemy within 3 for 24. Blade: 2 Bleed. Club: pushes 2. Bow: hits everyone in the line. Magic: goes off around the target. Each kind is a different skill for Chain. Takes no slot.', grants: [THROW_LOOT], mastery: mastery(20, 'hit', 'thrown weapons', 'they deal 4 more', { skills: skill('throw loot', { powerPercent: 40 }) }, { skills: ['throw loot'] }) },
  { id: 'r-long-arm', name: 'Long Arm', text: 'Throw Loot reaches 4 tiles.', skills: skill('throw loot', { range: 1 }) },
  { id: 'r-thief', name: 'Master Thief', text: 'A weapon thrown back at its owner makes it Vulnerable first and deals double. A kill with Loot takes from the nearest enemy, once a turn.', perks: { thief: 1 }, mastery: mastery(20, 'kill', 'kills with Loot', 'you start each fight holding a rock (a club)', { perks: { rock: 1 } }, { skills: ['throw loot'] }) },

  // --- Axis 3: Blood ---
  { id: 'r-flurry', name: 'Flurry', text: '', weapon: FLURRY, mastery: mastery(40, 'crit', 'crits with Flurry', 'Flurry hits 3 times', { skills: skill('flurry', { hits: 1 }) }, { skills: ['flurry'] }) },

  // Blood Storm.
  { id: 'r-cuts', name: 'Continuous Cuts', text: 'Each Flurry hit deals 1 more.', skills: { flurry: { add: { powerPercent: 10 } } } },
  { id: 'r-gale', name: 'Gale Dance', text: 'Flurry hits once more.', skills: skill('flurry', { hits: 1 }) },
  { id: 'r-serrated', name: 'Serrated Edge', text: 'Each Flurry hit on a Vulnerable enemy adds 1 Bleed: 3 turns, 5 damage each at the end of the enemy turn, past Block, up to 5.', triggers: [on('hit', [{ type: 'bleed', stacks: 1 }], { skills: ['flurry'], when: 'exposed' })], mastery: mastery(40, 'bleed', 'Bleed added', 'your attacks ignore 3 Defense on enemies with 3 or more Bleed', { perks: { bleedPierce: 3 } }) },
  { id: 'r-bleed-edge', name: 'Saw Blade', text: 'Each further hit on the same enemy in a turn deals 2 more.', perks: { sawFlat: 2 } },
  { id: 'r-trail', name: 'Blood Trail', text: "A Step costs an enemy one Bleed's damage at once.", perks: { bloodTrail: 1 } },
  { id: 'r-overbleed', name: 'Overbleed', text: 'Bleed has no limit and lasts 1 turn more.', perks: { overbleed: 1 } },
  { id: 'r-rupture', name: 'Rupture', text: 'A skill. Swift: all the Bleed left on an enemy within 2 tiles is dealt at once; Poison and Impaled on it go too, at half. Your next Flurry this turn hits once more for every 2 Bleed. Ready every third turn.', adds: RUPTURE, mastery: mastery(20, 'use', 'ruptures', 'it reaches 3 tiles', { skills: skill('rupture', { radius: 1 }) }, { skills: ['rupture'] }) },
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

  // --- Axis 2: Smoke ---
  { id: 'r-smoke', name: 'Smoke Bomb', text: 'A skill. Swift: a tile within 3 and its 6 neighbours are smoke for 2 turns. Enemies in it can’t use ranged attacks. Ready every fourth turn.', adds: SMOKE_BOMB, mastery: mastery(20, 'use', 'bombs thrown', 'it is ready a turn sooner', { skills: skill('smoke bomb', { cooldown: -1 }) }, { skills: ['smoke bomb'] }) },
  { id: 'r-opening', name: 'Opening Smoke', text: 'The first Smoke Bomb of a fight has no cooldown.', perks: { openingSmoke: 1 } },
  { id: 'r-thick', name: 'Thick Veil', text: 'Smoke lasts 3 turns.', skills: { 'smoke bomb': { effect: { turns: 3 } } } },

  // Fog of Betrayal.
  { id: 'r-mist', name: 'Strange Mist', text: 'Enemies in smoke are Vulnerable, and deal 15% less.', perks: { mist: 15 }, mastery: mastery(20, 'use', 'bombs thrown', 'they deal 20% less', { perks: { mist: 5 } }, { skills: ['smoke bomb'] }) },
  { id: 'r-distrust', name: 'Distrust', text: 'With 2 or more enemies in smoke, they all lose 1 Defense for the fight.', perks: { distrust: 1 } },
  { id: 'r-whisper', name: 'Whisper', text: 'A skill. Swift: choose an enemy in smoke, then an enemy its attack can reach. This turn it attacks that one instead of you. Ready every third turn.', adds: WHISPER, mastery: mastery(20, 'use', 'enemies turned', 'it is ready a turn sooner', { skills: skill('whisper', { cooldown: -1 }) }, { skills: ['whisper'] }) },
  { id: 'r-contagion', name: 'Contagion', text: 'Both the turned enemy and the one it hits are Vulnerable.', perks: { contagion: 1 } },
  { id: 'r-incite-blood', name: 'Blood Incitement', text: 'A turned enemy’s attack adds 2 Bleed.', perks: { inciteBlood: 2 } },
  { id: 'r-misfire', name: 'Misfire', text: 'Whisper also turns ranged and area attacks, though smoke would stop them.', perks: { misfire: 1 } },
  { id: 'r-incite', name: 'Incite Fog', text: 'A turned enemy deals 40% more, and its attack gives you 1 Momentum.', perks: { incite: 40 }, mastery: mastery(20, 'use', 'enemies turned', 'turned enemies deal 60% more', { perks: { incite: 20 } }, { skills: ['whisper'] }) },
  { id: 'r-bystander', name: 'Bystander', text: 'On a turn an enemy is turned, gain 6 Block when your action ends.', perks: { bystander: 6 } },
  { id: 'r-betrayal', name: 'Fog of Betrayal', text: 'An enemy hit by a turned one strikes back at it at once. If either dies, Whisper is ready again, once a turn.', perks: { betrayal: 1 }, mastery: mastery(15, 'use', 'enemies turned', 'turned enemies deal 20% more', { perks: { incite: 20 } }, { skills: ['whisper'] }) },

  // Choking Cloud.
  { id: 'r-concentrate', name: 'Concentrate', text: 'Poison deals 25% more.', perks: { concentrate: 25 } },
  { id: 'r-venom', name: 'Venom', text: 'A skill. Swift: every enemy in smoke gets 3 Poison; one next to you gets it without smoke. Poison: Internal damage equal to its stacks at the end of the enemies’ turn; outside smoke it loses 1 stack each time. Ready every third turn.', adds: VENOM, mastery: mastery(20, 'use', 'uses of Venom', 'it is ready a turn sooner', { skills: skill('venom', { cooldown: -1 }) }, { skills: ['venom'] }) },
  { id: 'r-choke', name: 'Choke', text: 'Enemies with 5 or more Poison are Chilled.', perks: { choke: 1 } },
  { id: 'r-erosion', name: 'Erosion', text: 'Poison also strips that much Block.', perks: { erosion: 1 } },
  { id: 'r-aftermath', name: 'Aftermath', text: 'A poisoned enemy that dies passes half its Poison to the nearest one.', perks: { aftermath: 1 } },
  { id: 'r-ignite', name: 'Ignite', text: 'A skill: set the smoke on fire. Every enemy in it takes 12 Internal damage plus 3 times its Poison. The smoke and the Poison are used up. Ready every fourth turn.', adds: IGNITE, mastery: mastery(15, 'use', 'fires lit', 'it deals 4 more', { skills: skill('ignite', { powerPercent: 40 }) }, { skills: ['ignite'] }) },
  { id: 'r-embers', name: 'Embers', text: 'Enemies hit by Ignite keep 2 Poison.', perks: { embers: 2 } },
  { id: 'r-choking', name: 'Choking Cloud', text: 'When your action ends, smoke drifts 1 tile toward the most enemies and gives 1 Poison to everyone in it. Ignite also reaches 1 tile beyond the smoke.', perks: { choking: 1 }, mastery: mastery(15, 'use', 'fires lit', 'Poison deals 25% more', { perks: { concentrate: 25 } }, { skills: ['ignite'] }) },

  // Unseen.
  { id: 'r-footprints', name: 'No Footprints', text: 'After leaving smoke, you still count as standing in it that turn.', perks: { footprints: 1 } },
  { id: 'r-smoke-rest', name: 'Smoke Rest', text: 'Ending your action in smoke gives 6 Block.', perks: { smokeRest: 6 } },
  { id: 'r-veil', name: 'Ambush Veil', text: 'Your attacks from smoke count as back attacks.', perks: { veil: 1 }, mastery: mastery(30, 'hit', 'back attacks', 'they give 1 Momentum, once a turn', { triggers: [on('hit', [{ type: 'momentum', amount: 1 }], { when: 'back', perTurn: 1 })] }, { when: 'back' }) },
  { id: 'r-ambush-step', name: 'Ambush Step', text: 'Your first Step starting in smoke is Swift.', perks: { ambushStep: 1 } },
  { id: 'r-vanish', name: 'Vanish', text: 'A skill. Swift: you are Hidden until you attack or are hit. Enemies don’t start attacks on you, and those already aimed at you hit the empty air if you then Step away. No cooldown in smoke; else ready every fourth turn.', adds: VANISH, mastery: mastery(20, 'use', 'vanishes', 'it is ready a turn sooner', { skills: skill('vanish', { cooldown: -1 }) }, { skills: ['vanish'] }) },
  { id: 'r-patience', name: 'Patience', text: '20% more damage to your next attack for each turn you started Hidden, up to 3.', perks: { patience: 20 } },
  { id: 'r-quiet', name: 'Quiet Steps', text: 'Skills that don’t deal damage don’t end Hidden.', perks: { quiet: 1 } },
  { id: 'r-mark-prey', name: 'Mark Prey', text: 'The enemy nearest to you when you become Hidden is Vulnerable.', perks: { markPrey: 1 } },
  { id: 'r-assassinate', name: 'Assassinate', text: 'A skill: appear behind an enemy within 3 and strike for 30 Sharp. From Hidden, double. Ready every third turn.', adds: ASSASSINATE, mastery: mastery(15, 'kill', 'Assassinate kills', 'it deals 8 more', { skills: skill('assassinate', { powerPercent: 80 }) }, { skills: ['assassinate'] }) },
  { id: 'r-fangs', name: 'Fangs in the Dark', text: '35% more Crit Damage when attacking from smoke or Hidden.', perks: { fangs: 35 } },
  { id: 'r-exposed', name: 'Exposed', text: 'Oath: hits on you deal 20% more while you aren’t Hidden or in smoke.', perks: { exposed: 20 }, mastery: mastery(20, 'hurt', 'hits taken', 'only 10% more', { perks: { exposed: -10 } }) },
  { id: 'r-unseen', name: 'Unseen', text: 'A kill with Assassinate keeps your turn, leaves smoke on that tile and its neighbours, and makes Vanish ready again.', perks: { unseen: 1 }, mastery: mastery(12, 'kill', 'Assassinate kills', 'it is ready a turn sooner', { skills: skill('assassinate', { cooldown: -1 }) }, { skills: ['assassinate'] }) },

  // Gilded Trickster.
  { id: 'r-lucky', name: 'Lucky Find', text: 'A crit that kills gives 3 gold.', perks: { lucky: 3 } },
  { id: 'r-coin', name: 'Coin Toss', text: 'A skill. Swift, twice a turn: spend 10 gold to float a coin over a tile within 3 until your next turn ends. Your next attack that hits an enemy next to it, or passes through it, also hits the coin: it flies to the nearest other enemy within 4 for 24 Internal damage. If a coin kills, its gold comes back.', adds: COIN_TOSS, mastery: mastery(20, 'use', 'coins thrown', 'a third one each turn', { skills: skill('coin toss', { pp: 1 }) }, { skills: ['coin toss'] }) },
  { id: 'r-gold-shield', name: 'Gold Shield', text: 'A coin that hits gives 3 Block.', perks: { goldShield: 3 } },
  { id: 'r-bribe', name: 'Bribe', text: 'A coin that hits an enemy about to attack makes it deal 25% less.', perks: { bribe: 25 } },
  { id: 'r-high-roller', name: 'High Roller', text: 'With 200 or more gold, coins are free.', perks: { highRoller: 1 } },
  { id: 'r-ricochet', name: 'Ricochet', text: 'A coin flies on by way of your other coins, and deals 50% more for each it passes.', perks: { ricochet: 50 }, mastery: mastery(20, 'hit', 'coin hits', 'each passed coin adds 70%', { perks: { ricochet: 20 } }, { skills: ['coin'] }) },
  { id: 'r-called', name: 'Called Shot', text: 'A coin flies to the weakest enemy in reach, not the nearest.', perks: { called: 1 } },
  { id: 'r-trickster', name: 'Gilded Trickster', text: 'Coins take on what hit them: Bleed, a push, going through a line, a crit. They deal 5% more for every 50 gold you hold, up to 50%.', perks: { trickster: 1 }, mastery: mastery(15, 'kill', 'coin kills', 'a coin that hits gives 4 more Block', { perks: { goldShield: 4 } }, { skills: ['coin'] }) },
];
