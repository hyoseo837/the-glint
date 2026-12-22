// The Mage's talismans (content/mage.ts, axis 1): blasts and chains of them, Burn, Freeze, and fire or ice on the floor.

import { type Battle, type TickEvent, type Unit, VULNERABLE, afflict, bump, gainBlock, inArena, obstacleAt, unitAt } from './battle.ts';
import { type Hex, hexDistance, hexEquals, hexNeighbors, hexToward } from './hex.ts';
import { shoveOne, shred } from './push.ts';
import { ignite, smokeAt } from './smoke.ts';
import { hitDamage } from './stats.ts';
import { MAX_MOMENTUM, fire, strike } from './triggers.ts';

export interface Talisman {
  pos: Hex;
  expires: number;
}
export interface Floor {
  pos: Hex;
  kind: 'fire' | 'ice';
  expires: number;
}

const BLAST = 180;
const CHAIN = 25;
const BURN = 60;
const TURNS = 2;

const heroOf = (battle: Battle) => battle.units.find((u) => u.team === 'player' && !u.decoy);
const enemiesOf = (battle: Battle, hero: Unit) => battle.units.filter((u) => u.team !== hero.team && u.hp > 0);
const talismanAt = (battle: Battle, h: Hex) => battle.talismans?.find((t) => hexEquals(t.pos, h));
export const burnOf = (unit: Unit) => unit.statuses.find((s) => s.id === 'burn')?.potency ?? 0;
export const icy = (unit: Unit) => unit.statuses.some((s) => s.id === 'chilled' || s.id === 'frozen');
const once = (unit: Unit, key: string) => !unit.turn?.[key] && !!bump(unit, 'turn', key);
const doused = (unit: Unit) => (unit.statuses = unit.statuses.filter((s) => s.id !== 'burn'));
/** +1 for every 50 gold held, up to 12. */
export const gilt = (hero: Unit) => (hero.perks?.catalyst ?? 0) * Math.min(12, Math.floor((hero.gold ?? 0) / 50));

/** One turn of this hero's Burn on that unit. */
export const burnDamage = (hero: Unit, victim: Unit) => hitDamage((BURN * (100 + (hero.perks?.fierce ?? 0))) / (victim.perks?.vessel ? 200 : victim.perks?.heatCoat ? 400 : 100), hero.stats, { ...victim.stats, defense: 0 }, false);

export function burn(hero: Unit, victim: Unit, turns: number): void {
  if (victim.hp <= 0) return;
  let s = victim.statuses.find((x) => x.id === 'burn');
  if (!s) victim.statuses.push((s = { id: 'burn', ticks: 999, potency: 0, appliedTick: 0 }));
  s.potency = Math.max(s.potency, turns + (hero.perks?.lasting ?? 0));
}

function freeze(battle: Battle, hero: Unit, victim: Unit): void {
  const perk = hero.perks ?? {};
  afflict(battle, victim, [{ id: 'frozen', ticks: 1 }, VULNERABLE]);
  if (perk.permafrost) afflict(battle, victim, [{ id: 'chilled', ticks: 2 }]);
  if (perk.frostArmour) (hero.turn ??= {}).froze = 1;
  if (perk.coldSpread) for (const u of enemiesOf(battle, hero)) if (u !== victim && hexDistance(u.pos, victim.pos) === 1) afflict(battle, u, [{ id: 'chilled', ticks: 1 + (perk.lasting ?? 0) }]);
  if (perk.deepFreeze) shred(victim, perk.deepFreeze);
}

function lay(battle: Battle, kind: Floor['kind'], tiles: Hex[]): void {
  battle.floor = [...(battle.floor ?? []).filter((f) => !tiles.some((t) => hexEquals(t, f.pos))), ...tiles.map((t) => ({ pos: { ...t }, kind, expires: battle.tick + 2 }))];
}

/** Places a talisman. Remote Trigger: one next to an old one sets the old one off. */
export function mark(battle: Battle, hero: Unit, at: Hex, out: TickEvent[]): void {
  const old = hero.perks?.remote ? (battle.talismans ?? []).filter((t) => hexDistance(t.pos, at) === 1).map((t) => t.pos) : [];
  if (!talismanAt(battle, at)) battle.talismans = [...(battle.talismans ?? []), { pos: { ...at }, expires: battle.tick + TURNS + (hero.perks?.seals ?? 0) }];
  if (old.length) detonate(battle, hero, old, out);
}

