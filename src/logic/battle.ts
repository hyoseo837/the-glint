// Battle state and the shared tick clock. Plain data, no rendering.

import { type Direction, type Hex, HEX_DIRECTIONS, hexAdd, hexEquals, hexLine, hexNeighbors, hexRotate } from './hex.ts';
import { type Keyword, interrupts, validateKeywords } from './keywords.ts';
import {
  STATUS_RULES,
  type Status,
  type StatusApplication,
  type StatusId,
  applyStatus,
  hasRule,
  modifiedDamage,
} from './statuses.ts';

export type Team = 'player' | 'enemy';
export type Phase = 'windup' | 'active' | 'recovery';

/** What an action does on its first active tick. */
export type Effect =
  | { type: 'move' } // step one tile in the action's direction
  | {
      type: 'hit';
      damage: number;
      /** Tiles hit, as offsets from the attacker facing direction 0 (right); rotated to the action's direction. */
      pattern: Hex[];
      /** Statuses put on each unit hit (that survives). */
      statuses?: StatusApplication[];
      /** Pushes each unit hit this many tiles along the hit's direction; stops at anything in the way. */
      knockback?: number;
      /** Travels in straight lines from the attacker: tiles behind a projectile-blocking obstacle are safe. */
      projectile?: boolean;
    };

/** An action: timing in ticks, effect, keywords. Content data. */
export interface ActionDef {
  id: string;
  windup: number;
  active: number;
  recovery: number;
  effect?: Effect;
  keywords?: Keyword[];
}

export interface RunningAction {
  // A copy, so in-run modifiers (augments, upgrades) can change the numbers per use.
  action: ActionDef;
  /** Ticks already spent in this action. */
  elapsed: number;
  dir: Direction;
  /** Tiles a hit lands on, fixed when the action starts (tile-locked). Empty for non-hits. */
  tiles: Hex[];
}

export interface Unit {
  id: string;
  team: Team;
  pos: Hex;
  hp: number;
  maxHp: number;
  /** Orders enemies within a tick (higher first). The player always resolves first. */
  speed: number;
  /** Direction of the unit's last action. */
  facing: Direction;
  /** Actions this unit can use (AI picks from these; a 'move' skill is how it walks). */
  skills: ActionDef[];
  /** Lasting effects (bleed, stun, ...). See statuses.ts. */
  statuses: Status[];
  /** null = idle, free to start an action. */
  current: RunningAction | null;
}

export interface UnitSpec {
  id: string;
  team: Team;
  pos: Hex;
  hp: number;
  /** Defaults to hp. Lower hp than maxHp = starts the fight hurt (HP carries over in a run). */
  maxHp?: number;
  speed?: number;
  facing?: Direction;
  skills?: ActionDef[];
}

/** Terrain on a tile. What it blocks is data, so new kinds need no code. */
export interface Obstacle {
  pos: Hex;
  /** For the view (rock, pond, ...). */
  kind: string;
  /** Nothing can step, stand or be knocked onto it. */
  blocksMovement: boolean;
  /** Projectile hits can't pass it. */
  blocksProjectiles: boolean;
}

export interface Battle {
  tick: number;
  /** Every tile of the arena, obstacle tiles included. */
  tiles: Hex[];
  obstacles: Obstacle[];
  /** Living units. Units are removed when their HP reaches 0. */
  units: Unit[];
}

export function inArena(battle: Battle, h: Hex): boolean {
  return battle.tiles.some((t) => hexEquals(t, h));
}

