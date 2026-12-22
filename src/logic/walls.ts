// The Engineer's barricades, mines and charges (content/engineer.ts, axis 3).

import { type ActionDef, type Battle, type Effect, type TickEvent, type Unit, VULNERABLE, afflict, bump, gainBlock, inArena, isFree, nudge, relocate, unitAt } from './battle.ts';
import { bleed } from './bleed.ts';
import { constructAt, constructs } from './beacons.ts';
import { decoyGone } from './decoy.ts';
import { gainScrap } from './forge.ts';
import { type Direction, HEX_DIRECTIONS, type Hex, hexAdd, hexDistance, hexEquals, hexNeighbors, hexStraight, hexToward } from './hex.ts';
import { push } from './push.ts';
import { hitDamage } from './stats.ts';
import { strike } from './triggers.ts';

export interface Mine {
  pos: Hex;
  /** Shaped Charges: the way it blows. */
  dir?: Direction;
}
export interface Bomb {
  /** Who carries it; gone, it lies on `pos`. */
  carrier: string;
  pos: Hex;
  due: number;
  stack: number;
  /** Launcher makes it bigger. */
  boost?: number;
}

const enemiesOf = (battle: Battle, hero: Unit) => battle.units.filter((u) => u.team !== hero.team && u.hp > 0);
const heroOf = (battle: Battle) => battle.units.find((u) => u.team === 'player' && !u.decoy);
const once = (unit: Unit, key: string) => !unit.turn?.[key] && !!bump(unit, 'turn', key);
const barricades = (battle: Battle) => constructs(battle, 'barricade');
const beside = (battle: Battle, unit: Unit) => barricades(battle).filter((b) => b !== unit && hexDistance(b.pos, unit.pos) === 1);

export const canWall = (battle: Battle, hero: Unit) => barricades(battle).length < 3 + (hero.perks?.moreWalls ?? 0);
export const canMine = (battle: Battle, hero: Unit) => (battle.mines?.length ?? 0) < 3 + (hero.perks?.moreMines ?? 0);
export const bombsHeld = (battle: Battle) => (battle.bombs ?? []).reduce((n, b) => n + b.stack, 0);

export function wall(hp: number, unit: Unit): void {
  unit.stats = { ...unit.stats, maxHp: hp };
  unit.hp = hp;
}

/** A barricade is damaged by the hero's side: it pays its Scrap back if that breaks it. */
function damageWall(battle: Battle, hero: Unit, unit: Unit, damage: number, out: TickEvent[]): void {
  unit.hp = Math.max(0, unit.hp - damage);
  if (unit.hp > 0) return;
  gainScrap(hero, 1);
  if (hero.perks?.scrapWall) bump(hero, 'turn', 'broke', hero.perks.scrapWall);
  broken(battle, hero, unit, out);
}

function broken(battle: Battle, hero: Unit, unit: Unit, out: TickEvent[]): void {
  const pos = { ...unit.pos };
  decoyGone(battle, unit, out);
  const near = enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, pos) === 1);
  if (hero.perks?.splinters && near.length) strike(battle, hero, 'blast', near, (v) => hitDamage(hero.perks!.splinters!, hero.stats, v.stats, false), [], out, pos);
}

/** A barricade slides; what's in its way goes with it and collides. */
function slide(battle: Battle, hero: Unit, unit: Unit, dir: Direction, reach: number, out: TickEvent[]): void {
  for (let i = 0; i < reach && unit.hp > 0; i++) {
    const next = hexAdd(unit.pos, HEX_DIRECTIONS[dir]!);
    const other = unitAt(battle, next);
    if (other && other.team !== hero.team) {
      const beyond = hexAdd(next, HEX_DIRECTIONS[dir]!);
      // Crushed: a wall or another barricade behind it.
      const solid = !inArena(battle, beyond) || battle.obstacles.some((o) => o.blocksMovement && hexEquals(o.pos, beyond)) || unitAt(battle, beyond)?.construct === 'barricade';
      if (solid && hero.perks?.crushing) strike(battle, hero, 'blast', [other], (v) => hitDamage(400, hero.stats, v.stats, false), [next], out, next);
      else push(battle, hero, other, dir, 1, { collide: 100 }, out);
    }
    if (!isFree(battle, next)) break;
    relocate(battle, unit, next, 'slide', out);
  }
}

/** What an enemy's hit on a barricade does besides the damage. */
export function wallHit(battle: Battle, unit: Unit, attacker: Unit, out: TickEvent[]): void {
  const hero = heroOf(battle);
  if (!hero || unit.construct !== 'barricade') return;
  const perk = hero.perks ?? {};
  if (perk.reinforced && !attacker.tally?.ground) {
    (attacker.tally ??= {}).ground = 1;
    attacker.stats = { ...attacker.stats, defense: Math.max(0, attacker.stats.defense - 10) };
  }
  if (perk.wallBarbs && attacker.hp > 0) {
    strike(battle, hero, 'strikeBack', [attacker], (v) => hitDamage(perk.wallBarbs!, hero.stats, v.stats, false), [], out);
    if (attacker.hp > 0) bleed(battle, hero, attacker, 1, out);
  }
}

