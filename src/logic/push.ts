// Pushes and what they run into: collisions, breakable rocks, chains, and who counts as recently pushed.

import { type Battle, type Obstacle, type TickEvent, type Unit, afflict, bump, hitTiles, inArena, isFree, cancelAction, nudge, obstacleAt, unitAt, readyAgain } from './battle.ts';
import { type Direction, HEX_DIRECTIONS, type Hex, hexAdd } from './hex.ts';
import { hitDamage } from './stats.ts';
import type { StatusApplication, StatusId } from './statuses.ts';
import { explodeAt, fire, strike } from './triggers.ts';
import { collidedWall } from './walls.ts';
import { bumpedBeacon } from './beacons.ts';

const DAZED: StatusApplication = { id: 'dazed', ticks: 1 };
const VULNERABLE: StatusApplication = { id: 'vulnerable', ticks: 999 };

/** What a push does when something stops it. */
export interface Pushing {
  /** Collision damage, as a % of the pusher's Power. */
  collide?: number;
  wallStatuses?: StatusApplication[];
  /** The push came from a skill with a cooldown: only then does something solid Daze. */
  stuns?: boolean;
  /** Sprint's mastery: it Dazes on anything it runs into. */
  daze?: boolean;
  /** The attacking skill, for what a collision sets off. */
  skill?: string;
}

export const perk = (unit: Unit, id: keyof NonNullable<Unit['perks']>) => unit.perks?.[id] ?? 0;

/** Whether pushes from this skill of `by`'s Daze on something solid: it has a cooldown. */
export const stunsWith = (by: Unit, skill: string | undefined) => !!by.skills.find((a) => a.id === skill)?.cooldown;

/** Lowers Defense for the fight. */
export function shred(unit: Unit, by: number): void {
  unit.stats.defense = Math.max(0, unit.stats.defense - by);
}

/** It was pushed from `from`: recently pushed until the end of the pusher's next turn. */
export function markPushed(battle: Battle, by: Unit, unit: Unit): void {
  if (by.team !== 'player' || unit.team === by.team || unit.hp <= 0) return;
  (unit.pushedBy ??= {})[by.id] = battle.tick;
  afflict(battle, unit, [{ id: 'pushed', ticks: 1 }, ...(perk(by, 'disable') ? [{ id: 'weakened' as const, ticks: 1, potency: perk(by, 'disable') }] : [])]);
  // A push tears it out of a grip.
  unit.statuses = unit.statuses.filter((s) => s.id !== 'grabbed');
  // Relentless Stride: a new push gives it a new step.
  delete by.tally?.strode;
}

/** One tile, as an effect of `by`'s: no damage, and nothing happens if it can't. */
export function shoveOne(battle: Battle, by: Unit, unit: Unit, dir: Direction, out: TickEvent[]): boolean {
  if (!nudge(battle, unit, dir, out)) return false;
  markPushed(battle, by, unit);
  return true;
}

/** A cracked rock gives way to any collision of the hero's. */
export function breakRock(battle: Battle, by: Unit, rock: Obstacle, out: TickEvent[]): void {
  battle.obstacles.splice(battle.obstacles.indexOf(rock), 1);
  fire(battle, by, 'break', { pos: rock.pos }, out);
}

/**
 * The attack or call it was about to make is lost, unless it's unflinching. Only skills that say so do this.
 */
export function stagger(unit: Unit, out: TickEvent[]): void {
  const run = unit.current;
  const held = !!run?.action.keywords?.includes('unflinching');
  out.push({ type: 'stagger', unitId: unit.id, ...(held && { held }) });
  const type = run?.action.effect?.type;
  if (!held && run && (type === 'hit' || type === 'summon') && run.elapsed <= run.action.windup) cancelAction(unit);
}

/**
 * `victim` ran into what's on `next`: the damage, the statuses, and everything a collision of the hero's sets off.
 * The hero's collisions come in two kinds: into a rock, a keg, a barricade or the edge it is Vulnerable, and Dazed too
 * if the push came from a skill with a cooldown; into another enemy both take the damage and are Vulnerable. Returns
 * the statuses put on it.
 */
