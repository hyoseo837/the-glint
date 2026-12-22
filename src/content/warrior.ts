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
/** `runUp`: tiles it can run first, along its line, to get there (Bull Charge gives them). */
export const SHOULDER_RAM: ActionDef = { id: 'shoulder ram', ...INSTANT, charges: 2, recharge: 3, keywords: ['chip'], tags: ['melee', 'blunt'], effect: { type: 'line', powerPercent: 200, range: 1, wide: true, knockback: 2, collide: 100 } };
/** Swift: less damage, a little Block and no pushes until the turn ends. */
export const GRIP_STANCE: ActionDef = { id: 'grip stance', ...INSTANT, cooldown: 2, tags: ['swift'], effect: { type: 'block', powerPercent: 100, pattern: [{ q: 0, r: 0 }], stance: 35 } };
/** Cashes in on pushes: the hero rushes past every enemy it pushed, hitting each. */
export const FOLLOW_THROUGH: ActionDef = { id: 'follow through', ...INSTANT, cooldown: 3, keywords: ['chip'], tags: ['melee', 'blunt', 'swift'], effect: { type: 'pushed', powerPercent: 200 } };
export const HEAVENLY_THROW: ActionDef = { id: 'heavenly throw', ...INSTANT, cost: 2, cooldown: 2, keywords: ['chip'], tags: ['melee', 'blunt'], effect: { type: 'throw', range: 3, powerPercent: 400 } };

const slam = (add: Record<string, number>) => ({ 'lift slam': { add } });
const ram = (add: Record<string, number>) => ({ 'shoulder ram': { add } });
const on = (event: Trigger['on'], effects: TriggerEffect[], more: Partial<Trigger> = {}): Trigger => ({ on: event, ...more, do: effects });
const momentum: TriggerEffect = { type: 'momentum', amount: 1 };
const block = (amount: number, per?: Extract<TriggerEffect, { type: 'block' }>['per']): TriggerEffect => ({ type: 'block', amount, ...(per && { per }) });
const status = (s: StatusApplication): TriggerEffect => ({ type: 'status', status: s });
const mastery = (goal: number, event: Trigger['on'], counts: string, gives: string, gain: Pick<Build, 'skills' | 'triggers' | 'perks'> = {}, when: Omit<Trigger, 'do' | 'on'> = {}) => ({ goal, when: { on: event, ...when }, counts, gives, ...gain });
/** Gatekeeper, Echoing Body and their oaths: only with Grip Stance brought. */
const STANCE = ['w-stance'];

