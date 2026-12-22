// What the Mage nodes do in a fight (docs/plans/mage-tree.md). Numbers are stand-ins.

import type { ActionDef } from '../logic/battle.ts';
import type { Trigger } from '../logic/triggers.ts';
import { INSTANT, lineAttack } from './actions.ts';
import type { Build } from './brawl.ts';

export const TALISMAN: ActionDef = { id: 'talisman', ...INSTANT, mana: 2, tags: ['swift', 'spell'], effect: { type: 'talisman', range: 3 } };
export const CHAIN_BLAST: ActionDef = { id: 'chain blast', ...INSTANT, mana: 1, cooldown: 2, tags: ['spell'], effect: { type: 'detonate' } };
export const DRAWING_WIND: ActionDef = { id: 'drawing wind', ...INSTANT, mana: 1, cooldown: 2, tags: ['swift', 'spell'], effect: { type: 'gather', range: 4 } };
export const SPREADING_FLAME: ActionDef = { id: 'spreading flame', ...INSTANT, mana: 1, cooldown: 2, tags: ['swift', 'spell'], effect: { type: 'flame', range: 3 } };
export const FIREBALL: ActionDef = { id: 'fireball', ...INSTANT, mana: 2, cooldown: 1, tags: ['spell', 'internal'], effect: { type: 'area', range: 4, powerPercent: 180 } };
export const FROST_SHATTER: ActionDef = { ...lineAttack('ice shatter', ['spell', 'internal'], { powerPercent: 240, range: 4, seeks: true, shards: 140 }), mana: 2, cooldown: 1 };
export const FROST_NOVA: ActionDef = { id: 'frost nova', ...INSTANT, mana: 1, cooldown: 3, tags: ['swift', 'spell'], effect: { type: 'nova' } };

export const WATER_MIRROR: ActionDef = { id: 'water mirror', ...INSTANT, mana: 2, cooldown: 2, tags: ['swift', 'spell'], effect: { type: 'mirror' } };
export const LIGHT_RAY: ActionDef = { ...lineAttack('light ray', ['spell', 'internal'], { powerPercent: 200, range: 5, pierce: true }), mana: 2, cooldown: 1 };
export const YIN_YANG: ActionDef = { ...lineAttack('yin-yang strike', ['melee', 'blunt'], { powerPercent: 240, range: 1 }), cooldown: 2 };
export const FLYING_SLASH: ActionDef = { ...lineAttack('flying slash', ['melee', 'blunt'], { powerPercent: 120, range: 3, pierce: true, perMana: 60 }), cooldown: 1 };
export const PHASE_SWAP: ActionDef = { id: 'phase swap', ...INSTANT, mana: 1, cooldown: 1, tags: ['swift', 'spell'], effect: { type: 'phase', range: 2 } };
export const BANISH: ActionDef = { id: 'banish', ...INSTANT, mana: 2, cooldown: 2, tags: ['spell'], effect: { type: 'banish', range: 3 } };

export const FLEETING_MOMENT: ActionDef = { id: 'fleeting moment', ...INSTANT, mana: 2, cooldown: 3, tags: ['swift', 'spell'], effect: { type: 'moment', range: 4 } };
export const ECHO: ActionDef = { id: 'echo', ...INSTANT, cooldown: 3, tags: ['swift'], effect: { type: 'echo' } };
export const FORBIDDEN_CHANT: ActionDef = { ...lineAttack('forbidden chant', ['spell', 'internal'], { powerPercent: 360, range: 3, seeks: true, splash: 180 }), mana: 3, cooldown: 1 };
export const BLOOD_SPEAR: ActionDef = { ...lineAttack('blood spear', ['spell', 'internal'], { powerPercent: 300, range: 5 }), hpCost: 10, cooldown: 1 };
export const MANA_SURGE: ActionDef = { id: 'mana surge', ...INSTANT, cooldown: 4, tags: ['swift'], effect: { type: 'manaSurge', gain: 2 } };

const skill = (id: string, add: Record<string, number>) => ({ [id]: { add } });
const mastery = (goal: number, event: Trigger['on'], counts: string, gives: string, gain: Pick<Build, 'skills' | 'triggers' | 'perks'>, when: Omit<Trigger, 'do' | 'on'> = {}) => ({ goal, when: { on: event, ...when }, counts, gives, ...gain });
const casts = (id: string) => ({ skills: [id] });

