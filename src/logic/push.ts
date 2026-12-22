// Pushes and what they run into: collisions, breakable rocks, chains, and who counts as recently pushed.

import { type Battle, type Obstacle, type TickEvent, type Unit, addCharge, afflict, bump, gainBlock, hitTiles, inArena, isFree, cancelAction, nudge, obstacleAt, unitAt } from './battle.ts';
import { type Direction, HEX_DIRECTIONS, type Hex, hexAdd, hexDistance } from './hex.ts';
import { hitDamage } from './stats.ts';
import type { StatusApplication, StatusId } from './statuses.ts';
import { explodeAt, fire, strike } from './triggers.ts';

const DAZED: StatusApplication = { id: 'dazed', ticks: 1 };
const VULNERABLE: StatusApplication = { id: 'vulnerable', ticks: 999 };
const CHILLED: StatusApplication = { id: 'chilled', ticks: 1 };

/** What a push does when something stops it. */
export interface Pushing {
  /** Collision damage, as a % of the pusher's Power. */
  collide?: number;
  wallStatuses?: StatusApplication[];
  /** Sprint's mastery: it Dazes on anything it runs into. */
  daze?: boolean;
  /** The attacking skill, for what a collision sets off. */
  skill?: string;
}

export const perk = (unit: Unit, id: keyof NonNullable<Unit['perks']>) => unit.perks?.[id] ?? 0;

/** Lowers Defense for the fight. */
export function shred(unit: Unit, by: number): void {
  unit.stats.defense = Math.max(0, unit.stats.defense - by);
}

/** It was pushed from `from`: recently pushed until the end of the pusher's next turn. */
export function markPushed(battle: Battle, by: Unit, unit: Unit, from: Hex): void {
  if (by.team !== 'player' || unit.team === by.team || unit.hp <= 0) return;
  (unit.pushedBy ??= {})[by.id] = battle.tick;
  afflict(battle, unit, [{ id: 'pushed', ticks: 1 }, ...(perk(by, 'disable') ? [{ id: 'weakened' as const, ticks: 1, potency: perk(by, 'disable') }] : [])]);
  (by.tally ??= {})[`left:${from.q},${from.r}`] = battle.tick;
}

/** One tile, as an effect of `by`'s: no damage, and nothing happens if it can't. */
export function shoveOne(battle: Battle, by: Unit, unit: Unit, dir: Direction, out: TickEvent[]): boolean {
  const from = { ...unit.pos };
  if (!nudge(battle, unit, dir, out)) return false;
  markPushed(battle, by, unit, from);
  return true;
}

/** A cracked rock gives way to any collision of the hero's. */
export function breakRock(battle: Battle, by: Unit, rock: Obstacle, out: TickEvent[]): void {
  battle.obstacles.splice(battle.obstacles.indexOf(rock), 1);
  fire(battle, by, 'break', { pos: rock.pos }, out);
}

/**
 * The attack or call it was about to make is lost, unless it's unflinching. `clash`: from running into an enemy.
 */
function stagger(unit: Unit, out: TickEvent[], clash = false): void {
  const run = unit.current;
  const held = !!run?.action.keywords?.includes('unflinching');
  out.push({ type: 'stagger', unitId: unit.id, ...(clash && { clash }), ...(held && { held }) });
  const type = run?.action.effect?.type;
  if (!held && run && (type === 'hit' || type === 'summon') && run.elapsed <= run.action.windup) cancelAction(unit);
}

/**
 * `victim` ran into what's on `next`: the damage, the statuses, and everything a collision of the hero's sets off.
 * The hero's collisions come in two kinds: into a rock, a keg or the edge it is Dazed; into another enemy both take the
 * damage and are Staggered and Vulnerable. Returns the statuses put on it.
 */