/** Reinforced Walls: side by side, two barricades take a hit between them. Returns what `unit` still takes. */
export function sharedDamage(battle: Battle, unit: Unit, full: number, out: TickEvent[]): number {
  const hero = heroOf(battle);
  const mate = hero?.perks?.reinforced && unit.construct === 'barricade' ? beside(battle, unit)[0] : undefined;
  if (!mate) return full;
  const half = Math.floor(full / 2);
  mate.hp = Math.max(0, mate.hp - half);
  if (mate.hp === 0) broken(battle, hero!, mate, out);
  return full - half;
}

/** An enemy ran into a barricade. */
export function collidedWall(battle: Battle, by: Unit, unit: Unit, victim: Unit, out: TickEvent[]): void {
  const perk = by.perks ?? {};
  if (perk.spiked) {
    if (once(by, 'spike') && perk.spikeScrap) gainScrap(by, 1);
    unit.hp = Math.max(0, unit.hp - 4);
    if (unit.hp === 0) broken(battle, by, unit, out);
  }
  if (perk.ricochet && victim.hp > 0) nudge(battle, victim, hexToward(unit.pos, victim.pos), out);
}

/** Every mine an enemy stands on goes off; what that pushes onto another sets it off too. */
export function springMines(battle: Battle, out: TickEvent[], pushed: Set<string> = new Set()): void {
  const hero = heroOf(battle);
  if (!hero) return;
  for (let chain = 0; battle.mines?.length; chain++) {
    const mine = battle.mines.find((m) => {
      const u = unitAt(battle, m.pos);
      return !!u && u.team !== hero.team;
    });
    if (!mine) return;
    const u = unitAt(battle, mine.pos)!;
    boom(battle, hero, mine, chain, pushed.has(u.id), out);
  }
}

function boom(battle: Battle, hero: Unit, mine: Mine, chain: number, primed: boolean, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  battle.mines = battle.mines!.filter((m) => m !== mine);
  const tiles = [mine.pos, ...hexNeighbors(mine.pos)].filter((h) => inArena(battle, h));
  const on = unitAt(battle, mine.pos);
  const percent = (200 * (100 + (perk.chainBoom ?? 0) * chain) * (100 + (primed ? (perk.primer ?? 0) : 0)) * (100 + (hero.turn?.netted ?? 0))) / 1000000;
  const struck = on && on.team !== hero.team ? [on] : [];
  if (struck.length) strike(battle, hero, 'blast', struck, (v) => hitDamage((percent * (100 + (perk.directed ?? 0))) / 100, hero.stats, v.stats, false), tiles, out, mine.pos);
  if (perk.unstablePayload && hexDistance(hero.pos, mine.pos) === 1) {
    const damage = Math.min(hero.hp, Math.floor(hitDamage(percent, hero.stats, hero.stats, false) / 2));
    hero.hp -= damage;
    out.push({ type: 'hit', unitId: hero.id, actionId: 'deferred', tiles: [{ ...hero.pos }], healed: 0, hits: [{ unitId: hero.id, pos: { ...hero.pos }, raw: damage, damage, crit: false, back: false, killed: hero.hp <= 0, interrupted: false, statuses: [], knockedTo: null }] });
  }
  const reach = (mine.dir === undefined ? 1 + (perk.blastRadius ?? 0) : 2 + (perk.longShove ?? 0)) + (chain ? (perk.domino2 ?? 0) : 0);
  const near = [...struck.filter((v) => mine.dir !== undefined && v.hp > 0), ...enemiesOf(battle, hero).filter((v) => hexDistance(v.pos, mine.pos) === 1)];
  for (const v of near) if (v.hp > 0 && !v.perks?.knockbackResist) push(battle, hero, v, mine.dir ?? hexToward(mine.pos, v.pos), reach, { collide: 100 }, out);
}

/** A charge goes off on its carrier, or where it dropped. */
function explode(battle: Battle, hero: Unit, bomb: Bomb, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const radius = perk.wideBomb ? 2 : 1;
  const percent = (300 * (100 + (perk.heavyCharge ?? 0)) * (100 + 100 * (bomb.stack - 1)) * (100 + (bomb.boost ?? 0)) * (perk.wideBomb ? 75 : 100)) / 100000000;
  const near = enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, bomb.pos) <= radius);
  const tiles = battle.tiles.filter((t) => hexDistance(t, bomb.pos) <= radius);
  if (near.length) strike(battle, hero, 'blast', near, (v) => hitDamage(percent, hero.stats, v.stats, false), tiles, out, bomb.pos);
  if (perk.dazeBomb) for (const u of near) if (u.hp > 0) afflict(battle, u, [{ id: 'dazed', ticks: 1 }, VULNERABLE]);
  if (perk.shortFuse && hexDistance(hero.pos, bomb.pos) <= 1) {
    const damage = Math.min(hero.hp, Math.floor((hitDamage(percent, hero.stats, hero.stats, false) * perk.shortFuse) / 100));
    hero.hp -= damage;
    out.push({ type: 'hit', unitId: hero.id, actionId: 'deferred', tiles: [{ ...hero.pos }], healed: 0, hits: [{ unitId: hero.id, pos: { ...hero.pos }, raw: damage, damage, crit: false, back: false, killed: hero.hp <= 0, interrupted: false, statuses: [], knockedTo: null }] });
  }
}

