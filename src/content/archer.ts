// What the Archer nodes do in a fight (docs/plans/archer-tree.md: Entry and axis 1). Numbers are stand-ins.

import type { ActionDef } from '../logic/battle.ts';
import type { Trigger, TriggerEffect } from '../logic/triggers.ts';
import { INSTANT, lineAttack } from './actions.ts';
import type { Build } from './brawl.ts';

/** The free attack, in place of Punch. */
export const ARROW_SHOT = lineAttack('arrow shot', ['projectile', 'sharp'], { powerPercent: 200, range: 2 });
export const HEAVY_DRAW: ActionDef = { id: 'heavy draw', ...INSTANT, cooldown: 3, tags: ['swift'], effect: { type: 'draw' } };
export const PIERCING_ARROW: ActionDef = { ...lineAttack('piercing arrow', ['projectile', 'sharp'], { powerPercent: 260, range: 20, pierce: true }), cooldown: 4 };
export const BANK_SHOT: ActionDef = { ...lineAttack('bank shot', ['projectile', 'sharp'], { powerPercent: 260, range: 5, bank: 1 }), cooldown: 2 };
export const SPLIT_ARROW: ActionDef = { ...lineAttack('split arrow', ['projectile', 'sharp'], { powerPercent: 200, range: 2, split: 2, splitPercent: 60 }), cooldown: 3 };
export const SNAP_RELOAD: ActionDef = { ...lineAttack('snap reload', ['projectile', 'sharp', 'swift'], { powerPercent: 200, range: 2 }), cooldown: 3 };
export const ARROW_RAIN: ActionDef = { id: 'arrow rain', ...INSTANT, cooldown: 3, tags: ['projectile', 'sharp'], effect: { type: 'rain', range: 5, powerPercent: 100 } };

export const SHORT_ARROW: ActionDef = { ...lineAttack('short arrow', ['projectile', 'sharp', 'swift'], { powerPercent: 140, range: 2, seeks: true, impale: 1, statuses: [{ id: 'vulnerable', ticks: 1 }] }), pp: 2, cooldown: 1 };
export const PINNING_SHOT: ActionDef = { ...lineAttack('pinning shot', ['projectile', 'blunt'], { powerPercent: 200, range: 2, knockback: 2, collide: 100 }), dazes: true, cooldown: 3 };
export const ROPE_ARROW: ActionDef = { id: 'rope arrow', ...INSTANT, cooldown: 3, tags: ['swift'], effect: { type: 'rope', range: 4, tiles: 2 } };
export const FEATHER_RECALL: ActionDef = { id: 'feather recall', ...INSTANT, cooldown: 2, tags: ['swift', 'internal'], effect: { type: 'recall', radius: 2, powerPercent: 130 } };
export const LEAD_SHAFT: ActionDef = { ...lineAttack('lead shaft', ['projectile', 'sharp'], { powerPercent: 240, range: 2, seeks: true, impale: 2 }), cooldown: 3 };

export const SNARE_LEAP: ActionDef = { id: 'snare leap', ...INSTANT, cooldown: 3, cost: 1, pp: 1, tags: ['swift'], effect: { type: 'snare', far: 2 } };
export const OVERWATCH: ActionDef = { id: 'overwatch', ...INSTANT, cooldown: 3, tags: ['projectile', 'sharp'], effect: { type: 'watch' } };
export const BAIT: ActionDef = { id: 'bait', ...INSTANT, cooldown: 4, tags: ['swift'], effect: { type: 'bait', range: 4 } };
export const PARTING_SHOT: ActionDef = { ...lineAttack('parting shot', ['projectile', 'sharp', 'swift'], { powerPercent: 160, range: 2, seeks: true, hop: true }), cooldown: 2 };

const skill = (id: string, add: Record<string, number>) => ({ [id]: { add } });
const on = (event: Trigger['on'], effects: TriggerEffect[], more: Partial<Trigger> = {}): Trigger => ({ on: event, ...more, do: effects });
const mastery = (goal: number, event: Trigger['on'], counts: string, gives: string, gain: Pick<Build, 'skills' | 'triggers' | 'perks' | 'modifies'>, when: Omit<Trigger, 'do' | 'on'> = {}) => ({ goal, when: { on: event, ...when }, counts, gives, ...gain });
const shoots = (id: string) => ({ skills: [id] });

