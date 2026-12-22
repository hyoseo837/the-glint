// Gatekeeper's zone of control: an enemy next to the hero that tries to Step, or to make a ranged
// attack, is struck and stops.

import { type Battle, type TickEvent, type Unit, afflict, resolveHit } from './battle.ts';
import { hexDistance, hexToward } from './hex.ts';
import { perk } from './push.ts';

/** True if `mover`'s Step is stopped. */
export function zoneStops(battle: Battle, mover: Unit, out: TickEvent[]): boolean {
  const hero = battle.units.find((u) => u.team !== mover.team && perk(u, 'zone'));
  // Once a turn for each enemy.
  if (!hero || mover.turn?.zoned || hexDistance(hero.pos, mover.pos) > 1) return false;
  (mover.turn ??= {}).zoned = 1;
  out.push({ type: 'move', unitId: mover.id, actionId: 'zone', from: { ...mover.pos }, to: { ...mover.pos }, moved: false });
  const dir = hexToward(hero.pos, mover.pos);
  hero.facing = dir;
  out.push(...resolveHit(battle, hero, { type: 'hit', powerPercent: perk(hero, 'zone'), pattern: [], nature: 'blunt', tags: ['melee', 'blunt'] }, [mover.pos], dir, 'zone'));
  if (mover.hp > 0) afflict(battle, mover, [{ id: 'rooted', ticks: 1 }]);
  return true;
}
