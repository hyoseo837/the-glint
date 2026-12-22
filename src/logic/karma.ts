// The Cleric's self-debuffs, Guard and Karma (content/cleric.ts, axis 2).

import { type ActionDef, type Battle, type TickEvent, type Unit, VULNERABLE, afflict, bump, gainBlock } from './battle.ts';
import { heal } from './cleric.ts';
import { hexDistance } from './hex.ts';
import type { StatusId } from './statuses.ts';
import { burn } from './talisman.ts';
import { hitDamage } from './stats.ts';
import { MAX_MOMENTUM, strike } from './triggers.ts';

const enemiesOf = (battle: Battle, hero: Unit) => battle.units.filter((u) => u.team !== hero.team && u.hp > 0);
const near = (battle: Battle, hero: Unit, range: number) =>
  enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, hero.pos) <= range).sort((a, b) => hexDistance(a.pos, hero.pos) - hexDistance(b.pos, hero.pos));
const once = (unit: Unit, key: string) => !unit.turn?.[key] && !!bump(unit, 'turn', key);
const momentum = (hero: Unit) => (hero.momentum = Math.min(MAX_MOMENTUM, hero.momentum + 1));

/** The kinds of debuff on a unit. */
export const debuffs = (u: Unit): StatusId[] => [...new Set(u.statuses.filter((s) => s.id !== 'steadied').map((s) => s.id))];
export const karmaOf = (hero: Unit) => hero.tally?.karma ?? 0;
export const isGuarded = (battle: Battle, u: Unit) => (u.guard ?? 0) > battle.tick;

function gainKarma(hero: Unit, n: number): void {
  if (!hero.perks?.karmaCap) return;
  (hero.tally ??= {}).karma = Math.min(hero.perks.karmaCap, karmaOf(hero) + n);
}

/** Puts a copy of a debuff on someone else. */
function pass(battle: Battle, hero: Unit, victim: Unit, id: StatusId, ticks: number): void {
  if (victim.hp <= 0) return;
  if (id === 'burn') burn(hero, victim, ticks);
  else afflict(battle, victim, [id === 'vulnerable' ? VULNERABLE : { id, ticks }]);
}

/** Resonance of Pain: the debuffs on the hero ring out. */
function resonate(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const mine = debuffs(hero);
  if (!perk.resonance2 || !mine.length) return;
  const hit = near(battle, hero, perk.widerPain ? 3 : 2);
  if (!hit.length) return;
  strike(battle, hero, 'blast', hit, (v) => hitDamage(perk.resonance2! * mine.length, hero.stats, { ...v.stats, defense: 0 }, false), [], out, hero.pos);
  for (const u of hit) {
    if (perk.contagious && once(hero, `catch:${u.id}`)) pass(battle, hero, u, mine[0]!, 1);
    if (perk.resonanceChill && u.hp > 0) afflict(battle, u, [{ id: 'chilled', ticks: 2 }]);
  }
}

/** Looks at what has come and gone on the hero since last time, and does what follows. */
export function sync(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const now = debuffs(hero);
  const was = (hero.had ?? []) as StatusId[];
  const came = now.filter((id) => !was.includes(id)).length;
  const gone = was.filter((id) => !now.includes(id)).length;
  hero.had = now;
  if (came) {
    gainKarma(hero, came);
    if (perk.vigour && once(hero, 'vigour')) heal(battle, hero, hero, Math.floor((hero.stats.maxHp * perk.vigour) / 100), out);
    resonate(battle, hero, out);
  }
  if (gone) {
    bump(hero, 'tally', 'shed', gone);
    if (perk.karmaCap) heal(battle, hero, hero, Math.floor((hero.stats.maxHp * 4 * gone) / 100), out);
  }
}

/** A new turn. */
export function karmaTurn(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  // Burn bit at the end of the enemies' turn.
  if (hero.had?.includes('burn')) gainKarma(hero, 1);
  const before = hero.had?.length ?? 0;
  sync(battle, hero, out);
  // Already ringing if something new came.
  if (before && debuffs(hero).length) resonate(battle, hero, out);
  if (perk.vessel && debuffs(hero).length >= 3) {
    momentum(hero);
    hero.mana = Math.min(hero.stats.maxMana, hero.mana + 1);
  }
}

/** Penance Brand: a debuff on yourself, for Mana, Momentum and a stronger turn. */
export function penance(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const mine = debuffs(hero);
  const id = (['burn', 'chilled', 'vulnerable'] as const).find((s) => !mine.includes(s));
  if (id === 'burn') burn(hero, hero, 2);
  else if (id) afflict(battle, hero, [{ id, ticks: 2 }]);
  hero.mana = Math.min(hero.stats.maxMana, hero.mana + 1);
  momentum(hero);
  (hero.turn ??= {}).penance = 1;
  sync(battle, hero, out);
}

