// Battle state and the shared tick clock. Plain data, no rendering.

import { type Hex, hexEquals, hexNeighbors } from './hex.ts';

export type Team = 'player' | 'enemy';
export type Phase = 'windup' | 'active' | 'recovery';

/** Timing of an action, in ticks. Content data. */
export interface ActionDef {
  id: string;
  windup: number;
  active: number;
  recovery: number;
  /** What happens when the active phase starts. 'move' = step to the target tile. */
  effect?: 'move';
}

export interface RunningAction {
  // A copy, so in-run modifiers (augments, upgrades) can change the numbers per use.
  action: ActionDef;
  /** Ticks already spent in this action. */
  elapsed: number;
  target?: Hex;
}

export interface Unit {
  id: string;
  team: Team;
  pos: Hex;
  /** null = idle, free to start an action. */
  current: RunningAction | null;
}

export interface Battle {
  tick: number;
  /** Every tile of the arena. */
  tiles: Hex[];
  units: Unit[];
}

export function inArena(battle: Battle, h: Hex): boolean {
  return battle.tiles.some((t) => hexEquals(t, h));
}

export function createBattle(tiles: Hex[], units: Omit<Unit, 'current'>[]): Battle {
  const battle: Battle = { tick: 0, tiles: tiles.map((t) => ({ ...t })), units: [] };
  for (const u of units) {
    if (battle.units.some((o) => o.id === u.id)) throw new Error(`Duplicate unit id: ${u.id}`);
    if (!inArena(battle, u.pos)) throw new Error(`Unit ${u.id} is outside the arena`);
    if (battle.units.some((o) => hexEquals(o.pos, u.pos))) throw new Error(`Unit ${u.id} is on an occupied tile`);
    battle.units.push({ ...u, pos: { ...u.pos }, current: null });
  }
  return battle;
}

export function getUnit(battle: Battle, id: string): Unit {
  const unit = battle.units.find((u) => u.id === id);
  if (!unit) throw new Error(`Unknown unit: ${id}`);
  return unit;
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
  return inArena(battle, h) && !battle.units.some((u) => hexEquals(u.pos, h));
}

/** Tiles the unit can step to right now: adjacent, on the board, unoccupied. */
export function moveTargets(battle: Battle, unitId: string): Hex[] {
  return hexNeighbors(getUnit(battle, unitId).pos).filter((h) => isFree(battle, h));
}

// ponytail: same-tick conflicts resolve in unit order (first mover wins the tile).
// Revisit with the simultaneous-resolution open question.
function resolveEffect(battle: Battle, unit: Unit): void {
  const target = unit.current?.target;
  if (unit.current?.action.effect === 'move' && target && isFree(battle, target)) unit.pos = { ...target };
}

/** The action begins in the current tick. A 'move' action needs a target from moveTargets. */
export function startAction(battle: Battle, unitId: string, action: ActionDef, target?: Hex): void {
  const unit = getUnit(battle, unitId);
  if (unit.current) throw new Error(`Unit ${unitId} is busy`);
  const phases = [action.windup, action.active, action.recovery];
  if (!phases.every((n) => Number.isInteger(n) && n >= 0) || action.active < 1) {
    throw new Error(`Invalid timing for action ${action.id}`);
  }
  if (action.effect === 'move' && !(target && moveTargets(battle, unitId).some((h) => hexEquals(h, target)))) {
    throw new Error(`Invalid move target for ${unitId}`);
  }
  unit.current = { action: { ...action }, elapsed: 0, ...(target && { target: { ...target } }) };
  if (action.windup === 0) resolveEffect(battle, unit);
}

/** Ends the current tick for everyone. Idle units simply wait. */
export function tick(battle: Battle): void {
  battle.tick++;
  for (const unit of battle.units) {
    if (!unit.current) continue;
    const run = unit.current;
    run.elapsed++;
    if (run.elapsed >= totalTicks(run.action)) unit.current = null;
    else if (run.elapsed === run.action.windup) resolveEffect(battle, unit);
  }
}