/** Keeps each charge on its carrier; a dead one drops them (Sticky Bomb) or takes them along. */
export function trackBombs(battle: Battle): void {
  if (!battle.bombs?.length) return;
  const perk = heroOf(battle)?.perks ?? {};
  battle.bombs = battle.bombs.filter((b) => {
    const u = battle.units.find((x) => x.id === b.carrier);
    if (u) b.pos = { ...u.pos };
    return !!u || !!perk.sticky;
  });
}

export function wallEffect(battle: Battle, hero: Unit, effect: Effect, target: Hex | undefined, from: Hex | undefined, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  if (effect.type === 'mine' && target) {
    // Shaped: the first tap is the mine's tile, the second the way it blows.
    const at = from ?? target;
    (battle.mines ??= []).push({ pos: { ...at }, ...(from && { dir: hexToward(from, target) }) });
    (hero.tally ??= {}).mined = 1;
  }
  if (effect.type === 'slide' && from && target) {
    const unit = constructAt(battle, from);
    if (unit) slide(battle, hero, unit, hexToward(from, target), hexDistance(from, target), out);
  }
  if (effect.type === 'detonateMines') {
    hero.turn ??= {};
    let n = 0;
    for (const mine of [...(battle.mines ?? [])].sort((a, b) => hexDistance(a.pos, hero.pos) - hexDistance(b.pos, hero.pos))) {
      if (!battle.mines!.includes(mine)) continue;
      hero.turn.netted = 20 * n++;
      boom(battle, hero, mine, 0, false, out);
    }
    delete hero.turn.netted;
  }
  if (effect.type === 'satchel' && target) {
    const foe = unitAt(battle, target);
    if (!foe) return;
    const old = battle.bombs?.find((b) => b.carrier === foe.id);
    if (old && perk.sticky) old.stack++;
    else if (!old) (battle.bombs ??= []).push({ carrier: foe.id, pos: { ...foe.pos }, due: battle.tick, stack: 1 });
    if (perk.markedCarrier) afflict(battle, foe, [VULNERABLE]);
  }
}

/** After the hero's action: what it did to the hero's own walls, mines and charges. */
export function wallAfter(battle: Battle, hero: Unit, action: ActionDef, tiles: Hex[], out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  if (action.effect?.type === 'line' && !action.effect.knife) {
    for (const unit of barricades(battle).filter((b) => tiles.some((t) => hexEquals(t, b.pos)))) {
      if (perk.crushing && hexStraight(hero.pos, unit.pos)) slide(battle, hero, unit, hexToward(hero.pos, unit.pos), 1 + (perk.longSlide ?? 0), out);
      else damageWall(battle, hero, unit, hitDamage(action.effect.powerPercent, hero.stats, unit.stats, false), out);
    }
  }
  // Launcher: a charge on the one launched hits harder.
  if (action.id === 'launcher') {
    for (const e of out) if (e.type === 'hit' && e.unitId === hero.id) for (const h of e.hits) for (const b of battle.bombs ?? []) if (b.carrier === h.unitId) b.boost = 50;
  }
  // Recovery: your own mine underfoot comes back.
  if (perk.recovery && battle.mines?.some((m) => hexEquals(m.pos, hero.pos))) {
    battle.mines = battle.mines.filter((m) => !hexEquals(m.pos, hero.pos));
    gainScrap(hero, 1);
  }
  const pushed = new Set(out.flatMap((e) => (e.type === 'move' && e.actionId === 'push' ? [e.unitId] : [])));
  trackBombs(battle);
  springMines(battle, out, pushed);
}

/** The hero's action has ended, before the enemies act. */
export function wallEnd(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  let block = hero.turn?.broke ?? 0;
  if (perk.overlap) block += perk.overlap * barricades(battle).filter((b) => beside(battle, b).length).length;
  if (block) gainBlock(hero, block, out);
}

/** A new turn: walls mend, and charges that are due go off. */
export function wallTurn(battle: Battle, hero: Unit, out: TickEvent[]): void {
  if (hero.perks?.wallMend) for (const b of barricades(battle)) b.hp = Math.min(b.stats.maxHp, b.hp + hero.perks.wallMend);
  trackBombs(battle);
  const due = (battle.bombs ?? []).filter((b) => battle.tick >= b.due);
  if (!due.length) return;
  battle.bombs = battle.bombs!.filter((b) => !due.includes(b));
  for (const b of due) explode(battle, hero, b, out);
}
