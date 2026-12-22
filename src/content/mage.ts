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
];
