// The Archer's Hunting Ground (content/archer.ts, axis 3): snares, bait, Overwatch and ambush.

import { type Battle, type TickEvent, type Unit, VULNERABLE, afflict, bump, canStep, gainBlock, isFree, relocate, resolveHit } from './battle.ts';
import { type Direction, HEX_DIRECTIONS, type Hex, hexAdd, hexDistance, hexEquals, hexNeighbors, hexToward } from './hex.ts';
import { impale } from './barb.ts';
import { push, shred, stunsWith } from './push.ts';
import { hitDamage } from './stats.ts';
import { MAX_MOMENTUM, fire as fireTrigger, strike } from './triggers.ts';

export interface Snare {
  pos: Hex;
  expires: number;
  /** Driving Snare: which way it throws. */
  dir?: Direction;
}

const SNARE_TURNS = 2;
const BAIT_DRAW = 3;

const heroOf = (battle: Battle) => battle.units.find((u) => u.team === 'player' && !u.decoy);
const enemiesOf = (battle: Battle, hero: Unit) => battle.units.filter((u) => u.team !== hero.team && u.hp > 0);
const snareAt = (battle: Battle, h: Hex) => battle.snares?.find((s) => hexEquals(s.pos, h));
const momentum = (hero: Unit) => (hero.momentum = Math.min(MAX_MOMENTUM, hero.momentum + 1));
const once = (unit: Unit, key: string) => !unit.turn?.[key] && !!bump(unit, 'turn', key);
/** The hero's arrow reaches this far. */
export const arrowRange = (hero: Unit) => {
  const e = hero.skills.find((a) => a.id === 'arrow shot')?.effect;
  return e?.type === 'line' ? e.range : 2;
};

export const nearSnare = (battle: Battle, at: Hex) => !!battle.snares?.some((s) => hexDistance(s.pos, at) <= 1);
export const nearBait = (battle: Battle, at: Hex) => !!battle.bait && hexDistance(battle.bait.pos, at) === 1;

/** Where Snare Leap can land: a free tile 2 away (Flexible Landing: or 3). */
export const leapTiles = (battle: Battle, hero: Unit, far: number) => battle.tiles.filter((t) => isFree(battle, t) && hexDistance(hero.pos, t) >= 2 && hexDistance(hero.pos, t) <= far);

/** Leaves a snare where the hero stood, and leaps. `aim`: the tile next to it that a Driving Snare throws toward. */
export function snareLeap(battle: Battle, hero: Unit, to: Hex, aim: Hex | undefined, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const old = { ...hero.pos };
  relocate(battle, hero, to, 'snare leap', out);
  if (hero.hp <= 0) return;
  const dir = perk.driving && aim ? hexToward(old, aim) : undefined;
  const set = (pos: Hex) => {
    battle.snares = [...(battle.snares ?? []).filter((s) => !hexEquals(s.pos, pos)), { pos: { ...pos }, expires: battle.tick + SNARE_TURNS, ...(dir !== undefined && { dir }) }];
  };
  set(old);
  for (let i = 0; i < (perk.moreSnares ?? 0); i++) {
    const next = hexNeighbors(old).find((h) => isFree(battle, h) && !snareAt(battle, h));
    if (next) set(next);
  }
  (hero.turn ??= {}).snared = 1;
  if (perk.windFirst) hero.turn.freeStep = 1;
  if (perk.blessing && (hero.tally?.blessed ?? 0) < perk.blessing) {
    bump(hero, 'tally', 'blessed');
    hero.shield = (hero.shield ?? 0) + 1;
  }
  const near = enemiesOf(battle, hero).sort((a, b) => hexDistance(a.pos, hero.pos) - hexDistance(b.pos, hero.pos))[0];
  if (perk.leapShot && near && hexDistance(near.pos, hero.pos) <= arrowRange(hero)) shoot(battle, hero, near, perk.leapShot, 'leaping shot', out);
}

