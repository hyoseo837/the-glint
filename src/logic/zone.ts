// Gatekeeper's zone of control: an enemy next to the hero that tries to Step is struck and stops there.

import { type Battle, type TickEvent, type Unit, afflict, resolveHit } from './battle.ts';
import { hexDistance, hexToward } from './hex.ts';
import { perk } from './push.ts';

/** True if `mover`'s Step is stopped. */
export function zoneStops(battle: Battle, mover: Unit, out: TickEvent[]): boolean {
  const hero = battle.units.find((u) => u.team !== mover.team && perk(u, 'zone'));
  if (!hero) return false;
  const reach = 1 + (hero.tally?.armed ? perk(hero, 'gate') : 0);
  if (hexDistance(hero.pos, mover.pos) > reach) return false;
  out.push({ type: 'move', unitId: mover.id, actionId: 'zone', from: { ...mover.pos }, to: { ...mover.pos }, moved: false });
  const dir = hexToward(hero.pos, mover.pos);
  hero.facing = dir;
  out.push(...resolveHit(battle, hero, { type: 'hit', powerPercent: perk(hero, 'zone'), pattern: [], nature: 'blunt', tags: ['melee', 'blunt'] }, [mover.pos], dir, 'zone'));
  if (mover.hp > 0) afflict(battle, mover, [{ id: 'rooted', ticks: 1 }]);
  return true;
}
