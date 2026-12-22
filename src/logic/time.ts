// The Mage's time and forbidden arts (content/mage.ts, axis 3): delays, borrowed Mana, spells paid in HP, Mana Backlash.

import { type ActionDef, type Battle, type TickEvent, type Unit, afflict, bump, gainBlock, manaOf } from './battle.ts';
import { hexDistance } from './hex.ts';
import { hitDamage } from './stats.ts';
import { MAX_MOMENTUM, strike } from './triggers.ts';

const enemiesOf = (battle: Battle, hero: Unit) => battle.units.filter((u) => u.team !== hero.team && u.hp > 0);
const once = (unit: Unit, key: string) => !unit.turn?.[key] && !!bump(unit, 'turn', key);
const momentum = (hero: Unit) => (hero.momentum = Math.min(MAX_MOMENTUM, hero.momentum + 1));
const isSpell = (action: ActionDef) => !!action.tags?.includes('spell');

/** What a spell costs in HP when Mana won't do (Blood Chant). */
export const bloodCost = (unit: Unit) => unit.perks?.bloodChant ?? 0;
const loan = (unit: Unit) => (unit.turn?.borrowed ? 0 : (unit.perks?.borrow ?? 0));

/** Can the action be paid for: in Mana, borrowed Mana or HP. */
export function canPay(unit: Unit, action: ActionDef): boolean {
  if (action.hpCost) return unit.hp > action.hpCost;
  const short = manaOf(unit, action) - (unit.mana ?? 0);
  return short <= 0 || short <= loan(unit) || (isSpell(action) && bloodCost(unit) > 0 && unit.hp > bloodCost(unit));
}

/** Pays for the action, and notes how, for what it then hits. */
export function pay(unit: Unit, action: ActionDef, out: TickEvent[]): void {
  const perk = unit.perks ?? {};
  const turn = (unit.turn ??= {});
  for (const key of ['actBorrow', 'actBlood', 'actZero']) delete turn[key];
  const cost = manaOf(unit, action);
  const spell = isSpell(action);
  if (spell) bump(unit, 'turn', 'spells');
  if (action.id === 'fleeting moment') {
    bump(unit, 'tally', 'moments');
    turn.moment = 1;
  }
  let blood = action.hpCost ?? 0;
  if (!blood && cost) {
    const short = cost - unit.mana;
    if (short <= 0) unit.mana -= cost;
    else if (short <= loan(unit)) {
      unit.mana = 0;
      bump(unit, 'tally', 'debt', short);
      turn.borrowed = turn.actBorrow = 1;
    } else blood = bloodCost(unit);
    if (!blood) {
      bump(unit, 'turn', 'manaSpent', cost);
      if (unit.mana === 0) {
        turn.actZero = turn.spark = 1;
        if (perk.zeroMomentum) (unit.tally ??= {}).zero = 1;
      }
    }
  }
  if (!blood) return;
  unit.hp -= blood;
  bump(unit, 'tally', 'paid', blood); // for the preview
  turn.actBlood = 1;
  bump(unit, 'turn', 'paidHp', blood);
  if (perk.bloodShield) gainBlock(unit, perk.bloodShield, out);
  if (perk.bloodMomentum && once(unit, 'bloodMomentum')) momentum(unit);
}

/** Fleeting Moment. On an enemy: what it was about to do comes a turn later. On the hero: a Swift Step and 1 Momentum. */
export function moment(battle: Battle, hero: Unit, foe: Unit | undefined, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const turn = (hero.turn ??= {});
  if (!foe) {
    turn.freeStep = 1;
    momentum(hero);
    if (perk.quickened) turn.quick = perk.quickened;
    if (perk.haste) turn.haste = 1;
    return;
  }
  const run = foe.current;
  if (run) {
    // Rewind: a slow attack goes back to its first step, once or twice a fight.
    const rewind = !!perk.sage && (run.action.windup > 0 || !!run.action.combo) && (hero.tally?.rewinds ?? 0) < perk.sage;
    if (rewind) {
      bump(hero, 'tally', 'rewinds');
      run.elapsed = -1;
      foe.combo = 0;
      afflict(battle, foe, [{ id: 'vulnerable', ticks: 1 }]);
    } else run.elapsed--;
  }
  if (perk.delayExpose) afflict(battle, foe, [{ id: 'vulnerable', ticks: 1 }]);
  if (perk.ripple) for (const u of enemiesOf(battle, hero)) if (u !== foe && hexDistance(u.pos, foe.pos) === 1) afflict(battle, u, [{ id: 'chilled', ticks: 1 }]);
  if (perk.repeating) afflict(battle, foe, [{ id: 'weakened', ticks: 2, potency: perk.repeating }]);
  if (perk.rift) strike(battle, hero, 'burst', [foe], (v) => hitDamage(perk.rift!, hero.stats, { ...v.stats, defense: 0 }, false), [], out);
  if (perk.sage && once(hero, `delay:${foe.id}`)) {
    for (const id of Object.keys(hero.cooldowns)) if (id !== 'fleeting moment' && hero.cooldowns[id]) hero.cooldowns[id]--;
    momentum(hero);
  }
}

/** Clockwork Tuning: the other skills come back sooner. */
export function tune(hero: Unit): void {
  if (!hero.perks?.tuning) return;
  for (const id of Object.keys(hero.cooldowns)) if (id !== 'fleeting moment' && hero.cooldowns[id]) hero.cooldowns[id]--;
}

/** Mana Backlash: all of it spent, and the room goes off. */
export function backlash(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  if (!perk.backlash || hero.mana !== 0 || (hero.turn?.manaSpent ?? 0) < 3 || !once(hero, 'lashed')) return;
  const all = enemiesOf(battle, hero);
  for (const u of all) afflict(battle, u, [{ id: 'vulnerable', ticks: 1 }, ...(perk.backlashChill ? [{ id: 'chilled' as const, ticks: 1 }] : [])]);
  strike(battle, hero, 'blast', all, (v) => hitDamage(perk.backlash!, hero.stats, { ...v.stats, defense: 0 }, false), [], out);
}

/** The hero's action has ended, before the enemies act. */
export function timeEnd(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const turn = hero.turn ?? {};
  const mana = hero.mana ?? 0;
  let block = 0;
  if (turn.borrowed) block += perk.prepaid ?? 0;
  if (perk.tuning) block += perk.tuning * mana;
  if (turn.spells && mana === 0) block += perk.drained ?? 0;
  if (turn.paidHp) block += Math.floor((turn.paidHp * (perk.frenzyBlock ?? 0)) / 100);
  if (mana === 0 && perk.empty) (hero.turn ??= {}).empty = perk.empty;
  if (perk.stored && mana) (hero.tally ??= {}).stored = Math.min(45, perk.stored * mana);
  (hero.tally ??= {}).storedAt = battle.tick + 1;
  if (block) gainBlock(hero, block, out);
}

/** A new turn: the Mana that comes back (1, more with Crimson Surge, less what was borrowed), and Momentum owed. */
export function refillMana(hero: Unit): void {
  if (hero.stats.maxMana) {
    const back = 1 + (hero.perks?.refill ?? 0) - (hero.tally?.debt ?? 0) - (hero.tally?.surge ?? 0);
    hero.mana = Math.max(0, Math.min(hero.stats.maxMana, (hero.mana ?? 0) + back));
  }
  if (hero.tally?.zero) momentum(hero);
  if (hero.tally) for (const key of ['debt', 'surge', 'zero']) delete hero.tally[key];
}
