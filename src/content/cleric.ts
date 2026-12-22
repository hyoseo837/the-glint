// What the Cleric nodes do in a fight (docs/plans/cleric-tree.md). Numbers are stand-ins.

import type { ActionDef } from '../logic/battle.ts';
import type { Trigger } from '../logic/triggers.ts';
import { INSTANT, lineAttack } from './actions.ts';
import type { Build } from './brawl.ts';

export const BATTLE_HEAL: ActionDef = { id: 'battle heal', ...INSTANT, mana: 1, pp: 2, tags: ['swift'], effect: { type: 'mend', range: 3, percent: 16 } };
export const HOLY_BURST: ActionDef = { id: 'holy burst', ...INSTANT, cooldown: 2, effect: { type: 'holyBurst' } };
export const OFFERING: ActionDef = { ...lineAttack('offering', ['internal', 'swift'], { powerPercent: 240, range: 4, seeks: true }), hpCost: 8, cooldown: 2 };
export const CONSECRATE: ActionDef = { id: 'consecrate', ...INSTANT, mana: 1, cooldown: 3, tags: ['swift'], effect: { type: 'consecrate' } };

export const BLESSING: ActionDef = { id: 'blessing and brand', ...INSTANT, mana: 1, pp: 2, cooldown: 2, tags: ['swift'], effect: { type: 'blessing', range: 3 } };
export const PENANCE: ActionDef = { id: 'penance brand', ...INSTANT, pp: 1, tags: ['swift'], effect: { type: 'penance' } };
export const CURSED_TOUCH: ActionDef = { ...lineAttack('cursed touch', ['internal'], { powerPercent: 200, range: 1 }), cooldown: 2 };
export const BITTER_LASH: ActionDef = { ...lineAttack('bitter lash', ['melee', 'blunt'], { powerPercent: 180, range: 1 }), cooldown: 1 };
export const RADIANT_BEAM: ActionDef = { ...lineAttack('radiant beam', ['internal'], { powerPercent: 180, range: 4, pierce: true }), mana: 1, cooldown: 2 };