export function collide(battle: Battle, by: Unit, victim: Unit, next: Hex, how: Pushing, out: TickEvent[]): StatusId[] {
  const other = unitAt(battle, next);
  const rock = obstacleAt(battle, next);
  const mate = other?.team === victim.team ? other : undefined;
  const ours = by.team === 'player' && victim.team !== by.team;
  // The hero is never dazed by a push: losing a whole turn feels unfair (D-154).
  const onWall = other ? [] : (how.wallStatuses ?? []).filter((a) => victim.team !== 'player' || a.id !== 'dazed');
  const daze = how.daze || (ours && !other);
  // A body (killed by the hit) takes nothing: it only hits what it runs into.
  const body = victim.hp <= 0;
  const wall = !body && (daze || onWall.length) ? afflict(battle, victim, [...(daze ? [DAZED] : []), ...onWall.filter((a) => !daze || a.id !== 'dazed')]) : [];
  if (ours && !other && !body) stagger(victim, out);
  if (ours && mate) {
    for (const u of body ? [mate] : [victim, mate]) stagger(u, out, true);
    if (!body) wall.push(...afflict(battle, victim, [VULNERABLE]));
    afflict(battle, mate, [VULNERABLE]);
  }
  const at = out.length;
  const struck = (mate ? [victim, mate] : [victim]).filter((u) => u.hp > 0);
  if (how.collide && struck.length) {
    // Collision Shrapnel: Ram and Kick collisions.
    const shrapnel = how.skill === 'shoulder ram' || how.skill === 'kick' ? perk(by, 'shrapnel') : 0;
    const percent = (how.collide * (100 + perk(by, 'collidePct')) * (100 + perk(by, 'accel')) * (100 + shrapnel)) / 1000000;
    strike(battle, by, 'slam', struck, (v) => hitDamage(percent, by.stats, v.stats, false), [], out);
  }
  fire(battle, by, 'slam', { skill: how.skill, pos: victim.pos, other: victim, hit: { wall: wall.includes('dazed'), solid: !other } }, out);
  // Statuses from hitting something belong to the impact, so they show after the slide.
  const slam = how.collide && struck.length ? out[at] : undefined;
  if (slam?.type === 'strike') slam.statuses = wall;
  explodeAt(battle, by, next, out);
  if (by.team !== 'player') return slam ? [] : wall;
  const hurt = [victim, ...(mate ? [mate] : [])].filter((u) => u.hp > 0 && u.team !== by.team);
  if (perk(by, 'footlock')) for (const u of hurt) afflict(battle, u, [CHILLED]);
  for (const u of hurt) shred(u, perk(by, 'collideShred'));
  if (victim.hp > 0) {
    if (perk(by, 'offBalance') && victim.statuses.some((s) => s.id === 'tripped')) shred(victim, perk(by, 'offBalance'));
    if (!other) shred(victim, perk(by, 'hurlDown'));
  }
  if (mate && perk(by, 'domino') && hurt.length) strike(battle, by, 'slam', hurt, (v) => hitDamage(perk(by, 'domino'), by.stats, v.stats, false), [], out);
  // Domino may have killed one: a unit struck again after it left would take another off the board.
  const standing = hurt.filter((u) => u.hp > 0);
  if (perk(by, 'hurlSplash') && standing.length) strike(battle, by, 'slam', standing, (v) => hitDamage(perk(by, 'hurlSplash'), by.stats, v.stats, false), [], out);
  if (rock?.breakable && battle.obstacles.includes(rock)) {
    breakRock(battle, by, rock, out);
    if (perk(by, 'hurlDown') && victim.hp > 0) afflict(battle, victim, [VULNERABLE]);
    if (perk(by, 'rubble')) gainBlock(by, perk(by, 'rubble'), out);
  }
  return slam ? [] : wall;
}

/**
 * Pushes `victim` up to `reach` tiles. Stopped by something, it collides; with Billiards, a unit it hits flies on for
 * the tiles left, at least 1 (`chain`: the units in the chain so far). Returns what was put on the victim outside the impact.
 */
export function push(battle: Battle, by: Unit, victim: Unit, dir: Direction, reach: number, how: Pushing, out: TickEvent[], chain: Unit[] = []): StatusId[] {
  const from = { ...victim.pos };
  const body = victim.hp <= 0;
  const links = [...chain, victim];
  const put: StatusId[] = [];
  let pushed = 0;
  let stopped = false;
  let shown = false;
  /** The slide, as an event, so it can be previewed and played in order; `bump`: what it ran into. */
  const slid = (at: number, bump?: Hex) => {
    if (shown || (!pushed && !bump)) return;
    shown = true;
    out.splice(at, 0, { type: 'move', unitId: victim.id, actionId: 'push', from, to: { ...victim.pos }, moved: pushed > 0, ...(bump && { bump }) });
  };
  /** Far enough to Stagger. Before what it runs into. */
  const far = () => {
    if (!body && pushed >= 2 && by.team === 'player' && victim.team !== by.team) stagger(victim, out);
  };
  while (pushed < reach) {
    const next = hexAdd(victim.pos, HEX_DIRECTIONS[dir]!);
    if (!isFree(battle, next)) {
      stopped = true;
      const other = unitAt(battle, next);
      slid(out.length, next);
      far();
      put.push(...collide(battle, by, victim, next, how, out));
      if (body) out.push({ type: 'gone', unitId: victim.id });
      // One the collision killed still flies on: a body too.
      if (other && other.team === victim.team && perk(by, 'billiards') && !links.includes(other)) push(battle, by, other, dir, Math.max(1, reach - pushed), how, out, links);
      else if (links.length > 1) endChain(battle, by, other ? [...links, other] : links, out);
      // Bank Off: at the edge of the board it slides along it, clockwise first.
      if (!inArena(battle, next) && !body && victim.hp > 0 && perk(by, 'bankOff')) void ([5, 1].some((k) => nudge(battle, victim, ((dir + k) % 6) as Direction, out)));
      break;
    }
    victim.pos = next;
    pushed++;
    const at = out.length;
    if (explodeAt(battle, by, next, out)) {
      slid(at);
      break;
    }
  }
  slid(out.length);
  if (body && !stopped && pushed) out.push({ type: 'gone', unitId: victim.id });
  if (!stopped) far();
  if (!stopped && links.length > 1) endChain(battle, by, links, out);
  if (pushed > 0 || stopped) markPushed(battle, by, victim, from);
  // Its attack moves with it, so it lands where the unit is seen swinging.
  if (pushed > 0 && victim.current) victim.current.tiles = hitTiles(battle, victim.pos, victim.current.action, victim.current.dir);
  return put;
}

/** A Billiards chain came to rest: a kill in it gives a Ram Charge back, once a turn. */
function endChain(battle: Battle, by: Unit, links: Unit[], out: TickEvent[]): void {
  if (links.some((u) => u.hp <= 0) && !by.turn?.chained) {
    bump(by, 'turn', 'chained');
    const ram = by.skills.find((a) => a.id === 'shoulder ram');
    if (ram?.charges) addCharge(by, ram, 1);
  }
  fire(battle, by, 'chain', { pos: by.pos, count: links.length }, out);
}