export const WARRIOR_BUILDS: Build[] = [
  // --- Entry (w-1 is only stats) ---
  { id: 'w-2', name: 'Sturdy Legs', text: 'Block you gain is 15% more. A push moves you 1 tile less.', perks: { blockGain: 15, knockbackResist: 1 } },
  { id: 'w-3', name: 'Iron Shins', text: 'Kick deals 4 more and has 1 more Knockback.', skills: { kick: { add: { powerPercent: 40, knockback: 1 } } } },
  { id: 'w-4', name: 'Battle Breath', text: 'At the end of a turn, heal 15% of the HP you lost in it.', triggers: [on('turn', [{ type: 'recover', percent: 15 }])] },
  { id: 'w-5', name: 'Fighting Stance', text: "If you didn't Step last turn: melee attacks deal 20% more.", perks: { plantFeet: 20 } },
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

  { id: 'w-oath-still', name: 'Oath of Stillness', text: 'Oath: Step is ready every other turn, and Shadow Leap and a Bull Charge run reach 1 tile less, while Grip Stance is brought.', needs: STANCE, skills: { step: { cooldown: 1 }, 'shadow leap': { add: { range: -1 } }, 'shoulder ram': { add: { runUp: -1 } } }, mastery: mastery(30, 'turn', 'turns ended without a Step', 'Step is ready every turn again', { skills: { step: { cooldown: 0 } } }, { when: 'still' }) },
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
  { id: 'w-strong-back', name: 'Strong Back', text: 'Lift Slam deals 5 more.', skills: slam({ powerPercent: 50 }) },
  { id: 'w-big-throw', name: 'Big Throw', text: 'Lift Slam has Knockback 2.', skills: slam({ knockback: 1 }) },
  { id: 'w-crushing-impact', name: 'Crushing Impact', text: 'Enemies you push into something take twice the damage.', perks: { collidePct: 100 } },
  { id: 'w-repeat-slam', name: 'Repeat Slam', text: '1 Momentum when Lift Slam pushes an enemy into something, once per enemy per turn.', triggers: [on('slam', [momentum], { skills: SLAM, eachEnemy: true })] },

  { id: 'w-heavy-slam', name: 'Hurl Down', text: 'An enemy you push into a wall or obstacle loses 2 Defense for the fight. A cracked rock breaks, and the enemy is Vulnerable again.', perks: { hurlDown: 20 }, mastery: mastery(25, 'slam', 'enemies pushed into walls', '30% more Crit Damage, and a collision deals 8 more Blunt damage', { perks: { hurlCrit: 30, hurlSplash: 80 } }, { when: 'solid' }) },
  { id: 'w-footlock', name: 'Footlock', text: 'Enemies you push into something are Chilled.', perks: { footlock: 1 } },
  { id: 'w-domino', name: 'Domino', text: 'Two enemies colliding both take 10 more Blunt damage.', perks: { domino: 100 } },
  { id: 'w-takedown', name: 'Takedown Kick', text: 'A kicked enemy that hits something takes twice the damage.', skills: { kick: { add: { collide: 200 } } } },
  { id: 'w-battle-surge', name: 'Battle Surge', text: 'Pushing an enemy into a wall or obstacle gives 6 Block.', triggers: [on('slam', [block(6)], { when: 'solid' })] },

  { id: 'w-aftershock', name: 'Tremor', text: 'Each hit on a Dazed enemy deals 12 Internal damage to every enemy next to it and makes them Vulnerable for a turn.', triggers: [on('hit', [{ type: 'around', powerPercent: 120, statuses: [{ id: 'vulnerable', ticks: 1 }], kind: 'quake' }], { when: 'dazed' })], mastery: mastery(25, 'hit', 'hits on Dazed enemies', 'Tremor deals 17, and takes 1 Defense', { perks: { tremorPlus: 50 } }, { when: 'dazed' }) },
  { id: 'w-spreading', name: 'Spreading Crack', text: 'Enemies hit by Tremor are Chilled.', perks: { tremorChill: 1 } },
  { id: 'w-resonance-tremor', name: 'Resonance', text: 'A Tremor hitting 2 or more gives 1 Momentum, once a turn.', perks: { tremorGain: 1 } },
  { id: 'w-collapse', name: 'Collapse', text: 'Lift Slam deals 30% more to Dazed enemies.', perks: { collapse: 30 } },
  { id: 'w-roar', name: "Earth's Roar", text: 'Tremor reaches the 3 nearest enemies within 2 tiles instead of those next to it.', perks: { roar: 1 } },

  { id: 'w-earthquake', name: 'Earthquake', text: 'Each melee crit Dazes the enemy and those next to it, and lowers their Defense by 2 for the fight.', triggers: [on('crit', [{ type: 'around', powerPercent: 0, statuses: [DAZED], centre: true, shred: 20 }], { when: 'melee' })], mastery: mastery(25, 'crit', 'crits', 'each crit also deals 16 Internal damage, past Defense, to all of them', { triggers: [on('crit', [{ type: 'around', powerPercent: 160, centre: true, noDefense: true }], { when: 'melee' })] }) },

  { id: 'w-bone-breaker', name: 'Bone Breaker', text: 'Melee attacks on Vulnerable enemies are Internal, ignore Defense, and have 40% more Crit Damage.', perks: { boneBreaker: 40 }, mastery: mastery(30, 'crit', 'crits', '2 more damage for each point of the target\'s Defense', { perks: { boneDefense: 2 } }) },
  { id: 'w-armour-crush', name: 'Armour Crush', text: 'Bone Breaker strips Block twice as fast.', perks: { armourCrush: 1 } },
  { id: 'w-vital-blow', name: 'Vital Blow', text: '35% more Crit Damage on Dazed enemies.', perks: { vitalBlow: 35 } },
  { id: 'w-bloodlust', name: 'Bloodlust', text: 'A Bone Breaker kill gives Block equal to 10% of your Max HP.', triggers: [on('kill', [block(0.1, 'maxHp')], { when: 'broke' })] },
  { id: 'w-crushing-blow', name: 'Crushing Blow', text: 'Lift Slam on a Vulnerable enemy removes one shield before it lands.', perks: { crushingBlow: 1 } },

  { id: 'w-execution-slam', name: "Champion's Guillotine", text: 'A melee crit on a Dazed enemy ignores Defense and Block. If it leaves 30% HP or less, the enemy dies (a boss: half that).', perks: { guillotine: 30 }, mastery: mastery(15, 'execute', 'executions', 'it dies at 40% HP or less, and an execution gives 1 Momentum, once a turn', { perks: { guillotine: 10 }, triggers: [on('execute', [momentum], { perTurn: 1 })] }) },

  { id: 'w-plant-feet', name: 'Plant Feet', text: "If you didn't Step last turn: melee attacks deal 35% more and nothing pushes you.", perks: { plantFeet: 35, anchor: 1 }, mastery: mastery(30, 'hit', 'hits while holding your ground', 'the first such attack each turn makes its target Vulnerable just before it lands', { perks: { plantExpose: 1 } }, { when: 'planted' }) },
  { id: 'w-mountain', name: "Mountain's Weight", text: "If you didn't Step last turn: attacks ignore 3 Defense.", perks: { mountain: 30 } },
  { id: 'w-gather', name: 'Gather Strength', text: "If you didn't Step last turn: your first melee hit deals 40% more.", perks: { gather: 40 } },
  { id: 'w-unshaken', name: 'Unshaken', text: "If you didn't Step last turn: your pushes go 1 tile further.", perks: { unshaken: 1 } },
  { id: 'w-heavy-guard', name: 'Heavy Guard', text: "Gain 7 Block when your action ends if you didn't Step this turn.", triggers: [on('end', [block(7)], { when: 'still' })] },

  { id: 'w-clinch', name: 'Clinch', text: "Your melee hits leave their target Rooted for a turn: it can't Step. You take 20% less damage from Rooted enemies.", perks: { clinch: 20 }, mastery: mastery(30, 'clinch', 'enemies Rooted', 'your attacks ignore 2 Defense on Rooted enemies', { perks: { clinchShred: 20 } }) },
  { id: 'w-bear-hug', name: 'Bear Hug', text: '20% more melee damage on Rooted enemies.', perks: { bearHug: 20 } },
  { id: 'w-tight-grip', name: 'Tight Grip', text: 'Clinch leaves enemies Rooted for 2 turns (a boss: 1).', perks: { tight: 1 } },
  { id: 'w-lever', name: 'Lever', text: 'Your pushes on Rooted enemies go 1 tile further.', perks: { lever: 1 } },
  { id: 'w-brace-against', name: 'Brace Against', text: 'Gain 6 Block when your action ends if a Rooted enemy is next to you.', triggers: [on('end', [block(6)], { when: 'holding' })] },

  { id: 'w-oath-open', name: 'Wide Open', text: 'Oath: after Heavenly Throw you take 20% more damage that turn, and can use no Swift skills the next.', needs: ['w-heavenly'], perks: { wideOpen: 20, winded: 1 }, mastery: mastery(15, 'throw', 'throws that Daze two', 'no extra damage taken', { perks: { wideOpen: -20 } }, { atLeast: 2 }) },
  { id: 'w-heavenly', name: 'Heavenly Throw', text: 'A skill: spend 2 Momentum to throw an enemy next to you up to 3 tiles away from you, over others. Onto a unit: both take 40 and are Dazed, and that one is pushed 1. Against a wall or rock: it takes 40 and is Dazed. Ready every third turn.', adds: HEAVENLY_THROW, mastery: mastery(15, 'throw', 'throws', 'it throws 4 tiles, and a throw that kills another refunds the cooldown', { skills: { 'heavenly throw': { add: { range: 1 } } }, perks: { throwRefund: 1 } }) },

  // --- Axis 3: Ram and Charge ---
  { id: 'w-ram', name: 'Shoulder Ram', text: 'A skill: 20 Blunt damage to each enemy in the 3 tiles in front of you, all pushed the same way with Knockback 2. 2 Charges; one comes back every 3 turns.', adds: SHOULDER_RAM, mastery: mastery(30, 'hit', 'Ram hits', 'Shoulder Ram has Knockback 3', { skills: ram({ knockback: 1 }) }, { skills: RAM }) },
  { id: 'w-steel-shoulder', name: 'Steel Shoulder', text: 'Shoulder Ram deals 6 more.', skills: ram({ powerPercent: 60 }) },
  { id: 'w-quick-breath', name: 'Quick Breath', text: 'A Ram Charge comes back every 2 turns.', skills: { 'shoulder ram': { recharge: 2 } } },
  { id: 'w-reserve', name: 'Reserve Strength', text: 'Shoulder Ram holds 3 Charges.', skills: { 'shoulder ram': { charges: 3 } } },
  { id: 'w-shockwave', name: 'Heavy Shoulder', text: 'A Ram that hits 2 or more gives 6 Block.', triggers: [on('attack', [block(6)], { skills: RAM, atLeast: 2 })] },

  { id: 'w-shatter-rock', name: 'Collision Shrapnel', text: 'Ram and Kick collisions deal 50% more.', perks: { shrapnel: 50 }, mastery: mastery(25, 'slam', 'Ram or Kick collisions', 'they deal 75% more', { perks: { shrapnel: 25 } }, { skills: [...RAM, 'kick'] }) },
  { id: 'w-accelerated', name: 'Accelerated Impact', text: 'Collisions deal 35% more.', perks: { accel: 35 } },
  { id: 'w-shattered', name: 'Shattered Bones', text: 'An enemy that collides loses 2 Defense for the fight.', perks: { collideShred: 20 } },
  { id: 'w-bank-off', name: 'Bank Off', text: 'An enemy pushed into the edge of the board slides 1 tile along it.', perks: { bankOff: 1 } },
  { id: 'w-impact-stun', name: 'Impact Stun', text: 'An enemy that collides is Chilled.', perks: { footlock: 1 } },

  { id: 'w-breaker-lines', name: 'Breaker of Lines', text: 'Melee hits on a recently pushed enemy ignore its Defense and have 35% more Crit Damage. Recently pushed: until your next turn ends.', perks: { linebreak: 35 }, mastery: mastery(25, 'hit', 'hits on pushed enemies', 'killing a pushed enemy gives back a Ram Charge', { triggers: [on('kill', [{ type: 'ramCharge' }], { when: 'pushed' })] }, { when: 'pushed' }) },
  { id: 'w-chasing', name: 'Chasing Blow', text: '25% more damage to recently pushed enemies.', perks: { chasing: 25 } },
  { id: 'w-disable', name: 'Disable', text: 'Enemies you push deal 25% less with their next attack.', perks: { disable: 25 } },
  { id: 'w-rubble', name: 'Rubble', text: 'Breaking a cracked rock with an enemy gives 10 Block.', perks: { rubble: 10 } },
  { id: 'w-breakthrough', name: 'Breakthrough', text: '35% more Crit Damage on enemies with no Defense.', perks: { breakthrough: 35 } },

  { id: 'w-follow-through', name: 'Follow Through', text: 'A skill. Swift: tap an enemy you pushed this turn or last. You rush past every such enemy, nearest first, hit each for 20 Blunt damage, and end next to the one you tapped. Ready 3 turns after you use it.', adds: FOLLOW_THROUGH, mastery: mastery(20, 'kill', 'kills with Follow Through', 'ready 2 turns after you use it', { skills: { 'follow through': { cooldown: 2 } } }, { skills: ['follow through'] }) },

  { id: 'w-billiards', name: 'Billiards', text: 'A pushed enemy that hits another sends it on for the tiles left, at least 1, once each per chain. Each takes the collision damage. A chain that kills gives back a Ram Charge, once a turn.', perks: { billiards: 1 }, mastery: mastery(20, 'chain', 'chains of 3 or more', 'a chain of 3 or more gives back a Ram Charge', { triggers: [on('chain', [{ type: 'ramCharge' }], { atLeast: 3 })] }, { atLeast: 3 }) },

  { id: 'w-bulldoze', name: 'Relentless Stride', text: 'After a Ram or Kick pushes an enemy, your next Step toward it is Swift and runs up to 3 tiles to it, and your next melee hit on it deals 30% more.', triggers: [on('hit', [{ type: 'stride' }], { skills: [...RAM, 'kick'] })], mastery: mastery(25, 'use', 'strides', 'a stride gives 1 Momentum, once a turn', { triggers: [on('use', [momentum], { skills: ['stride'], perTurn: 1 })] }, { skills: ['stride'] }) },
  { id: 'w-unstoppable-stride', name: 'Unstoppable Stride', text: 'Your first Step each turn is Swift.', perks: { quickStep: 1 } },
  { id: 'w-charge-momentum', name: 'Momentum of the Charge', text: '12% more Ram and Lift Slam damage for every tile you moved this turn.', perks: { chargeMomentum: 12 } },
  { id: 'w-kick-follow', name: 'Kick Follow-up', text: 'A Kick right after a Ram is Swift, once a turn.', perks: { kickFollow: 1 } },
  { id: 'w-advance', name: 'Advance', text: 'Step into the tile an enemy was pushed from: 5 Block.', perks: { advance: 5 } },

  { id: 'w-vanguard', name: 'Vanguard Breach', text: "A Lift Slam, Ram or Kick after moving 2 or more tiles in a straight line this turn breaks half the target's Block and pushes the other enemies next to you 1 tile.", perks: { vanguard: 1 }, mastery: mastery(25, 'vanguard', 'breaches', 'the target is made Vulnerable just before the hit, once per enemy per turn', { perks: { vanguardExpose: 1 } }) },
  { id: 'w-impact-armour', name: 'Impact Armour', text: 'Gain 8 Block when your action ends if you moved 3 or more tiles this turn.', triggers: [on('end', [block(8)], { when: 'farMoved' })] },
  { id: 'w-line-pressure', name: 'Line Pressure', text: 'Enemies pushed by Vanguard Breach are Chilled.', perks: { linePressure: 1 } },
  { id: 'w-momentum-guard', name: 'Momentum Guard', text: 'A Vanguard Breach hit gives 6 Block, once a turn.', triggers: [on('vanguard', [block(6)], { perTurn: 1 })] },
  { id: 'w-crushing-advance', name: 'Crushing Advance', text: 'A Kick after moving 2 or more tiles in a straight line has 1 more Knockback.', perks: { crushAdvance: 1 } },

  { id: 'w-siege', name: 'Siege Juggernaut', text: "Your Step is a straight run of up to 3 tiles, through cracked rocks and enemies. Each enemy run over takes 14 Blunt damage and is pushed aside; with no room, you stop there. If you can still act but have nothing in reach, your turn ends.", perks: { siege: 1 }, mastery: mastery(20, 'hit', 'enemies run over', "every Step on a fight's first turn is Swift", { perks: { openStep: 1 } }, { skills: ['siege run'] }) },

  { id: 'w-frenzied', name: 'Frenzied Charge', text: "Your first Ram each turn that hits doesn't end your turn, and your next Lift Slam or Punch is Swift. Lift Slam on the enemy you Rammed deals 35% more.", perks: { frenzy: 35 }, mastery: mastery(20, 'combo', 'Ram and Lift Slam combos', '1 Momentum per combo, once per enemy per turn', { triggers: [on('combo', [momentum], { eachEnemy: true })] }) },
  { id: 'w-double-ram', name: 'Double Ram', text: 'A second Ram in one turn deals 40% more.', perks: { doubleRam: 40 } },
  { id: 'w-raging', name: 'Raging Power', text: '35% more Crit Damage on Ram and Lift Slam at 4 or more Momentum.', perks: { raging: 35 } },
  { id: 'w-bloody-charge', name: 'Bloody Charge', text: 'Gain 8 Block when your action ends if you hit 2 or more enemies this turn.', triggers: [on('end', [block(8)], { when: 'hitTwo' })] },
  { id: 'w-endless-drive', name: 'Endless Drive', text: 'Landing both a Ram and a Lift Slam in one turn gives 1 Momentum as the next begins.', triggers: [on('turn', [momentum], { when: 'bothCharge' })] },

  { id: 'w-oath-charge', name: 'Reckless Charge', text: 'Oath: ranged attacks deal 20% more to you, while Shoulder Ram is brought.', needs: ['w-ram'], perks: { rangedTaken: 20 }, mastery: mastery(20, 'kill', 'Ram kills', 'only 5% more', { perks: { rangedTaken: -15 } }, { skills: RAM }) },
  { id: 'w-bull-charge', name: 'Bull Charge', text: "Shoulder Ram can hit an enemy as far away in a straight line as it would push it, and 1 more (3 tiles): you run up, then ram. A Ram that hits doesn't end your turn; one that hits nobody does. Each further Ram on the same enemy this turn deals 40% more. With a rock or the edge behind it, it isn't pushed but takes 50% more and is Dazed.", perks: { bull: 40 }, skills: { 'shoulder ram': { tags: ['melee', 'blunt', 'swift'], add: { runUp: 2 } } }, mastery: mastery(15, 'kill', 'Ram kills', 'a charging Ram makes its target Vulnerable just before it hits', { perks: { chargeExposes: 1 } }, { skills: RAM }) },
];
