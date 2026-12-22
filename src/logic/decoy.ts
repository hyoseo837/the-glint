// The Shadow Decoy: a 1-HP ally that enemies can aim at, that joins the hero's melee attacks, and can swap places.

import { constructGone } from './beacons.ts';
import { type Battle, type TickEvent, type Unit, createUnit, isFree, relocate, resolveHit, turnToward } from './battle.ts';
import { type Hex, HEX_DIRECTIONS, hexAdd, hexDistance, hexToward } from './hex.ts';
import { hitDamage } from './stats.ts';
import { strike } from './triggers.ts';

/** Its hit, and what it deals to those around it when it goes, as a % of Power. */
const HIT = 100;
const SWAP = 120;
const BURST = 140;

export const decoyOf = (battle: Battle) => battle.units.find((u) => u.decoy && !u.construct);

export function spawnDecoy(battle: Battle, hero: Unit, pos: Hex, out: TickEvent[]): Unit {
  const decoy = createUnit({ id: 'decoy', team: hero.team, pos, hp: 1, facing: hero.facing });
  decoy.decoy = true;
  decoy.expires = battle.tick + 1; // this turn's enemies and the next one's
  battle.units.push(decoy);
  out.push({ type: 'summon', unitId: hero.id, newId: decoy.id, pos: { ...pos } });
  // Taunting Feet: the attacks of enemies next to it turn toward it.
  if (hero.perks?.tauntDecoy) {
    for (const u of battle.units) {
      if (u.team !== decoy.team && hexDistance(u.pos, pos) === 1 && u.current?.action.effect?.type === 'hit') turnToward(battle, u, hexToward(u.pos, pos));
    }
  }
  if (hero.perks?.doubleImage) {
    decoy.shield = 1;
    hero.shield = Math.max(hero.shield ?? 0, 1);
  }
  return decoy;
}

/** It was destroyed or ran out: take it off the board first, then Decoy Burst goes off where it stood. */
export function decoyGone(battle: Battle, decoy: Unit, out: TickEvent[]): void {
  const i = battle.units.indexOf(decoy);
  if (i >= 0) battle.units.splice(i, 1);
  if (decoy.construct) return constructGone(battle, decoy, out);
  const hero = battle.units.find((u) => u.team === decoy.team && !u.decoy);
  if (!hero?.perks?.decoyBurst) return;
  const near = battle.units.filter((u) => u.team !== decoy.team && hexDistance(u.pos, decoy.pos) === 1);
  if (!near.length) return;
  strike(battle, hero, 'blast', near, (v) => hitDamage(BURST, hero.stats, v.stats, false), battle.tiles.filter((t) => hexDistance(t, decoy.pos) === 1), out, decoy.pos);
  for (const u of near) if (u.hp > 0 && !u.statuses.some((s) => s.id === 'vulnerable')) u.statuses.push({ id: 'vulnerable', ticks: 999, potency: 1, appliedTick: battle.tick });
}

/** The decoy hits `prey` if it stands next to it, else the first foe next to it, clockwise from its front. */
export function decoyStrike(battle: Battle, hero: Unit, prey: Unit | undefined, out: TickEvent[], powerPercent = HIT): void {
  const decoy = decoyOf(battle);
  if (!decoy || hero.hp <= 0) return;
  const beside = (u: Unit) => u.team !== hero.team && u.hp > 0 && hexDistance(u.pos, decoy.pos) === 1;
  const target = prey && beside(prey) ? prey : [0, 1, 2, 3, 4, 5].map((k) => battle.units.find((u) => beside(u) && hexDistance(u.pos, hexAdd(decoy.pos, HEX_DIRECTIONS[(decoy.facing - k + 6) % 6]!)) === 0)).find((u) => u);
  if (!target) return;
  const dir = hexToward(decoy.pos, target.pos);
  decoy.facing = dir;
  const events = resolveHit(battle, hero, { type: 'hit', powerPercent, pattern: [], of: 0, nature: 'sharp', tags: ['sharp'], ...(hero.perks?.decoyBack && { back: true }) }, [target.pos], dir, 'phantom decoy');
  // The hit is the hero's by the rules, the decoy's on screen.
  const first = events[0];
  if (first?.type === 'hit') {
    first.unitId = decoy.id;
    if (first.healed) events.push({ type: 'heal', unitId: hero.id, pos: { ...hero.pos }, amount: first.healed });
    first.healed = 0;
  }
  out.push(...events);
}

/** Shadow Swap: the hero and the decoy trade places. */
export function swapDecoy(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const decoy = decoyOf(battle);
  if (!decoy) return;
  const from = { ...hero.pos };
  const to = decoy.pos;
  decoy.pos = from;
  relocate(battle, hero, to, 'shadow swap', out);
  // Whoever stands between the two, or next to both, is attacked by both, from behind.
  const caught = battle.units.filter((u) => u.team !== hero.team && ((hexDistance(u.pos, from) === 1 && hexDistance(u.pos, to) === 1) || hexDistance(u.pos, from) + hexDistance(u.pos, to) === hexDistance(from, to)));
  if (!caught.length) return;
  out.push(...resolveHit(battle, hero, { type: 'hit', powerPercent: SWAP, pattern: [], nature: 'sharp', tags: ['melee', 'sharp'], back: true }, caught.map((u) => u.pos), undefined, 'shadow swap'));
  for (const u of caught) {
    if (u.hp <= 0) continue;
    const events = resolveHit(battle, hero, { type: 'hit', powerPercent: SWAP, pattern: [], of: 0, nature: 'sharp', tags: ['sharp'], back: true }, [u.pos], hexToward(decoy.pos, u.pos), 'phantom decoy');
    if (events[0]?.type === 'hit') events[0].unitId = decoy.id;
    out.push(...events);
  }
}

/** A tile next to `at` that is free, for a decoy called by an effect: behind it first. */
export const behind = (battle: Battle, at: Unit): Hex | undefined => [3, 2, 4, 1, 5, 0].map((k) => hexAdd(at.pos, HEX_DIRECTIONS[(at.facing + k) % 6]!)).find((h) => isFree(battle, h));
