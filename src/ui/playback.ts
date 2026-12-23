// How a turn is shown: one action after another, and one explosion after another. Only timing: the rules are done.

import type { Battle, Obstacle, TickEvent, Unit } from '../logic/battle.ts';
import { type Hex, hexEquals } from '../logic/hex.ts';

/** What's shown at the same time, and how long it stays before the next. */
export interface Beat {
  events: TickEvent[];
  ms: number;
}

/** `knock`: a push's slide; `slam`: the impact after it. */
const MS = { move: 60, miss: 100, hit: 160, knock: 190, slam: 200, boom: 120 };
/** However much happens, one team's part of a turn never takes longer than this. */
export const MAX_MS = { player: 900, enemy: 900 };

export const isBoom = (e: TickEvent) => e.type === 'strike' && (e.kind === 'blast' || e.kind === 'mark');
const isSlam = (e: TickEvent) => e.type === 'strike' && e.kind === 'slam';
export const isShove = (e: TickEvent) => e.type === 'move' && e.actionId === 'push';
/** A beat of its own starts here: a rush or the step after it, or a body vanishing after its flight. */
const isRush = (e: TickEvent) => e.type === 'move' && e.actionId === 'rush';
const isStep = (e: TickEvent) => e.type === 'gone' || isRush(e);

/** Everyone a hit struck flies along with it; what follows keeps its order. */
function together(events: TickEvent[]): { events: TickEvent[]; flights: Set<TickEvent> } {
  const out = [...events];
  const flights = new Set<TickEvent>();
  for (const hit of events) {
    if (hit.type !== 'hit') continue;
    const waiting = new Set(hit.hits.map((h) => h.unitId));
    const mine: TickEvent[] = [];
    for (let i = out.indexOf(hit) + 1; i < out.length && out[i]!.type !== 'hit'; i++) {
      const e = out[i]!;
      if (e.type === 'move' && isShove(e) && waiting.delete(e.unitId)) mine.push(...out.splice(i--, 1));
    }
    out.splice(out.indexOf(hit) + 1, 0, ...mine);
    for (const e of mine) flights.add(e);
  }
  return { events: out, flights };
}

/** Splits each action into beats: the action itself, then each impact and explosion it sets off. */
export function plan(actions: TickEvent[][], maxMs: number): Beat[][] {
  const out = actions.map((action) => {
    const { events, flights } = together(action);
    const beats: Beat[] = [{ events: [], ms: 0 }];
    for (const e of events) {
      let beat = beats.at(-1)!;
      if ((isBoom(e) || isSlam(e) || isStep(e) || (isShove(e) && !flights.has(e)) || (e.type === 'hit' && beat.events.some(isRush))) && beat.events.length > 0) beats.push((beat = { events: [], ms: 0 }));
      beat.events.push(e);
      const knocked = isShove(e) || e.type === 'shove';
      const ms = isBoom(e) ? MS.boom : isSlam(e) ? MS.slam : knocked ? MS.knock : e.type === 'move' ? MS.move : e.type === 'hit' ? (e.hits.length ? MS.hit : MS.miss) : 0;
      beat.ms = Math.max(beat.ms, ms);
    }
    return beats;
  });
  const total = out.flat().reduce((sum, b) => sum + b.ms, 0);
  const scale = Math.min(1, maxMs / total);
  if (total > 0) for (const beat of out.flat()) beat.ms *= scale;
  return out;
}

/** What the board looked like before an action. Units are the real ones, so their animations carry on. */
export interface Before {
  units: Unit[];
  obstacles: Obstacle[];
  hp: Map<string, number>;
  /** Where each stands until the beat that moves it, so pushes play one after another. */
  at: Map<string, Hex>;
  /** Killed but still flying: kept on screen until they're gone. */
  bodies?: Set<string>;
  /** The battle's own list, so units called in mid-turn can be found when their beat plays (D-121). */
  live: Unit[];
}

export const lookBefore = (battle: Battle): Before => ({ units: [...battle.units], obstacles: [...battle.obstacles], hp: new Map(battle.units.map((u) => [u.id, u.hp])), at: new Map(battle.units.map((u) => [u.id, u.pos])), live: battle.units });

/** Takes a beat's damage off `before`, so what the next explosions do isn't shown yet. */
export function advance(before: Before, beat: Beat): void {
  const add = (id: string, hp: number) => before.hp.set(id, Math.max(0, (before.hp.get(id) ?? 0) + hp));
  for (const e of beat.events) {
    if (e.type === 'move' && e.moved) before.at.set(e.unitId, e.to);
    if (e.type === 'heal') add(e.unitId, e.amount);
    if (e.type === 'hit') add(e.unitId, e.healed);
    if (e.type === 'gone') before.units = before.units.filter((u) => u.id !== e.unitId);
    const called = e.type === 'summon' && before.live.find((u) => u.id === e.newId);
    if (called) {
      before.units = [...before.units, called];
      before.hp.set(called.id, called.stats.maxHp);
      before.at.set(called.id, called.pos);
    }
    if (e.type !== 'hit' && e.type !== 'strike') continue;
    for (const h of e.hits) {
      add(h.unitId, -h.damage);
      if (h.killed && !before.bodies?.has(h.unitId)) before.units = before.units.filter((u) => u.id !== h.unitId);
    }
    if (e.type === 'strike' && e.pos) before.obstacles = before.obstacles.filter((o) => !o.blastPercent || !hexEquals(o.pos, e.pos!));
  }
}