export function createBattle(tiles: Hex[], units: UnitSpec[], obstacles: Obstacle[] = []): Battle {
  const battle: Battle = { tick: 0, tiles: tiles.map((t) => ({ ...t })), obstacles: [], units: [] };
  for (const o of obstacles) {
    if (!inArena(battle, o.pos)) throw new Error(`Obstacle ${o.kind} is outside the arena`);
    if (obstacleAt(battle, o.pos)) throw new Error(`Two obstacles on one tile (${o.pos.q}, ${o.pos.r})`);
    battle.obstacles.push({ ...o, pos: { ...o.pos } });
  }
  for (const u of units) {
    if (battle.units.some((o) => o.id === u.id)) throw new Error(`Duplicate unit id: ${u.id}`);
    if (!inArena(battle, u.pos)) throw new Error(`Unit ${u.id} is outside the arena`);
    if (unitAt(battle, u.pos) || obstacleAt(battle, u.pos)?.blocksMovement) {
      throw new Error(`Unit ${u.id} is on an occupied tile`);
    }
    if (!Number.isInteger(u.hp) || u.hp < 1) throw new Error(`Unit ${u.id} needs positive integer HP`);
    if (u.maxHp !== undefined && u.maxHp < u.hp) throw new Error(`Unit ${u.id} has more HP than max HP`);
    battle.units.push({
      id: u.id,
      team: u.team,
      pos: { ...u.pos },
      hp: u.hp,
      maxHp: u.maxHp ?? u.hp,
      speed: u.speed ?? 0,
      facing: u.facing ?? 0,
      skills: u.skills ?? [],
      statuses: [],
      current: null,
    });
  }
  return battle;
}

export function getUnit(battle: Battle, id: string): Unit {
  const unit = battle.units.find((u) => u.id === id);
  if (!unit) throw new Error(`Unknown unit: ${id}`);
  return unit;
}

export function unitAt(battle: Battle, h: Hex): Unit | undefined {
  return battle.units.find((u) => hexEquals(u.pos, h));
}

export function obstacleAt(battle: Battle, h: Hex): Obstacle | undefined {
  return battle.obstacles.find((o) => hexEquals(o.pos, h));
}

/** On the board and no movement-blocking obstacle (units ignored). For pathfinding. */
export function isPassable(battle: Battle, h: Hex): boolean {
  return inArena(battle, h) && !obstacleAt(battle, h)?.blocksMovement;
}

function totalTicks(a: ActionDef): number {
  return a.windup + a.active + a.recovery;
}

/** The phase the unit is in during the current tick, or null if idle. */
export function phaseOf(unit: Unit): Phase | null {
  if (!unit.current) return null;
  const { action, elapsed } = unit.current;
  if (elapsed < action.windup) return 'windup';
  if (elapsed < action.windup + action.active) return 'active';
  return 'recovery';
}

/** Ticks left in the unit's current action, counting the current tick. 0 if idle. */
export function ticksLeft(unit: Unit): number {
  return unit.current ? totalTicks(unit.current.action) - unit.current.elapsed : 0;
}

export function idleUnits(battle: Battle): Unit[] {
  return battle.units.filter((u) => !u.current);
}

/** Idle and not prevented by a status (e.g. stun) from starting an action. */
export function isFreeToAct(unit: Unit): boolean {
  return !unit.current && !hasRule(unit.statuses, 'preventsActions');
}

function removeUnit(battle: Battle, unit: Unit): void {
  battle.units.splice(battle.units.indexOf(unit), 1);
}

function isFree(battle: Battle, h: Hex): boolean {
  return isPassable(battle, h) && !unitAt(battle, h);
}

/** Tiles the unit can step to right now: adjacent, on the board, unoccupied. None while rooted. */
export function moveTargets(battle: Battle, unitId: string): Hex[] {
  const unit = getUnit(battle, unitId);
  if (hasRule(unit.statuses, 'preventsMoving')) return [];
  return hexNeighbors(unit.pos).filter((h) => isFree(battle, h));
}

/** 'won' when no enemies are left, 'lost' when no player is left, otherwise null. */
export function battleResult(battle: Battle): 'won' | 'lost' | null {
  if (!battle.units.some((u) => u.team === 'player')) return 'lost';
  if (!battle.units.some((u) => u.team === 'enemy')) return 'won';
  return null;
}

function blocksProjectile(battle: Battle, h: Hex): boolean {
  return obstacleAt(battle, h)?.blocksProjectiles ?? false;
}