/** Sets off the talismans on these tiles, and with Chain Blast every one their blasts reach. */
export function detonate(battle: Battle, hero: Unit, at: Hex[], out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const queue = at.filter((h) => talismanAt(battle, h));
  // Gathered first, so none goes off twice.
  const radiusOf = () => (perk.samadhi && queue.length + (hero.turn?.blasts ?? 0) >= 2 ? 2 : 1);
  const take = (h: Hex) => (battle.talismans = battle.talismans!.filter((t) => !hexEquals(t.pos, h)));
  queue.forEach(take);
  if (perk.chainSeal) {
    for (let i = 0; i < queue.length; i++) {
      for (const t of (battle.talismans ?? []).filter((t) => hexDistance(t.pos, queue[i]!) <= radiusOf())) {
        queue.push(t.pos);
        take(t.pos);
      }
    }
  }
  if (!queue.length) return;
  const radius = radiusOf();
  const struck = new Map<Unit, number>();
  for (const [i, pos] of queue.entries()) {
    const boost = (100 + (perk.carve ?? 0)) * (1 + CHAIN / 100) ** i;
    const tiles = battle.tiles.filter((t) => hexDistance(t, pos) <= radius);
    for (const v of enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, pos) <= radius)) {
      if (perk.samadhi && radius === 2 && hexEquals(v.pos, pos)) afflict(battle, v, [VULNERABLE]);
      blastOne(battle, hero, v, (BLAST * boost) / 100, tiles, pos, out);
      struck.set(v, (struck.get(v) ?? 0) + 1);
    }
    if (perk.drawingSeal) for (const u of enemiesOf(battle, hero)) if (hexDistance(u.pos, pos) === 2) shoveOne(battle, hero, u, hexToward(u.pos, pos), out);
    if (perk.samadhi && radius === 2) lay(battle, 'fire', tiles);
    if (perk.snowfield) lay(battle, 'ice', tiles);
    // A fire blast sets smoke off, as Ignite does.
    if ((perk.fireSeal || (perk.samadhi && radius === 2)) && tiles.some((t) => smokeAt(battle, t))) ignite(battle, hero, 120, out);
    fire(battle, hero, 'slam', { skill: i >= 2 ? 'chain' : 'talisman', pos }, out);
  }
  for (const [v, n] of struck) {
    if (v.hp <= 0) continue;
    if (perk.blastPressure && n >= 2) afflict(battle, v, [{ id: 'chilled', ticks: 1 + (perk.lasting ?? 0) }]);
    if (perk.snowMomentum && once(hero, `snow:${v.id}`)) hero.momentum = Math.min(MAX_MOMENTUM, hero.momentum + 1);
  }
  const before = hero.turn?.blasts ?? 0;
  bump(hero, 'turn', 'blasts', queue.length);
  if (before + queue.length >= 2) {
    if (perk.residual && once(hero, 'residual')) (hero.tally ??= {}).residual = 1;
    if (perk.chainMana && once(hero, 'chainMana')) hero.mana = Math.min(hero.stats.maxMana, hero.mana + 1);
  }
}

/** What a blast does to one enemy in it. */
function blastOne(battle: Battle, hero: Unit, v: Unit, power: number, tiles: Hex[], pos: Hex, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const crit = v.statuses.some((s) => s.id === 'vulnerable') && !v.shield;
  if (crit) v.statuses = v.statuses.filter((s) => s.id !== 'vulnerable');
  const up = (100 + (perk.spellUp ?? 0) + (burnOf(v) ? (perk.painfulFire ?? 0) : 0)) / 100;
  const crits = { ...hero.stats, critDamage: hero.stats.critDamage + (v.statuses.some((s) => s.id === 'frozen') ? (perk.snowfield ?? 0) : 0) };
  strike(battle, hero, 'blast', [v], (u) => hitDamage(power * up, crits, u.stats, crit) + gilt(hero), tiles, out, pos);
  if (v.hp <= 0) return;
  if (perk.armourMelt) shred(v, perk.armourMelt);
  if (perk.fireSeal) {
    const turns = burnOf(v);
    if (!turns) burn(hero, v, TURNS);
    else {
      doused(v);
      if (perk.flash) afflict(battle, v, [VULNERABLE]);
      strike(battle, hero, 'burn', [v], (u) => burnDamage(hero, u) * turns, [], out);
      if (perk.emberKeep) burn(hero, v, 1 - (perk.lasting ?? 0));
    }
  }
  if (v.hp > 0 && perk.frostSeal) {
    if (icy(v)) freeze(battle, hero, v);
    else afflict(battle, v, [{ id: 'chilled', ticks: 1 + (perk.lasting ?? 0) }]);
  }
}

/** What an action did: whoever stepped onto a talisman or the floor, and talismans under what the hero hit. */
export function talismanSweep(battle: Battle, events: TickEvent[], out: TickEvent[]): void {
  const hero = heroOf(battle);
  if (!hero || (!battle.talismans?.length && !battle.floor?.length)) return;
  const spots: Hex[] = [];
  for (const e of events) {
    if (e.type === 'hit' && e.unitId === hero.id) spots.push(...e.hits.map((h) => h.pos));
    if (e.type !== 'move' || !e.moved) continue;
    const u = battle.units.find((x) => x.id === e.unitId);
    if (!u || u.team === hero.team) continue;
    if (talismanAt(battle, u.pos)) spots.push(u.pos);
    settle(battle, hero, u);
  }
  if (spots.length) {
    const from = out.length;
    detonate(battle, hero, spots, out);
    // A blast's pull can drag someone onto the next one.
    const pulled = out.slice(from).flatMap((e) => (e.type === 'move' && e.moved ? [e] : []));
    if (pulled.length) talismanSweep(battle, pulled, out);
  }
}