export function collide(battle: Battle, by: Unit, victim: Unit, next: Hex, how: Pushing, out: TickEvent[]): StatusId[] {
  // A barricade is a wall to run into, not a body.
  const there = unitAt(battle, next);
  const fence = there?.construct === 'barricade' ? there : undefined;
  const other = fence ? undefined : there;
  const rock = obstacleAt(battle, next);
  const mate = other?.team === victim.team ? other : undefined;
  const ours = by.team === 'player' && victim.team !== by.team;
  // The hero is never dazed by a push: losing a whole turn feels unfair (D-154).
  const onWall = other ? [] : (how.wallStatuses ?? []).filter((a) => a.id !== 'dazed' || (victim.team !== 'player' && (!ours || how.stuns)));
  const daze = how.daze || (ours && !other && how.stuns);
  // A body (killed by the hit) takes nothing: it only hits what it runs into.
  const body = victim.hp <= 0;
  const extra = onWall.filter((a) => !daze || a.id !== 'dazed');
  const apps = [...(daze ? [DAZED] : []), ...(ours && !daze && (!other || mate) ? [VULNERABLE] : []), ...extra];
  const wall = !body && apps.length ? afflict(battle, victim, apps) : [];
  if (ours && mate) afflict(battle, mate, [VULNERABLE]);
  const at = out.length;
  const struck = (mate ? [victim, mate] : [victim]).filter((u) => u.hp > 0);
  if (how.collide && struck.length) {
    // Steel Shoulder: Charge and Ram collisions.
    const steel = how.skill === 'shoulder ram' || how.skill === 'charge' ? perk(by, 'steel') : 0;
    // Spiked Walls and Impact Plates: harder into your own barricade.
    const spikes = fence ? (perk(by, 'spiked') ? 2 : 1) * (100 + perk(by, 'impactPlates')) / 100 : 1;
    const percent = (spikes * how.collide * (100 + perk(by, 'collidePct')) * (100 + perk(by, 'shrapnel')) * (100 + steel)) / 1000000;
    strike(battle, by, 'slam', struck, (v) => hitDamage(percent, by.stats, v.stats, false, 100, perk(by, 'collideFlat')), [], out);
  }
  fire(battle, by, 'slam', { skill: how.skill, pos: victim.pos, other: victim, hit: { wall: wall.includes('dazed'), solid: !other } }, out);
  // Statuses from hitting something belong to the impact, so they show after the slide.
  const slam = how.collide && struck.length ? out[at] : undefined;
  if (slam?.type === 'strike') slam.statuses = wall;
  explodeAt(battle, by, next, out);
  if (by.team !== 'player') return slam ? [] : wall;
  if (fence) collidedWall(battle, by, fence, victim, out);
  if (other?.construct === 'beacon') bumpedBeacon(battle, by, other, out);
  const hurt = [victim, ...(mate ? [mate] : [])].filter((u) => u.hp > 0 && u.team !== by.team);
  if (perk(by, 'hold')) for (const u of hurt) afflict(battle, u, [{ id: 'held', ticks: 1 }]);
  if (victim.hp > 0) {
    if (perk(by, 'offBalance') && victim.statuses.some((s) => s.id === 'tripped')) shred(victim, perk(by, 'offBalance'));
    if (!other) shred(victim, perk(by, 'hurlDown'));
  }
  if (rock?.breakable && battle.obstacles.includes(rock)) breakRock(battle, by, rock, out);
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
  // Lever: the first push on one the hero grabbed goes further.
  if (victim.grabbedBy === by.id && perk(by, 'lever')) {
    reach += perk(by, 'lever');
    delete victim.grabbedBy;
  }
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
  while (pushed < reach) {
    const next = hexAdd(victim.pos, HEX_DIRECTIONS[dir]!);
    if (!isFree(battle, next)) {
      stopped = true;
      const other = unitAt(battle, next);
      slid(out.length, next);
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
  if (!stopped && links.length > 1) endChain(battle, by, links, out);
  if (pushed > 0 || stopped) markPushed(battle, by, victim);
  // Its attack moves with it, so it lands where the unit is seen swinging.
  if (pushed > 0 && victim.current) victim.current.tiles = hitTiles(battle, victim.pos, victim.current.action, victim.current.dir);
  return put;
}

/** A Billiards chain came to rest: a kill in it (mastered: or 3 in it) makes Shoulder Ram ready again, once a turn. */
function endChain(battle: Battle, by: Unit, links: Unit[], out: TickEvent[]): void {
  const earned = links.some((u) => u.hp <= 0) || (links.length >= 3 && !!perk(by, 'chainReady'));
  if (earned && !by.turn?.chained && by.skills.some((a) => a.id === 'shoulder ram')) {
    bump(by, 'turn', 'chained');
    readyAgain(by, 'shoulder ram');
  }
  fire(battle, by, 'chain', { pos: by.pos, count: links.length }, out);
}