/** Blessing and Brand; with 3 debuffs and Karma Release, Judgement of Karma instead. */
export function blessing(battle: Battle, hero: Unit, target: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const turn = (hero.turn ??= {});
  if (perk.release2 && debuffs(hero).length >= 3) return judgement(battle, hero, out);
  hero.guard = battle.tick + 2;
  if (perk.holyWind) turn.freeStep = 1;
  if (perk.warmGuard && (hero.tally?.warmed ?? 0) < 3) {
    bump(hero, 'tally', 'warmed');
    heal(battle, hero, hero, Math.floor((hero.stats.maxHp * perk.warmGuard) / 100), out);
  }
  const branded = target.team === hero.team ? [] : [target];
  if (perk.doubleBrand) {
    const also = near(battle, hero, 1).find((u) => u !== target);
    if (also) branded.push(also);
  }
  for (const u of branded) {
    afflict(battle, u, [{ id: 'vulnerable', ticks: 1 }]);
    u.brandedUntil = battle.tick + 2;
  }
}

function judgement(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const mine = debuffs(hero);
  const beams = mine.length + karmaOf(hero);
  hero.statuses = hero.statuses.filter((s) => s.id === 'steadied');
  if (hero.tally) delete hero.tally.karma;
  if (perk.openWound) (hero.turn ??= {}).open = perk.openWound;
  const hit = near(battle, hero, 3);
  for (let i = 0; i < beams; i++) {
    const living = hit.filter((u) => u.hp > 0);
    const u = living[i % (living.length || 1)];
    if (!u) break;
    strike(battle, hero, 'burst', [u], (v) => hitDamage(150 + (perk.beamUp ?? 0), hero.stats, { ...v.stats, defense: 0 }, false), [], out);
    if (perk.beamUp) pass(battle, hero, u, 'vulnerable', 1);
  }
  hit.forEach((u, i) => i < beams && mine.forEach((id) => pass(battle, hero, u, id, 2)));
  sync(battle, hero, out);
}

/** After the hero's action: Cursed Touch's copies, Sting, High Priest's spread. */
export function karmaAfter(battle: Battle, hero: Unit, action: ActionDef, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const turn = hero.turn ?? {};
  const struck = out.flatMap((e) => (e.type === 'hit' && e.unitId === hero.id && e.actionId === action.id ? e.hits : []));
  if (action.id === 'cursed touch') {
    for (const h of struck) {
      const u = battle.units.find((x) => x.id === h.unitId);
      if (u && u.team !== hero.team) for (const id of debuffs(hero)) pass(battle, hero, u, id, 2 + (perk.heavyCurse ?? 0));
    }
  }
  if (action.id === 'bitter lash' && perk.sting && struck.length) gainKarma(hero, 1);
  if (action.mana && perk.karmaCheap && karmaOf(hero) >= 4) (hero.turn ??= {}).cheapened = 1;
  // High Priest's Mandate: the first attack of a turn reaches those beside its target.
  const first = struck.find((h) => h.damage > 0);
  if (perk.mandate && first && isGuarded(battle, hero) && !turn.spread) {
    (hero.turn ??= {}).spread = 1;
    const beside = enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, first.pos) === 1 && !struck.some((h) => h.unitId === u.id));
    if (beside.length) {
      strike(battle, hero, 'blast', beside, () => Math.floor((first.damage * perk.mandate!) / 100), [], out, first.pos);
      if (perk.mandateMana) hero.mana = Math.min(hero.stats.maxMana, hero.mana + 1);
    }
  }
}

/** The hero's action has ended, before the enemies act. */
export function karmaEnd(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const turn = hero.turn ?? {};
  let block = (perk.resonanceBlock ?? 0) * debuffs(hero).length + (perk.karmaShield ?? 0) * (hero.tally?.shed ?? 0);
  if (hero.tally) delete hero.tally.shed;
  if (perk.afterGuard && hero.guard === battle.tick + 1) block += perk.afterGuard;
  if (perk.radiantShield && isGuarded(battle, hero) && (turn.moved ?? 0) >= 2 && (hero.tally?.radiant ?? 0) < perk.radiantShield) {
    bump(hero, 'tally', 'radiant');
    hero.shield = (hero.shield ?? 0) + 1;
  }
  if (block) gainBlock(hero, block, out);
}