/** One arrow that isn't the hero's action: Leaping Shot and Overwatch. */
function shoot(battle: Battle, hero: Unit, foe: Unit, powerPercent: number, skill: string, out: TickEvent[], head = false): void {
  const dir = hexToward(hero.pos, foe.pos);
  hero.facing = dir;
  out.push(...resolveHit(battle, hero, { type: 'hit', powerPercent, pattern: [], of: 0, nature: 'sharp', tags: ['projectile', 'sharp'], ...(head && { head: true }) }, [foe.pos], dir, skill));
}

/** Sets off every snare someone stands on. A Driving Snare throws them, maybe onto the next one. */
export function springSnares(battle: Battle, out: TickEvent[]): void {
  const hero = heroOf(battle);
  if (!hero) return;
  let pushed: Unit | undefined;
  for (let n = 0; n < 6; n++) {
    const snare = battle.snares?.find((s) => enemiesOf(battle, hero).some((u) => hexEquals(u.pos, s.pos)));
    if (!snare) return;
    battle.snares = battle.snares!.filter((s) => s !== snare);
    const victim = enemiesOf(battle, hero).find((u) => hexEquals(u.pos, snare.pos))!;
    trap(battle, hero, victim, snare, victim === pushed, out);
    pushed = snare.dir !== undefined ? victim : undefined;
  }
}

function trap(battle: Battle, hero: Unit, victim: Unit, snare: Snare, thrown: boolean, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  // Root: 2 turns with Tough Net, but 1 on a boss.
  const ticks = 1 + (perk.toughNet && !victim.boss ? 1 : 0);
  const hold = (u: Unit) => {
    afflict(battle, u, [{ id: 'rooted', ticks }]);
    if (perk.entangle) afflict(battle, u, [{ id: 'weakened', ticks: 2, potency: perk.entangle }]);
  };
  const net = perk.net ? enemiesOf(battle, hero).filter((u) => u !== victim && hexDistance(u.pos, snare.pos) === 1) : [];
  for (const u of net) {
    hold(u);
    impale(battle, hero, u, 1);
  }
  if (perk.netMomentum && net.length >= 1 && once(hero, 'netted')) momentum(hero);
  afflict(battle, victim, [VULNERABLE]);
  if (snare.dir === undefined) hold(victim);
  else {
    const reach = 2 + (perk.snarePush ?? 0) + (thrown ? (perk.chainSnares ?? 0) : 0);
    push(battle, hero, victim, snare.dir, reach, { collide: 100, skill: 'driving snare', stuns: stunsWith(hero, 'snare leap') }, out);
    if (perk.funnel && victim.hp > 0) afflict(battle, victim, [{ id: 'chilled', ticks: 1 }]);
    if (perk.rusty && victim.hp > 0) {
      shred(victim, 30);
      strike(battle, hero, 'burst', [victim], (v) => hitDamage(perk.rusty!, hero.stats, { ...v.stats, defense: 0 }, false), [], out);
    }
    fire(battle, hero, victim, out);
  }
  if (perk.reuseSnare && hero.cooldowns['snare leap'] && once(hero, 'reused')) hero.cooldowns['snare leap']--;
}

/** Driving Snare's mastery counts pushes: the trigger layer only sees hits, so it is told here. */
function fire(battle: Battle, hero: Unit, victim: Unit, out: TickEvent[]): void {
  fireTrigger(battle, hero, 'slam', { skill: 'driving snare', pos: victim.pos, other: victim }, out);
}

/** Bait: enemies near it walk to it, starting with the step they were about to take. */
export function placeBait(battle: Battle, hero: Unit, at: Hex): void {
  battle.bait = { pos: { ...at }, expires: battle.tick + 2 };
  for (const u of enemiesOf(battle, hero)) {
    if (hexDistance(u.pos, at) > BAIT_DRAW || u.current?.action.effect?.type !== 'move') continue;
    const dir = baitStep(battle, u, at);
    if (dir === undefined) u.current = null;
    else [u.current.dir, u.facing] = [dir, dir];
  }
}

