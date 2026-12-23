// The Archer's Short Arrow and Strong Bow (content/archer.ts, axis 2): arrows that push, pin, stick in and come out.

import { type Battle, type TickEvent, type Unit, VULNERABLE, afflict, bump, gainBlock, inArena, nudge, obstacleAt, unitAt } from './battle.ts';
import { bleed } from './bleed.ts';
import { type Hex, hexDistance, hexNeighbors, hexToward } from './hex.ts';
import { shred } from './push.ts';
import { hitDamage } from './stats.ts';
import { MAX_MOMENTUM, strike } from './triggers.ts';

const BARB_CAP = 5;
const BARB_TURNS = 3;

export const barbsOf = (unit: Unit) => unit.statuses.find((s) => s.id === 'impaled')?.potency ?? 0;
const enemiesOf = (battle: Battle, hero: Unit) => battle.units.filter((u) => u.team !== hero.team);
const clear = (unit: Unit) => (unit.statuses = unit.statuses.filter((s) => s.id !== 'impaled'));

/** Arrows stuck in: up to 5 (Deep Barbs 7), for 3 turns (Barbed Arrow 4, and one more each time). */
export function impale(battle: Battle, hero: Unit, victim: Unit, n = 1): void {
  if (victim.hp <= 0) return;
  const perk = hero.perks ?? {};
  let s = victim.statuses.find((x) => x.id === 'impaled');
  if (!s) victim.statuses.push((s = { id: 'impaled', ticks: 0, potency: 0, appliedTick: battle.tick }));
  const more = n + (perk.barbed ?? 0) + (perk.heavySteps && victim.statuses.some((x) => x.id === 'chilled') ? 1 : 0);
  s.potency = Math.min(BARB_CAP + (perk.barbCap ?? 0), s.potency + more);
  s.ticks = BARB_TURNS + (perk.barbed ? 1 : 0);
  s.appliedTick = battle.tick;
}

/** Splinter Spread: what dies stuck with arrows passes half on to those next to it. */
function spread(battle: Battle, hero: Unit, at: Hex, stacks: number): void {
  if (!hero.perks?.spread || !stacks) return;
  for (const u of enemiesOf(battle, hero)) if (hexDistance(u.pos, at) === 1) impale(battle, hero, u, Math.ceil(stacks / 2) - (hero.perks.barbed ?? 0));
}

/** Pin Cushion: full of arrows, they burst, and what they throw onto the next can burst it too. Once a turn each. */
export function burstBarbs(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  if (!perk.cushion) return;
  for (;;) {
    const u = enemiesOf(battle, hero).find((v) => v.hp > 0 && barbsOf(v) >= perk.cushion! && !v.turn?.cushioned);
    if (!u) return;
    (u.turn ??= {}).cushioned = 1;
    const stacks = barbsOf(u);
    const near = enemiesOf(battle, hero).filter((v) => v !== u && hexDistance(v.pos, u.pos) === 1);
    clear(u);
    strike(battle, hero, 'burst', [u], () => hitDamage(500, hero.stats, { ...u.stats, defense: 0 }, false), hexNeighbors(u.pos).filter((h) => inArena(battle, h)), out, u.pos);
    for (const v of near) {
      impale(battle, hero, v, 2 - (perk.barbed ?? 0));
      afflict(battle, v, [{ id: 'vulnerable', ticks: 1 }]);
    }
    if (u.hp <= 0) spread(battle, hero, u.pos, stacks);
  }
}

/** What a ranged attack's pushes and barbs do, once it has landed. `events`: what it did. */
export function barbLanded(battle: Battle, hero: Unit, skill: string, events: TickEvent[], out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const once = (key: string) => !hero.turn?.[key] && !!bump(hero, 'turn', key);
  const hits = events.flatMap((e) => (e.type === 'hit' && e.unitId === hero.id ? e.hits : []));
  for (const e of events) {
    if (e.type !== 'move' || e.actionId !== 'push') continue;
    const u = battle.units.find((v) => v.id === e.unitId);
    if (u && perk.shotChill) afflict(battle, u, [{ id: 'chilled', ticks: 1 }]);
    if (!e.bump) continue;
    const other = unitAt(battle, e.bump);
    if (other && other.team !== hero.team) {
      // Splinters: one shot into another.
      if (perk.splinters) strike(battle, hero, 'blast', [other, ...(u && u !== other ? [u] : [])], (v) => hitDamage(perk.splinters!, hero.stats, v.stats, false), [], out);
    } else if (u && (!inArena(battle, e.bump) || obstacleAt(battle, e.bump) || other?.construct === 'barricade')) {
      // A pin: it ran into something solid, Dazed or not.
      if (skill === 'pinning shot') impale(battle, hero, u, 2 - (perk.barbed ?? 0));
      if (perk.tactical) (hero.turn ??= {}).pinned = 1;
      if (perk.nailed) afflict(battle, u, [{ id: 'chilled', ticks: 2 }]);
      if (perk.wallBreaker) shred(u, perk.wallBreaker);
    }
  }
  for (const h of hits) {
    const u = battle.units.find((v) => v.id === h.unitId);
    if (!u) {
      if (h.killed) spread(battle, hero, h.pos, perk.impale ? 1 : 0);
      continue;
    }
    if (skill === 'lead shaft' && barbsOf(u) >= 3) afflict(battle, u, [{ id: 'chilled', ticks: 1 }]);
    if (perk.bleedBarbs && barbsOf(u) >= 3 && once(`barbBleed:${u.id}`)) bleed(battle, hero, u, 1, out);
    if (perk.ambush && h.back && skill === 'short arrow' && once(`ambush:${u.id}`)) hero.momentum = Math.min(MAX_MOMENTUM, hero.momentum + 1);
  }
  // Quick Exit: the next Step this turn is Swift.
  if (skill === 'short arrow' && perk.quickExit && once('exit')) (hero.turn ??= {}).freeStep = 1;
}

