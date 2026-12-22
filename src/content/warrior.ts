// What the Warrior nodes do in a fight (docs/design/tree.md → 1. Warrior). Numbers are stand-ins; the percentages of
// tree.md count against Punch, so they're doubled here (Punch is 200% of Power). A point of Defense is 10 here.

import type { ActionDef } from '../logic/battle.ts';
import type { StatusApplication } from '../logic/statuses.ts';
import type { Trigger, TriggerEffect } from '../logic/triggers.ts';
import { INSTANT } from './actions.ts';
import type { Build } from './brawl.ts';

const VULNERABLE: StatusApplication = { id: 'vulnerable', ticks: 999 };
const DAZED: StatusApplication = { id: 'dazed', ticks: 1 };
const CHILLED: StatusApplication = { id: 'chilled', ticks: 1 };
const WEAK = (percent: number): StatusApplication => ({ id: 'weakened', ticks: 1, potency: percent });
const RAM = ['shoulder ram'];
const SLAM = ['lift slam'];

export const LIFT_SLAM: ActionDef = { id: 'lift slam', ...INSTANT, keywords: ['chip'], tags: ['melee', 'blunt'], effect: { type: 'line', powerPercent: 200, range: 1, knockback: 1, collide: 100, wallStatuses: [DAZED] } };
export const SHOULDER_RAM: ActionDef = { id: 'shoulder ram', ...INSTANT, charges: 2, recharge: 3, keywords: ['chip'], tags: ['melee', 'blunt'], effect: { type: 'line', powerPercent: 200, range: 1, wide: true, knockback: 2, collide: 100 } };
export const CHARGE: ActionDef = { id: 'charge', ...INSTANT, cooldown: 3, tags: ['melee', 'swift'], effect: { type: 'charge', range: 4 } };
/** Siege's Step runs the same way. */
export const TRAMPLE: ActionDef = { id: 'trample', ...INSTANT, pp: 2, cooldown: 2, tags: ['melee', 'blunt', 'swift'], effect: { type: 'trample', range: 3, powerPercent: 140 } };
const AROUND = [{ q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 }, { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 }];
export const HARD_STOP: ActionDef = { id: 'hard stop', ...INSTANT, cooldown: 1, keywords: ['chip'], tags: ['melee', 'blunt'], effect: { type: 'hit', powerPercent: 120, perTile: 40, pattern: AROUND, radial: true, knockback: 1, collide: 100, wallStatuses: [DAZED] } };
export const WAR_CRY: ActionDef = { id: 'war cry', ...INSTANT, cooldown: 3, tags: ['swift'], effect: { type: 'cry', radius: 2 } };
export const PILE_DRIVER: ActionDef = { id: 'pile driver', ...INSTANT, cooldown: 2, keywords: ['chip'], tags: ['melee', 'blunt'], effect: { type: 'line', powerPercent: 360, range: 1, pin: true } };
/** Swift: less damage, a little Block and no pushes until the turn ends. */
export const GRIP_STANCE: ActionDef = { id: 'grip stance', ...INSTANT, cooldown: 2, tags: ['swift'], effect: { type: 'block', powerPercent: 100, pattern: [{ q: 0, r: 0 }], stance: 35 } };
/** Cashes in on a push: the hero rushes to one enemy it pushed and hits it. PP 1, no cooldown. */
export const FOLLOW_THROUGH: ActionDef = { id: 'follow through', ...INSTANT, keywords: ['chip'], tags: ['melee', 'blunt', 'swift'], effect: { type: 'pushed', powerPercent: 120 } };
export const HIP_TOSS: ActionDef = { id: 'hip toss', ...INSTANT, cooldown: 2, keywords: ['chip'], tags: ['melee', 'blunt', 'swift'], effect: { type: 'toss', powerPercent: 120 } };
export const STOMP: ActionDef = { id: 'stomp', ...INSTANT, cooldown: 3, keywords: ['chip'], tags: ['melee', 'blunt'], effect: { type: 'stomp', powerPercent: 120 } };
export const SHATTER: ActionDef = { id: 'shatter', ...INSTANT, cost: 1, cooldown: 3, keywords: ['chip'], tags: ['blunt'], effect: { type: 'shatter', radius: 3, powerPercent: 240 } };
export const FINISHER: ActionDef = { id: 'finisher', ...INSTANT, cooldown: 2, keywords: ['chip'], tags: ['melee', 'blunt'], effect: { type: 'line', powerPercent: 240, range: 1, execute: 30 } };
export const HUMAN_SHIELD: ActionDef = { id: 'human shield', ...INSTANT, cooldown: 3, tags: ['swift'], effect: { type: 'grab' } };
export const THROW: ActionDef = { id: 'throw', ...INSTANT, cost: 2, cooldown: 2, keywords: ['chip'], tags: ['melee', 'blunt'], effect: { type: 'throw', range: 3, powerPercent: 400 } };