/** The step that brings it closer to the bait, if any does. */
export function baitStep(battle: Battle, unit: Unit, at: Hex): Direction | undefined {
  let best: Direction | undefined;
  let gap = hexDistance(unit.pos, at);
  for (const d of [0, 1, 2, 3, 4, 5] as Direction[]) {
    const g = hexDistance(hexAdd(unit.pos, HEX_DIRECTIONS[d]!), at);
    if (g < gap && canStep(battle, unit, d)) [best, gap] = [d, g];
  }
  return best;
}

export const baited = (battle: Battle, unit: Unit) => (battle.bait && battle.tick < battle.bait.expires && unit.team === 'enemy' && hexDistance(unit.pos, battle.bait.pos) <= BAIT_DRAW ? battle.bait.pos : undefined);

/** Overwatch: ready to shoot until the hero's next turn. */
export function watch(hero: Unit): void {
  (hero.turn ??= {}).watch = 2 + (hero.perks?.shadowAmbush ?? 0);
}

/** An enemy is about to move or attack in range (or has just moved into it): shoot it, once for this action. */
export function overwatch(battle: Battle, foe: Unit, out: TickEvent[]): boolean {
  const hero = heroOf(battle);
  const perk = hero?.perks ?? {};
  if (!hero?.turn?.watch || foe.hp <= 0 || hexDistance(hero.pos, foe.pos) > arrowRange(hero)) return false;
  hero.turn.watch--;
  const ambush = !!hero.turn.ambush;
  const held = foe.statuses.some((s) => s.id === 'rooted' || s.id === 'vulnerable');
  const head = !!perk.shadowAmbush && !!perk.headshot && held;
  const power = ((220 + (perk.watchPower ?? 0)) * (ambush ? 100 + (perk.watchAmbush ?? 35) : 100)) / 100;
  shoot(battle, hero, foe, head ? (power * perk.headshot!) / 100 : power, 'overwatch', out, head);
  if (perk.watchful && once(hero, 'watchful')) momentum(hero);
  if (foe.hp <= 0) return true;
  if (perk.weakWatch) afflict(battle, foe, [VULNERABLE]);
  if (perk.stopping) afflict(battle, foe, [{ id: 'rooted', ticks: 1 }]);
  if (ambush && perk.watchChill) afflict(battle, foe, [{ id: 'chilled', ticks: 1 }]);
  return true;
}

/** The hero's action has ended, before the enemies act. */
export function huntEnd(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const turn = hero.turn ?? {};
  let block = 0;
  if (perk.lurk && hero.stepped !== battle.tick) {
    (hero.turn ??= {}).ambush = 1;
    (hero.tally ??= {}).opening = battle.tick + 1;
    block += perk.lurk;
  }
  if (turn.snared) block += perk.emergency ?? 0;
  if ((turn.moved ?? 0) >= 2) block += perk.galeSteps ?? 0;
  if (turn.parted) block += perk.lightLanding ?? 0;
  if (block) gainBlock(hero, block, out);
}

/** A new turn: old snares and bait are gone. */
export function huntTurn(battle: Battle): void {
  if (battle.snares) battle.snares = battle.snares.filter((s) => battle.tick < s.expires);
  if (battle.bait && battle.tick >= battle.bait.expires) delete battle.bait;
}

/** Parting Shot: one tile away from what was shot. */
export function hopBack(battle: Battle, hero: Unit, from: Hex, out: TickEvent[]): void {
  const to = hexNeighbors(hero.pos)
    .filter((h) => isFree(battle, h) && hexDistance(h, from) > hexDistance(hero.pos, from))
    .sort((a, b) => hexDistance(b, from) - hexDistance(a, from))[0];
  if (to) relocate(battle, hero, to, 'parting shot', out);
  (hero.turn ??= {}).parted = 1;
}
