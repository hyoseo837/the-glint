// One full turn: every player picks one thing, all of it happens, then every enemy acts. Nothing moves in between.
// Works for any number of players: wait for a choice from each, then resolve them together.

import { chooseAction } from './ai.ts';
import { type ActionDef, type Battle, type TickEvent, type Unit, battleResult, canStep, cooldownLeft, hitTiles, inArena, isFree, isFreeToAct, obstacleAt, startAction, tick, unitAt } from './battle.ts';
import { type Direction, HEX_DIRECTIONS, type Hex, hexAdd } from './hex.ts';

export interface Choice {
  unitId: string;
  action: ActionDef;
  dir?: Direction;
  distance?: number;
}

const DIRECTIONS: Direction[] = [0, 1, 2, 3, 4, 5];

/** Enemies pick what they'll do next, so players see it before choosing. */
export function enemiesDecide(battle: Battle): void {
  for (const unit of battle.units) {
    const choice = unit.team === 'enemy' ? chooseAction(battle, unit) : null;
    if (choice) startAction(battle, unit.id, choice.action, choice.dir);
  }
}

export function startChoices(battle: Battle, choices: Choice[]): void {
  for (const c of choices) startAction(battle, c.unitId, c.action, c.dir, c.distance);
}

export function resolveTurn(battle: Battle, choices: Choice[]): TickEvent[] {
  startChoices(battle, choices);
  const events = tick(battle);
  if (!battleResult(battle)) enemiesDecide(battle);
  return events;
}

/** The tile a choice is aimed at: where a dash lands, or the neighbor it's done towards. Null if it has no direction. */
export function choiceTile(unit: Unit, c: Choice): Hex | null {
  if (c.dir === undefined) return null;
  const d = HEX_DIRECTIONS[c.dir]!;
  const n = c.distance ?? 1;
  return { q: unit.pos.q + d.q * n, r: unit.pos.r + d.r * n };
}

/** Everything the player can do now that isn't pointless (attacks have to hit someone). */
export function legalChoices(battle: Battle, unit: Unit): Choice[] {
  if (!isFreeToAct(unit)) return [];
  const foeOn = (h: Hex) => {
    const u = unitAt(battle, h);
    return !!u && u.team !== unit.team;
  };
  return unit.skills.flatMap((action): Choice[] => {
    const effect = action.effect;
    const base = { unitId: unit.id, action };
    if ((action.cost ?? 0) > unit.momentum || cooldownLeft(battle, unit, action) > 0) return [];
    if (effect?.type === 'brace') return [base];
    if (effect?.type === 'move') return DIRECTIONS.filter((dir) => canStep(battle, unit, dir)).map((dir) => ({ ...base, dir }));
    if (effect?.type === 'hit' && effect.radial) return hitTiles(battle, unit.pos, action, 0).some(foeOn) ? [base] : [];
    if (effect?.type === 'hit') {
      const lands = (dir: Direction) => {
        const next = hexAdd(unit.pos, HEX_DIRECTIONS[dir]!);
        if (!inArena(battle, next)) return false;
        return hitTiles(battle, effect.lungePercent && isFree(battle, next) ? next : unit.pos, action, dir).some(foeOn);
      };
      return DIRECTIONS.filter(lands).map((dir) => ({ ...base, dir }));
    }
    if (effect?.type === 'dash') {
      return DIRECTIONS.flatMap((dir) => {
        const out: Choice[] = [];
        let h = unit.pos;
        for (let distance = 1; distance <= effect.range; distance++) {
          h = hexAdd(h, HEX_DIRECTIONS[dir]!);
          if (!inArena(battle, h) || obstacleAt(battle, h)?.blocksMovement) break;
          if (distance > 1 && isFree(battle, h)) out.push({ ...base, dir, distance });
        }
        return out;
      });
    }
    return [];
  });
}

export interface Outcome {
  /** HP the unit loses to hits, before any healing. */
  hpLost: number;
  healed: number;
  dies: boolean;
  /** Enemies damaged, the damage, and how many of them die. */
  hit: number;
  damage: number;
  kills: number;
  momentum: number;
}

/** What a choice would lead to this turn. Exact (nothing is random), unless another player gets in the way. */
export function preview(battle: Battle, choice: Choice): Outcome {
  const copy = structuredClone(battle);
  const before = copy.units.find((u) => u.id === choice.unitId)!;
  const momentum = before.momentum;
  const out: Outcome = { hpLost: 0, healed: 0, dies: false, hit: 0, damage: 0, kills: 0, momentum: 0 };
  const hurt = new Set<string>();
  for (const e of resolveTurn(copy, [choice])) {
    if (e.type === 'heal' && e.unitId === choice.unitId) out.healed += e.amount;
    if (e.type !== 'hit' && e.type !== 'strike') continue;
    for (const h of e.hits) {
      if (h.unitId === choice.unitId) out.hpLost += h.damage;
      else {
        hurt.add(h.unitId);
        out.damage += h.damage;
        if (h.killed) out.kills++;
      }
    }
  }
  return { ...out, hit: hurt.size, dies: before.hp <= 0, momentum: before.momentum - momentum };
}
