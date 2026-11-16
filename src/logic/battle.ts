// Battle state and the shared tick clock. Plain data, no rendering.

import { type Direction, type Hex, HEX_DIRECTIONS, hexAdd, hexEquals, hexNeighbors, hexRotate } from './hex.ts';
import { type Keyword, interrupts, validateKeywords } from './keywords.ts';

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
  /** null = idle, free to start an action. */
  current: RunningAction | null;
}

export interface UnitSpec {
  id: string;
  team: Team;
  pos: Hex;
  hp: number;
  speed?: number;
  facing?: Direction;
  skills?: ActionDef[];
}

export interface Battle {
  tick: number;
  /** Every tile of the arena. */
  tiles: Hex[];
  /** Living units. Units are removed when their HP reaches 0. */
  units: Unit[];
}

export function inArena(battle: Battle, h: Hex): boolean {
  return battle.tiles.some((t) => hexEquals(t, h));
}

export function createBattle(tiles: Hex[], units: UnitSpec[]): Battle {
  const battle: Battle = { tick: 0, tiles: tiles.map((t) => ({ ...t })), units: [] };
  for (const u of units) {
    if (battle.units.some((o) => o.id === u.id)) throw new Error(`Duplicate unit id: ${u.id}`);
    if (!inArena(battle, u.pos)) throw new Error(`Unit ${u.id} is outside the arena`);
    if (unitAt(battle, u.pos)) throw new Error(`Unit ${u.id} is on an occupied tile`);
    if (!Number.isInteger(u.hp) || u.hp < 1) throw new Error(`Unit ${u.id} needs positive integer HP`);
    battle.units.push({
      id: u.id,
      team: u.team,
      pos: { ...u.pos },
      hp: u.hp,
      maxHp: u.hp,
      speed: u.speed ?? 0,
      facing: u.facing ?? 0,
      skills: u.skills ?? [],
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

function isFree(battle: Battle, h: Hex): boolean {
  return inArena(battle, h) && !unitAt(battle, h);
}

/** Tiles the unit can step to right now: adjacent, on the board, unoccupied. */
export function moveTargets(battle: Battle, unitId: string): Hex[] {
  return hexNeighbors(getUnit(battle, unitId).pos).filter((h) => isFree(battle, h));
}

/** 'won' when no enemies are left, 'lost' when no player is left, otherwise null. */
export function battleResult(battle: Battle): 'won' | 'lost' | null {
  if (!battle.units.some((u) => u.team === 'player')) return 'lost';
  if (!battle.units.some((u) => u.team === 'enemy')) return 'won';
  return null;
}

/** Board tiles a hit from `pos` in direction `dir` would land on. Empty for non-hits. */
export function hitTiles(battle: Battle, pos: Hex, action: ActionDef, dir: Direction): Hex[] {
  const effect = action.effect;
  if (effect?.type !== 'hit') return [];
  return effect.pattern.map((o) => hexAdd(pos, hexRotate(o, dir))).filter((h) => inArena(battle, h));
}

/** True if a step from the unit's tile in `dir` is allowed right now. */
export function canStep(battle: Battle, unit: Unit, dir: Direction): boolean {
  return isFree(battle, hexAdd(unit.pos, HEX_DIRECTIONS[dir]!));
}

/**
 * The action begins in the current tick, facing `dir` (default: current facing).
 * Its effect happens when its first active tick resolves.
 */
export function startAction(battle: Battle, unitId: string, action: ActionDef, dir?: Direction): void {
  const unit = getUnit(battle, unitId);
  if (unit.current) throw new Error(`Unit ${unitId} is busy`);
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
}

/** One unit's action taking effect during a tick. Views play these in order (later: animations). */
export type TickEvent =
  | { type: 'move'; unitId: string; actionId: string; from: Hex; to: Hex; moved: boolean }
  | { type: 'hit'; unitId: string; actionId: string; tiles: Hex[]; hits: HitResult[] };

function hit(battle: Battle, attacker: Unit, victim: Unit, damage: number): HitResult {
  victim.hp = Math.max(0, victim.hp - damage);
  const result = { unitId: victim.id, pos: { ...victim.pos }, damage, interrupted: false, killed: victim.hp === 0 };
  if (result.killed) {
    battle.units.splice(battle.units.indexOf(victim), 1);
  } else if (
    phaseOf(victim) === 'windup' &&
    interrupts(attacker.current?.action.keywords, victim.current?.action.keywords)
  ) {
    victim.current = null; // cancelled; idle from the next tick
    result.interrupted = true;
  }
  return result;
}

function resolveEffect(battle: Battle, unit: Unit): TickEvent | null {
  const run = unit.current!;
  const effect = run.action.effect;
  const base = { unitId: unit.id, actionId: run.action.id };
  if (effect?.type === 'move') {
    const from = { ...unit.pos };
    const to = hexAdd(unit.pos, HEX_DIRECTIONS[run.dir]!);
    const moved = isFree(battle, to); // blocked: stays put, time is still spent
    if (moved) unit.pos = to;
    return { ...base, type: 'move', from, to, moved };
  }
  if (effect?.type === 'hit') {
    const hits: HitResult[] = [];
    for (const tile of run.tiles) {
      const victim = unitAt(battle, tile);
      // ponytail: hits only the opposing team; friendly fire is a later keyword if wanted.
      if (victim && victim.team !== unit.team) hits.push(hit(battle, unit, victim, effect.damage));
    }
    return { ...base, type: 'hit', tiles: run.tiles.map((t) => ({ ...t })), hits };
  }
  return null;
}

/**
 * Resolves and ends the current tick, one step at a time. Units go in resolution order; an
 * action's effect happens on its first active tick, and each effect is yielded as an event
 * with the battle already updated up to that point. After the last event, every action
 * advances one tick. The tick only completes when the generator is run to the end.
 */
export function* tickSteps(battle: Battle): Generator<TickEvent, void, void> {
  for (const unit of resolutionOrder(battle)) {
    // Skip units killed or interrupted earlier in this tick.
    if (unit.hp > 0 && unit.current && unit.current.elapsed === unit.current.action.windup) {
      const event = resolveEffect(battle, unit);
      if (event) yield event;
    }
  }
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
