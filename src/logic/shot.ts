// The Archer's arrows (content/archer.ts): the headshot counter, bouncing arrows and impaled.

import { type Battle, type HitResult, type TickEvent, type Unit, VULNERABLE, afflict, bump, gainBlock, inArena, obstacleAt, unitAt } from './battle.ts';
import { bleed } from './bleed.ts';
import { type Direction, HEX_DIRECTIONS, type Hex, hexAdd, hexDistance } from './hex.ts';
import { hexKey } from './path.ts';
import { hitDamage } from './stats.ts';
import { MAX_MOMENTUM, strike } from './triggers.ts';

const DIRECTIONS: Direction[] = [0, 1, 2, 3, 4, 5];
const EVERY = 5;
const MAX_IMPALED = 5;

export interface Aim {
  head: boolean;
  /** The arrow's damage, as a % of the skill's. */
  pct: number;
  /** It was a Heavy Draw. */
  heavy: boolean;
}

/** How many shots bring a headshot. */
export const headEvery = (unit: Unit) => (unit.perks?.gale ? 2 : unit.perks?.lightBow ? 3 : EVERY);
/** Shots counted toward the next one. */
export const shotCount = (unit: Unit) => unit.tally?.shots ?? unit.perks?.openAim ?? 0;

/** A ranged skill is being fired: counts it and says what it is. `counts`: shots it counts for (Arrow Rain 2). */
export function aim(battle: Battle, unit: Unit, swift: boolean, counts = 1): Aim {
  const perk = unit.perks ?? {};
  bump(unit, 'turn', 'shots', counts);
  const heavy = !!unit.tally?.heavy;
  if (!perk.headshot) return { head: false, pct: 100, heavy: false };
  let head = heavy;
  if (heavy) delete unit.tally!.heavy;
  else if (!swift || perk.lightBow || unit.turn?.counted) {
    const n = shotCount(unit) + counts;
    head = n >= headEvery(unit);
    (unit.tally ??= {}).shots = head ? 0 : n;
  }
  if (!head) return { head, pct: 100, heavy };
  const still = heavy && unit.stepped !== battle.tick - 1 && unit.stepped !== battle.tick ? (perk.stillSniper ?? 0) : 0;
  return { head, heavy, pct: (perk.headshot * (100 + (perk.headAdd ?? 0) + (heavy ? 50 : 0) + still)) / 100 };
}

export interface Bounce {
  target: Hex;
  bounces: number;
  /** The way the arrow is going as it arrives. */
  dir: Direction;
}

/**
 * Enemies an arrow can reach by turning off a rock or the board's edge, the shortest way to each. It flies straight until
 * the next tile is solid, then leaves in another direction.
 */
export function bounces(battle: Battle, unit: Unit, range: number, max: number): Map<string, Bounce> {
  const out = new Map<string, Bounce & { length: number }>();
  const solid = (h: Hex) => !inArena(battle, h) || !!obstacleAt(battle, h)?.blocksProjectiles;
  const fly = (from: Hex, dir: Direction, left: number, bounced: number, flown: number, skip: boolean) => {
    let h = from;
    for (let n = 1; n <= left; n++) {
      const next = hexAdd(h, HEX_DIRECTIONS[dir]!);
      if (solid(next)) {
        if (bounced >= max) return;
        const more = left - n + 1 + (bounced === 0 && unit.perks?.angleRead ? 1 : 0);
        const back = ((dir + 3) % 6) as Direction;
        for (const d of DIRECTIONS) if (d !== dir && d !== back) fly(h, d, more, bounced + 1, flown + n - 1, !!unit.perks?.hiddenLine);
        return;
      }
      h = next;
      const foe = unitAt(battle, h);
      if (!foe || foe.team === unit.team) continue;
      if (skip) {
        skip = false;
        continue;
      }
      const length = flown + n;
      if (bounced && (out.get(hexKey(h))?.length ?? Infinity) > length) out.set(hexKey(h), { target: h, bounces: bounced, dir, length });
      return;
    }
  };
  for (const d of DIRECTIONS) fly(unit.pos, d, range, 0, 0, false);
  return out;
}

/** The direction from `at` into something solid, if any: where Cornered pushes. */
export const wallBy = (battle: Battle, at: Hex) => DIRECTIONS.find((d) => !inArena(battle, hexAdd(at, HEX_DIRECTIONS[d]!)) || !!obstacleAt(battle, hexAdd(at, HEX_DIRECTIONS[d]!))?.blocksMovement);