/**
 * Board tiles a hit from `pos` in direction `dir` would land on. Empty for non-hits.
 * Projectiles skip blocking-obstacle tiles and anything whose straight line from `pos` crosses one.
 */
export function hitTiles(battle: Battle, pos: Hex, action: ActionDef, dir: Direction): Hex[] {
  const effect = action.effect;
  if (effect?.type !== 'hit') return [];
  const tiles = effect.pattern.map((o) => hexAdd(pos, hexRotate(o, dir))).filter((h) => inArena(battle, h));
  if (!effect.projectile) return tiles;
  return tiles.filter((t) => !hexLine(pos, t).slice(1).some((h) => blocksProjectile(battle, h)));
}

/** True if a step from the unit's tile in `dir` is allowed right now. */
export function canStep(battle: Battle, unit: Unit, dir: Direction): boolean {
  return !hasRule(unit.statuses, 'preventsMoving') && isFree(battle, hexAdd(unit.pos, HEX_DIRECTIONS[dir]!));
}

/**
 * The action begins in the current tick, facing `dir` (default: current facing).
 * Its effect happens when its first active tick resolves.
 */
export function startAction(battle: Battle, unitId: string, action: ActionDef, dir?: Direction): void {
  const unit = getUnit(battle, unitId);
  if (unit.current) throw new Error(`Unit ${unitId} is busy`);
  if (hasRule(unit.statuses, 'preventsActions')) throw new Error(`Unit ${unitId} can't act (status)`);
  const phases = [action.windup, action.active, action.recovery];
  if (!phases.every((n) => Number.isInteger(n) && n >= 0) || action.active < 1) {
    throw new Error(`Invalid timing for action ${action.id}`);
  }
  validateKeywords(action.keywords);
  const facing = dir ?? unit.facing;
  const effect = action.effect;
  if (effect?.type === 'move' && !canStep(battle, unit, facing)) {
    throw new Error(`Invalid move target for ${unitId}`);
  }
  unit.facing = facing;
  unit.current = { action: structuredClone(action), elapsed: 0, dir: facing, tiles: hitTiles(battle, unit.pos, action, facing) };
}

/** Player first, then enemies by speed (higher first); ties keep unit order. */
function resolutionOrder(battle: Battle): Unit[] {
  const rank = (u: Unit) => (u.team === 'player' ? 0 : 1);
  return [...battle.units].sort((a, b) => rank(a) - rank(b) || b.speed - a.speed);
}

export interface HitResult {
  unitId: string;
  /** Where the unit stood when hit (it is gone from the board if killed). */
  pos: Hex;
  damage: number;
  interrupted: boolean;
  killed: boolean;
  /** Statuses applied by this hit. */
  statuses: StatusId[];
  /** Where knockback pushed the unit, or null if it didn't move. */
  knockedTo: Hex | null;
}

/** One step of a tick, in order. Views play these one by one (later: animations). */
export type TickEvent =
  | { type: 'move'; unitId: string; actionId: string; from: Hex; to: Hex; moved: boolean }
  | { type: 'hit'; unitId: string; actionId: string; tiles: Hex[]; hits: HitResult[] }
  /** A status doing something at tick end (e.g. bleed damage). */
  | { type: 'status'; unitId: string; status: StatusId; pos: Hex; damage: number; killed: boolean };

type HitEffect = Extract<Effect, { type: 'hit' }>;

