// Throw: an enemy next to the hero goes onto a tile within reach, over whatever is between. Heavenly Throw makes it a
// bomb.

import { type Battle, type TickEvent, type Unit, afflict, inArena, isFree, obstacleAt, relocate, unitAt } from './battle.ts';
import { HEX_DIRECTIONS, type Hex, hexAdd, hexDistance } from './hex.ts';
import { reaim } from './lift.ts';
import { markPushed, perk, stagger } from './push.ts';
import { hitDamage } from './stats.ts';
import { fire, strike } from './triggers.ts';

/** The tiles it can land on: within `range` of the hero, a free one or a unit's. */
export const throwTiles = (battle: Battle, hero: Unit, from: Hex, range: number): Hex[] =>
  battle.tiles.filter((t) => hexDistance(t, hero.pos) >= 1 && hexDistance(t, hero.pos) <= range && hexDistance(t, from) > 0 && !obstacleAt(battle, t)?.blocksMovement);

export function throwFoe(battle: Battle, hero: Unit, from: Hex, land: Hex, powerPercent: number, out: TickEvent[]): void {
  const foe = unitAt(battle, from);
  if (!foe || !inArena(battle, land)) return;
  const occupant = unitAt(battle, land);
  // On a unit: the thrown one ends on the free tile next to it that is nearest the hero (none: it stays).
  const spot = occupant
    ? HEX_DIRECTIONS.map((d) => hexAdd(land, d))
        .filter((h) => isFree(battle, h))
        .sort((a, b) => hexDistance(a, hero.pos) - hexDistance(b, hero.pos))[0]
    : land;
  if (spot) relocate(battle, foe, spot, 'thrown', out);
  reaim(battle, foe);
  markPushed(battle, hero, foe, out);
  const landed = [foe, ...(occupant && occupant.team !== hero.team ? [occupant] : [])];
  const percent = (powerPercent * (100 + perk(hero, 'gather'))) / 100;
  if (perk(hero, 'heavenly')) {
    // Everything on and next to the landing tile, for a share of the thrown one's Max HP (a boss's can't be thrown).
    const hit = battle.units.filter((u) => u.team !== hero.team && (landed.includes(u) || hexDistance(u.pos, land) <= 1));
    const share = Math.round((foe.stats.maxHp * perk(hero, 'heavenly')) / 100);
    strike(battle, hero, 'slam', hit, (v) => Math.max(share, hitDamage(percent, hero.stats, v.stats, false)), battle.tiles.filter((t) => hexDistance(t, land) <= 1), out);
    for (const u of hit) {
      if (u.hp <= 0) continue;
      if (u === foe) afflict(battle, u, [{ id: 'dazed', ticks: 1 }]);
      else stagger(u, out);
    }
  } else if (occupant) {
    strike(battle, hero, 'slam', landed, (v) => hitDamage(percent, hero.stats, v.stats, false), [], out);
    for (const u of landed) {
      if (u.hp <= 0) continue;
      stagger(u, out);
      afflict(battle, u, [{ id: 'vulnerable', ticks: 999 }]);
    }
  }
  // Gather Strength: the next Step is free.
  if (perk(hero, 'gather')) (hero.turn ??= {}).freeStep = 1;
  fire(battle, hero, 'throw', { pos: land, count: landed.length }, out);
}
