// What the Cleric nodes do in a fight (docs/plans/cleric-tree.md). Numbers are stand-ins.

import type { ActionDef } from '../logic/battle.ts';
import type { Trigger } from '../logic/triggers.ts';
import { INSTANT, lineAttack } from './actions.ts';
import type { Build } from './brawl.ts';

export const BATTLE_HEAL: ActionDef = { id: 'battle heal', ...INSTANT, mana: 1, pp: 2, tags: ['swift'], effect: { type: 'mend', range: 3, percent: 16 } };
export const HOLY_BURST: ActionDef = { id: 'holy burst', ...INSTANT, cooldown: 2, effect: { type: 'holyBurst' } };
export const OFFERING: ActionDef = { ...lineAttack('offering', ['internal', 'swift'], { powerPercent: 240, range: 4, seeks: true }), hpCost: 8, cooldown: 2 };
export const CONSECRATE: ActionDef = { id: 'consecrate', ...INSTANT, mana: 1, cooldown: 3, tags: ['swift'], effect: { type: 'consecrate' } };

const skill = (id: string, add: Record<string, number>) => ({ [id]: { add } });
const mastery = (goal: number, event: Trigger['on'], counts: string, gives: string, gain: Pick<Build, 'skills' | 'triggers' | 'perks'>, when: Omit<Trigger, 'do' | 'on'> = {}) => ({ goal, when: { on: event, ...when }, counts, gives, ...gain });
const casts = (id: string) => ({ skills: [id] });

