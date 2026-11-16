// Battle state and the shared tick clock. Plain data, no rendering.

import { type Hex, hexEquals } from './hex.ts';

export type Team = 'player' | 'enemy';
export type Phase = 'windup' | 'active' | 'recovery';

/** Timing of an action, in ticks. Content data. */
export interface ActionDef {
  id: string;
  windup: number;
  active: number;
  recovery: number;
}

export interface RunningAction {
  // A copy, so in-run modifiers (augments, upgrades) can change the numbers per use.
  action: ActionDef;
  /** Ticks already spent in this action. */
  elapsed: number;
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

/** The action begins in the current tick. */
export function startAction(battle: Battle, unitId: string, action: ActionDef): void {
  const unit = getUnit(battle, unitId);
  if (unit.current) throw new Error(`Unit ${unitId} is busy`);
  const phases = [action.windup, action.active, action.recovery];
  if (!phases.every((n) => Number.isInteger(n) && n >= 0) || action.active < 1) {
    throw new Error(`Invalid timing for action ${action.id}`);
  }
  unit.current = { action: { ...action }, elapsed: 0 };
}

/** Ends the current tick for everyone. Idle units simply wait. */
export function tick(battle: Battle): void {
  battle.tick++;
  for (const unit of battle.units) {
    if (!unit.current) continue;
    unit.current.elapsed++;
    if (unit.current.elapsed >= totalTicks(unit.current.action)) unit.current = null;
  }
}
