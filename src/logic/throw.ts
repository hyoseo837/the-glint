// Heavenly Throw: an enemy next to the hero is thrown straight on, over others, onto the tile chosen.

import { type Battle, type TickEvent, type Unit, afflict, hitTiles, inArena, isFree, obstacleAt, relocate, unitAt } from './battle.ts';
import { type Direction, HEX_DIRECTIONS, type Hex, hexAdd } from './hex.ts';
import { breakRock, collide, markPushed, perk, shoveOne } from './push.ts';
import { hitDamage } from './stats.ts';
import { fire, strike } from './triggers.ts';

/** `n` tiles from the hero in `dir`. */
const along = (from: Hex, dir: Direction, n: number): Hex => ({ q: from.q + HEX_DIRECTIONS[dir]!.q * n, r: from.r + HEX_DIRECTIONS[dir]!.r * n });

/** Where it can land: distances from the hero (2 to range + 1), with an enemy next to it in `dir`. Never over a rock. */
export function throwDistances(battle: Battle, hero: Unit, dir: Direction, range: number): number[] {
  const foe = unitAt(battle, along(hero.pos, dir, 1));
  if (!foe || foe.team === hero.team) return [];
  const out: number[] = [];
  for (let n = 2; n <= range + 1; n++) {
    const h = along(hero.pos, dir, n);
    if (!inArena(battle, h) || obstacleAt(battle, h)?.blocksMovement) break;
    out.push(n);
  }
  return out;
}

export function throwFoe(battle: Battle, hero: Unit, dir: Direction, distance: number, powerPercent: number, out: TickEvent[]): void {
  const start = along(hero.pos, dir, 1);
  const foe = unitAt(battle, start);
  if (!foe) return;
  const land = along(hero.pos, dir, distance);
  const occupant = unitAt(battle, land);
  const damage = (v: Unit) => hitDamage(powerPercent, hero.stats, v.stats, false);
  const dazed = { id: 'dazed' as const, ticks: 1 };
  if (occupant) {
    const moved = shoveOne(battle, hero, occupant, dir, out);
    // One that can't be pushed stays: the thrown one lands on the last free tile before it.
    const spot = moved ? land : Array.from({ length: distance - 1 }, (_, i) => along(hero.pos, dir, distance - 1 - i)).find((h) => isFree(battle, h));
    if (spot) relocate(battle, foe, spot, 'thrown', out);
    const both = [foe, occupant].filter((u) => u.hp > 0 && u.team !== hero.team);
    for (const u of both) afflict(battle, u, [dazed]);
    strike(battle, hero, 'slam', both, damage, [], out);
    if (occupant.hp <= 0 && perk(hero, 'throwRefund')) delete hero.cooldowns['heavenly throw'];
  } else {
    relocate(battle, foe, land, 'thrown', out);
    const beyond = along(land, dir, 1);
    const rock = obstacleAt(battle, beyond);
    if (foe.hp > 0 && (rock || !inArena(battle, beyond))) {
      // A keg goes off; a cracked rock breaks; a rock or the edge just stops it.
      collide(battle, hero, foe, beyond, 0, { collide: powerPercent, wallStatuses: [dazed], skill: 'heavenly throw' }, out);
      if (rock?.breakable && battle.obstacles.includes(rock)) breakRock(battle, hero, rock, out);
    }
  }
  if (foe.current) foe.current.tiles = hitTiles(battle, foe.pos, foe.current.action, foe.current.dir);
  markPushed(battle, hero, foe, start);
  if (perk(hero, 'winded')) (hero.tally ??= {}).winded = battle.tick + 1;
  if (perk(hero, 'wideOpen') > 0) (hero.turn ??= {}).open = perk(hero, 'wideOpen');
  fire(battle, hero, 'throw', { pos: land, count: occupant ? 2 : 1 }, out);
}
