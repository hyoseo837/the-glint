// What the Cleric does in a fight (content/cleric.ts, axis 1): healing, Grace, deferred damage, the brand, holy ground.

import { type ActionDef, type Battle, type Effect, type TickEvent, type Unit, VULNERABLE, afflict, bump, gainBlock, readyAgain } from './battle.ts';
import { type Hex, hexDistance, hexEquals, hexNeighbors, hexToward } from './hex.ts';
import { shoveOne } from './push.ts';
import { healing, hitDamage } from './stats.ts';
import { MAX_MOMENTUM, strike } from './triggers.ts';

const enemiesOf = (battle: Battle, hero: Unit) => battle.units.filter((u) => u.team !== hero.team && u.hp > 0);
const nearest = (battle: Battle, hero: Unit, from: Hex) => enemiesOf(battle, hero).sort((a, b) => hexDistance(a.pos, from) - hexDistance(b.pos, from))[0];
const once = (unit: Unit, key: string) => !unit.turn?.[key] && !!bump(unit, 'turn', key);
const momentum = (hero: Unit) => (hero.momentum = Math.min(MAX_MOMENTUM, hero.momentum + 1));

/** HP healed and lost this fight (the Chalice). */
export const counted = (hero: Unit) => (hero.tally?.healed ?? 0) + (hero.tally?.lost ?? 0) + (hero.tally?.paid ?? 0);

export const onHoly = (battle: Battle, pos: Hex) => !!battle.holy && battle.tick < battle.holy.until && battle.holy.tiles.some((t) => hexEquals(t, pos));

/** The Chalice's count went up: its Blessing adds Max HP. */
function bless(hero: Unit): void {
  const want = (hero.perks?.chaliceBlessing ?? 0) * Math.floor(counted(hero) / 100);
  const have = hero.tally?.blessed ?? 0;
  if (want <= have) return;
  bump(hero, 'tally', 'blessed', want - have);
  hero.stats = { ...hero.stats, maxHp: hero.stats.maxHp + want - have };
}

function gainGrace(hero: Unit, amount: number): void {
  const perk = hero.perks ?? {};
  const more = perk.overload && hero.hp >= hero.stats.maxHp ? Math.floor(amount * 1.5) : amount;
  if (more > 0) hero.grace = Math.min(perk.overload ? 80 : 35 + (perk.graceCap ?? 0), (hero.grace ?? 0) + more);
}

/** Soul Link: the branded enemy; the brand moves on when it dies. */
function branded(battle: Battle, hero: Unit): Unit | undefined {
  if (!hero.brand) return undefined;
  const found = enemiesOf(battle, hero).find((u) => u.id === hero.brand) ?? nearest(battle, hero, hero.pos);
  hero.brand = found?.id;
  return found;
}

/** Heals the hero or an ally. Returns the whole amount, what overflowed included. */
export function heal(battle: Battle, hero: Unit, target: Unit, amount: number, out: TickEvent[]): number {
  const perk = hero.perks ?? {};
  let total = healing(amount, hero.stats);
  if (hero.turn?.penance) total = Math.floor((total * 135) / 100);
  if (target === hero) total = Math.floor((total * (100 - (perk.refuse ?? 0))) / 100);
  const top = target === hero && perk.healCap ? Math.floor((target.stats.maxHp * perk.healCap) / 100) : target.stats.maxHp;
  const got = Math.max(0, Math.min(total, top - target.hp));
  // Grace counts from before the heal, so a heal at full HP gets the bonus.
  if (perk.overheal && target === hero) gainGrace(hero, total - got);
  target.hp += got;
  if (got) out.push({ type: 'heal', unitId: target.id, pos: { ...target.pos }, amount: got });
  if (got) bump(hero, 'tally', 'healed', got);
  if (total) {
    bump(hero, 'turn', 'heals');
    if (perk.chalice) gainGrace(hero, Math.floor((total * 30) / 100));
    const foe = perk.soulLink ? branded(battle, hero) : undefined;
    if (foe) strike(battle, hero, 'burst', [foe], () => Math.floor(total / 2), [], out);
  }
  bless(hero);
  return total;
}

/** The hero was hit for `damage`. Returns how much of it is put off for later. */
export function hurt(battle: Battle, hero: Unit, damage: number, out: TickEvent[]): number {
  const perk = hero.perks ?? {};
  let put = 0;
  if (perk.defer && damage > 0) {
    put = Math.round((damage * perk.defer) / 100);
    hero.hp += put;
    const [first = 0, second = 0] = hero.deferred ?? [];
    hero.deferred = [first + Math.ceil(put / 2), second + Math.floor(put / 2)];
    bump(hero, 'tally', 'vengeance', put);
    bump(hero, 'tally', 'freshPain', put);
  }
  const lost = damage - put;
  bump(hero, 'tally', 'lost', lost);
  if (perk.tears) gainGrace(hero, Math.floor((lost * perk.tears) / 100));
  const foe = perk.soulLink ? branded(battle, hero) : undefined;
  if (foe && lost > 0) strike(battle, hero, 'burst', [foe], () => Math.floor((lost * perk.soulLink!) / 100), [], out);
  // Chalice of Endurance's mastery: once a fight, not yet.
  if (hero.hp <= 0 && perk.lastDrop && !hero.tally?.saved && counted(hero) > 0) {
    bump(hero, 'tally', 'saved');
    hero.hp = 1;
    put++; // that point wasn't lost, for the preview
    heal(battle, hero, hero, Math.floor(hero.stats.maxHp / 4), out);
  }
  bless(hero);
  return put;
}

