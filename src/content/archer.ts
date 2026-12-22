// What the Archer nodes do in a fight (docs/plans/archer-tree.md: Entry and axis 1). Numbers are stand-ins.

import type { ActionDef } from '../logic/battle.ts';
import type { Trigger, TriggerEffect } from '../logic/triggers.ts';
import { INSTANT, lineAttack } from './actions.ts';
import type { Build } from './brawl.ts';

/** The free attack, in place of Punch. */
export const ARROW_SHOT = lineAttack('arrow shot', ['projectile', 'sharp'], { powerPercent: 200, range: 2 });
export const HEAVY_DRAW: ActionDef = { id: 'heavy draw', ...INSTANT, cooldown: 3, tags: ['swift'], effect: { type: 'draw' } };
export const PIERCING_ARROW: ActionDef = { ...lineAttack('piercing arrow', ['projectile', 'sharp'], { powerPercent: 260, range: 20, pierce: true }), cooldown: 3 };
export const BANK_SHOT: ActionDef = { ...lineAttack('bank shot', ['projectile', 'sharp'], { powerPercent: 260, range: 5, bank: 1 }), cooldown: 1 };
export const SPLIT_ARROW: ActionDef = { ...lineAttack('split arrow', ['projectile', 'sharp'], { powerPercent: 200, range: 2, split: 2, splitPercent: 60 }), cooldown: 2 };
export const SNAP_RELOAD: ActionDef = { ...lineAttack('snap reload', ['projectile', 'sharp', 'swift'], { powerPercent: 200, range: 2 }), cooldown: 3 };
export const ARROW_RAIN: ActionDef = { id: 'arrow rain', ...INSTANT, cooldown: 3, tags: ['projectile', 'sharp'], effect: { type: 'rain', range: 5, powerPercent: 100 } };

const skill = (id: string, add: Record<string, number>) => ({ [id]: { add } });
const on = (event: Trigger['on'], effects: TriggerEffect[], more: Partial<Trigger> = {}): Trigger => ({ on: event, ...more, do: effects });
const mastery = (goal: number, event: Trigger['on'], counts: string, gives: string, gain: Pick<Build, 'skills' | 'triggers' | 'perks'>, when: Omit<Trigger, 'do' | 'on'> = {}) => ({ goal, when: { on: event, ...when }, counts, gives, ...gain });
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
  { id: 'a-armour-piercer', name: 'Armour Piercer', text: 'A headshot goes through every enemy in the line behind the first, leaving each Vulnerable for a turn.', perks: { armourPiercer: 1 }, mastery: mastery(25, 'kill', 'ranged kills', 'pierced enemies lose 1 Defense too', { perks: { shatterHead: 10 } }) },
  { id: 'a-pierced-ankles', name: 'Pierced Ankles', text: 'Enemies a headshot pierces are Chilled.', perks: { ankles: 1 } },
  { id: 'a-chain-exposure', name: 'Chain Exposure', text: 'An arrow through 3 or more enemies can be shot again this turn, once a turn.', perks: { exposure: 1 } },
  { id: 'a-terrain-breaker', name: 'Terrain Breaker', text: 'Headshots break cracked rocks in the line and keep going.', perks: { breaker: 1 } },
  { id: 'a-shatter-warhead', name: 'Shatter Warhead', text: 'Enemies a headshot pierces lose 2 Defense for the fight.', perks: { shatterHead: 20 } },
  { id: 'a-piercing-arrow', name: 'Piercing Arrow', text: 'A skill: 26 Sharp damage to every enemy in a straight line, any distance. Ready every fourth turn.', adds: PIERCING_ARROW, mastery: mastery(30, 'hit', 'enemies hit by it', 'it deals 4 more', { skills: skill('piercing arrow', { powerPercent: 40 }) }, shoots('piercing arrow')) },
  { id: 'a-long-shaft', name: 'Long Shaft', text: 'Piercing Arrow deals 20% more to the last enemy it hits.', perks: { longShaft: 20 } },
  { id: 'a-snipers-recoil', name: 'Sniper’s Recoil', text: 'Oath: after a headshot, your Momentum drops to 0 as your next turn starts.', perks: { recoil: 99 }, mastery: mastery(15, 'kill', 'ranged kills', 'it only drops by 2', { perks: { recoil: -97 } }) },
  { id: 'a-hundred-step-strike', name: 'Hundred-Step Strike', text: 'Headshots deal 130% more and pass through Block and one shield.', perks: { headAdd: 130, through: 1 }, mastery: mastery(15, 'kill', 'ranged kills', 'headshots deal 20% more again', { perks: { headAdd: 20 } }) },

  // Heavy Sniper: Ricochet.
  { id: 'a-perfect-draw', name: 'Perfect Draw', text: 'A Heavy Draw headshot that kills starts the count at 2.', perks: { perfect: 2 } },
  { id: 'a-still-sniper', name: 'Still Sniper', text: 'Heavy Draw headshots deal 35% more if you haven’t Stepped since last turn.', perks: { stillSniper: 35 } },
  { id: 'a-shock-warhead', name: 'Shock Warhead', text: 'A headshot deals 9 damage to the enemies next to its target.', perks: { shockHead: 90 } },
  { id: 'a-bank-shot', name: 'Bank Shot', text: 'A skill: 26 Sharp damage to an enemy no straight arrow reaches. The arrow bounces once off a rock or the board’s edge, and counts as from behind. Ready every other turn.', adds: BANK_SHOT, mastery: mastery(25, 'hit', 'bounced arrows', 'it deals 4 more', { skills: skill('bank shot', { powerPercent: 40 }) }, shoots('bank shot')) },
  { id: 'a-ricochet-spin', name: 'Ricochet Spin', text: '20% more damage for every bounce.', perks: { bounceAdd: 20 } },
  { id: 'a-hidden-line', name: 'Hidden Line', text: 'A bounced arrow passes the first enemy on its way.', perks: { hiddenLine: 1 } },
  { id: 'a-cornered', name: 'Cornered', text: 'A bounced arrow pushes an enemy next to a wall into it.', perks: { cornered: 1 } },
  { id: 'a-angle-read', name: 'Angle Read', text: 'An arrow reaches 1 tile further after a bounce.', perks: { angleRead: 1 } },
  { id: 'a-split-arrow', name: 'Split Arrow', text: 'A skill: an arrow, and 60% of it to up to 2 enemies next to its target. Ready every third turn.', adds: SPLIT_ARROW, mastery: mastery(30, 'hit', 'enemies hit by it', 'it deals 4 more', { skills: skill('split arrow', { powerPercent: 40 }) }, shoots('split arrow')) },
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
];