const slam = (add: Record<string, number>) => ({ 'lift slam': { add } });
const ram = (add: Record<string, number>) => ({ 'shoulder ram': { add } });
const on = (event: Trigger['on'], effects: TriggerEffect[], more: Partial<Trigger> = {}): Trigger => ({ on: event, ...more, do: effects });
const momentum: TriggerEffect = { type: 'momentum', amount: 1 };
const skill = (id: string, set: object) => ({ [id]: { add: set as Record<string, number> } });
const block = (amount: number, per?: Extract<TriggerEffect, { type: 'block' }>['per']): TriggerEffect => ({ type: 'block', amount, ...(per && { per }) });
const status = (s: StatusApplication): TriggerEffect => ({ type: 'status', status: s });
const mastery = (goal: number, event: Trigger['on'], counts: string, gives: string, gain: Pick<Build, 'skills' | 'triggers' | 'perks'> = {}, when: Omit<Trigger, 'do' | 'on'> = {}) => ({ goal, when: { on: event, ...when }, counts, gives, ...gain });
/** Gatekeeper, Echoing Body and their oaths: only with Grip Stance brought. */
const STANCE = ['w-stance'];

export const WARRIOR_BUILDS: Build[] = [
  // --- Entry (w-1 is only stats) ---
  { id: 'w-2', name: 'Sturdy Legs', text: 'Block you gain is 10% more.', perks: { blockGain: 10 } },
  { id: 'w-3', name: 'Strong Legs', text: 'Collisions you cause deal 25% more.', perks: { collidePct: 25 } },
  { id: 'w-4', name: 'Battle Breath', text: 'At the end of a turn, heal 15% of the HP you lost in it.', triggers: [on('turn', [{ type: 'recover', percent: 15 }])] },
  { id: 'w-5', name: 'Fighting Stance', text: 'Melee attacks deal 10% more.', perks: { meleeUp: 10 } },
  { id: 'w-6', name: 'Golden Armour', text: 'For every 50 gold you hold: 3 more Max HP (up to 30), and 1 Block when your action ends (up to 6).', perks: { golden: 3 }, triggers: [on('end', [block(1, 'gold')])] },

  // --- Axis 1: Hold the Line ---
  { id: 'w-stance', name: 'Grip Stance', text: 'A skill. Swift: until the turn ends you take 35% less damage, gain 10 Block and nothing pushes you. Ready every third turn.', adds: GRIP_STANCE, mastery: mastery(30, 'hurt', 'hits taken in Grip Stance', 'Grip Stance takes 45% less damage', { skills: { 'grip stance': { effect: { stance: 45 } } } }, { when: 'stance' }) },
  { id: 'w-practised', name: 'Practised Stance', text: 'Grip Stance gives 6 more Block, and its cooldown is never below 2.', skills: { 'grip stance': { minCooldown: 2, add: { powerPercent: 60 } } } },
  { id: 'w-steel-muscle', name: 'Steel Muscle', text: 'Grip Stance also gives Block equal to 6% of your Max HP, 3 times a fight.', triggers: [on('use', [block(0.06, 'maxHp')], { skills: ['grip stance'], perFight: 3 })] },
  { id: 'w-low-centre', name: 'Low Centre', text: '1 Momentum for each hit taken in Grip Stance, once per enemy per turn.', triggers: [on('hurt', [momentum], { when: 'stance', eachEnemy: true })] },
  { id: 'w-glare', name: 'Glare', text: 'Grip Stance: enemies next to you deal 15% less with their next attack.', triggers: [on('use', [{ type: 'around', powerPercent: 0, statuses: [WEAK(15)] }], { skills: ['grip stance'] })] },

  { id: 'w-iron-skin', name: 'Iron Skin', text: '20 more Max HP and 2 more Defense. You take 3% less damage from hits for each point of Defense (up to 24%).', perks: { ironSkin: 3 }, mastery: mastery(40, 'hurt', 'hits taken', '1 more Defense', { perks: { defenseUp: 10 } }) },
  { id: 'w-stone-body', name: 'Stone Body', text: '2 more Defense. Dazed lasts 1 turn less on you.', perks: { stoneBody: 1 } },
  { id: 'w-unbroken', name: 'Unbroken Will', text: 'At half HP or less, gain Block equal to twice your Defense when your action ends.', triggers: [on('end', [block(2, 'defense')], { hpBelow: 50 })] },
  { id: 'w-iron-jaw', name: 'Iron Jaw', text: 'No single hit takes more than 25% of your Max HP.', perks: { ironJaw: 25 } },
  { id: 'w-heavy-armour', name: 'Heavy Armour', text: '25 more Max HP. A push moves you 1 tile less.', perks: { knockbackResist: 1 } },

  { id: 'w-bulwark', name: 'Bulwark Guard', text: 'A turn without a Step arms Bulwark: 8 Block when your action ends, and the first hit on you then deals 30% less.', perks: { bulwark: 8 }, mastery: mastery(25, 'hurt', 'hits taken with Bulwark up', '2 more Defense against the enemy turn', { perks: { bulwarkDef: 20 } }, { when: 'bulwark' }) },
  { id: 'w-firm-line', name: 'Firm Line', text: '20% more melee damage while Bulwark is armed.', perks: { firmLine: 20 } },
  { id: 'w-raise-shields', name: 'Raise Shields', text: 'Bulwark gives 6 more Block.', perks: { bulwark: 6 } },
  { id: 'w-focused-guard', name: 'Focused Guard', text: 'A turn you use Grip Stance arms Bulwark even if you Stepped.', perks: { focused: 1 } },
  { id: 'w-unmoving', name: 'Unmoving', text: 'Melee attackers that hit you while Bulwark is armed are Chilled.', triggers: [on('hurt', [status(CHILLED)], { when: 'bulwarkMelee' })] },
  { id: 'w-hold-gate', name: 'Hold the Gate', text: 'With Gatekeeper: while Bulwark is armed, your zone reaches enemies 2 tiles away.', perks: { gate: 1 } },

  { id: 'w-oath-still', name: 'Oath of Stillness', text: 'Oath: Step is ready every other turn, and Shadow Leap reaches 1 tile less, while Grip Stance is brought.', needs: STANCE, skills: { step: { cooldown: 1 }, 'shadow leap': { add: { range: -1 } } }, mastery: mastery(30, 'turn', 'turns ended without a Step', 'Step is ready every turn again', { skills: { step: { cooldown: 0 } } }, { when: 'still' }) },
  { id: 'w-gatekeeper', name: 'Gatekeeper', text: 'While Grip Stance is brought: an enemy next to you that Steps takes a 20 Blunt hit and stops there, held for a turn. Nothing pushes you.', needs: STANCE, perks: { zone: 200, knockbackResist: 9 }, mastery: mastery(25, 'hit', 'zone hits', 'zone hits make their target Vulnerable', { triggers: [on('hit', [status(VULNERABLE)], { skills: ['zone'] })] }, { skills: ['zone'] }) },

  { id: 'w-thorns', name: 'Thorns', text: '2 more Defense. Whoever hits you with a melee attack takes Blunt damage: half your Defense.', triggers: [on('hurt', [{ type: 'strikeBack', defensePercent: 50 }], { when: 'melee' })], mastery: mastery(35, 'hurt', 'Thorns hits', 'each Thorns hit gives 1 Momentum, once per enemy per turn', { triggers: [on('hurt', [momentum], { when: 'melee', eachEnemy: true })] }, { when: 'melee' }) },
  { id: 'w-sharp-studs', name: 'Sharp Studs', text: 'Thorns deal Sharp damage, 50% more.', perks: { thornsPlus: 50 } },
  { id: 'w-shock-absorb', name: 'Shock Absorb', text: 'Enemies hurt by Thorns deal 15% less with their next attack.', triggers: [on('hurt', [status(WEAK(15))], { when: 'melee' })] },
  { id: 'w-draw-fire', name: 'Draw Fire', text: "When your action ends, the shown attacks of enemies next to you turn toward you.", triggers: [on('end', [{ type: 'taunt' }])] },
  { id: 'w-spiked-wall', name: 'Spiked Wall', text: 'Gain 4 Block for each enemy next to you when your action ends.', triggers: [on('end', [block(4, 'adjacent')])] },

  { id: 'w-counter-trip', name: 'Outer Trip', text: 'A melee hit your Block, a shield, Grip Stance or Bulwark stops some of pushes the attacker 1 tile and makes it Vulnerable for a turn.', triggers: [on('blocked', [{ type: 'push' }, status({ id: 'vulnerable', ticks: 1 }), status({ id: 'tripped', ticks: 1 })])], mastery: mastery(20, 'blocked', 'trips', 'tripped enemies are Chilled', { triggers: [on('blocked', [status(CHILLED)])] }) },
  { id: 'w-gap-kick', name: 'Gap Kick', text: 'A trip also deals 5 Blunt damage.', triggers: [on('blocked', [{ type: 'strikeBack', powerPercent: 50 }])] },
  { id: 'w-off-balance', name: 'Off Balance', text: 'A tripped enemy pushed into something loses 2 Defense for the fight.', perks: { offBalance: 20 } },
  { id: 'w-ready-guard', name: 'Ready Guard', text: 'The turn after Grip Stance, gain 6 Block when your action ends.', triggers: [on('end', [block(6)], { when: 'afterStance' })] },
  { id: 'w-exploit', name: 'Exploit', text: '25% more Crit Damage on enemies your trips made Vulnerable.', perks: { exploit: 25 } },

  { id: 'w-reversal', name: 'Inner Trip', text: 'A melee hit your Block stops whole leaves the attacker Dazed. Your first melee hit on it next turn makes it Vulnerable again, with 50% more Crit Damage.', triggers: [on('blocked', [status(DAZED), status({ id: 'floored', ticks: 1 })], { when: 'whole' })], mastery: mastery(20, 'crit', 'crits', 'a crit on a Dazed enemy gives 1 Momentum and 6 Block, once per enemy per turn', { triggers: [on('crit', [momentum, block(6)], { when: 'dazed', eachEnemy: true })] }) },

  { id: 'w-grudge', name: 'Grudge', text: 'Damage you take or Block from enemies is stored as Grudge (up to half your Max HP). Your next melee hit adds 60% of it as Blunt damage and empties it.', perks: { grudge: 60 }, mastery: mastery(25, 'hit', 'Grudge releases', 'the hit adds 90% of your Grudge', { perks: { grudge: 30 } }, { when: 'grudge' }) },
  { id: 'w-boiling-blood', name: 'Boiling Blood', text: '30% more Crit Damage with 15 or more Grudge.', perks: { boiling: 30 } },
  { id: 'w-price-pain', name: 'Price of Pain', text: 'At the end of a turn, heal 25% of the HP you lost in it.', triggers: [on('turn', [{ type: 'recover', percent: 25 }])] },
  { id: 'w-overwhelming', name: 'Overwhelming Spirit', text: 'A hit that releases Grudge makes its target Vulnerable just before it lands.', perks: { overwhelm: 1 } },
  { id: 'w-unyielding', name: 'Unyielding', text: 'A kill with Grudge gives Block equal to 8% of your Max HP.', triggers: [on('kill', [block(0.08, 'maxHp')], { when: 'grudge' })] },

  { id: 'w-oath-reckless', name: 'Reckless Spirit', text: 'Oath: Block you gain is 40% less, while Grip Stance is brought.', needs: STANCE, perks: { blockGain: -40 }, mastery: mastery(20, 'kill', 'kills in a turn you were hit', 'only 15% less Block', { perks: { blockGain: 25 } }, { when: 'bloodied' }) },
  { id: 'w-shockwave-body', name: 'Echoing Body', text: 'While Grip Stance is brought: when you are hit, every enemy next to you takes the whole hit as Internal damage, past Defense. At half HP or less it is doubled, and heals you 15% of it once a turn.', needs: STANCE, perks: { echoHeal: 15 }, triggers: [on('hurt', [{ type: 'echo' }])], mastery: mastery(15, 'kill', 'kills with the echo', 'the echo reaches 2 tiles', { perks: { echoRadius: 1 } }, { skills: ['echo'] }) },

  // --- Axis 2: Lift and Slam ---
  { id: 'w-slam', name: 'Lift Slam', text: '', weapon: LIFT_SLAM, mastery: mastery(20, 'slam', 'enemies Lift Slam pushed into something', 'Lift Slam deals 27', { skills: slam({ powerPercent: 70 }) }, { skills: SLAM }) },
  { id: 'w-strong-back', name: 'Strong Back', text: 'Lift Slam deals 25% more.', skills: slam({ powerPercent: 50 }) },
  { id: 'w-crushing-impact', name: 'Crushing Impact', text: 'Collisions you cause deal 50% more.', perks: { collidePct: 50 } },

  // Earthquake.
  { id: 'w-hip-toss', name: 'Hip Toss', text: 'A skill. Swift: tap an enemy next to you, then a free tile next to you: it is put there for 12 Blunt damage, and its attack moves with it. Ready every third turn.', adds: HIP_TOSS, mastery: mastery(30, 'use', 'uses of Hip Toss', 'Hip Toss deals 4 more', { skills: skill('hip toss', { powerPercent: 40 }) }, { skills: ['hip toss'] }) },
  { id: 'w-domino', name: 'Domino', text: 'Hip Toss also hits one enemy next to where it lands.', perks: { domino: 1 } },
  { id: 'w-stomp', name: 'Stomp', text: 'A skill: 12 Blunt damage to an enemy next to you and every enemy connected to it. All are Staggered and Vulnerable. Ready every fourth turn.', adds: STOMP, mastery: mastery(30, 'use', 'uses of Stomp', 'Stomp deals 4 more', { skills: skill('stomp', { powerPercent: 40 }) }, { skills: ['stomp'] }) },
  { id: 'w-spreading', name: 'Spreading Crack', text: 'Stomp deals 5% more for each enemy it reaches.', perks: { spreading: 5 } },
  { id: 'w-resonance-tremor', name: 'Resonance', text: 'A Stomp that reaches 3 or more gives 1 Momentum.', perks: { resonance3: 1 } },
  { id: 'w-roar', name: "Earth's Roar", text: 'Stomp also jumps gaps of 1 tile.', perks: { roar: 1 } },
  { id: 'w-aftershock', name: 'Shatter', text: 'A skill: spend 1 Momentum for 24 Blunt damage to every Vulnerable enemy within 3 tiles. Ready every fourth turn.', adds: SHATTER, mastery: mastery(30, 'use', 'shatters', 'it reaches 4 tiles', { skills: skill('shatter', { radius: 1 }) }, { skills: ['shatter'] }) },
  { id: 'w-collapse', name: 'Collapse', text: '20% more damage to Vulnerable enemies.', perks: { collapse: 20 } },
  { id: 'w-earthquake', name: 'Earthquake', text: 'Each enemy Shatter hits sends 8 Internal damage to every enemy next to it. A Shatter that kills readies Stomp, once a turn.', perks: { quake: 80 }, triggers: [on('kill', [{ type: 'ready', skill: 'stomp' }], { skills: ['shatter'], perTurn: 1 })], mastery: mastery(15, 'kill', 'kills with Shatter', 'Shatter deals 8 more', { skills: skill('shatter', { powerPercent: 80 }) }, { skills: ['shatter'] }) },

  // Champion's Guillotine.
  { id: 'w-battle-surge', name: 'Battle Surge', text: 'Pushing an enemy into a wall or obstacle gives 6 Block.', triggers: [on('slam', [block(6)], { when: 'solid' })] },
  { id: 'w-heavy-slam', name: 'Hurl Down', text: 'An enemy you push into a wall or obstacle loses 2 Defense for the fight.', perks: { hurlDown: 20 } },
  { id: 'w-bone-breaker', name: 'Bone Breaker', text: 'Melee attacks on Vulnerable enemies are Internal, ignore Defense, and have 40% more Crit Damage.', perks: { boneBreaker: 40 }, mastery: mastery(30, 'crit', 'crits', '2 more damage for each point of the target\'s Defense', { perks: { boneDefense: 2 } }) },
  { id: 'w-vital-blow', name: 'Vital Blow', text: '35% more Crit Damage on Dazed enemies.', perks: { vitalBlow: 35 } },
  { id: 'w-armour-crush', name: 'Armour Crush', text: 'Bone Breaker strips Block twice as fast.', perks: { armourCrush: 1 } },
  { id: 'w-bloodlust', name: 'Bloodlust', text: 'A Bone Breaker kill gives Block equal to 10% of your Max HP.', triggers: [on('kill', [block(0.1, 'maxHp')], { when: 'broke' })] },
  { id: 'w-finisher', name: 'Finisher', text: 'A skill: 24 Blunt damage to an enemy next to you. If that leaves it at 30% HP or less, it dies (a boss: 15%), your turn goes on and Finisher is ready again. Ready every third turn.', adds: FINISHER, mastery: mastery(30, 'hit', 'Finisher hits', 'Finisher deals 4 more', { skills: skill('finisher', { powerPercent: 40 }) }, { skills: ['finisher'] }) },
  { id: 'w-crushing-blow', name: 'Crushing Blow', text: 'Lift Slam deals 25% more to enemies above half HP.', perks: { crushingBlow: 25 } },
  { id: 'w-execution-slam', name: "Champion's Guillotine", text: 'After an execution your next Step this turn is Swift, and each execution raises the line by 5% until the turn ends.', perks: { guillotine: 5 }, mastery: mastery(15, 'execute', 'executions', 'the line starts 5% higher', { perks: { executeUp: 5 } }) },

  // Heavenly Throw.
  { id: 'w-big-throw', name: 'Big Throw', text: 'Lift Slam has Knockback 2.', skills: slam({ knockback: 1 }) },
  { id: 'w-repeat-slam', name: 'Repeat Slam', text: '1 Momentum when Lift Slam pushes an enemy into something, once per enemy per turn.', triggers: [on('slam', [momentum], { skills: SLAM, eachEnemy: true })] },
  { id: 'w-shield', name: 'Human Shield', text: 'A skill. Swift: grab an enemy next to you until your next turn. It cannot act, moves with you, and takes the first attack on you from another enemy. A boss cannot be grabbed: it deals 30% less instead. Ready every fourth turn.', adds: HUMAN_SHIELD, mastery: mastery(30, 'use', 'grabs', 'ready every third turn', { skills: { 'human shield': { cooldown: 2 } } }, { skills: ['human shield'] }) },
  { id: 'w-bear-hug', name: 'Bear Hug', text: 'A grabbed enemy takes 8 Blunt damage as your turn starts.', perks: { bearHug: 80 } },
  { id: 'w-tight-grip', name: 'Tight Grip', text: 'A grabbed enemy takes two attacks for you instead of one.', perks: { grip: 1 } },
  { id: 'w-lever', name: 'Lever', text: 'Your next push on an enemy you grabbed goes 2 tiles further.', perks: { lever: 2 } },
  { id: 'w-clinch', name: 'Clinch', text: "Your melee hits leave their target Rooted for a turn: it can't Step. You take 20% less damage from Rooted enemies.", perks: { clinch: 20 }, mastery: mastery(30, 'clinch', 'enemies Rooted', 'your attacks ignore 2 Defense on Rooted enemies', { perks: { clinchShred: 20 } }) },
  { id: 'w-brace-against', name: 'Brace Against', text: 'Gain 6 Block when your action ends if a Rooted or grabbed enemy is next to you.', triggers: [on('end', [block(6)], { when: 'holding' })] },
  { id: 'w-plant-feet', name: 'Plant Feet', text: "If you didn't Step last turn: melee attacks deal 25% more.", perks: { plantFeet: 25 } },
  { id: 'w-throw', name: 'Throw', text: 'A skill: spend 2 Momentum (free on a grabbed enemy): tap an enemy next to you, then a tile within 3 to throw it to, over others. Onto a unit: both take 40 and are Staggered and Vulnerable. Ready every third turn.', adds: THROW, mastery: mastery(30, 'throw', 'throws', 'it throws 4 tiles', { skills: skill('throw', { range: 1 }) }, {}) },
  { id: 'w-gather', name: 'Gather Strength', text: '20% more throw damage. After a Throw, your next Step this turn is Swift.', perks: { gather: 20 } },
  { id: 'w-oath-open', name: 'Wide Open', text: 'Oath: you take 10% more damage, while Throw is brought.', needs: ['w-throw'], perks: { taken: 10 }, mastery: mastery(20, 'kill', 'kills', 'only 5% more', { perks: { taken: -5 } }) },
  { id: 'w-heavenly', name: 'Heavenly Throw', text: "A Throw deals 25% of the thrown enemy's Max HP (at least 40) to everything on and next to the landing tile. The thrown enemy is Dazed, the others Staggered.", perks: { heavenly: 25 }, mastery: mastery(15, 'throw', 'throws', 'throws deal 30% of its Max HP', { perks: { heavenly: 5 } }) },

  // --- Axis 3: Ram and Charge ---
  { id: 'w-charge', name: 'Charge', text: 'A skill. Swift: run up to 4 tiles in a straight line. The first enemy you meet is pushed along in front of you for the tiles left. Ready every fourth turn.', adds: CHARGE, mastery: mastery(30, 'use', 'charges', 'it runs up to 5 tiles', { skills: skill('charge', { range: 1 }) }, { skills: ['charge'] }) },

  // Billiards.
  { id: 'w-steel-shoulder', name: 'Steel Shoulder', text: 'Shoulder Ram deals 20% more, and so do collisions from it and from Charge.', perks: { steel: 20 } },
  { id: 'w-ram', name: 'Shoulder Ram', text: 'A skill: 20 Blunt damage to each enemy in the 3 tiles in front of you, all pushed the same way with Knockback 2. 2 Charges; one comes back every 3 turns.', adds: SHOULDER_RAM, mastery: mastery(30, 'hit', 'Ram hits', 'Shoulder Ram has Knockback 3', { skills: ram({ knockback: 1 }) }, { skills: RAM }) },
  { id: 'w-accelerated', name: 'Accelerated Impact', text: 'Collisions you cause deal 5 more.', perks: { collideFlat: 5 } },
  { id: 'w-bank-off', name: 'Bank Off', text: 'An enemy pushed into the edge of the board slides 1 tile along it.', perks: { bankOff: 1 } },
  { id: 'w-impact-stun', name: 'Reserve Strength', text: 'Shoulder Ram holds 3 Charges.', skills: { 'shoulder ram': { charges: 3 } } },
  { id: 'w-shatter-rock', name: 'Collision Shrapnel', text: 'Collisions deal 50% more, and until your next turn ends a crit on an enemy that collided leaves it Vulnerable.', perks: { shrapnel: 50, hold: 1 }, mastery: mastery(25, 'slam', 'Ram or Charge collisions', 'collisions deal 75% more', { perks: { shrapnel: 25 } }, { skills: [...RAM, 'charge'] }) },
  { id: 'w-chasing', name: 'Chasing Blow', text: '25% more damage to recently pushed enemies.', perks: { chasing: 25 } },
  { id: 'w-disable', name: 'Disable', text: 'Enemies you push deal 25% less with their next attack.', perks: { disable: 25 } },
  { id: 'w-rubble', name: 'Heavy Shoulder', text: 'A Ram that hits 2 or more gives 6 Block.', triggers: [on('attack', [block(6)], { skills: RAM, atLeast: 2 })] },
  { id: 'w-breaker-lines', name: 'Follow Through', text: 'A skill. Swift: tap an enemy you pushed this turn or last. You rush to it, stop next to it and hit it for 12 Blunt damage. PP 1, no cooldown.', adds: FOLLOW_THROUGH, mastery: mastery(20, 'kill', 'kills with Follow Through', 'Follow Through deals 4 more', { skills: skill('follow through', { powerPercent: 40 }) }, { skills: ['follow through'] }) },
  { id: 'w-breakthrough', name: 'Breakthrough', text: '25% more Crit Damage on recently pushed enemies.', perks: { breakthrough: 25 } },
  { id: 'w-billiards', name: 'Billiards', text: 'A pushed enemy that hits another sends it on for the tiles left, at least 1, once each per chain. Each takes the collision damage. A chain that kills gives back a Ram Charge, once a turn.', perks: { billiards: 1 }, mastery: mastery(20, 'chain', 'chains of 3 or more', 'a chain of 3 or more gives back a Ram Charge', { triggers: [on('chain', [{ type: 'ramCharge' }], { atLeast: 3 })] }, { atLeast: 3 }) },

  // Siege Juggernaut.
  { id: 'w-charge-momentum', name: 'Momentum of the Charge', text: 'Your next attack this turn deals 8% more for every tile you moved.', perks: { chargeMomentum: 8 } },
  { id: 'w-advance', name: 'Advance', text: 'Gain 6 Block when your action ends if you moved 3 or more tiles this turn.', triggers: [on('end', [block(6)], { when: 'farMoved' })] },
  { id: 'w-bulldoze', name: 'Relentless Stride', text: 'After you push an enemy, your next Step toward it is Swift and runs up to 3 tiles to it. With several, tap the one you go for.', perks: { stride: 1 }, mastery: mastery(25, 'use', 'strides', 'a stride gives 1 Momentum, once a turn', { triggers: [on('use', [momentum], { skills: ['stride'], perTurn: 1 })] }, { skills: ['stride'] }) },
  { id: 'w-unstoppable-stride', name: 'Unstoppable Stride', text: 'Your first Step each turn is Swift.', perks: { quickStep: 1 } },
  { id: 'w-trample', name: 'Trample', text: 'A skill. Swift: run up to 3 tiles in a straight line, through enemies and cracked rocks. Each enemy takes 14 Blunt damage and is pushed aside; with no room, you stop there. PP 2, ready every third turn.', adds: TRAMPLE, mastery: mastery(30, 'hit', 'enemies run over', 'Trample deals 4 more', { skills: skill('trample', { powerPercent: 40 }) }, { skills: ['trample', 'siege run'] }) },
  { id: 'w-impact-armour', name: 'Impact Armour', text: 'Gain 2 Block for each enemy run over, when your action ends.', triggers: [on('end', [block(2, 'overrun')])] },
  { id: 'w-line-pressure', name: 'Line Pressure', text: 'Enemies you run over are Chilled.', perks: { linePressure: 1 } },
  { id: 'w-vanguard', name: 'Vanguard Breach', text: 'Running over an enemy first breaks half its Block.', perks: { vanguard: 1 } },
  { id: 'w-hard-stop', name: 'Hard Stop', text: 'A skill: 12 Blunt damage to every enemy next to you, 4 more for each tile you moved this turn (up to 8), with Knockback 1. Ready every other turn.', adds: HARD_STOP, mastery: mastery(30, 'hit', 'Hard Stop hits', 'Hard Stop deals 4 more', { skills: skill('hard stop', { powerPercent: 40 }) }, { skills: ['hard stop'] }) },
  { id: 'w-crushing-advance', name: 'Crushing Advance', text: 'After 4 or more tiles moved this turn, Hard Stop has Knockback 2.', perks: { crushAdvance: 1 } },
  { id: 'w-siege', name: 'Siege Juggernaut', text: 'Your Step is a run like Trample, up to 3 tiles. The first kill by running each turn gives Trample 1 PP back.', perks: { siege: 1 }, triggers: [on('kill', [{ type: 'ready', skill: 'trample' }], { skills: ['trample', 'siege run'], perTurn: 1 })], mastery: mastery(20, 'hit', 'enemies run over', "every Step on a fight's first turn is Swift", { perks: { openStep: 1 } }, { skills: ['siege run', 'trample'] }) },

  // Bull Charge.
  { id: 'w-kick-follow', name: 'Hot Pursuit', text: '1 Momentum when Charge pushes an enemy into a wall or obstacle.', triggers: [on('slam', [momentum], { skills: ['charge'], when: 'solid' })] },
  { id: 'w-frenzied', name: 'War Cry', text: 'A skill. Swift: every enemy within 2 tiles is Vulnerable for a turn, and you gain 1 Momentum. Ready every fourth turn.', adds: WAR_CRY, mastery: mastery(30, 'use', 'war cries', 'it reaches 3 tiles', { skills: skill('war cry', { radius: 1 }) }, { skills: ['war cry'] }) },
  { id: 'w-raging', name: 'Raging Power', text: '20% more Crit Damage on Vulnerable enemies with a rock or the edge behind them.', perks: { raging: 20 } },
  { id: 'w-bloody-charge', name: 'Bloody Charge', text: 'Gain 8 Block when your action ends if you hit 2 or more enemies this turn.', triggers: [on('end', [block(8)], { when: 'hitTwo' })] },
  { id: 'w-endless-drive', name: 'Endless Drive', text: 'Using 3 different skills in one turn gives 2 Momentum as the next begins.', triggers: [on('turn', [{ type: 'momentum', amount: 2 }], { when: 'threeSkills' })] },
  { id: 'w-pile-driver', name: 'Pile Driver', text: 'A skill: 36 Blunt damage to an enemy next to you. With a rock or the edge right behind it: double damage and Dazed. Ready every third turn.', adds: PILE_DRIVER, mastery: mastery(20, 'hit', 'Pile Driver hits', 'Pile Driver deals 6 more', { skills: skill('pile driver', { powerPercent: 60 }) }, { skills: ['pile driver'] }) },
  { id: 'w-double-ram', name: 'Double Tap', text: 'Hitting the same enemy again in a turn deals 15% more.', perks: { doubleTap: 15 } },
  { id: 'w-oath-charge', name: 'Reckless Charge', text: 'Oath: ranged attacks deal 20% more to you, while Charge is brought.', needs: ['w-charge'], perks: { rangedTaken: 20 }, mastery: mastery(20, 'kill', 'kills', 'only 5% more', { perks: { rangedTaken: -15 } }) },
  { id: 'w-bull-charge', name: 'Bull Charge', text: 'Charge has PP 2. Each further hit on the same enemy in a turn deals 40% more than the last. A Pile Driver kill makes Charge ready again.', perks: { bull: 40 }, skills: { charge: { pp: 2 } }, triggers: [on('kill', [{ type: 'ready', skill: 'charge' }], { skills: ['pile driver'] })], mastery: mastery(15, 'kill', 'kills', 'War Cry is ready a turn sooner', { skills: { 'war cry': { cooldown: 2 } } }) },
];
