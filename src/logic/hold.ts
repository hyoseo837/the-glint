// The Warrior's Hold the Line skills: Provoke, Reversal and Grudge Blow's echo.

import { type Battle, type TickEvent, type Unit, afflict, gainBlock, isFree, readyAgain, relocate, turnToward, unitAt } from './battle.ts';
import { HEX_DIRECTIONS, type Direction, type Hex, hexAdd, hexDistance, hexToward } from './hex.ts';
import { markPushed, perk, shoveOne, shred, stagger } from './push.ts';
import { hitDamage } from './stats.ts';
import { MAX_MOMENTUM, strike } from './triggers.ts';

/** How far Reversal reaches for its second enemy, and for its first with Inner Trip. */
export const REACH = 3;
const foesOf = (battle: Battle, unit: Unit) => battle.units.filter((u) => u.team !== unit.team);

export function provoke(battle: Battle, hero: Unit, radius: number, out: TickEvent[]): void {
  const near = foesOf(battle, hero)
    .filter((u) => hexDistance(u.pos, hero.pos) > 1 && hexDistance(u.pos, hero.pos) <= radius)
    .sort((a, b) => hexDistance(a.pos, hero.pos) - hexDistance(b.pos, hero.pos));
  const pulled = near.filter((u) => !u.perks?.knockbackResist && shoveOne(battle, hero, u, hexToward(u.pos, hero.pos), out)).length;
  if (pulled && perk(hero, 'provokeBlock')) gainBlock(hero, perk(hero, 'provokeBlock') * pulled, out);
  for (const u of foesOf(battle, hero)) {
    if (hexDistance(u.pos, hero.pos) === 1 && u.current?.action.effect?.type === 'hit' && u.current.elapsed <= u.current.action.windup) turnToward(battle, u, hexToward(u.pos, hero.pos));
  }
}

export function reverse(battle: Battle, hero: Unit, at: Hex, out: TickEvent[]): void {
  const foe = unitAt(battle, at);
  if (!foe || foe.team === hero.team) return;
  const chosen = [foe.id];
  // Inner Trip covers a second: the nearest other.
  const second = perk(hero, 'innerTrip')
    ? foesOf(battle, hero).filter((u) => u !== foe && hexDistance(u.pos, hero.pos) <= REACH).sort((a, b) => hexDistance(a.pos, hero.pos) - hexDistance(b.pos, hero.pos))[0]
    : undefined;
  if (second) chosen.push(second.id);
  hero.reversal = { chosen, waiting: [...chosen] };
  for (const id of chosen) out.push({ type: 'move', unitId: id, actionId: 'reversal', from: { ...battle.units.find((u) => u.id === id)!.pos }, to: { ...battle.units.find((u) => u.id === id)!.pos }, moved: false });
}

/** True if Reversal answers this attack: it does nothing to the hero. */
export function answer(battle: Battle, hero: Unit, attacker: Unit, melee: boolean, out: TickEvent[]): boolean {
  const r = hero.reversal!;
  if (!r.waiting.includes(attacker.id) || (!melee && !perk(hero, 'innerTrip'))) return false;
  r.waiting = r.waiting.filter((id) => id !== attacker.id);
  r.sprung = true;
  const toward = hexToward(hero.pos, attacker.pos);
  if (hexDistance(hero.pos, attacker.pos) > 1) {
    // A ranged one is dragged next to the hero.
    const spot = HEX_DIRECTIONS.map((d) => hexAdd(hero.pos, d)).filter((h) => isFree(battle, h)).sort((a, b) => hexDistance(a, attacker.pos) - hexDistance(b, attacker.pos))[0];
    if (spot) relocate(battle, attacker, spot, 'thrown', out);
    stagger(attacker, out);
  } else {
    // Thrown to the other side, up to 2 tiles; short of that, it hit something.
    const behind = ((toward + 3) % 6) as Direction;
    const near = hexAdd(hero.pos, HEX_DIRECTIONS[behind]!);
    const far = hexAdd(near, HEX_DIRECTIONS[behind]!);
    const spot = !isFree(battle, near) ? undefined : isFree(battle, far) ? far : near;
    if (spot) relocate(battle, attacker, spot, 'thrown', out);
    if (spot !== far) shred(attacker, perk(hero, 'offBalance'));
  }
  markPushed(battle, hero, attacker, out);
  afflict(battle, attacker, [{ id: 'tripped', ticks: 1 }, ...(perk(hero, 'readBody') ? [{ id: 'floored' as const, ticks: 2 }] : [])]);
  const reversal = hero.skills.find((a) => a.effect?.type === 'reversal')!.effect as { powerPercent: number };
  strike(battle, hero, 'slam', [attacker], (v) => hitDamage(reversal.powerPercent, hero.stats, v.stats, false), [], out);
  // Heavy Landing.
  const around = foesOf(battle, hero).filter((u) => u !== attacker && hexDistance(u.pos, attacker.pos) === 1);
  if (around.length && perk(hero, 'heavyLanding')) strike(battle, hero, 'tremor', around, (v) => hitDamage(perk(hero, 'heavyLanding'), hero.stats, v.stats, false), [], out);
  return true;
}

/** Turn start: Reversal is over. Read the Body gives an unused one back. */
export function settle(battle: Battle): void {
  for (const hero of battle.units.filter((u) => u.reversal)) {
    if (!hero.reversal!.sprung && perk(hero, 'readBody')) {
      for (const a of hero.skills) if (a.effect?.type === 'reversal') readyAgain(hero, a.id);
      hero.momentum = Math.min(MAX_MOMENTUM, hero.momentum + 1);
    }
    delete hero.reversal;
  }
}

/** Echoing Body: the Grudge part of a Grudge Blow also hits everyone else next to the hero; low, it heals. */
export function echoGrudge(battle: Battle, hero: Unit, grudge: number, target: Hex, dealt: number, out: TickEvent[]): void {
  const around = foesOf(battle, hero).filter((u) => hexDistance(u.pos, hero.pos) === 1 && hexDistance(u.pos, target) > 0);
  const from = out.length;
  if (around.length) strike(battle, hero, 'echo', around, () => grudge, [], out);
  const echo = out[from];
  if (echo?.type === 'strike') dealt += echo.hits.reduce((n, h) => n + h.damage, 0);
  const back = Math.min(hero.stats.maxHp - hero.hp, Math.floor((dealt * perk(hero, 'echoHeal')) / 100));
  if (hero.hp * 2 <= hero.stats.maxHp && back > 0) {
    hero.hp += back;
    out.push({ type: 'heal', unitId: hero.id, pos: { ...hero.pos }, amount: back });
  }
}
