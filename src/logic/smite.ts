// The Cleric's mace and shield (content/cleric.ts, axis 3): Smite, carried Block, fighting at low HP.

import { type ActionDef, type Battle, type TickEvent, type Unit, VULNERABLE, afflict, bump, gainBlock, inArena, isVulnerable, readyAgain, resolveHit } from './battle.ts';
import { heal } from './cleric.ts';
import { type Hex, hexDistance, hexNeighbors } from './hex.ts';
import { shred } from './push.ts';
import { hitDamage } from './stats.ts';
import { MAX_MOMENTUM, strike } from './triggers.ts';

const enemiesOf = (battle: Battle, hero: Unit) => battle.units.filter((u) => u.team !== hero.team && u.hp > 0);
const once = (unit: Unit, key: string) => !unit.turn?.[key] && !!bump(unit, 'turn', key);
const momentum = (hero: Unit, n = 1) => (hero.momentum = Math.min(MAX_MOMENTUM, hero.momentum + n));
const low = (u: Unit, pct: number) => u.hp * 100 <= u.stats.maxHp * pct;

/** Saint's Hammer: healthy, a short blunt melee attack takes the 3 tiles in front. */
export const hammers = (unit: Unit, effect: { range: number; powerPercent: number }) =>
  !!unit.perks?.hammer && unit.hp * 100 >= unit.stats.maxHp * unit.perks.hammer && effect.range === 1 &&
  unit.skills.some((a) => a.tags?.includes('melee') && a.tags.includes('blunt') && a.effect?.type === 'line' && a.effect.range === 1 && a.effect.powerPercent === effect.powerPercent);

/** Unbreakable Judge: behind the wall, one Smite for each enemy is Swift and free. */
export const judging = (unit: Unit, action: ActionDef) => action.id === 'smite' && !!unit.perks?.judge && (unit.block ?? 0) >= 15;

/** What the Smite nodes add to a hit of the hero's: before it lands. */
export function smiteBefore(battle: Battle, hero: Unit, victim: Unit, skill: string, melee: boolean, nature: string | undefined) {
  const perk = hero.perks ?? {};
  const turn = hero.turn ?? {};
  const smite = skill === 'smite';
  const blunt = nature === 'blunt';
  const lost = Math.floor(((hero.stats.maxHp - hero.hp) * 10) / hero.stats.maxHp);
  const half = low(hero, 50);
  const walled = (hero.block ?? 0) >= 20;
  let more = 0;
  let crit = 0;
  let ignore = 0;
  let flat = 0;
  if (smite) {
    if (turn.heals || hero.grace || (hero.guard ?? 0) > battle.tick) more += 40;
    more += perk.holyStrike ?? 0;
    if (walled) crit += perk.bastionCrit ?? 0;
    ignore += perk.breaker2 ?? 0;
    if (perk.breaker2 && victim.block) victim.block = Math.floor(victim.block / 2);
    if (perk.penitent && victim.stats.defense === 0) afflict(battle, victim, [VULNERABLE]);
  }
  if (blunt) {
    more += Math.min(60, (perk.mace ?? 0) * Math.floor((hero.tally?.healed ?? 0) / 15));
    if (!low(hero, 79)) crit += perk.weight ?? 0;
  }
  if (melee) {
    if (walled) more += perk.solid ?? 0;
    if (half && perk.desperateMastery) ignore += Math.floor(victim.stats.defense / 2);
    if (low(hero, 30) && perk.deathsDoor && once(hero, `door:${victim.id}`)) afflict(battle, victim, [VULNERABLE]);
    if (turn.reckless) {
      more += 60;
      (hero.turn ??= {}).vowed = 1;
    }
  }
  if (melee || blunt) more += (perk.desperate ?? 0) * lost;
  crit += (perk.berserk ?? 0) * lost;
  // Mad Martyr: every melee attack is paid for in blood, once per swing.
  if (melee && perk.martyr) {
    if (!turn.martyred) {
      const cost = Math.floor((hero.hp * perk.martyr) / 100);
      hero.hp -= cost;
      bump(hero, 'tally', 'paid', cost);
      (hero.turn ??= {}).martyred = Math.floor(((hero.hp + cost) * 10) / 100) || 1;
      if (hero.tally?.blooded) afflict(battle, victim, [VULNERABLE]);
      delete hero.tally?.blooded;
    }
    flat += (hero.turn!.martyred ?? 0) * 4;
  }
  if (melee && perk.maceBlade && (hero.tally?.healed ?? 0) >= 200) flat += Math.round((hero.stats.power * perk.maceBlade) / 100);
  return { more, crit, ignore, flat };
}

