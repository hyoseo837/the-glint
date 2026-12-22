// Enemy decision-making. Deterministic, so enemies stay readable.

import { type ActionDef, type Battle, type Unit, blastArea, canStep, cooldownLeft, hitTiles, isFree, isFreeToAct } from './battle.ts';
import { type Direction, type Hex, HEX_DIRECTIONS, hexAdd, hexDistance, hexEquals, hexToward } from './hex.ts';
import { baitStep, baited } from './hunt.ts';
import { isHidden, smokeAt } from './smoke.ts';
import { hexKey, walkDistances, walkDistancesTo } from './path.ts';

const DIRECTIONS: Direction[] = [0, 1, 2, 3, 4, 5];

export interface Choice {
  action: ActionDef;
  dir: Direction;
}

/**
 * What an idle unit does next:
 * 1. a hit skill off cooldown that would land on the nearest foe from here (skills in listed order, facing first),
 * 2. otherwise a step along the shortest walking path (around obstacles) to a tile where its own attack would land
 *    on that foe (D-132): an archer backs off to its range and a clear straight line; melee units that close in walk
 *    up to the foe itself. Already on such a tile (its attack on cooldown), or no step gets it closer: it holds still,
 *    so a cornered archer never shuffles up against you,
 * 3. otherwise nothing (wait a tick).
 */
export function chooseAction(battle: Battle, unit: Unit): Choice | null {
  if (!isFreeToAct(unit)) return null;
  const foes = battle.units.filter((u) => u.team !== unit.team);
  if (foes.length === 0) return null;
  // The nearest; a decoy wins a tie: that's what it's for.
  const foe = foes.reduce((a, b) => (hexDistance(unit.pos, b.pos) < hexDistance(unit.pos, a.pos) || (b.decoy && hexDistance(unit.pos, b.pos) === hexDistance(unit.pos, a.pos)) ? b : a));

  // A summoner calls whenever it can: off cooldown, under its cap, with a free tile next to it (D-121).
  const call = unit.skills.find((a) => a.effect?.type === 'summon' && cooldownLeft(battle, unit, a) === 0);
  if (call?.effect?.type === 'summon' && battle.units.filter((u) => u.summonedBy === unit.id).length < call.effect.max) {
    const dir = hexToward(unit.pos, foe.pos);
    if (hitTiles(battle, unit.pos, call, dir).length) return { action: call, dir };
  }

  // Block skills (D-157), used the turn they're ready, before any attack: a combo's step at once; a self-only one when the
  // foe is within 3 tiles; one that covers others when at least one of them stands on its tiles.
  for (const action of unit.skills) {
    if (action.effect?.type !== 'block' || cooldownLeft(battle, unit, action) > 0 || (action.combo && action.combo[0] !== (unit.combo ?? 0))) continue;
    const dir = hexToward(unit.pos, foe.pos);
    const tiles = hitTiles(battle, unit.pos, action, dir);
    const covers = tiles.some((t) => battle.units.some((u) => u !== unit && u.team === unit.team && hexEquals(u.pos, t)));
    const selfOnly = action.effect.pattern.every((o) => o.q === 0 && o.r === 0);
    if (action.combo || (selfOnly ? hexDistance(unit.pos, foe.pos) <= 3 : covers)) return { action, dir };
  }

  // Bait draws whoever is near it: they walk, and do nothing else on the way.
  const bait = baited(battle, unit);
  const walk = unit.skills.find((a) => a.effect?.type === 'move' && cooldownLeft(battle, unit, a) === 0);
  if (bait && walk && hexDistance(unit.pos, bait) > 1) {
    const dir = baitStep(battle, unit, bait);
    if (dir !== undefined) return { action: walk, dir };
  }

  // Try the current facing first, so an enemy already lined up doesn't turn for no reason.
  const dirs = [unit.facing, ...DIRECTIONS.filter((d) => d !== unit.facing)];
  // Closes in first if it can, so one step back isn't enough to dodge it.
  const gap = hexDistance(unit.pos, foe.pos);
  const closer = unit.closesIn && gap > 1 && dirs.some((d) => canStep(battle, unit, d) && hexDistance(hexAdd(unit.pos, HEX_DIRECTIONS[d]!), foe.pos) < gap);
  // Smoke stops ranged attacks, and nobody aims at the Hidden.
  const smoked = smokeAt(battle, unit.pos);
  for (const action of closer || isHidden(foe) ? [] : unit.skills.filter((a) => !smoked || a.effect?.type !== 'hit' || a.tags?.includes('melee'))) {
    if (action.effect?.type === 'block' || cooldownLeft(battle, unit, action) > 0) continue; // Block skills have their own turn, above
    if (action.combo && action.combo[0] !== (unit.combo ?? 0)) continue; // only the combo's next step
    for (const dir of dirs) {
      // It also attacks when it would set off a keg whose blast catches the foe (D-113).
      const tiles = hitTiles(battle, unit.pos, action, dir);
      if ([...tiles, ...blastArea(battle, tiles)].some((h) => hexEquals(h, foe.pos))) return { action, dir };
    }
  }

  const step = unit.skills.find((a) => a.effect?.type === 'move' && cooldownLeft(battle, unit, a) === 0);
  if (!step) return null;
  const spots = unit.closesIn ? null : firingTiles(battle, unit, foe.pos);
  if (spots?.some((h) => hexEquals(h, unit.pos))) return null; // in position: wait for the attack to be ready
  // No walking path at all (walled off): fall back to straight-line distance.
  const paths = spots?.length ? walkDistancesTo(battle, spots) : walkDistances(battle, foe.pos);
  const distance = (h: typeof unit.pos) => paths.get(hexKey(h)) ?? (spots?.length ? Infinity : hexDistance(h, foe.pos) + paths.size);
  let best: Direction | null = null;
  let bestDist = distance(unit.pos);
  for (const dir of dirs) {
    if (!canStep(battle, unit, dir)) continue;
    const d = distance(hexAdd(unit.pos, HEX_DIRECTIONS[dir]!));
    if (d < bestDist) [best, bestDist] = [dir, d];
  }
  if (best === null && unit.flanks) best = dirs.find((dir) => canStep(battle, unit, dir) && distance(hexAdd(unit.pos, HEX_DIRECTIONS[dir]!)) === bestDist) ?? null;
  // Every closer tile taken (e.g. an ally ahead in a corridor): wait for it to clear.
  return best === null ? null : { action: step, dir: best };
}

/** Free tiles (or its own) from which one of its attacks (a combo's next step only) would land on `target`. */
function firingTiles(battle: Battle, unit: Unit, target: Hex): Hex[] {
  const attacks = unit.skills.filter((a) => a.effect?.type === 'hit' && (!a.combo || a.combo[0] === (unit.combo ?? 0)));
  if (!attacks.length) return [];
  // ponytail: every tile near the target, every attack, every facing; fine on a ~90-tile board.
  return battle.tiles.filter(
    (t) =>
      hexDistance(t, target) <= 6 &&
      (hexEquals(t, unit.pos) || isFree(battle, t)) &&
      attacks.some((a) => DIRECTIONS.some((d) => hitTiles(battle, t, a, d).some((h) => hexEquals(h, target)))),
  );
}