/** Standing on fire or ice. */
function settle(battle: Battle, hero: Unit, u: Unit): void {
  const here = battle.floor?.find((f) => hexEquals(f.pos, u.pos));
  if (here?.kind === 'fire') burn(hero, u, 1);
  if (here?.kind === 'ice') afflict(battle, u, [{ id: 'chilled', ticks: 1 }, VULNERABLE]);
}

/** Spreading Flame: burns it; already burning, the fire jumps to all beside it. */
export function spreadFlame(battle: Battle, hero: Unit, at: Hex): void {
  const foe = unitAt(battle, at);
  if (!foe) return;
  if (burnOf(foe)) for (const u of enemiesOf(battle, hero)) if (hexDistance(u.pos, foe.pos) === 1) burn(hero, u, 1 + (hero.perks?.fanned ?? 0));
  burn(hero, foe, TURNS);
}

/** Drawing Wind: everyone near the tile one step toward it, nearest first. */
export function gather(battle: Battle, hero: Unit, at: Hex, powerPercent: number, out: TickEvent[]): void {
  const near = enemiesOf(battle, hero)
    .filter((u) => hexDistance(u.pos, at) <= 2)
    .sort((a, b) => hexDistance(a.pos, at) - hexDistance(b.pos, at));
  for (const u of near) if (hexDistance(u.pos, at) > 0) shoveOne(battle, hero, u, hexToward(u.pos, at), out);
  if (hero.perks?.gust && near.length) strike(battle, hero, 'blast', near.filter((u) => u.hp > 0), (v) => hitDamage(hero.perks!.gust!, hero.stats, v.stats, false) + gilt(hero), [], out);
}

/** Frost Nova. */
export function nova(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const near = enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, hero.pos) === 1);
  for (const u of near) {
    afflict(battle, u, [{ id: 'chilled', ticks: 1 + (hero.perks?.lasting ?? 0) }]);
    shoveOne(battle, hero, u, hexToward(hero.pos, u.pos), out);
  }
  if (hero.perks?.coldAir && near.length) gainBlock(hero, hero.perks.coldAir * near.length, out);
}

/** The tiles a talisman can go on. */
export const markTiles = (battle: Battle, hero: Unit, range: number) =>
  battle.tiles.filter((t) => hexDistance(hero.pos, t) <= range && inArena(battle, t) && !obstacleAt(battle, t)?.blocksMovement && !talismanAt(battle, t));

/** The hero's action has ended, before the enemies act. */
export function talismanEnd(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  let block = 0;
  if (perk.manaFlow && (hero.turn?.manaSpent ?? 0) >= 2) block += perk.manaFlow;
  if (perk.heatWall && enemiesOf(battle, hero).some(burnOf)) block += perk.heatWall;
  if (hero.turn?.froze) block += perk.frostArmour ?? 0;
  if (block) gainBlock(hero, block, out);
}

/** Burn's damage, at the end of the enemies' turn: Internal, past Defense and Block. Wildfire spreads it first. */
export function burnTick(battle: Battle, unit: Unit, out: TickEvent[]): void {
  const turns = burnOf(unit);
  const hero = heroOf(battle);
  if (!turns || !hero) return;
  if (hero.perks?.wildfire) for (const u of enemiesOf(battle, hero)) if (!burnOf(u) && hexDistance(u.pos, unit.pos) === 1) burn(hero, u, 1 + (hero.perks.fanned ?? 0));
  const s = unit.statuses.find((x) => x.id === 'burn')!;
  strike(battle, hero, 'burn', [unit], (v) => burnDamage(hero, v), [], out, undefined, true);
  if (unit.hp > 0 && --s.potency <= 0) doused(unit);
}

/** A new turn: the floor acts on who stands there, Wildfire catches, and what has run out goes. */
export function talismanTurn(battle: Battle): void {
  const hero = heroOf(battle);
  if (!hero) return;
  if (battle.talismans) battle.talismans = battle.talismans.filter((t) => battle.tick < t.expires);
  if (battle.floor) battle.floor = battle.floor.filter((f) => battle.tick < f.expires);
  for (const u of enemiesOf(battle, hero)) settle(battle, hero, u);
  if (hero.perks?.wildfire) {
    const caught = enemiesOf(battle, hero).filter((u) => !burnOf(u) && hexNeighbors(u.pos).filter((h) => { const n = unitAt(battle, h); return !!n && n.team !== hero.team && burnOf(n) > 0; }).length >= 2);
    for (const u of caught) burn(hero, u, 1);
  }
  if (hero.tally?.residual) {
    delete hero.tally.residual;
    hero.mana = Math.min(hero.stats.maxMana, hero.mana + 1);
  }
}