export const MAGE_BUILDS: Build[] = [
  // --- Entry ---
  { id: 'm-1', name: 'Spiritual Insight', text: 'Max Mana +2. Spells and Internal damage deal 10% more.', perks: { spellUp: 10 } },
  { id: 'm-elemental-affinity', name: 'Elemental Affinity', text: 'Your Burn and Chill last 1 turn longer.', perks: { lasting: 1 } },
  { id: 'm-mana-flow', name: 'Mana Flow', text: 'Spend 2 Mana or more in a turn: 6 Block when your action ends.', perks: { manaFlow: 6 } },
  { id: 'm-gilded-catalyst', name: 'Gilded Catalyst', text: 'Talismans deal 1 more for each 50 gold you hold, up to 12.', perks: { catalyst: 1 } },

  // --- Axis 1: Talismans ---
  { id: 'm-five-element-talisman', name: 'Five-Element Talisman', text: 'A skill. Swift, 2 Mana: mark a tile within 3 for 2 turns. An enemy stepping on it, or your hit on an enemy on it, sets it off: 18 Internal damage to every enemy on and around it.', adds: TALISMAN, mastery: mastery(30, 'use', 'talismans laid', 'they reach 4 tiles', { skills: skill('talisman', { range: 1 }) }, casts('talisman')) },
  { id: 'm-double-carve', name: 'Double Carve', text: 'Blasts deal 20% more.', perks: { carve: 20 } },
  { id: 'm-quick-script', name: 'Quick Script', text: 'Your first Talisman each turn costs 1 less Mana.', perks: { quickScript: 1 } },
  { id: 'm-drawing-seal', name: 'Drawing Seal', text: 'A blast pulls enemies 2 tiles from it one tile closer.', perks: { drawingSeal: 1 } },

  // Fire.
  { id: 'm-fire-seal', name: 'Fire Seal', text: 'Blasts Burn for 2 turns (6 past Defense and Block at the end of the enemy turn). A blast on a burning enemy deals what is left of its Burn at once.', perks: { fireSeal: 1 }, mastery: mastery(25, 'slam', 'talismans set off', 'a Burn set off also makes it Vulnerable', { perks: { flash: 1 } }, casts('talisman')) },
  { id: 'm-fierce-flame', name: 'Fierce Flame', text: 'Burn deals 30% more.', perks: { fierce: 30 } },
  { id: 'm-backfire', name: 'Backfire', text: 'A burning enemy that attacks takes a turn of its Burn at once.', perks: { backfire: 1 } },
  { id: 'm-heat-wall', name: 'Heat Wall', text: 'With any enemy burning: 6 Block when your action ends.', perks: { heatWall: 6 } },
  { id: 'm-chain-blast', name: 'Chain Blast', text: 'A blast also sets off the talismans it reaches, each one 25% stronger than the last. And a skill, 1 Mana: set off all your talismans at once.', adds: CHAIN_BLAST, perks: { chainSeal: 1 }, mastery: mastery(20, 'use', 'chain blasts', 'it is ready a turn sooner', { skills: { 'chain blast': { cooldown: 1 } } }, casts('chain blast')) },
  { id: 'm-residual-mana', name: 'Residual Mana', text: 'Set off 2 or more in a turn: 1 Mana more next turn.', perks: { residual: 1 } },
  { id: 'm-blast-pressure', name: 'Blast Pressure', text: 'An enemy caught by 2 or more blasts at once is Chilled.', perks: { blastPressure: 1 } },
  { id: 'm-remote-trigger', name: 'Remote Trigger', text: 'A new talisman next to an old one sets the old one off.', perks: { remote: 1 } },
  { id: 'm-armour-melt', name: 'Armour Melt', text: 'Blasted enemies lose 2 Defense for the fight.', perks: { armourMelt: 20 } },
  { id: 'm-drawing-wind', name: 'Drawing Wind', text: 'A skill. Swift, 1 Mana: pull every enemy within 2 of a tile one step toward it.', adds: DRAWING_WIND, mastery: mastery(20, 'use', 'winds drawn', 'it is ready a turn sooner', { skills: { 'drawing wind': { cooldown: 1 } } }, casts('drawing wind')) },
  { id: 'm-gust', name: 'Gust', text: 'Drawing Wind also deals 6.', perks: { gust: 60 } },
  { id: 'm-great-mana-drain', name: 'Great Mana Drain', text: 'Oath: Talisman costs 1 more Mana.', perks: { sealCost: 1 }, mastery: mastery(15, 'slam', 'third blasts in a chain', 'the cost comes back down', { perks: { sealCost: -1 } }, casts('chain')) },
  { id: 'm-samadhi-fire', name: 'Samadhi Fire', text: 'From the second talisman set off in a turn, blasts reach 2 tiles, the enemy in the middle is Vulnerable just before, and the ground burns for 2 turns.', perks: { samadhi: 1 }, mastery: mastery(15, 'slam', 'third blasts in a chain', '1 Mana back for a chain, once a turn', { perks: { chainMana: 1 } }, casts('chain')) },

  // Wildfire.
  { id: 'm-ember-keep', name: 'Ember Keep', text: 'A Burn set off by a blast stays for 1 turn.', perks: { emberKeep: 1 } },
  { id: 'm-spreading-flame', name: 'Spreading Flame', text: 'A skill. Swift, 1 Mana: Burn an enemy within 3 for 2 turns. If it already burns, every enemy beside it catches too.', adds: SPREADING_FLAME, mastery: mastery(20, 'use', 'flames spread', 'it reaches 4', { skills: skill('spreading flame', { range: 1 }) }, casts('spreading flame')) },
  { id: 'm-fanned-flames', name: 'Fanned Flames', text: 'Burn that spreads lasts 2 turns.', perks: { fanned: 1 } },
  { id: 'm-scorched-armour', name: 'Scorched Armour', text: 'Burning enemies deal 20% less.', perks: { scorched: 20 } },
  { id: 'm-flare', name: 'Flare', text: 'Hitting an enemy with 2 or more turns of Burn makes it Vulnerable just before, once per enemy per turn.', perks: { flare: 1 } },
  { id: 'm-painful-fire', name: 'Painful Fire', text: '25% more Internal damage to burning enemies.', perks: { painfulFire: 25 } },
  { id: 'm-fireball', name: 'Fireball', text: 'A skill, 2 Mana: 18 Internal damage to a tile within 4 and everyone around it; burning enemies take 40% more. Ready every other turn.', adds: FIREBALL, mastery: mastery(20, 'hit', 'fireball hits', 'it deals 4 more', { skills: skill('fireball', { powerPercent: 40 }) }, casts('fireball')) },
  { id: 'm-dry-tinder', name: 'Dry Tinder', text: 'Fireball makes the enemy in the middle Burn for 1 turn.', perks: { dryTinder: 1 } },
  { id: 'm-wildfire', name: 'Wildfire', text: 'Burn spreads to every enemy beside a burning one, and an enemy starting its turn beside 2 burning ones catches fire. Hitting a burning enemy keeps it burning a turn longer, once per enemy per turn.', perks: { wildfire: 1 }, mastery: mastery(25, 'kill', 'kills', 'Burn deals 30% more', { perks: { fierce: 30 } }) },

  // Frost.
  { id: 'm-lasting-seal', name: 'Lasting Seal', text: 'Talismans last 3 turns.', perks: { seals: 1 } },
  { id: 'm-frost-seal', name: 'Frost Seal', text: 'Blasts Chill. On a Chilled enemy they Freeze it (it can’t act for a turn) and make it Vulnerable.', perks: { frostSeal: 1 }, mastery: mastery(20, 'slam', 'talismans set off', 'Frozen enemies also lose 3 Defense', { perks: { deepFreeze: 30 } }, casts('talisman')) },
  { id: 'm-permafrost', name: 'Permafrost', text: 'Enemies that thaw stay Chilled a turn.', perks: { permafrost: 1 } },
  { id: 'm-frostbite', name: 'Frostbite', text: 'Chilled or Frozen enemies deal 25% less.', perks: { frostbite: 25 } },
  { id: 'm-frost-armour', name: 'Frost Armour', text: 'Freeze an enemy: 8 Block when your action ends.', perks: { frostArmour: 8 } },
  { id: 'm-cold-spread', name: 'Cold Spread', text: 'A freeze also Chills the enemies beside it.', perks: { coldSpread: 1 } },
  { id: 'm-shatter', name: 'Shatter', text: 'A skill, 2 Mana: 24 Internal damage to an enemy within 4. A Chilled or Frozen one also sends 14 to every enemy beside it. Ready every other turn.', adds: FROST_SHATTER, mastery: mastery(25, 'hit', 'shatters that hit', 'it deals 4 more', { skills: skill('ice shatter', { powerPercent: 40 }) }, casts('ice shatter')) },
  { id: 'm-ice-spike', name: 'Ice Spike', text: 'Shatter sends 20 to those beside.', perks: { iceSplash: 60 } },
  { id: 'm-cold-return', name: 'Cold Return', text: 'A Shatter kill gives 1 Mana back, once a turn.', perks: { coldReturn: 1 } },
  { id: 'm-brittle', name: 'Brittle', text: 'Your first hit on a Frozen enemy goes past its Block.', perks: { brittleHit: 1 } },
  { id: 'm-frozen-shards', name: 'Frozen Shards', text: 'Shatter’s target loses 2 Defense for the fight.', perks: { frozenShards: 20 } },
  { id: 'm-frost-nova', name: 'Frost Nova', text: 'A skill. Swift, 1 Mana: enemies next to you are Chilled and pushed 1. Ready every fourth turn.', adds: FROST_NOVA, mastery: mastery(20, 'use', 'novas', 'it is ready a turn sooner', { skills: { 'frost nova': { cooldown: 2 } } }, casts('frost nova')) },
  { id: 'm-cold-air', name: 'Cold Air', text: 'Frost Nova gives 3 Block for each enemy it reaches.', perks: { coldAir: 3 } },
  { id: 'm-endless-snowfield', name: 'Endless Snowfield', text: 'Blasted tiles turn to ice for 2 turns: enemies on it are Chilled and Vulnerable. 50% more Crit Damage on Frozen enemies.', perks: { snowfield: 50 }, mastery: mastery(20, 'slam', 'talismans set off', 'a blast gives 1 Momentum, once per enemy per turn', { perks: { snowMomentum: 1 } }, casts('talisman')) },

  // --- Axis 2: Mirrors and Spell Blade ---
  { id: 'm-water-mirror', name: 'Water Mirror', text: 'A skill. Swift, 2 Mana: the next ranged attack on you this turn is stopped and sent back. Ready every third turn.', adds: WATER_MIRROR, mastery: mastery(20, 'slam', 'attacks reflected', 'they come back 35% stronger', { perks: { mirrorPower: 35 } }, casts('mirror')) },
  { id: 'm-clear-mirror', name: 'Clear Mirror', text: 'Water Mirror costs 1 Mana.', perks: { clearMirror: 1 } },
  { id: 'm-refraction', name: 'Refraction', text: 'A reflected attack also hits every enemy beside its caster, leaving them Vulnerable.', perks: { refraction: 1 }, mastery: mastery(20, 'slam', 'attacks reflected', 'those are Chilled too', { perks: { mirrorChill: 1 } }, casts('mirror')) },
  { id: 'm-dazzling-flash', name: 'Dazzling Flash', text: 'Enemies a refraction hits deal 25% less with their next attack.', perks: { dazzling: 25 } },
  { id: 'm-piercing-reflection', name: 'Piercing Reflection', text: 'Reflections go past half of Defense and Block.', perks: { piercingReflection: 1 } },
  { id: 'm-wide-refraction', name: 'Wide Refraction', text: 'Refraction reaches the 3 nearest enemies within 2 of the caster.', perks: { wideRefraction: 1 } },
  { id: 'm-refracted-power', name: 'Refracted Power', text: 'A reflection that hits 2 or more gives 1 Momentum, once a turn.', perks: { refractedPower: 1 } },
  { id: 'm-mirror-image', name: 'Mirror Image', text: 'On a Water Mirror turn: a shield when your action ends, and a melee hit your shield or Block stops takes 16 back.', perks: { mirrorImage: 160 }, mastery: mastery(20, 'use', 'mirrors raised', 'that attacker is also Vulnerable', { perks: { imageExpose: 1 } }, casts('water mirror')) },
  { id: 'm-phantom-step', name: 'Phantom Step', text: 'Your Step after Water Mirror is Swift.', perks: { phantomStep: 1 } },
  { id: 'm-shard-burst', name: 'Shard Burst', text: 'The mirror shield breaking deals 18 to the enemies beside you.', perks: { shardBurst: 180 } },
  { id: 'm-mirror-copy', name: 'Mirror Copy', text: 'A melee hit your shield stops on a mirror turn gives a shield next turn, twice a fight.', perks: { mirrorCopy: 2 } },
  { id: 'm-water-skin', name: 'Water Skin', text: 'Take 25% less on a Water Mirror turn.', perks: { waterSkin: 25 } },
  { id: 'm-light-ray', name: 'Light Ray', text: 'A skill, 2 Mana: 20 Internal damage to everyone in a straight line of 5; 50% more if you reflected something since your last turn. Ready every other turn.', adds: LIGHT_RAY, mastery: mastery(20, 'hit', 'rays that hit', 'it deals 4 more', { skills: skill('light ray', { powerPercent: 40 }) }, casts('light ray')) },
  { id: 'm-prism', name: 'Prism', text: 'Light Ray deals 20% more for each enemy after the first.', perks: { prism: 20 } },
  { id: 'm-glass-body', name: 'Glass Body', text: 'Oath: 20 less Max HP and 1 less Defense.', perks: { glass: 10 }, mastery: mastery(25, 'slam', 'attacks reflected', 'the Defense comes back', { perks: { glass: -10 } }, casts('mirror')) },
  { id: 'm-kaleidoscope', name: 'Kaleidoscope', text: 'Water Mirror also reflects melee hits, at half. Each reflection gives 1 Mana and 1 Momentum, once per enemy per turn.', perks: { kaleidoscope: 1 }, mastery: mastery(25, 'slam', 'attacks reflected', 'Water Mirror is ready every other turn', { skills: { 'water mirror': { cooldown: 1 } } }, casts('mirror')) },

  // Spell Blade.
  { id: 'm-mirror-wall', name: 'Mirror Wall', text: '7 Block when your action ends on a Water Mirror turn.', perks: { mirrorWall: 7 } },
  { id: 'm-double-reflection', name: 'Double Reflection', text: 'Water Mirror reflects 2 attacks.', perks: { doubleMirror: 1 } },
  { id: 'm-taunting-gleam', name: 'Taunting Gleam', text: 'Raising the mirror turns the aim of ranged enemies within 3 onto you.', perks: { gleam: 1 } },
  { id: 'm-rune-blade', name: 'Rune Blade', text: 'Your melee hits add 5 damage past Defense for each Mana you hold.', perks: { rune: 5 }, mastery: mastery(35, 'hit', 'hits', '20% more melee damage at 3 Mana or more', { perks: { runeMastery: 20 } }) },
  { id: 'm-keen-blade', name: 'Keen Blade', text: '30% more melee Crit Damage.', perks: { keenBlade: 30 } },
  { id: 'm-erode', name: 'Erode', text: 'After a Rune Blade hit, your hits that turn take 2 off its Defense.', perks: { erode: 20 } },
  { id: 'm-spell-guard', name: 'Spell Guard', text: 'A melee hit gives 5 Block when your action ends.', perks: { spellGuard: 5 } },
  { id: 'm-yin-yang-strike', name: 'Yin-Yang Strike', text: 'A skill: 24 damage to an enemy next to you, and 1 Mana back. A Vulnerable one gets a free talisman under it. Ready every third turn.', adds: YIN_YANG, mastery: mastery(20, 'hit', 'strikes that hit', 'it deals 4 more', { skills: skill('yin-yang strike', { powerPercent: 40 }) }, casts('yin-yang strike')) },
  { id: 'm-seal-fencing', name: 'Seal Fencing', text: '35% more melee damage while standing on your talisman.', perks: { fencing: 35 } },
  { id: 'm-yin-yang-guard', name: 'Yin-Yang Guard', text: 'Land a melee hit and cast a spell in one turn: 9 Block.', perks: { yinGuard: 9 } },
  { id: 'm-charged-strike', name: 'Charged Strike', text: 'After spending Mana, your next melee hit makes its target Vulnerable just before, once a turn.', perks: { charged: 1 } },
  { id: 'm-taiji-cycle', name: 'Taiji Cycle', text: 'A spell after a melee hit costs 1 less Mana, once a turn.', perks: { taiji: 1 } },
  { id: 'm-flying-slash', name: 'Flying Slash', text: 'A skill that spends all your Mana: a cut 3 tiles long, 12 damage plus 6 for each Mana. Ready every other turn.', adds: FLYING_SLASH, mastery: mastery(20, 'hit', 'slashes that hit', 'it deals 4 more', { skills: skill('flying slash', { powerPercent: 40 }) }, casts('flying slash')) },
  { id: 'm-keen-arc', name: 'Keen Arc', text: 'Flying Slash reaches 4 tiles.', skills: skill('flying slash', { range: 1 }) },
  { id: 'm-demon-slaying-sword', name: 'Demon-Slaying Sword', text: 'Your melee attacks spend up to 3 Mana for 45% more each, go past armour, and make their target Vulnerable just before they hit.', perks: { demon: 45 }, mastery: mastery(20, 'kill', 'kills', '55% more for each Mana', { perks: { demon: 10 } }) },

  // Swaps.
  { id: 'm-arcane-edge', name: 'Arcane Edge', text: 'Rune Blade adds 8 for each Mana, not 5.', perks: { rune: 3 } },
  { id: 'm-phase-swap', name: 'Phase Swap', text: 'A skill. Swift, 1 Mana: trade places with anyone within 2. An enemy put onto your talisman sets it off. Ready every other turn.', adds: PHASE_SWAP, mastery: mastery(20, 'use', 'swaps', 'it reaches 1 further', { skills: skill('phase swap', { range: 1 }) }, casts('phase swap')) },
  { id: 'm-long-swap', name: 'Long Swap', text: 'Phase Swap reaches 3.', skills: skill('phase swap', { range: 1 }) },
  { id: 'm-ambush-swap', name: 'Ambush Swap', text: '40% more Crit Damage on your first melee hit after a swap.', perks: { ambushSwap: 40 } },
  { id: 'm-rift-mark', name: 'Rift Mark', text: 'A swap leaves a talisman for 1 turn on the tile you left, once a turn.', perks: { riftMark: 1 } },
  { id: 'm-phase-guard', name: 'Phase Guard', text: 'Ranged hits deal 40% less to you on a turn you swap.', perks: { phaseGuard: 40 } },
  { id: 'm-banish', name: 'Banish', text: 'A skill, 2 Mana: move an enemy within 3 to any free tile within 3 of it. It keeps its facing. Ready every third turn.', adds: BANISH, mastery: mastery(20, 'use', 'banishes', 'it is ready a turn sooner', { skills: { banish: { cooldown: 1 } } }, casts('banish')) },
  { id: 'm-dizzy-landing', name: 'Dizzy Landing', text: 'A banished enemy deals 25% less with its next attack.', perks: { dizzy: 25 } },
  { id: 'm-space-weaver', name: 'Space Weaver', text: 'Phase Swap twice a turn, and it can trade two others’ places. A swapped enemy lands with its back to you.', perks: { weaver: 1 }, skills: { 'phase swap': { pp: 2, cooldown: 0 } }, mastery: mastery(20, 'use', 'swaps', '5 Block for each swap', { perks: { swapGuard: 5 } }, casts('phase swap')) },

  // --- Axis 3: Time and the Forbidden ---
  { id: 'm-arcane-focus', name: 'Arcane Focus', text: 'Spells and talismans reach 1 further. 15% more spell Crit Damage.', perks: { spellCrit: 15 }, modifies: { tag: 'spell', reach: 1 }, skills: { talisman: { add: { range: 1 } } } },
  { id: 'm-yin-and-yang', name: 'Yin and Yang', text: '15% more to Burning, Frozen or Vulnerable enemies. A fight starts with 1 Mana over your Max.', perks: { yinYang: 15, openMana: 1 } },
  { id: 'm-fleeting-moment', name: 'Fleeting Moment', text: 'A skill. Swift, 2 Mana. On an enemy within 4: what it was about to do comes a turn later. On yourself: your next Step is Swift, and 1 Momentum. Ready every fourth turn.', adds: FLEETING_MOMENT, mastery: mastery(20, 'use', 'moments', 'a delayed enemy is Vulnerable', { perks: { delayExpose: 1 } }, casts('fleeting moment')) },
  { id: 'm-quickened-mind', name: 'Quickened Mind', text: 'After a Moment on yourself, your next spell deals 30% more.', perks: { quickened: 30 } },
  { id: 'm-borrowed-time', name: 'Borrowed Time', text: 'Once a turn, short on Mana, borrow up to 2 from next turn.', perks: { borrow: 2 }, mastery: mastery(25, 'hit', 'hits', 'spells paid with borrowed Mana deal 25% more', { perks: { borrowPower: 25 } }) },
  { id: 'm-free-loan', name: 'Free Loan', text: 'Borrow up to 3.', perks: { borrow: 1 } },
  { id: 'm-debt-forgiven', name: 'Debt Forgiven', text: 'A kill with a borrowed spell cancels the debt.', perks: { debtForgiven: 1 } },
  { id: 'm-hasty-mana', name: 'Hasty Mana', text: 'A spell paid with borrowed Mana makes its target Vulnerable just before, once a turn.', perks: { hasty: 1 } },
  { id: 'm-prepaid-guard', name: 'Prepaid Guard', text: 'Borrow: 8 Block when your action ends.', perks: { prepaid: 8 } },
  { id: 'm-clockwork-tuning', name: 'Clockwork Tuning', text: 'Each Moment brings your other skills back a turn sooner. 4 Block for each Mana left when your action ends.', perks: { tuning: 4 }, mastery: mastery(25, 'use', 'moments', 'the first Moment each turn costs 1 less', { perks: { momentCheap: 1 } }, casts('fleeting moment')) },
  { id: 'm-repeating-hand', name: 'Repeating Hand', text: 'Delayed enemies deal 25% less.', perks: { repeating: 25 } },
  { id: 'm-stored-time', name: 'Stored Time', text: 'Each Mana left unspent: your spells deal 15% more next turn, up to 45%.', perks: { stored: 15 } },
  { id: 'm-clockwork-haste', name: 'Clockwork Haste', text: 'A Moment on yourself makes your first two Steps Swift.', perks: { haste: 1 } },
  { id: 'm-fine-gears', name: 'Fine Gears', text: 'Your spells come back a turn sooner, never under every third turn.', perks: { fineGears: 1 } },
  { id: 'm-echo', name: 'Echo', text: 'A skill. Swift: cast your last spell again at half strength, for no Mana. Ready every fourth turn.', adds: ECHO, mastery: mastery(15, 'use', 'echoes', 'it is ready a turn sooner', { skills: { echo: { cooldown: 2 } } }, casts('echo')) },
  { id: 'm-clear-echo', name: 'Clear Echo', text: 'Echo has 65% of the strength.', perks: { echoPercent: 65 } },
  { id: 'm-clockwork-sage', name: 'Clockwork Sage', text: 'Each delay brings all skills back a turn sooner and gives 1 Momentum, once per enemy per turn. Once a fight, a Moment rewinds a slow attack to its start and leaves its owner Vulnerable.', perks: { sage: 1 }, mastery: mastery(15, 'use', 'moments', 'it rewinds twice a fight', { perks: { sage: 1 } }, casts('fleeting moment')) },

  // The Moment's side twig.
  { id: 'm-saved-time', name: 'Saved Time', text: 'The first Moment each fight costs no Mana.', perks: { savedTime: 1 } },
  { id: 'm-time-ripple', name: 'Time Ripple', text: 'Enemies beside a delayed one are Chilled.', perks: { ripple: 1 } },
  { id: 'm-rift', name: 'Rift', text: 'A delayed enemy takes 16 past Defense.', perks: { rift: 160 } },

  // The Forbidden.
  { id: 'm-forbidden-chant', name: 'Forbidden Chant', text: 'A skill, 3 Mana: 36 Internal damage to an enemy within 3 and 18 to everyone beside it, past half of Defense and Block. Ready every other turn.', adds: FORBIDDEN_CHANT, mastery: mastery(20, 'hit', 'chants that hit', 'it deals 4 more', { skills: skill('forbidden chant', { powerPercent: 40 }) }, casts('forbidden chant')) },
  { id: 'm-abyssal-mana', name: 'Abyssal Mana', text: 'Max Mana +1. 15% more spell and Internal damage.', perks: { spellUp: 15 } },
  { id: 'm-price-of-blood', name: 'Price of Blood', text: 'Oath: 15 less Max HP.', mastery: mastery(20, 'kill', 'kills with spells', '8 Block for a Blood Spear kill', { perks: { thirst: 8 } }, casts('blood spear')) },
  { id: 'm-blood-chant', name: 'Blood Chant', text: 'Short on Mana, a spell costs 8 HP instead. A spell paid in HP deals 35% more and makes its target Vulnerable just before it hits.', perks: { bloodChant: 8 }, mastery: mastery(30, 'hit', 'hits', '1 Momentum for a spell paid in HP, once a turn', { perks: { bloodMomentum: 1 } }) },
  { id: 'm-blood-shield', name: 'Blood Shield', text: '6 Block for each spell paid in HP.', perks: { bloodShield: 6 } },
  { id: 'm-pain-to-power', name: 'Pain to Power', text: 'Spells deal 8% more for each tenth of your HP you have lost.', perks: { pain: 8 } },
  { id: 'm-life-extraction', name: 'Life Extraction', text: 'A kill with a spell paid in HP gives Block, 15% of its Max HP.', perks: { extraction: 15 } },
  { id: 'm-cursed-blood', name: 'Cursed Blood', text: 'Spells paid in HP add 2 Bleed.', perks: { cursed: 2 } },
  { id: 'm-blood-spear', name: 'Blood Spear', text: 'A skill costing 10 HP, no Mana: 30 Internal damage to the first enemy in a straight line of 5. Ready every other turn.', adds: BLOOD_SPEAR, mastery: mastery(20, 'hit', 'spears that hit', 'it deals 4 more', { skills: skill('blood spear', { powerPercent: 40 }) }, casts('blood spear')) },
  { id: 'm-thirst', name: 'Thirst', text: 'A Blood Spear kill gives 8 Block.', perks: { thirst: 8 } },
  { id: 'm-blood-frenzy', name: 'Blood Frenzy', text: 'At half HP or less your spells are Swift. HP you pay comes back as Block, one and a half times, when your action ends.', perks: { frenzy: 1, frenzyBlock: 150 }, mastery: mastery(10, 'kill', 'kills', 'spells cost 6 HP', { perks: { bloodChant: -2 } }) },

  // The Surge.
  { id: 'm-condense', name: 'Condense', text: '35% more Crit Damage on your second spell in a turn.', perks: { condense: 35 } },
  { id: 'm-overload-seal', name: 'Overload Seal', text: 'Forbidden Chant leaves a talisman under its target, once a turn.', perks: { overloadSeal: 1 } },
  { id: 'm-forbidden-recoil', name: 'Forbidden Recoil', text: 'A spell that breaks an enemy’s Block leaves it Vulnerable.', perks: { forbiddenRecoil: 1 } },
  { id: 'm-empty-vessel', name: 'Empty Vessel', text: 'Oath: end a turn at 0 Mana and you have no Defense.', perks: { empty: 1 }, mastery: mastery(25, 'turn', 'turns', 'half your Defense stays', { perks: { empty: 1 } }) },
  { id: 'm-crimson-surge', name: 'Crimson Surge', text: '1 more Mana comes back each turn. The spell that takes you to 0 deals 45% more, with 35% more Crit Damage.', perks: { refill: 1, surge: 45 }, mastery: mastery(30, 'hit', 'hits', 'reaching 0 Mana gives 1 Momentum next turn', { perks: { zeroMomentum: 1 } }) },
  { id: 'm-mana-release', name: 'Mana Release', text: 'With 1 Mana or less, spells ignore Defense.', perks: { release: 1 } },
  { id: 'm-quick-recharge', name: 'Quick Recharge', text: 'A kill at 0 Mana gives 1 Mana back, once a turn.', perks: { recharge: 1 } },
  { id: 'm-last-spark', name: 'Last Spark', text: 'Your melee attack after reaching 0 Mana doesn’t end the turn, once a turn.', perks: { spark: 1 } },
  { id: 'm-drained-armour', name: 'Drained Armour', text: '10 Block when your action ends at 0 Mana.', perks: { drained: 10 } },
  { id: 'm-mana-surge', name: 'Mana Surge', text: 'A skill. Swift: gain 2 Mana now; 1 less comes back next turn. Ready every fifth turn.', adds: MANA_SURGE, mastery: mastery(15, 'use', 'surges', 'it gives 3', { skills: skill('mana surge', { gain: 1 }) }, casts('mana surge')) },
  { id: 'm-deep-well', name: 'Deep Well', text: 'Mana Surge also gives 1 Momentum.', perks: { deepWell: 1 } },
  { id: 'm-mana-backlash', name: 'Mana Backlash', text: 'Spend 3 Mana or more and reach 0: every enemy takes 36 past Defense and is Vulnerable, once a turn.', perks: { backlash: 360 }, mastery: mastery(25, 'kill', 'kills', '44, and they are Chilled', { perks: { backlash: 80, backlashChill: 1 } }) },
];