export const ARCHER_BUILDS: Build[] = [
  // --- Entry ---
  { id: 'a-1', name: 'Keen Sight', text: 'Ranged skills reach 1 tile further. Crit Damage 15% more.', modifies: { tag: 'projectile', reach: 1 } },
  { id: 'a-bow', name: 'Bow', text: '', weapon: ARROW_SHOT, mastery: mastery(40, 'hit', 'arrows that hit', 'they deal 2 more', { skills: skill('arrow shot', { powerPercent: 20 }) }, shoots('arrow shot')) },
  { id: 'a-barbed-heads', name: 'Barbed Heads', text: 'Ranged hits add 1 Impaled: each makes your hits on that enemy deal 8% more. Up to 5, for 3 turns.', perks: { impale: 1 } },
  { id: 'a-light-quiver', name: 'Light Quiver', text: 'Gain 6 Block when your action ends with no enemy next to you.', perks: { lightQuiver: 6 } },
  { id: 'a-gilded-broadheads', name: 'Gilded Broadheads', text: '1 more ranged damage for every 50 gold you hold (up to 12).', perks: { broadheads: 1 } },

  // --- Axis 1: Hundred-Step Shot ---
  { id: 'a-aim-for-the-vitals', name: 'Aim for the Vitals', text: 'Every 5th ranged shot is a headshot: 220% damage. Swift shots don’t count.', perks: { headshot: 220 }, mastery: mastery(25, 'kill', 'ranged kills', 'headshots deal 250%', { perks: { headshot: 30 } }) },

  // Heavy Sniper: Pierce.
  { id: 'a-true-zero', name: 'True Zero', text: 'Headshots deal 25% more.', perks: { headAdd: 25 } },
  { id: 'a-heavy-draw', name: 'Heavy Draw', text: 'A skill. Swift: your next shot is a headshot, deals 50% more, and doesn’t touch the count. Ready every fourth turn.', adds: HEAVY_DRAW, mastery: mastery(20, 'use', 'draws', 'it is ready a turn sooner', { skills: skill('heavy draw', { cooldown: -1 }) }, shoots('heavy draw')) },
  { id: 'a-steel-string', name: 'Steel String', text: 'Headshots have 40% more Crit Damage.', perks: { headCrit: 40 } },
  { id: 'a-armour-piercer', name: 'Armour Piercer', text: 'A headshot goes through every enemy in the line behind the first, leaving each Vulnerable for a turn.', perks: { armourPiercer: 1 }, mastery: mastery(25, 'kill', 'ranged kills', 'each enemy pierced takes 15% more than the one before', { perks: { pierceRamp: 15 } }) },
  { id: 'a-pierced-ankles', name: 'Pierced Ankles', text: 'Enemies a headshot pierces are Chilled.', perks: { ankles: 1 } },
  { id: 'a-chain-exposure', name: 'Chain Exposure', text: 'An arrow through 3 or more enemies can be shot again this turn, once a turn.', perks: { exposure: 1 } },
  { id: 'a-terrain-breaker', name: 'Terrain Breaker', text: 'Headshots break cracked rocks and one shield in the line and keep going.', perks: { breaker: 1 } },
  { id: 'a-shatter-warhead', name: 'Shatter Warhead', text: 'Enemies a headshot pierces lose 2 Defense for the fight.', perks: { shatterHead: 20 } },
  { id: 'a-piercing-arrow', name: 'Piercing Arrow', text: 'A skill: 26 Sharp damage to every enemy in a straight line, any distance. Ready every fifth turn.', adds: PIERCING_ARROW, mastery: mastery(30, 'hit', 'enemies hit by it', 'it deals 4 more', { skills: skill('piercing arrow', { powerPercent: 40 }) }, shoots('piercing arrow')) },
  { id: 'a-long-shaft', name: 'Long Shaft', text: 'Piercing Arrow deals 20% more to the last enemy it hits.', perks: { longShaft: 20 } },
  { id: 'a-snipers-recoil', name: 'Sniper’s Recoil', text: 'Oath: after a headshot, your Momentum drops to 0 as your next turn starts.', perks: { recoil: 99 }, mastery: mastery(15, 'kill', 'ranged kills', 'it only drops by 2', { perks: { recoil: -97 } }) },
  { id: 'a-hundred-step-strike', name: 'Hundred-Step Strike', text: 'Headshots deal 130% more and pass through Block and one shield.', perks: { headAdd: 130, through: 1 }, mastery: mastery(15, 'kill', 'ranged kills', 'every 4th shot is a headshot', { perks: { headFourth: 1 } }) },

  // Heavy Sniper: Ricochet.
  { id: 'a-perfect-draw', name: 'Perfect Draw', text: 'A Heavy Draw headshot that kills starts the count at 2.', perks: { perfect: 2 } },
  { id: 'a-still-sniper', name: 'Still Sniper', text: 'Heavy Draw headshots deal 35% more if you haven’t Stepped since last turn.', perks: { stillSniper: 35 } },
  { id: 'a-shock-warhead', name: 'Shock Warhead', text: 'A headshot deals 9 damage to the enemies next to its target.', perks: { shockHead: 90 } },
  { id: 'a-bank-shot', name: 'Bank Shot', text: 'A skill: 26 Sharp damage to an enemy no straight arrow reaches. The arrow bounces once off a rock or the board’s edge, and counts as from behind. Ready every third turn.', adds: BANK_SHOT, mastery: mastery(25, 'hit', 'bounced arrows', 'it deals 4 more', { skills: skill('bank shot', { powerPercent: 40 }) }, shoots('bank shot')) },
  { id: 'a-ricochet-spin', name: 'Ricochet Spin', text: '20% more damage for every bounce.', perks: { bounceAdd: 20 } },
  { id: 'a-hidden-line', name: 'Hidden Line', text: 'A bounced arrow passes the first enemy on its way.', perks: { hiddenLine: 1 } },
  { id: 'a-cornered', name: 'Cornered', text: 'A bounced arrow pushes an enemy next to a wall into it.', perks: { cornered: 1 } },
  { id: 'a-angle-read', name: 'Angle Read', text: 'An arrow reaches 1 tile further after a bounce.', perks: { angleRead: 1 } },
  { id: 'a-split-arrow', name: 'Split Arrow', text: 'A skill: an arrow, and 60% of it to up to 2 enemies next to its target. Ready every fourth turn.', adds: SPLIT_ARROW, mastery: mastery(30, 'hit', 'enemies hit by it', 'it deals 4 more', { skills: skill('split arrow', { powerPercent: 40 }) }, shoots('split arrow')) },
  { id: 'a-third-head', name: 'Third Head', text: 'Split Arrow reaches 3 enemies beside its target.', perks: { thirdHead: 1 } },
  { id: 'a-trick-shot-master', name: 'Trick Shot Master', text: 'All your arrows may bounce once, Bank Shot twice. Each bounce adds 30% damage.', perks: { trick: 1 }, mastery: mastery(15, 'kill', 'ranged kills', 'each bounce adds 20% more again', { perks: { bounceAdd: 20 } }) },

  // Light Bow.
  { id: 'a-opening-aim', name: 'Opening Aim', text: 'The count toward a headshot starts each fight at 2.', perks: { openAim: 2 } },
  { id: 'a-focused-breath', name: 'Focused Breath', text: '1 more Momentum on a turn with a headshot, once a turn.', perks: { focused: 1 } },
  { id: 'a-spot-the-vital', name: 'Spot the Vital', text: 'A headshot makes its target Vulnerable just before it hits, once a turn.', perks: { spotVital: 1 } },
  { id: 'a-light-bow', name: 'Light Bow', text: 'Every 3rd shot is a headshot, and Swift shots count. Headshots deal 50% less.', perks: { lightBow: 1, headAdd: -50 }, mastery: mastery(45, 'hit', 'arrows that hit', 'headshots deal only 25% less', { perks: { headAdd: 25 } }) },
  { id: 'a-quick-pulls', name: 'Quick Pulls', text: 'From your second shot in a turn, 20% more damage.', perks: { quickPulls: 20 } },
  { id: 'a-weak-spot-flurry', name: 'Weak-Spot Flurry', text: 'A headshot crit adds 1 Bleed.', perks: { weakFlurry: 1 } },
  { id: 'a-light-steps', name: 'Light Steps', text: 'After a headshot, your next Step is Swift, once a turn.', perks: { lightSteps: 1 } },
  { id: 'a-volley-guard', name: 'Volley Guard', text: '3 or more shots in a turn give 8 Block when your action ends.', perks: { volleyGuard: 8 } },
  { id: 'a-snap-reload', name: 'Snap Reload', text: 'A skill. Swift: an arrow that doesn’t end your turn. It counts toward the headshot. Ready every fourth turn.', adds: SNAP_RELOAD, mastery: mastery(25, 'use', 'snap shots', 'it is ready a turn sooner', { skills: skill('snap reload', { cooldown: -1 }) }, shoots('snap reload')) },
  { id: 'a-gap-shot', name: 'Gap Shot', text: '20% more ranged damage to Vulnerable enemies.', perks: { gapShot: 20 } },
  { id: 'a-retrieve-round', name: 'Retrieve Round', text: 'A headshot that kills can be shot again this turn, once a turn.', perks: { retrieve2: 1 } },
  { id: 'a-lethal-reload', name: 'Lethal Reload', text: 'Every 2 ranged crits take a turn off your other ranged skills’ cooldowns, once a turn.', perks: { lethal: 2 } },
  { id: 'a-building-intent', name: 'Building Intent', text: '8% more Crit Damage for every shot counted toward a headshot.', perks: { building: 8 } },
  { id: 'a-arrow-rain', name: 'Arrow Rain', text: 'A skill: 10 Sharp damage to every enemy on a tile within 5 and next to it. Counts as 2 shots. Ready every fourth turn.', adds: ARROW_RAIN, mastery: mastery(30, 'hit', 'enemies rained on', 'it deals 2 more', { skills: skill('arrow rain', { powerPercent: 20 }) }, shoots('arrow rain')) },
  { id: 'a-heavy-rain', name: 'Heavy Rain', text: 'Arrow Rain deals 20% more to enemies you hit last turn.', perks: { heavyRain: 20 } },
  { id: 'a-light-shafts', name: 'Light Shafts', text: 'Oath: headshots deal 20% less.', perks: { headAdd: -20 }, mastery: mastery(15, 'kill', 'ranged kills', 'the penalty goes', { perks: { headAdd: 20 } }) },
  { id: 'a-gale-volley', name: 'Gale Volley', text: 'Every 2nd shot is a headshot. A headshot crit gives 1 Momentum and the skill back, once per enemy per turn.', perks: { gale: 1 }, triggers: [], mastery: mastery(40, 'crit', 'crits', 'headshots have 35% more Crit Damage and add 1 Bleed', { perks: { headCrit: 35 }, triggers: [on('crit', [{ type: 'bleed', stacks: 1 }])] }) },

  // --- Axis 2: Short Arrow and Strong Bow ---
  { id: 'a-short-arrow', name: 'Short Arrow', text: 'A skill. Swift, twice a turn: 14 Sharp damage to an enemy within 3. It becomes Vulnerable for a turn and gets 1 Impaled. Ready every other turn.', adds: SHORT_ARROW, mastery: mastery(30, 'hit', 'short arrows that hit', 'three times a turn', { skills: skill('short arrow', { pp: 1 }) }, shoots('short arrow')) },
  { id: 'a-keen-short-arrow', name: 'Keen Short Arrow', text: 'Short Arrow deals 25% more.', skills: skill('short arrow', { powerPercent: 35 }) },

  // Strong Bow.
  { id: 'a-blunt-head', name: 'Blunt Head', text: 'Your arrows push 1.', perks: { bluntHead: 1 }, mastery: mastery(30, 'hit', 'arrows that hit', '20% more arrow damage to recently pushed enemies', { perks: { shoveAim: 20 } }) },
  { id: 'a-impact-arrow', name: 'Impact Arrow', text: 'With Blunt Head, Short Arrow pushes 2.', perks: { impact: 1 } },
  { id: 'a-counterweight', name: 'Counterweight', text: '35% more arrow Crit Damage on recently pushed enemies.', perks: { counterweight: 35 } },
  { id: 'a-splinters', name: 'Splinters', text: 'An arrow that pushes one enemy into another deals 9 damage to both.', perks: { splinters: 90 } },
  { id: 'a-off-balance', name: 'Off Balance', text: 'Enemies your arrows push are Chilled.', perks: { shotChill: 1 } },
  { id: 'a-pinning-shot', name: 'Pinning Shot', text: 'A skill: 20 Blunt damage and push 2. An enemy that hits a rock or the edge also gets 2 Impaled. Ready every fourth turn. Into something solid, its push Dazes.', adds: PINNING_SHOT, mastery: mastery(20, 'hit', 'pinning shots that hit', 'it deals 4 more', { skills: skill('pinning shot', { powerPercent: 40 }) }, shoots('pinning shot')) },
  { id: 'a-crush-arrow', name: 'Crush Arrow', text: '30% more arrow damage to Dazed enemies.', perks: { crush: 30 } },
  { id: 'a-tactical-distance', name: 'Tactical Distance', text: 'When your arrow’s push runs an enemy into something solid, you gain 7 Block when your action ends.', perks: { tactical: 7 } },
  { id: 'a-nailed', name: 'Nailed', text: 'An enemy your arrow’s push runs into something solid is Chilled the turn after.', perks: { nailed: 1 } },
  { id: 'a-wall-breaker', name: 'Wall Breaker', text: 'An enemy your arrow’s push runs into something solid loses 3 Defense for the fight.', perks: { wallBreaker: 30 } },
  { id: 'a-rope-arrow', name: 'Rope Arrow', text: 'A skill. Swift: pull an enemy within 4 up to 2 tiles toward you. Ready every fourth turn.', adds: ROPE_ARROW, mastery: mastery(20, 'use', 'ropes shot', 'it is ready a turn sooner', { skills: { 'rope arrow': { cooldown: 2 } } }, shoots('rope arrow')) },
  { id: 'a-strong-rope', name: 'Strong Rope', text: 'Rope Arrow pulls 3 tiles.', skills: skill('rope arrow', { tiles: 1 }) },
  { id: 'a-armour-breaker-bow', name: 'Armour-Breaker Bow', text: 'Your arrows’ pushes go 1 tile further, and their collisions deal double.', perks: { armourBow: 1 }, mastery: mastery(15, 'kill', 'kills', '20% more arrow damage to Dazed enemies', { perks: { crush: 20 } }) },

  // Feather Recall.
  { id: 'a-barrel-boost', name: 'Barrel Boost', text: 'Short Arrow reaches 1 further and ignores 2 Defense.', perks: { barrel: 20 }, skills: skill('short arrow', { range: 1 }) },
  { id: 'a-quick-exit', name: 'Quick Exit', text: 'After Short Arrow, your next Step this turn is Swift, once a turn.', perks: { quickExit: 1 } },
  { id: 'a-ambush-arrow', name: 'Ambush Arrow', text: 'A Short Arrow from behind has 35% more Crit Damage and gives 1 Momentum, once per enemy per turn.', perks: { ambush: 35 } },
  { id: 'a-barbed-arrow', name: 'Barbed Arrow', text: 'Arrows leave 1 more Impaled, and it lasts 4 turns.', perks: { barbed: 1 }, mastery: mastery(50, 'hit', 'arrows that hit', 'enemies with 3 or more Impaled have 3 less Defense against you', { perks: { barbPierce: 30 } }) },
  { id: 'a-deep-barbs', name: 'Deep Barbs', text: 'Impaled goes up to 7.', perks: { barbCap: 2 } },
  { id: 'a-reckless-archer', name: 'Reckless Archer', text: 'Oath: 15 less Max HP.', mastery: mastery(20, 'kill', 'kills', '10% more Crit Damage on enemies with 4 or more Impaled', { perks: { overload: 10 } }) },
  { id: 'a-feather-recall', name: 'Feather Recall', text: 'A skill. Swift: pull every arrow out of the enemies within 2, 13 Internal damage for each, and 1 Momentum for each enemy, once a turn. Ready every third turn.', adds: FEATHER_RECALL, mastery: mastery(30, 'use', 'recalls', 'it reaches 3', { skills: skill('feather recall', { radius: 1 }) }, shoots('feather recall')) },
  { id: 'a-sharp-extraction', name: 'Sharp Extraction', text: 'Feather Recall deals 17 for each arrow.', perks: { sharpExtract: 40 } },
  { id: 'a-lingering-barb', name: 'Lingering Barb', text: 'Pulling 2 or more leaves 1 Impaled behind.', perks: { lingeringBarb: 1 } },
  { id: 'a-recall-leap', name: 'Recall Leap', text: 'After Feather Recall, your next Step this turn is Swift, once a turn.', perks: { recallLeap: 1 } },
  { id: 'a-blood-shield', name: 'Blood Shield', text: '3 Block for each arrow pulled out.', perks: { bloodShield: 3 } },
  { id: 'a-bloody-quiver', name: 'Bloody Quiver', text: 'Pulling 3 or more from one enemy makes it Vulnerable first and gives back the ranged skills used this turn, once per enemy per turn. That turn, arrows at an enemy next to you count as from behind.', perks: { quiver: 1 }, mastery: mastery(20, 'use', 'recalls', '4 Block for each arrow pulled, when your action ends', { perks: { quiverBlock: 4 } }, shoots('feather recall')) },

  // Pin Cushion.
  { id: 'a-painful-steps', name: 'Painful Steps', text: 'An Impaled enemy takes 3 damage for each when it Steps.', perks: { painful: 30 } },
  { id: 'a-bleeding-barbs', name: 'Bleeding Barbs', text: 'Hitting an enemy with 3 or more Impaled adds 1 Bleed, once per enemy per turn.', perks: { bleedBarbs: 1 } },
  { id: 'a-expose', name: 'Expose', text: 'Short Arrow on an enemy with 2 or more Impaled makes it Vulnerable just before it hits.', perks: { expose: 1 } },
  { id: 'a-lead-shaft', name: 'Lead Shaft', text: 'A skill: 24 Sharp damage to an enemy within 3 and 2 Impaled. An enemy with 3 or more Impaled is Chilled. Ready every fourth turn.', adds: LEAD_SHAFT, mastery: mastery(20, 'hit', 'lead shafts that hit', 'it deals 4 more', { skills: skill('lead shaft', { powerPercent: 40 }) }, shoots('lead shaft')) },
  { id: 'a-heavy-steps', name: 'Heavy Steps', text: 'Chilled enemies get 1 more Impaled from each hit.', perks: { heavySteps: 1 } },
  { id: 'a-heavy-barbs', name: 'Heavy Barbs', text: 'Enemies with 2 or more Impaled deal 20% less.', perks: { heavyBarbs: 20 } },
  { id: 'a-splinter-spread', name: 'Splinter Spread', text: 'An Impaled enemy that dies gives half of it to the enemies next to it.', perks: { spread: 1 } },
  { id: 'a-overload', name: 'Overload', text: '40% more Crit Damage on enemies with 4 or more Impaled.', perks: { overload: 40 } },
  { id: 'a-pin-cushion', name: 'Pin Cushion', text: 'An enemy that reaches 5 Impaled bursts for 50 damage past Defense; every enemy next to it gets 2 Impaled and is Vulnerable for a turn, and can burst in turn. Once per enemy per turn.', perks: { cushion: 5 }, mastery: mastery(15, 'kill', 'kills', 'they burst at 4', { perks: { cushion: -1 } }) },

  // --- Axis 3: Hunting Ground ---
  { id: 'a-weakness-sight', name: 'Weakness Sight', text: '20% more arrow Crit Damage on Vulnerable enemies.', perks: { weakCrit: 20 } },
  { id: 'a-wind-reader', name: 'Wind Reader', text: 'Your arrows pass over the first rock in their way and deal 10% more.', perks: { windReader: 1 } },
  { id: 'a-snare-leap', name: 'Snare Leap', text: 'A skill. Swift, 1 Momentum, once a turn: leave a snare for 2 turns where you stand and leap 2 tiles. An enemy on it is Rooted a turn and Vulnerable.', adds: SNARE_LEAP, mastery: mastery(20, 'use', 'snare leaps', 'it is ready a turn sooner', { skills: { 'snare leap': { cooldown: 2 } } }, shoots('snare leap')) },
  { id: 'a-flexible-landing', name: 'Flexible Landing', text: 'Snare Leap can go 3 tiles.', skills: skill('snare leap', { far: 1 }) },

  // Overwatch.
  { id: 'a-overwatch', name: 'Overwatch', text: 'A skill. Until your next turn, shoot the first 2 enemies that move or attack within your range, 22 Sharp damage each, before they act. Ready every fourth turn.', adds: OVERWATCH, mastery: mastery(20, 'hit', 'Overwatch shots that hit', 'they deal 4 more', { perks: { watchPower: 40 } }, shoots('overwatch')) },
  { id: 'a-precise-watch', name: 'Precise Watch', text: 'Overwatch shots deal 28.', perks: { watchPower: 60 } },
  { id: 'a-watchful', name: 'Watchful', text: 'An Overwatch shot gives 1 Momentum, once a turn.', perks: { watchful: 1 } },
  { id: 'a-weak-point-watch', name: 'Weak-Point Watch', text: 'Overwatch shots leave their target Vulnerable.', perks: { weakWatch: 1 } },
  { id: 'a-stopping-shot', name: 'Stopping Shot', text: 'An Overwatch shot Roots its target.', perks: { stopping: 1 } },
  { id: 'a-ambush-sights', name: 'Ambush Sights', text: 'End a turn without a Step and you lie in ambush: 8 Block, and Overwatch deals 35% more this enemy turn.', perks: { lurk: 8 }, mastery: mastery(20, 'hit', 'Overwatch shots that hit', 'ambush shots Chill their target', { perks: { watchChill: 1 } }, shoots('overwatch')) },
  { id: 'a-concealment', name: 'Concealment', text: '6 more Block in ambush.', perks: { lurk: 6 } },
  { id: 'a-camouflage', name: 'Camouflage', text: 'Ranged hits deal 35% less to you in ambush.', perks: { camouflage: 35 } },
  { id: 'a-opening-shot', name: 'Opening Shot', text: 'Your first arrow after a turn in ambush makes its target Vulnerable just before it hits.', perks: { opening: 1 } },
  { id: 'a-blind-spot', name: 'Blind Spot', text: '45% more Crit Damage on Overwatch from ambush.', perks: { blindSpot: 45 } },
  { id: 'a-fixed-position', name: 'Fixed Position', text: 'Oath: your arrows reach 1 tile less.', modifies: { tag: 'projectile', reach: -1 }, mastery: mastery(20, 'kill', 'Overwatch kills', 'the reach comes back', { modifies: { tag: 'projectile', reach: 1 } }, shoots('overwatch')) },
  { id: 'a-shadow-ambush', name: 'Shadow Ambush', text: 'Overwatch shoots a third time, and a shot at a Rooted or Vulnerable enemy is a headshot.', perks: { shadowAmbush: 1 }, mastery: mastery(15, 'kill', 'Overwatch kills', '15% more Crit Damage in ambush', { perks: { blindSpot: 15 } }, shoots('overwatch')) },

  // Snares.
  { id: 'a-emergency-dodge', name: 'Emergency Dodge', text: '7 Block when your action ends, after a Snare Leap.', perks: { emergency: 7 } },
  { id: 'a-double-snare', name: 'Double Snare', text: 'Snare Leap leaves a second snare beside the first.', perks: { moreSnares: 1 } },
  { id: 'a-leaping-shot', name: 'Leaping Shot', text: 'After the leap, an arrow for 10 at the nearest enemy in range.', perks: { leapShot: 100 } },
  { id: 'a-net-snare', name: 'Net Snare', text: 'A snare going off also Roots every enemy next to it and gives each 1 Impaled.', perks: { net: 1 }, mastery: mastery(20, 'use', 'snare leaps', '1 Momentum when a snare catches 2 or more, once a turn', { perks: { netMomentum: 1 } }, shoots('snare leap')) },
  { id: 'a-tough-net', name: 'Tough Net', text: 'Snares Root for 2 turns, 1 on bosses.', perks: { toughNet: 1 } },
  { id: 'a-prey-spotted', name: 'Prey Spotted', text: 'Your hits ignore the Defense of Rooted enemies.', perks: { prey: 1 } },
  { id: 'a-reuse-snare', name: 'Reuse Snare', text: 'A snare going off brings Snare Leap back a turn sooner, once a turn.', perks: { reuseSnare: 1 } },
  { id: 'a-driving-snare', name: 'Driving Snare', text: 'Pick a direction with each snare: it pushes its enemy 2 tiles that way instead of Rooting it.', perks: { driving: 1 }, mastery: mastery(30, 'slam', 'snares set off', 'they push 3', { perks: { snarePush: 1 } }) },
  { id: 'a-funnel', name: 'Funnel', text: 'Enemies a snare pushes are Chilled.', perks: { funnel: 1 } },
  { id: 'a-rusty-teeth', name: 'Rusty Teeth', text: 'A pushing snare also deals 12 past Defense and takes 3 Defense for the fight.', perks: { rusty: 120 } },
  { id: 'a-spare-snares', name: 'Spare Snares', text: 'Snare Leap leaves one more snare.', perks: { moreSnares: 1 } },
  { id: 'a-chain-snares', name: 'Chain Snares', text: 'A snare set off by an enemy another snare pushed pushes 1 further.', perks: { chainSnares: 1 } },
  { id: 'a-bait', name: 'Bait', text: 'A skill. Swift: put bait on a free tile within 4. Enemies within 3 of it walk to it. Ready every fifth turn.', adds: BAIT, mastery: mastery(20, 'use', 'baits laid', 'it reaches 6', { skills: skill('bait', { range: 2 }) }, shoots('bait')) },
  { id: 'a-fresh-bait', name: 'Fresh Bait', text: 'Enemies next to the bait take 15% more.', perks: { freshBait: 15 } },
  { id: 'a-kill-zone', name: 'Kill Zone', text: 'Enemies on or next to your snares are Vulnerable and take 50% more from you. A hit there gives 1 Momentum, once per enemy per turn.', perks: { killZone: 50 }, mastery: mastery(15, 'kill', 'kills', '15% more in the kill zone', { perks: { killZone: 15 } }) },

  // Hit and run.
  { id: 'a-entangle', name: 'Entangle', text: 'Enemies a snare catches deal 25% less with their next attack.', perks: { entangle: 25 } },
  { id: 'a-wind-step', name: 'Wind Step', text: 'On a turn you Snare Leap, your next arrow deals 35% more, 60% from behind.', perks: { windStep: 35 }, mastery: mastery(25, 'use', 'snare leaps', 'your Step right after one is Swift', { perks: { windFirst: 1 } }, shoots('snare leap')) },
  { id: 'a-circling-shot', name: 'Circling Shot', text: 'Arrows from behind leave 1 more Impaled.', perks: { circling: 1 } },
  { id: 'a-gale-steps', name: 'Gale Steps', text: 'Move 2 tiles or more in a turn: 7 Block when your action ends.', perks: { galeSteps: 7 } },
  { id: 'a-pursuit-shot', name: 'Pursuit Shot', text: 'A ranged skill right after a Step costs 1 less Momentum, once a turn.', perks: { pursuit: 1 } },
  { id: 'a-winds-blessing', name: 'Wind’s Blessing', text: 'Snare Leap gives a shield, twice a fight.', perks: { blessing: 2 } },
  { id: 'a-parting-shot', name: 'Parting Shot', text: 'A skill. Swift: 16 Sharp damage to an enemy in range, and you jump back a tile. Ready every third turn.', adds: PARTING_SHOT, mastery: mastery(20, 'hit', 'parting shots that hit', 'it deals 4 more', { skills: skill('parting shot', { powerPercent: 40 }) }, shoots('parting shot')) },
  { id: 'a-light-landing', name: 'Light Landing', text: '6 Block when your action ends, after a Parting Shot.', perks: { lightLanding: 6 } },
  { id: 'a-light-armour', name: 'Light Armour', text: 'Oath: melee hits deal 20% more to you.', perks: { lightArmour: 20 }, mastery: mastery(30, 'turn', 'turns without being hit', 'only 10% more', { perks: { lightArmour: -10 } }, { when: 'unhit' }) },
  { id: 'a-elusive-hunter', name: 'Elusive Hunter', text: 'A crit or headshot gives 1 Momentum, once per enemy per turn. Your first Step each turn is Swift. After a Step, your arrows get 12% Crit Damage for each tile to the target.', perks: { elusive: 1, elusiveSteps: 1 }, mastery: mastery(25, 'kill', 'kills', 'your first two Steps each turn are Swift', { perks: { elusiveSteps: 1 } }) },
];
