// The Warrior's Lift and Slam skills: Hip Toss, Stomp, Shatter and Human Shield. Thrown ones are in throw.ts.

import { type Battle, type TickEvent, type Unit, afflict, hitTiles, relocate, resolveHit, unitAt } from './battle.ts';
import { HEX_DIRECTIONS, type Hex, hexAdd, hexDistance, hexToward } from './hex.ts';
import { perk, stagger } from './push.ts';
import { hitDamage } from './stats.ts';
import { strike } from './triggers.ts';

const foesOf = (battle: Battle, unit: Unit) => battle.units.filter((u) => u.team !== unit.team);
/** A hit of one of these skills: Blunt, at close quarters. */
const blow = (battle: Battle, unit: Unit, powerPercent: number, tiles: Hex[], out: TickEvent[], melee = true) =>
  out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent, pattern: [], nature: 'blunt', tags: melee ? ['melee', 'blunt'] : ['blunt'] }, tiles, hexToward(unit.pos, tiles[0]!)));

/** Its shown attack goes with it: the same direction, from where it stands now. */
export function reaim(battle: Battle, unit: Unit): void {
  if (unit.current) unit.current.tiles = hitTiles(battle, unit.pos, unit.current.action, unit.current.dir);
}

export function toss(battle: Battle, hero: Unit, powerPercent: number, from: Hex, to: Hex, out: TickEvent[]): void {
  const foe = unitAt(battle, from);
  if (!foe || unitAt(battle, to)) return;
  relocate(battle, foe, to, 'thrown', out);
  reaim(battle, foe);
  blow(battle, hero, powerPercent, [to], out);
  if (!perk(hero, 'domino')) return;
  // One more next to where it landed: the nearest to the hero, then clockwise.
  const next = HEX_DIRECTIONS.map((_, k) => unitAt(battle, hexAdd(to, HEX_DIRECTIONS[(6 - k) % 6]!)))
    .filter((u): u is Unit => !!u && u !== foe && u.team !== hero.team)
    .sort((a, b) => hexDistance(a.pos, hero.pos) - hexDistance(b.pos, hero.pos))[0];
  if (next) blow(battle, hero, powerPercent, [next.pos], out);
}

export function stomp(battle: Battle, hero: Unit, powerPercent: number, at: Hex, out: TickEvent[]): void {
  const first = unitAt(battle, at);
  if (!first || first.team === hero.team) return;
  // Earth's Roar also jumps gaps of 1 tile.
  const gap = perk(hero, 'roar') ? 2 : 1;
  const reached = [first];
  for (const u of reached) reached.push(...foesOf(battle, hero).filter((o) => !reached.includes(o) && hexDistance(o.pos, u.pos) <= gap));
  blow(battle, hero, (powerPercent * (100 + perk(hero, 'spreading') * reached.length)) / 100, reached.map((u) => u.pos), out);
  for (const u of reached) {
    if (u.hp <= 0) continue;
    stagger(u, out);
    afflict(battle, u, [{ id: 'vulnerable', ticks: 999 }]);
  }
  if (reached.length >= 3 && perk(hero, 'resonance3')) hero.momentum = Math.min(6, hero.momentum + perk(hero, 'resonance3'));
}

export function shatter(battle: Battle, hero: Unit, effect: { radius: number; powerPercent: number }, out: TickEvent[]): void {
  const spots = foesOf(battle, hero)
    .filter((u) => hexDistance(u.pos, hero.pos) <= effect.radius && u.statuses.some((s) => s.id === 'vulnerable'))
    .map((u) => ({ ...u.pos }));
  if (!spots.length) return;
  blow(battle, hero, effect.powerPercent, spots, out, false);
  if (!perk(hero, 'quake')) return;
  // Earthquake: each one hit sends a shock to every enemy touching it.
  for (const spot of spots) {
    const near = foesOf(battle, hero).filter((u) => hexDistance(u.pos, spot) === 1);
    if (near.length) strike(battle, hero, 'tremor', near, (v) => hitDamage(perk(hero, 'quake'), hero.stats, v.stats, false), battle.tiles.filter((t) => hexDistance(t, spot) === 1), out);
  }
}

export function grab(battle: Battle, hero: Unit, at: Hex, out: TickEvent[]): void {
  const foe = unitAt(battle, at);
  if (!foe || foe.team === hero.team) return;
  // A boss can't be grabbed: it deals less instead.
  if (foe.boss) {
    afflict(battle, foe, [{ id: 'weakened', ticks: 1, potency: 30 }]);
    return;
  }
  afflict(battle, foe, [{ id: 'grabbed', ticks: 1 }]);
  foe.grabbedBy = hero.id;
  hero.holding = { id: foe.id, hits: 1 + perk(hero, 'grip') };
  out.push({ type: 'move', unitId: foe.id, actionId: 'grab', from: { ...foe.pos }, to: { ...foe.pos }, moved: false });
}

/** Turn start: whatever a hero holds takes Bear Hug's squeeze, and is let go. */
export function* letGo(battle: Battle): Generator<TickEvent, void, void> {
  for (const hero of battle.units.filter((u) => u.holding)) {
    const foe = battle.units.find((u) => u.id === hero.holding!.id);
    delete hero.holding;
    if (!foe) continue;
    foe.statuses = foe.statuses.filter((s) => s.id !== 'grabbed');
    const out: TickEvent[] = [];
    if (perk(hero, 'bearHug')) strike(battle, hero, 'slam', [foe], (v) => hitDamage(perk(hero, 'bearHug'), hero.stats, v.stats, false), [], out);
    yield* out;
  }
}