/** Battle Heal. On an enemy: the brand (Soul Link), or the heal turned on it (Life Overload). */
export function mend(battle: Battle, hero: Unit, target: Unit, percent: number, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  bump(hero, 'tally', 'mends');
  const base = Math.floor((hero.stats.maxHp * percent) / 100);
  if (target.team !== hero.team) {
    if (perk.soulLink) hero.brand = target.id;
    else strike(battle, hero, 'burst', [target], () => Math.floor((healing(base, hero.stats) * 150) / 100), [], out);
    return;
  }
  // Purge Pain: what was put off is wiped away, and healed on top.
  let extra = 0;
  if (perk.purgePain && target === hero) {
    extra = (hero.deferred ?? []).reduce((a, b) => a + b, 0);
    delete hero.deferred;
  }
  const total = heal(battle, hero, target, base + extra, out);
  (hero.turn ??= {}).healed = 1;
  if (perk.cleanse) target.statuses.pop();
  if (perk.lingering) bump(target, 'turn', 'linger', perk.lingering);
  if (!perk.wave) return;
  const range = perk.wideWave ? 2 : 1;
  const hit = enemiesOf(battle, hero)
    .filter((u) => hexDistance(u.pos, target.pos) <= range)
    .sort((a, b) => hexDistance(a.pos, target.pos) - hexDistance(b.pos, target.pos))
    .slice(0, perk.wideWave ? 3 : 6);
  if (!hit.length) return;
  strike(battle, hero, 'blast', hit, (v) => hitDamage(0, hero.stats, v.stats, false, 100, Math.floor((total * perk.wave!) / 100)), hexNeighbors(target.pos), out, target.pos);
  if (perk.dazzlingWave) for (const u of hit) if (u.hp > 0) afflict(battle, u, [{ id: 'weakened', ticks: 2, potency: perk.dazzlingWave }]);
  if (perk.holyImpact) for (const u of hit) if (u.hp > 0 && !u.perks?.knockbackResist) shoveOne(battle, hero, u, hexToward(target.pos, u.pos), out);
  if (perk.holyRing && hit.length >= 2 && once(hero, 'ring')) momentum(hero);
}

/** Holy Burst: all the Grace, on everything near. */
export function holyBurst(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const grace = hero.grace ?? 0;
  if (!grace) return;
  hero.grace = hero.perks?.afterglow ?? 0;
  const near = enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, hero.pos) <= 2);
  if (near.length) strike(battle, hero, 'blast', near, () => grace, [], out, hero.pos);
}

export function consecrate(battle: Battle, hero: Unit): void {
  battle.holy = { tiles: [hero.pos, ...hexNeighbors(hero.pos)].map((t) => ({ ...t })), until: battle.tick + 3 + (hero.perks?.wideCircle ?? 0) };
}

/** What the hero's next hit takes of the Grace. */
export function graceSpend(hero: Unit): number {
  const perk = hero.perks ?? {};
  const grace = hero.grace ?? 0;
  if (!perk.radiance || grace < 15) return grace;
  return perk.keepGrace ? 5 : 10;
}

/** The Cleric's effects as the hero's action resolves. */
export function clericEffect(battle: Battle, hero: Unit, effect: Effect, target: Unit, out: TickEvent[]): void {
  if (effect.type === 'mend') mend(battle, hero, target, effect.percent, out);
  if (effect.type === 'holyBurst') holyBurst(battle, hero, out);
  if (effect.type === 'consecrate') consecrate(battle, hero);
}

/** After the action: Offering's Block. */
export function clericAfter(hero: Unit, action: ActionDef, out: TickEvent[]): void {
  // Shield Wall and Thick Plate.
  if (action.id === 'shield wall') gainBlock(hero, 12 + (hero.perks?.thickPlate ?? 0), out);
  if (action.id === 'offering' && hero.perks?.willing) gainBlock(hero, hero.perks.willing, out);
}

/** A kill on a turn you healed gives Battle Heal a use back. */
export function cyclePrayer(hero: Unit): void {
  if (hero.perks?.cycle && hero.turn?.healed && once(hero, 'cycled')) readyAgain(hero, 'battle heal');
}

/** The hero's action has ended, before the enemies act. */
export function clericEnd(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const turn = hero.turn ?? {};
  for (const u of battle.units) if (u.team === hero.team && u.turn?.linger) gainBlock(u, u.turn.linger, out);
  let block = (perk.healBlock ?? 0) * (turn.heals ?? 0);
  if (perk.painShield) block += Math.floor((hero.tally?.freshPain ?? 0) / 2);
  if (hero.tally) delete hero.tally.freshPain;
  if (perk.sanctuary && (hero.grace ?? 0) >= 20) {
    const near = enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, hero.pos) <= perk.sanctuary!);
    if (near.length) strike(battle, hero, 'blast', near, () => hero.grace!, [], out, hero.pos);
    block += 6;
  }
  if (block) gainBlock(hero, block, out);
}

/** A new turn: what was put off lands. */
export function clericTurn(hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  if (perk.radianceMana && hero.grace) hero.mana = Math.min(hero.stats.maxMana, hero.mana + 1);
  const [due = 0, later = 0] = hero.deferred ?? [];
  if (later) hero.deferred = [later, 0];
  else delete hero.deferred;
  const damage = Math.min(hero.hp, Math.round((due * (100 - (perk.endure ?? 0))) / 100));
  if (!damage) return;
  hero.hp -= damage;
  bump(hero, 'tally', 'lost', damage);
  if (perk.painMomentum) momentum(hero);
  out.push({ type: 'hit', unitId: hero.id, actionId: 'deferred', tiles: [{ ...hero.pos }], healed: 0, hits: [{ unitId: hero.id, pos: { ...hero.pos }, raw: damage, damage, crit: false, back: false, killed: hero.hp <= 0, interrupted: false, statuses: [], knockedTo: null }] });
}