/** The enemies Feather Recall would pull arrows from. */
export const recallable = (battle: Battle, hero: Unit, radius: number) => enemiesOf(battle, hero).filter((u) => barbsOf(u) && hexDistance(u.pos, hero.pos) <= radius);

/** Feather Recall: every arrow out of the enemies near, hurting for each. */
export function recall(battle: Battle, hero: Unit, radius: number, powerPercent: number, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  let pulled = 0;
  for (const u of recallable(battle, hero, radius)) {
    const stacks = barbsOf(u);
    const power = powerPercent + (perk.sharpExtract ?? 0);
    if (perk.quiver && stacks >= 3 && !hero.turn?.[`quiver:${u.id}`]) {
      (hero.turn ??= {})[`quiver:${u.id}`] = 1;
      hero.turn.quiver = 1;
      // What ranged skills spent this turn comes back.
      for (const a of hero.skills) if (a.tags?.includes('projectile') && a.id !== 'feather recall') delete hero.used?.[a.id];
      afflict(battle, u, [VULNERABLE]);
    }
    const crit = u.statuses.some((s) => s.id === 'vulnerable');
    u.statuses = u.statuses.filter((s) => s.id !== 'vulnerable');
    clear(u);
    const at = { ...u.pos };
    strike(battle, hero, 'burst', [u], (v) => hitDamage(power * stacks, hero.stats, v.stats, crit), [], out);
    if (u.hp > 0 && perk.lingeringBarb && stacks >= 2) impale(battle, hero, u, 1 - (perk.barbed ?? 0));
    if (u.hp <= 0) spread(battle, hero, at, stacks);
    pulled += stacks;
    if (!hero.turn?.[`recalled:${u.id}`]) {
      (hero.turn ??= {})[`recalled:${u.id}`] = 1;
      hero.momentum = Math.min(MAX_MOMENTUM, hero.momentum + 1);
    }
  }
  if (!pulled) return;
  if (perk.bloodShield) gainBlock(hero, perk.bloodShield * pulled, out);
  if (perk.quiverBlock) bump(hero, 'turn', 'pulled', pulled);
  if (perk.recallLeap && !hero.turn?.leapt) Object.assign((hero.turn ??= {}), { leapt: 1, freeStep: 1 });
}

/** Rope Arrow: the enemy comes toward the hero, up to this many tiles. */
export function rope(battle: Battle, hero: Unit, at: Hex, tiles: number, out: TickEvent[]): void {
  const foe = unitAt(battle, at);
  if (!foe) return;
  for (let i = 0; i < tiles && hexDistance(foe.pos, hero.pos) > 1; i++) if (!nudge(battle, foe, hexToward(foe.pos, hero.pos), out)) break;
}

/** Painful Steps: a Step tears at what's stuck in it. */
export function painfulStep(battle: Battle, mover: Unit, out: TickEvent[]): void {
  const hero = battle.units.find((u) => u.team !== mover.team && u.perks?.painful);
  if (hero && barbsOf(mover)) strike(battle, hero, 'burst', [mover], (v) => hitDamage(hero.perks!.painful! * barbsOf(mover), hero.stats, v.stats, false), [], out);
}

/** The hero's action has ended, before the enemies act. */
export function barbEnd(hero: Unit, out: TickEvent[]): void {
  if (hero.turn?.pinned && hero.perks?.tactical) gainBlock(hero, hero.perks.tactical, out);
  if (hero.turn?.pulled && hero.perks?.quiverBlock) gainBlock(hero, hero.perks.quiverBlock * hero.turn.pulled, out);
}