export const CLERIC_BUILDS: Build[] = [
  // --- Entry ---
  { id: 'c-1', name: 'Source of Vigour', text: 'Max HP +15, healing +15%.' },
  { id: 'c-ascetic-endurance', name: 'Ascetic Endurance', text: 'Take 15% less while you have a debuff.', perks: { ascetic: 15 } },
  { id: 'c-merciful-touch', name: 'Merciful Touch', text: 'Each heal adds 4 Block when your action ends. 15% more Crit Damage.', perks: { healBlock: 4 } },
  { id: 'c-sacred-weight', name: 'Sacred Weight', text: 'Blunt attacks ignore 2 Defense and break Block half again as fast.', perks: { sacred: 20 } },

  // --- Axis 1: Healing Turned Around ---
  { id: 'c-battle-heal', name: 'Battle Heal', text: 'A skill. Swift, 1 Mana, twice a turn: heal yourself or an ally within 3 for 16% of Max HP.', adds: BATTLE_HEAL, mastery: mastery(20, 'use', 'heals', 'it heals 20%', { skills: skill('battle heal', { percent: 4 }) }, casts('battle heal')) },
  { id: 'c-swift-prayer', name: 'Swift Prayer', text: 'The first Battle Heal each fight costs no Mana.', perks: { swiftPrayer: 1 } },
  { id: 'c-lingering-vigour', name: 'Lingering Vigour', text: 'The healed one gets 6 Block when your action ends.', perks: { lingering: 6 } },
  { id: 'c-cleansing-touch', name: 'Cleansing Touch', text: 'Battle Heal removes the newest debuff.', perks: { cleanse: 1 } },
  { id: 'c-healing-wave', name: 'Healing Wave', text: 'Battle Heal also deals 80% of the amount (overheal included) as Internal to every enemy next to the one healed.', perks: { wave: 80 }, mastery: mastery(20, 'use', 'heals', 'the wave is 110%', { perks: { wave: 30 } }, casts('battle heal')) },
  { id: 'c-holy-impact', name: 'Holy Impact', text: 'The wave pushes 1 outward.', perks: { holyImpact: 1 } },
  { id: 'c-holy-ring', name: 'Holy Ring', text: 'A wave that hits 2 or more gives 1 Momentum, once a turn.', perks: { holyRing: 1 } },
  { id: 'c-wide-wave', name: 'Wide Wave', text: 'The wave reaches the 3 nearest enemies within 2.', perks: { wideWave: 1 } },
  { id: 'c-dazzling-wave', name: 'Dazzling Wave', text: 'Enemies the wave hits deal 20% less with their next attack.', perks: { dazzlingWave: 20 } },
  { id: 'c-overflowing-life', name: 'Overflowing Life', text: 'Overheal is kept as Grace (up to 35). Your next hit spends it all as damage past Defense.', perks: { overheal: 1 }, mastery: mastery(25, 'hit', 'hits', 'spending 20 or more makes the target Vulnerable just before', { perks: { graceExpose: 1 } }) },
  { id: 'c-spring-of-grace', name: 'Spring of Grace', text: 'Grace cap +15.', perks: { graceCap: 15 } },
  { id: 'c-grace-burst', name: 'Grace Burst', text: '35% more Crit Damage when spending Grace.', perks: { graceCrit: 35 } },
  { id: 'c-holy-shield', name: 'Holy Shield', text: 'Spending 25 Grace or more at once gives a shield, twice a fight.', perks: { holyShield: 2 } },
  { id: 'c-blessed-surplus', name: 'Blessed Surplus', text: 'Start fights with 10 Grace.', perks: { openGrace: 10 } },
  { id: 'c-holy-burst', name: 'Holy Burst', text: 'A skill: spend all your Grace; every enemy within 2 takes that much, past Defense. Ready every third turn.', adds: HOLY_BURST, mastery: mastery(15, 'use', 'bursts', 'it is ready every other turn', { skills: { 'holy burst': { cooldown: 1 } } }, casts('holy burst')) },
  { id: 'c-afterglow-prayer', name: 'Afterglow Prayer', text: 'Holy Burst leaves you 5 Grace.', perks: { afterglow: 5 } },
  { id: 'c-vow-of-peace', name: 'Vow of Peace', text: 'Oath: your free attack and melee skills deal 30% less.', perks: { peace: 30 }, mastery: mastery(15, 'kill', 'kills with Battle Heal', 'only 10% less', { perks: { peace: -20 } }, casts('battle heal')) },
  { id: 'c-life-overload', name: 'Life Overload', text: 'Battle Heal can target an enemy within 3, for 150% of the heal past Defense. At full HP Grace comes half again as fast, and the cap is 80.', perks: { overload: 1 }, mastery: mastery(25, 'use', 'heals', 'Battle Heal three times a turn', { skills: { 'battle heal': { pp: 3 } } }, casts('battle heal')) },

  // Pain.
  { id: 'c-healing-momentum', name: 'Healing Momentum', text: '25% more on your next melee hit on a turn you healed.', perks: { healSwing: 25 } },
  { id: 'c-pain-deferred', name: 'Pain Deferred', text: '30% of each hit on you lands over your next 2 turns instead; your next melee hit adds it, past Defense.', perks: { defer: 30 }, mastery: mastery(30, 'turn', 'turns', '40% is put off, and 1 Momentum when it lands', { perks: { defer: 10, painMomentum: 1 } }) },
  { id: 'c-endure', name: 'Endure', text: 'Put-off damage lands 20% weaker.', perks: { endure: 20 } },
  { id: 'c-chalice-of-endurance', name: 'Chalice of Endurance', text: 'The Chalice counts HP lost and healed this fight: 10% more Internal damage per 50 (up to 50%), and healing gives 30% of it as Grace.', perks: { chalice: 1 }, mastery: mastery(30, 'hit', 'hits', 'once a fight, a killing hit leaves you at 1 HP and heals a quarter', { perks: { lastDrop: 1 } }) },
  { id: 'c-chalice-blessing', name: 'Chalice Blessing', text: 'Max HP +5 for the fight per 100 counted.', perks: { chaliceBlessing: 5 } },
  { id: 'c-focused-pain', name: 'Focused Pain', text: 'With 150 counted, 40% more Internal Crit Damage.', perks: { focused: 40 } },
  { id: 'c-cycle-prayer', name: 'Cycle Prayer', text: 'A kill on a turn you healed gives a Battle Heal use back, once a turn.', perks: { cycle: 1 } },
  { id: 'c-blood-and-tears', name: 'Blood and Tears', text: 'Losing HP gives 20% of it as Grace.', perks: { tears: 20 } },
  { id: 'c-offering', name: 'Offering', text: 'A skill. Swift, 8 HP: 24 Internal damage to an enemy within 4. Ready every third turn.', adds: OFFERING, mastery: mastery(20, 'hit', 'offerings that hit', 'it deals 4 more', { skills: skill('offering', { powerPercent: 40 }) }, casts('offering')) },
  { id: 'c-willing-heart', name: 'Willing Heart', text: 'Offering also gives 6 Block.', perks: { willing: 6 } },
  { id: 'c-soul-link', name: 'Soul Link', text: 'Battle Heal can brand an enemy within 3 instead. It takes half of what you take, past Defense, and half of what you heal. The brand moves when it dies.', perks: { soulLink: 50 }, mastery: mastery(10, 'kill', 'kills', 'it takes all of what you take', { perks: { soulLink: 50 } }) },
  { id: 'c-patient-strike', name: 'Patient Strike', text: '20% more melee damage while damage is put off.', perks: { patient: 20 } },
  { id: 'c-purge-pain', name: 'Purge Pain', text: 'Battle Heal on yourself clears put-off damage and adds it to the heal.', perks: { purgePain: 1 } },
  { id: 'c-pain-shield', name: 'Pain Shield', text: 'After damage was put off, half of it as Block when your action ends.', perks: { painShield: 1 } },
  { id: 'c-radiance-of-grace', name: 'Radiance of Grace', text: 'With 15 Grace, hits spend 10 at a time. While you hold Grace you take 20% less.', perks: { radiance: 20 }, mastery: mastery(25, 'turn', 'turns', '1 Mana each turn you hold Grace', { perks: { radianceMana: 1 } }) },
  { id: 'c-keep-grace', name: 'Keep Grace', text: 'Spend 5 at a time.', perks: { keepGrace: 1 } },
  { id: 'c-halo', name: 'Halo', text: 'With 20 Grace, enemies next to you deal 25% less.', perks: { halo: 25 } },
  { id: 'c-holy-steps', name: 'Holy Steps', text: 'With 15 Grace, your first Step each turn is Swift.', perks: { holySteps: 1 } },
  { id: 'c-armour-of-light', name: 'Armour of Light', text: 'Defense +2 while you hold 10 Grace.', perks: { lightArmour: 20 } },
  { id: 'c-consecrate', name: 'Consecrate', text: 'A skill. Swift, 1 Mana: your tile and those next to it are holy for 3 turns. You take 15% less there; enemies there take 15% more. Ready every fourth turn.', adds: CONSECRATE, mastery: mastery(15, 'use', 'grounds consecrated', 'it is ready a turn sooner', { skills: { consecrate: { cooldown: 2 } } }, casts('consecrate')) },
  { id: 'c-wide-circle', name: 'Wide Circle', text: 'Holy ground lasts 4 turns.', perks: { wideCircle: 1 } },
  { id: 'c-sanctuary', name: 'Sanctuary', text: 'With 20 Grace when your action ends, every enemy within 2 takes your Grace past Defense and you get 6 Block. Grace isn’t spent.', perks: { sanctuary: 2 }, mastery: mastery(25, 'turn', 'turns', 'it reaches 3', { perks: { sanctuary: 1 } }) },
];