/** Barbed Heads: a ranged hit leaves a stack, up to 5, for 3 turns. */
export function impale(battle: Battle, victim: Unit): void {
  let s = victim.statuses.find((x) => x.id === 'impaled');
  if (!s) victim.statuses.push((s = { id: 'impaled', ticks: 0, potency: 0, appliedTick: battle.tick }));
  s.potency = Math.min(MAX_IMPALED, s.potency + 1);
  s.ticks = 3;
  s.appliedTick = battle.tick;
}

/** What follows an arrow once it has landed: `hits` in the order it went, `skill` the one that fired it. */
export function arrowLanded(battle: Battle, unit: Unit, shot: Aim, hits: HitResult[], skill: string, out: TickEvent[]): void {
  const perk = unit.perks ?? {};
  const foe = (id: string) => battle.units.find((u) => u.id === id);
  const once = (key: string) => !unit.turn?.[key] && !!bump(unit, 'turn', key);
  const crits = hits.filter((h) => h.crit).length;
  // Lethal Reload.
  if (crits && perk.lethal) {
    bump(unit, 'tally', 'crits', crits);
    if (unit.tally!.crits! >= perk.lethal && once('reloaded')) {
      unit.tally!.crits = 0;
      for (const a of unit.skills) if (a.tags?.includes('projectile') && unit.cooldowns[a.id]) unit.cooldowns[a.id]!--;
    }
  }
  // Every enemy an arrow went through, after the first.
  for (const h of shot.head ? hits.slice(1) : []) {
    const u = foe(h.unitId);
    if (!u) continue;
    if (perk.armourPiercer) afflict(battle, u, [{ id: 'vulnerable', ticks: 1 }]);
    if (perk.ankles) afflict(battle, u, [{ id: 'chilled', ticks: 1 }]);
    if (perk.shatterHead) u.stats.defense = Math.max(0, u.stats.defense - perk.shatterHead);
  }
  if (perk.exposure && hits.length >= 3 && once('exposure')) bump(unit, 'turn', `pp:${skill}`);
  if (!shot.head) return;
  (unit.turn ??= {}).headshot = 1;
  if (perk.recoil) (unit.tally ??= {}).recoil = 1;
  if (perk.focused && once('focused')) unit.momentum = Math.min(MAX_MOMENTUM, unit.momentum + 1);
  if (perk.lightSteps && once('lightSteps')) (unit.tally ??= {}).swiftStep = battle.tick + 1;
  const main = hits[0];
  if (!main) return;
  const target = foe(main.unitId);
  if (perk.weakFlurry && main.crit && target) bleed(battle, unit, target, 1, out);
  if (main.killed && perk.retrieve2 && once('retrieved')) bump(unit, 'turn', `pp:${skill}`);
  if (main.killed && shot.heavy && perk.perfect) (unit.tally ??= {}).shots = perk.perfect;
  if (perk.shockHead) {
    const near = battle.units.filter((u) => u.team !== unit.team && hexDistance(u.pos, main.pos) === 1);
    if (near.length) strike(battle, unit, 'blast', near, (v) => hitDamage(perk.shockHead!, unit.stats, v.stats, false), [], out);
  }
  if (perk.gale && main.crit && once(`gale:${main.unitId}`)) {
    unit.momentum = Math.min(MAX_MOMENTUM, unit.momentum + 1);
    bump(unit, 'turn', `pp:${skill}`);
  }
}

/** The hero's action has ended, before the enemies act. */
export function shotEnd(battle: Battle, hero: Unit, out: TickEvent[]): void {
  if (hero.perks?.volleyGuard && (hero.turn?.shots ?? 0) >= 3) gainBlock(hero, hero.perks.volleyGuard, out);
  if (hero.perks?.lightQuiver && !battle.units.some((u) => u.team !== hero.team && hexDistance(u.pos, hero.pos) === 1)) gainBlock(hero, hero.perks.lightQuiver, out);
}

/** A new turn: Sniper's Recoil takes the Momentum. */
export function shotTurn(hero: Unit): void {
  if (!hero.tally?.recoil) return;
  delete hero.tally.recoil;
  hero.momentum = Math.max(0, hero.momentum - hero.perks!.recoil!);
}

/** A headshot makes its target Vulnerable just before it hits, once a turn (Spot the Vital). */
export function spot(battle: Battle, unit: Unit, target: Unit | undefined): void {
  if (!unit.perks?.spotVital || !target || unit.turn?.spotted) return;
  (unit.turn ??= {}).spotted = 1;
  afflict(battle, target, [VULNERABLE]);
}
