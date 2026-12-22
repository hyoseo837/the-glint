// The Mage's mirrors and spell blade (content/mage.ts, axis 2): reflecting, the mirror shield, swaps and Banish.

import { type Battle, type TickEvent, type Unit, afflict, bump, gainBlock, hitTiles } from './battle.ts';
import { type Hex, hexDistance, hexEquals, hexToward } from './hex.ts';
import { hitDamage } from './stats.ts';
import { MAX_MOMENTUM, fire, strike } from './triggers.ts';

const enemiesOf = (battle: Battle, hero: Unit) => battle.units.filter((u) => u.team !== hero.team && u.hp > 0);
const once = (unit: Unit, key: string) => !unit.turn?.[key] && !!bump(unit, 'turn', key);
const momentum = (hero: Unit) => (hero.momentum = Math.min(MAX_MOMENTUM, hero.momentum + 1));
const weaken = (battle: Battle, u: Unit, potency: number) => afflict(battle, u, [{ id: 'weakened', ticks: 2, potency }]);

/** An enemy moved by a spell takes its telegraphed tiles with it. */
function moved(battle: Battle, u: Unit, from: Hex, to: Hex, actionId: string, out: TickEvent[]): void {
  u.pos = { ...to };
  if (u.current) u.current.tiles = hitTiles(battle, u.pos, u.current.action, u.current.dir);
  if (u.combo) u.combo = 0;
  out.push({ type: 'move', unitId: u.id, actionId, from, to: { ...to }, moved: true });
}

/** Water Mirror goes up. */
export function raise(battle: Battle, hero: Unit): void {
  const perk = hero.perks ?? {};
  const turn = (hero.turn ??= {});
  turn.mirror = 1 + (perk.doubleMirror ?? 0);
  turn.mirrored = 1;
  if (perk.phantomStep) turn.freeStep = 1;
  // Taunting Gleam: ranged enemies near aim at the hero instead.
  if (!perk.gleam) return;
  for (const u of enemiesOf(battle, hero)) {
    const run = u.current;
    if (!run || run.action.effect?.type !== 'hit' || run.action.tags?.includes('melee') || hexDistance(u.pos, hero.pos) > 3) continue;
    u.facing = run.dir = hexToward(u.pos, hero.pos);
    run.tiles = hitTiles(battle, u.pos, run.action, run.dir);
  }
}

/** An attack on the hero meets the mirror: it does nothing to them and goes back. */
export function reflect(battle: Battle, hero: Unit, attacker: Unit, powerPercent: number, melee: boolean, out: TickEvent[]): boolean {
  const perk = hero.perks ?? {};
  if (!hero.turn?.mirror || (melee && !perk.kaleidoscope)) return false;
  hero.turn.mirror--;
  (hero.tally ??= {}).reflected = battle.tick;
  // A melee hit comes back halved.
  const power = (powerPercent * (melee ? 50 : 100) * (100 + (perk.mirrorPower ?? 0))) / 10000;
  const others = !perk.refraction
    ? []
    : enemiesOf(battle, hero)
        .filter((u) => u !== attacker && hexDistance(u.pos, attacker.pos) <= (perk.wideRefraction ? 2 : 1))
        .sort((a, b) => hexDistance(a.pos, attacker.pos) - hexDistance(b.pos, attacker.pos))
        .slice(0, perk.wideRefraction ? 3 : 6);
  const all = [attacker, ...others];
  // Piercing Reflection: past half of Defense and Block.
  if (perk.piercingReflection) for (const u of all) if (u.block) u.block = Math.floor(u.block / 2);
  strike(battle, hero, 'strikeBack', all, (v) => hitDamage(power, attacker.stats, perk.piercingReflection ? { ...v.stats, defense: v.stats.defense / 2 } : v.stats, false), [], out);
  for (const u of others.filter((u) => u.hp > 0)) {
    afflict(battle, u, [{ id: 'vulnerable', ticks: 1 }, ...(perk.mirrorChill ? [{ id: 'chilled' as const, ticks: 1 }] : [])]);
    if (perk.dazzling) weaken(battle, u, perk.dazzling);
  }
  if (perk.refractedPower && all.length >= 2 && once(hero, 'refracted')) momentum(hero);
  if (perk.kaleidoscope && once(hero, `kaleid:${attacker.id}`)) {
    momentum(hero);
    hero.mana = Math.min(hero.stats.maxMana, hero.mana + 1);
  }
  fire(battle, hero, 'slam', { skill: 'mirror', pos: attacker.pos, other: attacker }, out);
  return true;
}