/** A hit of the hero's has landed on `victim`. */
export function smiteHit(battle: Battle, hero: Unit, victim: Unit, skill: string, damage: number, crit: boolean, melee: boolean, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const dead = victim.hp <= 0;
  if (skill === 'smite') {
    if (perk.judge) (hero.turn ??= {})[`judged:${victim.id}`] = 1;
    if (crit && perk.divine && !dead) strike(battle, hero, 'burst', [victim], (v) => hitDamage(perk.divine!, hero.stats, { ...v.stats, defense: 0 }, false), [], out);
    if (dead && perk.faithful && once(hero, 'faithful')) {
      readyAgain(hero, 'smite');
      hero.mana = Math.min(hero.stats.maxMana, hero.mana + 1);
    }
    if (perk.merciful) {
      const critical = crit && !!perk.mercyCrit;
      const amount = Math.floor((damage * (critical ? 25 : 15)) / 100);
      if (amount) {
        const before = hero.hp;
        const total = heal(battle, hero, hero, amount, out);
        // Saving Hand: what didn't fit becomes Grace.
        if (perk.savingHand) hero.grace = Math.min(35, (hero.grace ?? 0) + Math.max(0, total - (hero.hp - before)));
      }
      shred(victim, perk.merciful);
      if (critical && once(hero, `mercy:${victim.id}`)) momentum(hero);
    }
    if (perk.disabling && !dead) afflict(battle, victim, [{ id: 'weakened', ticks: 2, potency: perk.disabling }]);
    if (perk.judgeBlock) gainBlock(hero, perk.judgeBlock, out);
    if ((hero.block ?? 0) >= 15) bump(hero, 'tally', 'walledSmites');
  }
  if (skill === 'shield bash' && perk.shove && !dead) afflict(battle, victim, [{ id: 'chilled', ticks: 2 }]);
  if (!dead) return;
  if (melee && perk.martyr) {
    heal(battle, hero, hero, Math.floor((hero.stats.maxHp - hero.hp) / 4), out);
    (hero.tally ??= {}).blooded = 1;
  }
  if (low(hero, 50) && perk.bloodJoy && once(hero, 'joy')) momentum(hero, 2);
  if (hero.turn?.reckless && perk.noRegrets) heal(battle, hero, hero, hero.turn.reckless, out);
}

/** A whole melee hit stopped by the hero's Block. */
export function shieldCounter(battle: Battle, hero: Unit, attacker: Unit, out: TickEvent[]): void {
  const share = hero.perks?.counter;
  if (!share || attacker.hp <= 0 || !hero.block || !once(hero, `counter:${attacker.id}`)) return;
  strike(battle, hero, 'strikeBack', [attacker], () => Math.floor((hero.block! * share) / 100), [], out);
}

/** Holy Leap: land, and hit what's around. */
export function leap(battle: Battle, hero: Unit, to: Hex, out: TickEvent[]): void {
  const from = hero.pos;
  hero.pos = { ...to };
  out.push({ type: 'move', unitId: hero.id, actionId: 'holy leap', from, to: { ...to }, moved: true });
  const tiles = hexNeighbors(to).filter((h) => inArena(battle, h));
  out.push(...resolveHit(battle, hero, { type: 'hit', powerPercent: 120, pattern: [], of: 0, radial: true, knockback: 1, collide: 100, nature: 'blunt', tags: ['blunt'] }, tiles));
  if (hero.perks?.heavyFall) heal(battle, hero, hero, Math.floor((hero.stats.maxHp * hero.perks.heavyFall) / 100), out);
}

/** Reckless Vow: blood now, a harder blow after. */
export function vow(hero: Unit): void {
  const cost = Math.floor(hero.hp / 10);
  hero.hp -= cost;
  bump(hero, 'tally', 'paid', cost);
  (hero.turn ??= {}).reckless = cost || 1;
}

/** After the action: pushes and collisions, the Vow spent, and Momentum doubled when it's close. */
export function smiteAfter(battle: Battle, hero: Unit, action: ActionDef, momentumBefore: number, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const pushed = new Set(out.flatMap((e) => (e.type === 'move' && e.actionId === 'push' && e.unitId !== hero.id ? [e.unitId] : [])));
  if (perk.tremor) for (const id of pushed) if (once(hero, `tremor:${id}`)) heal(battle, hero, hero, Math.floor((hero.stats.maxHp * perk.tremor) / 100), out);
  if (perk.shockwave) {
    const crashed = out.flatMap((e) => (e.type === 'strike' && e.kind === 'slam' ? e.hits : []));
    for (const h of crashed) {
      const near = enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, h.pos) === 1 && !crashed.some((c) => c.unitId === u.id));
      if (near.length) strike(battle, hero, 'blast', near, (v) => hitDamage(perk.shockwave!, hero.stats, v.stats, false), [], out, h.pos);
    }
  }
  if (hero.turn?.vowed) {
    delete hero.turn.reckless;
    delete hero.turn.vowed;
  }
  if (hero.turn) delete hero.turn.martyred;
  // A free Smite doesn't count against the two a turn.
  if (action.id === 'smite' && action.pp === 99) {
    hero.used!.smite!--;
    delete hero.cooldowns.smite;
  }
  if (perk.desperate && low(hero, 50) && hero.momentum > momentumBefore) momentum(hero, hero.momentum - momentumBefore);
}

/** The hero's action has ended, before the enemies act. */
export function smiteEnd(hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const turn = hero.turn ?? {};
  let block = 0;
  if (turn.manaSpent || turn.heals) block += perk.firmFaith ?? 0;
  if (!turn.moved) block += perk.fortify ?? 0;
  block += (perk.guardFocus ?? 0) * (hero.mana ?? 0);
  if (perk.lastStand && low(hero, 50)) block += Math.floor(((hero.stats.maxHp - hero.hp) * perk.lastStand) / 100);
  if (block) gainBlock(hero, block, out);
  // Unbreakable Judge and the carried wall stop at their cap.
  if (perk.carry && hero.block) hero.block = Math.min(hero.block, carryCap(hero));
}

const carryCap = (hero: Unit) => (hero.perks?.judge ? Math.floor((hero.stats.maxHp * 2) / 5) : (hero.perks?.carry ?? 0));

/** A new turn with a shield wall: what's left stays, and Bastion grows it. */
export function carried(hero: Unit): number {
  const left = Math.min(hero.block ?? 0, carryCap(hero));
  if (!hero.perks?.bastion) return left;
  return Math.max(left, Math.min(Math.floor((left * (100 + hero.perks.bastion)) / 100), Math.floor((hero.stats.maxHp * 3) / 10)));
}
