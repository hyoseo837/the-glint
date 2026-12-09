// Triggered effects: when something happens to a unit or because of it, something else follows. Builds are made of these.
// Data on the unit. See docs/design/stats.md (Effect system).

import type { Battle, TickEvent, Unit } from './battle.ts';
import { type Hex, hexDistance } from './hex.ts';
import { hitDamage } from './stats.ts';

export const MAX_MOMENTUM = 6;

export interface Trigger {
  /** hit: per unit its attack hits. kill: per unit it kills, however. hurt: per hit it takes and survives. brace: it braces. */
  on: 'hit' | 'kill' | 'hurt' | 'brace';
  /** Only for these actions (by id). */
  skills?: string[];
  do: TriggerEffect[];
}

export type TriggerEffect =
  | { type: 'momentum' | 'heal'; amount: number }
  /** Hurts every foe near where it happened. */
  | { type: 'blast'; powerPercent: number; radius: number }
  /** Hurts whoever attacked. */
  | { type: 'strikeBack'; powerPercent: number };

export type StrikeKind = 'blast' | 'strikeBack' | 'slam' | 'turncoat';

export interface Struck {
  unitId: string;
  pos: Hex;
  damage: number;
  killed: boolean;
}

/**
 * Damage from something other than a hit. It never fires `hit`, but its kills fire `kill`, so a chain
 * ends when there's nobody left to kill.
 */
export function strike(battle: Battle, by: Unit, kind: StrikeKind, victims: Unit[], damage: (v: Unit) => number, tiles: Hex[], out: TickEvent[]): void {
  const hits = victims.map((v): Struck => {
    const dealt = Math.min(v.hp, damage(v));
    v.hp -= dealt;
    if (v.hp === 0) battle.units.splice(battle.units.indexOf(v), 1);
    return { unitId: v.id, pos: { ...v.pos }, damage: dealt, killed: v.hp === 0 };
  });
  out.push({ type: 'strike', unitId: by.id, kind, tiles, hits });
  for (const h of hits) if (h.killed) fire(battle, by, 'kill', { pos: h.pos }, out);
}

/** Fires the unit's triggers for `on`. `pos` is where it happened; `other` is who did it. */
export function fire(battle: Battle, unit: Unit, on: Trigger['on'], at: { skill?: string; pos: Hex; other?: Unit }, out: TickEvent[]): void {
  for (const t of unit.triggers) {
    if (unit.hp <= 0 || t.on !== on || (t.skills && !t.skills.includes(at.skill ?? ''))) continue;
    for (const e of t.do) {
      if (e.type === 'blast' || e.type === 'strikeBack') {
        const near = (h: Hex) => e.type === 'blast' && hexDistance(h, at.pos) <= e.radius;
        const victims = battle.units.filter((u) => (e.type === 'blast' ? u.team !== unit.team && near(u.pos) : u === at.other));
        if (victims.length) strike(battle, unit, e.type, victims, (v) => hitDamage(e.powerPercent, unit.stats, v.stats, false), battle.tiles.filter(near), out);
      } else if (e.type === 'momentum') unit.momentum = Math.min(MAX_MOMENTUM, unit.momentum + e.amount);
      else {
        const amount = Math.min(e.amount, unit.stats.maxHp - unit.hp);
        unit.hp += amount;
        if (amount > 0) out.push({ type: 'heal', unitId: unit.id, pos: { ...unit.pos }, amount });
      }
    }
  }
}