export const SMITE: ActionDef = { ...lineAttack('smite', ['melee', 'blunt'], { powerPercent: 280, range: 1 }), mana: 1, pp: 2 };
export const HOLY_LEAP: ActionDef = { id: 'holy leap', ...INSTANT, mana: 1, cooldown: 3, effect: { type: 'leap', range: 3 } };
export const SHIELD_BASH: ActionDef = { ...lineAttack('shield bash', ['melee', 'blunt'], { powerPercent: 200, range: 1 }), cooldown: 1 };
export const SHIELD_WALL: ActionDef = { id: 'shield wall', ...INSTANT, cooldown: 3, tags: ['swift'], effect: { type: 'brace' } };
export const RECKLESS_VOW: ActionDef = { id: 'reckless vow', ...INSTANT, cooldown: 3, tags: ['swift'], effect: { type: 'vow' } };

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

  // --- Axis 2: Karma and Penance ---
  { id: 'c-blessing-and-brand', name: 'Blessing and Brand', text: 'A skill. Swift, 1 Mana, twice a turn: Guard yourself for 2 turns (20% less damage, first Step each turn Swift) and make an enemy within 3 Vulnerable. Ready every third turn.', adds: BLESSING, mastery: mastery(30, 'crit', 'crits', 'it is ready every other turn', { skills: { 'blessing and brand': { cooldown: 1 } } }) },
  { id: 'c-holy-brand', name: 'Holy Brand', text: '30% more Crit Damage on enemies you branded.', perks: { holyBrand: 30 } },
  { id: 'c-penance-brand', name: 'Penance Brand', text: 'A skill. Swift, once a turn: take a debuff for 2 turns (Burn, Chill or Vulnerable, the first you lack); 1 Mana, 1 Momentum, and you deal and heal 35% more this turn.', adds: PENANCE, mastery: mastery(15, 'use', 'brands', 'twice a turn', { skills: { 'penance brand': { pp: 1 } } }, casts('penance brand')) },
  { id: 'c-silent-practice', name: 'Silent Practice', text: 'Chill doesn’t stop your first Step each turn.', perks: { silent: 1 } },
  { id: 'c-resonance-of-pain', name: 'Resonance of Pain', text: 'While debuffed, at your turn start and on each new debuff, enemies within 2 take 7 Internal per kind of debuff on you, past Defense; 4 Block per kind when your action ends.', perks: { resonance2: 70, resonanceBlock: 4 }, mastery: mastery(35, 'turn', 'turns', 'they are Chilled too', { perks: { resonanceChill: 1 } }) },
  { id: 'c-wider-pain', name: 'Wider Pain', text: 'Resonance reaches 3.', perks: { widerPain: 1 } },
  { id: 'c-iron-spirit', name: 'Iron Spirit', text: 'While Vulnerable, take 50% less of the bonus.', perks: { ironSpirit: 50 } },
  { id: 'c-contagious-pain', name: 'Contagious Pain', text: 'Enemies Resonance hits catch your first debuff for a turn.', perks: { contagious: 1 } },
  { id: 'c-holy-penance', name: 'Holy Penance', text: 'Defense +3 with 2 or more kinds of debuff on you.', perks: { holyPenance: 30 } },
  { id: 'c-cursed-touch', name: 'Cursed Touch', text: 'A skill: 20 Internal damage to an enemy next to you, and it gets a copy of every debuff on you. Ready every third turn.', adds: CURSED_TOUCH, mastery: mastery(20, 'hit', 'touches that hit', 'it deals 4 more', { skills: skill('cursed touch', { powerPercent: 40 }) }, casts('cursed touch')) },
  { id: 'c-heavy-curse', name: 'Heavy Curse', text: 'Copied debuffs last a turn longer.', perks: { heavyCurse: 1 } },
  { id: 'c-refuse-healing', name: 'Refuse Healing', text: 'Oath: healing you receive is 40% weaker.', perks: { refuse: 40 }, mastery: mastery(30, 'kill', 'kills', 'only 15% weaker', { perks: { refuse: -25 } }) },
  { id: 'c-vessel-of-calamity', name: 'Vessel of Calamity', text: 'Your Burn harms you half as much. With 3 kinds of debuff on you, your hits make their target Vulnerable just before, and your turn starts with 1 Momentum and 1 Mana.', perks: { vessel: 1 }, mastery: mastery(30, 'turn', 'turns', '7 Block per kind', { perks: { resonanceBlock: 3 } }) },

  // Release.
  { id: 'c-ascetic-vigour', name: 'Ascetic Vigour', text: 'A new debuff on you heals 4% of Max HP, once a turn.', perks: { vigour: 4 } },
  { id: 'c-painful-power', name: 'Painful Power', text: '12% more Internal damage per kind of debuff on you.', perks: { painfulPower: 12 } },
  { id: 'c-flagellation', name: 'Flagellation', text: 'While Burning, your first melee hit each turn adds your Burn.', perks: { flagellation: 1 } },
  { id: 'c-karma-ledger', name: 'Karma Ledger', text: 'A new debuff or a Burn biting you gives 1 Karma (up to 6). 12% more Crit Damage per Karma; a debuff ending heals 4% of Max HP.', perks: { karmaCap: 6 }, mastery: mastery(40, 'hit', 'hits', 'at 4 Karma a skill costs 1 less Mana, once a turn', { perks: { karmaCheap: 1 } }) },
  { id: 'c-heavy-karma', name: 'Heavy Karma', text: 'Karma up to 10.', perks: { karmaCap: 4 } },
  { id: 'c-quick-atonement', name: 'Quick Atonement', text: 'At 3 Karma, your debuffs last a turn less with Firm Faith.', perks: { atonement: 1 } },
  { id: 'c-karma-shield', name: 'Karma Shield', text: 'Each debuff gone from you: 6 Block when your action ends.', perks: { karmaShield: 6 } },
  { id: 'c-weight-of-sin', name: 'Weight of Sin', text: 'Your hits ignore 1 Defense per Karma.', perks: { weightOfSin: 10 } },
  { id: 'c-bitter-lash', name: 'Bitter Lash', text: 'A skill: 18 Blunt damage to an enemy next to you, 20% more per kind of debuff on you. Ready every other turn.', adds: BITTER_LASH, mastery: mastery(20, 'hit', 'lashes that hit', 'it deals 4 more', { skills: skill('bitter lash', { powerPercent: 40 }) }, casts('bitter lash')) },
  { id: 'c-sting', name: 'Sting', text: 'Bitter Lash gives 1 Karma.', perks: { sting: 1 } },
  { id: 'c-open-atonement', name: 'Open Atonement', text: 'Oath: after Judgement of Karma you take 20% more until your next turn.', perks: { openWound: 20 }, mastery: mastery(20, 'use', 'brands', 'only 10% more', { perks: { openWound: -10 } }, casts('blessing and brand')) },
  { id: 'c-karma-release', name: 'Karma Release', text: 'With 3 kinds of debuff on you, Blessing and Brand is Judgement of Karma: all your debuffs and Karma go, one 15 beam for each at enemies within 3, past Defense, and they catch the debuffs.', perks: { release2: 1 }, mastery: mastery(20, 'use', 'brands', '19 a beam, and they make targets Vulnerable', { perks: { beamUp: 40 } }, casts('blessing and brand')) },

  // Guardian.
  { id: 'c-warm-guard', name: 'Warm Guard', text: 'Guard heals 8% of Max HP, 3 times a fight.', perks: { warmGuard: 8 } },
  { id: 'c-double-brand', name: 'Double Brand', text: 'Also brands an enemy next to you.', perks: { doubleBrand: 1 } },
  { id: 'c-afterglow', name: 'Afterglow', text: '8 Block when your action ends on the last turn of Guard.', perks: { afterGuard: 8 } },
  { id: 'c-vow-of-protection', name: 'Vow of Protection', text: 'Guard also covers a Decoy or construct beside you. An enemy that hits a Guarded one becomes Vulnerable for a turn.', perks: { vowGuard: 1 }, mastery: mastery(25, 'turn', 'turns', '1 Momentum when a Guarded one is hit, once a turn', { perks: { vowMomentum: 1 } }) },
  { id: 'c-comradeship', name: 'Comradeship', text: 'For allies in co-op; nothing alone yet.' },
  { id: 'c-devoted-guard', name: 'Devoted Guard', text: 'For allies in co-op; nothing alone yet.' },
  { id: 'c-shared-strike', name: 'Shared Strike', text: 'For allies in co-op; nothing alone yet.' },
  { id: 'c-bond-wall', name: 'Bond Wall', text: 'For allies in co-op; nothing alone yet.' },
  { id: 'c-guiding-light', name: 'Guiding Light', text: 'Your hits on enemies you branded and left Vulnerable ignore Defense; while Guarded your first two Steps each turn are Swift.', perks: { guiding: 1 }, mastery: mastery(30, 'kill', 'kills', 'a kill readies Blessing and Brand', { triggers: [{ on: 'kill', do: [{ type: 'ready', skill: 'blessing and brand' }] }] }) },
  { id: 'c-holy-wind', name: 'Holy Wind', text: 'Your first Step after Blessing and Brand is Swift.', perks: { holyWind: 1 } },
  { id: 'c-shining-charge', name: 'Shining Charge', text: 'While Guarded, 12% more per tile moved this turn.', perks: { shining: 12 } },
  { id: 'c-radiant-shield', name: 'Radiant Shield', text: 'Move 2 tiles or more while Guarded: a shield, twice a fight.', perks: { radiantShield: 2 } },
  { id: 'c-light-of-judgement', name: 'Light of Judgement', text: 'Hits on Vulnerable enemies take a shield off first.', perks: { judgeLight: 1 } },
  { id: 'c-radiant-beam', name: 'Radiant Beam', text: 'A skill, 1 Mana: 18 Internal damage to everyone in a straight line of 4. Ready every third turn.', adds: RADIANT_BEAM, mastery: mastery(20, 'hit', 'beams that hit', 'it deals 4 more', { skills: skill('radiant beam', { powerPercent: 40 }) }, casts('radiant beam')) },
  { id: 'c-bright-path', name: 'Bright Path', text: 'Radiant Beam makes the first enemy it hits Vulnerable.', perks: { brightPath: 1 } },
  { id: 'c-high-priests-mandate', name: 'High Priest’s Mandate', text: 'While Guarded your skills reach 2 further, you crit 25% harder on enemies you branded, and your first attack each turn also reaches those beside its target at 60%.', perks: { mandate: 60 }, mastery: mastery(25, 'hit', 'hits', '85%, and 1 Mana when it spreads', { perks: { mandate: 25, mandateMana: 1 } }) },

  // --- Axis 3: Smite ---
  { id: 'c-alms-of-grace', name: 'Alms of Grace', text: 'Per 50 gold held: 3% more healing (up to 24) and Max HP +2 (up to 20).', perks: { alms: 1 } },
  { id: 'c-firm-faith', name: 'Firm Faith', text: '5 Block when your action ends if you spent Mana or healed. Your debuffs last a turn less.', perks: { firmFaith: 5 } },
  { id: 'c-smite', name: 'Smite', text: 'A skill, 1 Mana, twice a turn: 28 Blunt damage to an enemy next to you, 40% more if you healed or gained a buff.', adds: SMITE, mastery: mastery(25, 'kill', 'kills', '32 damage, and it pushes 1', { skills: { smite: { add: { powerPercent: 40, knockback: 1 } } } }, casts('smite')) },
  { id: 'c-holy-strike', name: 'Holy Strike', text: 'Smite deals 25% more.', perks: { holyStrike: 25 } },
  { id: 'c-divine-punishment', name: 'Divine Punishment', text: 'A Smite crit adds 16 Internal damage past Defense.', perks: { divine: 160 } },
  { id: 'c-faithful-flurry', name: 'Faithful Flurry', text: 'A Smite kill gives a use and 1 Mana back, once a turn.', perks: { faithful: 1 } },
  { id: 'c-consecrated-mace', name: 'Consecrated Mace', text: '5% more Blunt damage per 15 HP healed this fight, up to 60%.', perks: { mace: 5 }, mastery: mastery(40, 'hit', 'hits', 'with 200 healed this fight, melee hits add 7 past Defense', { perks: { maceBlade: 70 } }) },
  { id: 'c-holy-armour', name: 'Holy Armour', text: 'Max HP +25, Defense +1.' },
  { id: 'c-holy-shockwave', name: 'Holy Shockwave', text: 'An enemy that collides deals 10 Internal damage to the enemies beside it.', perks: { shockwave: 100 } },
  { id: 'c-healing-tremor', name: 'Healing Tremor', text: 'Pushing an enemy heals 3% of Max HP, once per enemy per turn.', perks: { tremor: 3 } },
  { id: 'c-weight-of-life', name: 'Weight of Life', text: '35% more Blunt Crit Damage at 80% HP or more.', perks: { weight: 35 } },
  { id: 'c-merciful-beating', name: 'Merciful Beating', text: 'Smite heals you for 15% of its damage and takes 3 Defense off the target for the fight.', perks: { merciful: 30 }, mastery: mastery(30, 'crit', 'crits', 'a Smite crit heals 25% and gives 1 Momentum', { perks: { mercyCrit: 1 } }) },
  { id: 'c-harsh-lesson', name: 'Harsh Lesson', text: 'Merciful Beating takes 4 Defense.', perks: { merciful: 10 } },
  { id: 'c-saving-hand', name: 'Saving Hand', text: 'Overheal from Merciful Beating becomes Grace.', perks: { savingHand: 1 } },
  { id: 'c-penitent-blow', name: 'Penitent Blow', text: 'Smite on an enemy with no Defense makes it Vulnerable just before.', perks: { penitent: 1 } },
  { id: 'c-disabling-blow', name: 'Disabling Blow', text: 'Smitten enemies deal 25% less with their next attack.', perks: { disabling: 25 } },
  { id: 'c-holy-leap', name: 'Holy Leap', text: 'A skill, 1 Mana: jump to a free tile within 3; 12 Blunt damage to everyone beside it, pushed 1. Ready every fourth turn.', adds: HOLY_LEAP, mastery: mastery(15, 'use', 'leaps', 'it is ready a turn sooner', { skills: { 'holy leap': { cooldown: 2 } } }, casts('holy leap')) },
  { id: 'c-heavy-fall', name: 'Heavy Fall', text: 'Holy Leap heals you for 5% of Max HP.', perks: { heavyFall: 5 } },
  { id: 'c-saints-hammer', name: 'Saint’s Hammer', text: 'At 80% HP or more, your short Blunt melee attacks take the 3 tiles in front and push 1.', perks: { hammer: 80 }, mastery: mastery(30, 'hit', 'hits', 'from 65% HP', { perks: { hammer: -15 } }) },

  // The shield.
  { id: 'c-breaking-smite', name: 'Breaking Smite', text: 'Smite breaks Block twice as fast and ignores 3 Defense.', perks: { breaker2: 30 } },
  { id: 'c-shield-bash', name: 'Shield Bash', text: 'A skill: 20 Blunt damage to an enemy next to you plus all your Block, which stays. With this, Block left after the enemies act stays for your turn (up to 20). Ready every other turn.', adds: SHIELD_BASH, perks: { carry: 20 }, mastery: mastery(20, 'hit', 'bashes that hit', 'it deals 4 more', { skills: skill('shield bash', { powerPercent: 40 }) }, casts('shield bash')) },
  { id: 'c-heavy-shield', name: 'Heavy Shield', text: 'You gain 20% more Block.', perks: { blockGain: 20 } },
  { id: 'c-shield-shove', name: 'Shield Shove', text: 'Shield Bash pushes 1 and Chills.', perks: { shove: 1 }, skills: skill('shield bash', { knockback: 1 }) },
  { id: 'c-shield-counter', name: 'Shield Counter', text: 'Block that stops a whole melee hit strikes back for half your Block, once per enemy per turn.', perks: { counter: 50 } },
  { id: 'c-bastion', name: 'Bastion', text: 'Carried Block grows 25% each turn, up to 30% of Max HP.', perks: { bastion: 25 }, mastery: mastery(25, 'turn', 'turns', '40% more Smite Crit Damage at 20 Block', { perks: { bastionCrit: 40 } }) },
  { id: 'c-solid-blow', name: 'Solid Blow', text: '25% more melee damage at 20 Block.', perks: { solid: 25 } },
  { id: 'c-hold-formation', name: 'Hold Formation', text: 'At 20 Block, nothing pushes you.', perks: { holdFast: 1 } },
  { id: 'c-fortify', name: 'Fortify', text: '6 Block when your action ends if you didn’t Step.', perks: { fortify: 6 } },
  { id: 'c-guard-focus', name: 'Guard Focus', text: '4 Block per Mana left when your action ends.', perks: { guardFocus: 4 } },
  { id: 'c-shield-wall', name: 'Shield Wall', text: 'A skill. Swift: 12 Block. Ready every fourth turn.', adds: SHIELD_WALL, mastery: mastery(15, 'use', 'walls raised', 'it is ready a turn sooner', { skills: { 'shield wall': { cooldown: 2 } } }, casts('shield wall')) },
  { id: 'c-thick-plate', name: 'Thick Plate', text: 'Shield Wall gives 4 more.', perks: { thickPlate: 4 } },
  { id: 'c-heavy-plate', name: 'Heavy Plate', text: 'Oath: your Step is ready only every other turn.', skills: { step: { cooldown: 1 } }, mastery: mastery(25, 'use', 'Smites', 'the Step comes back', { skills: { step: { cooldown: 0 } } }, casts('smite')) },
  { id: 'c-unbreakable-judge', name: 'Unbreakable Judge', text: 'Block can carry up to 40% of Max HP. At 15 Block, Smite is Swift and costs no Mana or use, once per enemy per turn.', perks: { judge: 1 }, mastery: mastery(25, 'use', 'Smites', 'each Smite gives 4 Block', { perks: { judgeBlock: 4 } }, casts('smite')) },

  // Low HP.
  { id: 'c-keep-the-wall', name: 'Keep the Wall', text: 'Carry 15 more Block.', perks: { carry: 15 } },
  { id: 'c-desperate-strength', name: 'Desperate Strength', text: '12% more physical damage per tenth of HP lost; at half HP or less, Momentum gains are doubled.', perks: { desperate: 12 }, mastery: mastery(30, 'hit', 'hits', 'at half HP, melee ignores half of Defense', { perks: { desperateMastery: 1 } }) },
  { id: 'c-berserker-rage', name: 'Berserker Rage', text: '10% more Crit Damage per tenth of HP lost.', perks: { berserk: 10 } },
  { id: 'c-last-stand', name: 'Last Stand', text: 'At half HP or less, Block for 15% of HP lost when your action ends.', perks: { lastStand: 15 } },
  { id: 'c-deaths-door', name: 'Death’s Door', text: 'At 30% HP or less, melee hits make their target Vulnerable just before, once per enemy per turn.', perks: { deathsDoor: 1 } },
  { id: 'c-blood-joy', name: 'Blood Joy', text: 'A kill at half HP or less gives 2 Momentum, once a turn.', perks: { bloodJoy: 1 } },
  { id: 'c-reckless-vow', name: 'Reckless Vow', text: 'A skill. Swift, 10% of your HP: your next melee attack this turn deals 60% more. Ready every fourth turn.', adds: RECKLESS_VOW, mastery: mastery(15, 'use', 'vows', 'it is ready a turn sooner', { skills: { 'reckless vow': { cooldown: 2 } } }, casts('reckless vow')) },
  { id: 'c-no-regrets', name: 'No Regrets', text: 'If that attack kills, the HP comes back.', perks: { noRegrets: 1 } },
  { id: 'c-blood-oath', name: 'Blood Oath', text: 'Oath: you can’t heal above half your Max HP.', perks: { healCap: 50 }, mastery: mastery(10, 'kill', 'kills', '65%', { perks: { healCap: 15 } }) },
  { id: 'c-mad-martyr', name: 'Mad Martyr', text: 'Melee attacks cost 10% of your HP and add four times that past Defense. A kill heals a quarter of HP lost and makes your next one crit.', perks: { martyr: 10 }, mastery: mastery(10, 'kill', 'kills', 'the cost is 7%', { perks: { martyr: -3 } }) },
];