function hit(battle: Battle, attacker: Unit, victim: Unit, effect: HitEffect, dir: Direction): HitResult {
  const damage = modifiedDamage(effect.damage, attacker.statuses, victim.statuses);
  victim.hp = Math.max(0, victim.hp - damage);
  const result: HitResult = {
    unitId: victim.id,
    pos: { ...victim.pos },
    damage,
    interrupted: false,
    killed: victim.hp === 0,
    statuses: [],
    knockedTo: null,
  };
  if (result.killed) {
    removeUnit(battle, victim);
    return result;
  }
  if (phaseOf(victim) === 'windup' && interrupts(attacker.current?.action.keywords, victim.current?.action.keywords)) {
    victim.current = null; // cancelled; idle from the next tick
    result.interrupted = true;
  }
  for (const app of effect.statuses ?? []) {
    applyStatus(victim.statuses, app, battle.tick);
    result.statuses.push(app.id);
    if (STATUS_RULES[app.id].preventsActions && victim.current) {
      victim.current = null; // e.g. stun cancels any action, unflinching or not
      result.interrupted = true;
    }
  }
  let pushed = 0;
  while (pushed < (effect.knockback ?? 0)) {
    const next = hexAdd(victim.pos, HEX_DIRECTIONS[dir]!);
    if (!isFree(battle, next)) break; // ponytail: no collision damage yet
    victim.pos = next;
    pushed++;
  }
  if (pushed > 0) result.knockedTo = { ...victim.pos };
  return result;
}

function resolveEffect(battle: Battle, unit: Unit): TickEvent | null {
  const run = unit.current!;
  const effect = run.action.effect;
  const base = { unitId: unit.id, actionId: run.action.id };
  if (effect?.type === 'move') {
    const from = { ...unit.pos };
    const to = hexAdd(unit.pos, HEX_DIRECTIONS[run.dir]!);
    // Blocked (or rooted since it started): stays put, time is still spent.
    const moved = !hasRule(unit.statuses, 'preventsMoving') && isFree(battle, to);
    if (moved) unit.pos = to;
    return { ...base, type: 'move', from, to, moved };
  }
  if (effect?.type === 'hit') {
    const hits: HitResult[] = [];
    for (const tile of run.tiles) {
      const victim = unitAt(battle, tile);
      // ponytail: hits only the opposing team; friendly fire is a later keyword if wanted.
      if (victim && victim.team !== unit.team) hits.push(hit(battle, unit, victim, effect, run.dir));
    }
    return { ...base, type: 'hit', tiles: run.tiles.map((t) => ({ ...t })), hits };
  }
  return null;
}

/** Tick end for one unit's statuses: tick damage, then count down (skipping the tick they were applied in). */
function* tickStatuses(battle: Battle, unit: Unit): Generator<TickEvent, void, void> {
  for (const s of unit.statuses) {
    if (s.appliedTick >= battle.tick) continue;
    const damage = STATUS_RULES[s.id].tickDamage?.(s) ?? 0;
    if (damage > 0) {
      unit.hp = Math.max(0, unit.hp - damage);
      const killed = unit.hp === 0;
      if (killed) removeUnit(battle, unit);
      yield { type: 'status', unitId: unit.id, status: s.id, pos: { ...unit.pos }, damage, killed };
      if (killed) return;
    }
    s.ticks--;
  }
  unit.statuses = unit.statuses.filter((s) => s.ticks > 0);
}

/**
 * Resolves and ends the current tick, one step at a time. Units go in resolution order; an
 * action's effect happens on its first active tick, and each effect is yielded as an event
 * with the battle already updated up to that point. Then statuses tick (bleed, durations), and
 * every action advances one tick. The tick only completes when the generator is run to the end.
 */
export function* tickSteps(battle: Battle): Generator<TickEvent, void, void> {
  for (const unit of resolutionOrder(battle)) {
    // Skip units killed or interrupted earlier in this tick.
    if (unit.hp > 0 && unit.current && unit.current.elapsed === unit.current.action.windup) {
      const event = resolveEffect(battle, unit);
      if (event) yield event;
    }
  }
  for (const unit of resolutionOrder(battle)) yield* tickStatuses(battle, unit);
  for (const unit of battle.units) {
    if (!unit.current) continue;
    unit.current.elapsed++;
    if (unit.current.elapsed >= totalTicks(unit.current.action)) unit.current = null;
  }
  battle.tick++;
}

/** Resolves and ends the current tick in one go. Returns what happened, in order. */
export function tick(battle: Battle): TickEvent[] {
  return [...tickSteps(battle)];
}