/** A melee hit stopped by the hero's shield or Block on a mirror turn. */
export function mirrorGuard(battle: Battle, hero: Unit, attacker: Unit, shielded: boolean, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  if (!hero.turn?.mirrored || !perk.mirrorImage || attacker.hp <= 0) return;
  strike(battle, hero, 'strikeBack', [attacker], (v) => hitDamage(perk.mirrorImage!, hero.stats, v.stats, false), [], out);
  if (perk.imageExpose && attacker.hp > 0) afflict(battle, attacker, [{ id: 'vulnerable', ticks: 1 }]);
  if (!shielded) return;
  const near = enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, hero.pos) === 1);
  if (perk.shardBurst && near.length) strike(battle, hero, 'blast', near, (v) => hitDamage(perk.shardBurst!, hero.stats, v.stats, false), [], out);
  if (perk.mirrorCopy && (hero.tally?.copies ?? 0) < perk.mirrorCopy) {
    bump(hero, 'tally', 'copies');
    hero.tally!.copyNext = 1;
  }
}

/** Phase Swap: two units trade places. `a` goes to `b`'s tile; one of them may be the hero. */
export function swap(battle: Battle, hero: Unit, a: Unit, b: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const [pa, pb] = [{ ...a.pos }, { ...b.pos }];
  const withHero = a === hero || b === hero;
  moved(battle, a, pa, pb, 'phase swap', out);
  moved(battle, b, pb, pa, 'phase swap', out);
  for (const u of [a, b]) {
    if (u.team === hero.team) continue;
    // Space Weaver: it lands with its back to the hero.
    if (perk.weaver) u.facing = hexToward(hero.pos, u.pos);
  }
  const turn = (hero.turn ??= {});
  turn.swapped = 1;
  if (perk.swapGuard) bump(hero, 'turn', 'swaps');
  if (perk.riftMark && withHero && once(hero, 'rift')) {
    const left = hexEquals(hero.pos, pa) ? pb : pa;
    battle.talismans = [...(battle.talismans ?? []).filter((t) => !hexEquals(t.pos, left)), { pos: { ...left }, expires: battle.tick + 1 }];
  }
}

/** Banish: an enemy goes where the hero says, facing as it was. */
export function banish(battle: Battle, hero: Unit, foe: Unit, to: Hex, out: TickEvent[]): void {
  moved(battle, foe, { ...foe.pos }, to, 'banish', out);
  if (hero.perks?.dizzy) weaken(battle, foe, hero.perks.dizzy);
}

/** The hero's action has ended, before the enemies act. */
export function mirrorEnd(hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const turn = hero.turn ?? {};
  let block = 0;
  if (turn.mirrored) {
    block += perk.mirrorWall ?? 0;
    if (perk.mirrorImage) hero.shield = (hero.shield ?? 0) + 1;
  }
  if (turn.meleeHit) block += perk.spellGuard ?? 0;
  if (turn.meleeHit && turn.spellCast) block += perk.yinGuard ?? 0;
  block += (perk.swapGuard ?? 0) * (turn.swaps ?? 0);
  if (block) gainBlock(hero, block, out);
}

/** A new turn: Mirror Copy's shield. */
export function mirrorTurn(hero: Unit): void {
  if (!hero.tally?.copyNext) return;
  delete hero.tally.copyNext;
  hero.shield = (hero.shield ?? 0) + 1;
}
