// Triggered effects: when something happens to a unit or because of it, something else follows. Builds are made of these.
// Data on the unit. See docs/design/stats.md (Effect system).

import { type Battle, type TickEvent, type Unit, absorb, gainBlock } from './battle.ts';
import { type Hex, hexDistance, hexEquals, hexLine } from './hex.ts';
import { hitDamage } from './stats.ts';

export const MAX_MOMENTUM = 6;
/** Damage of a mark going off, as a % of Power. */
const MARK_PERCENT = 200;
const MAX_MINES = 2;

export interface Trigger {
  /**
   * hit: per unit its attack hits. crit: per unit its attack crits. kill: per unit it kills, however. hurt: per hit it takes and survives. block: it
   * uses a skill that gives Block (Brace). move: it leaves a tile. turn: every turn. slam: a unit it knocked back hits
   * something (D-125). pass: it ends its turn without having done anything.
   */
  on: 'hit' | 'crit' | 'kill' | 'hurt' | 'block' | 'move' | 'turn' | 'slam' | 'pass';
  /** Only for these actions (by id). */
  skills?: string[];
  /** Only if this also holds. pastCover: a rock (anything that stops arrows) lies between it and where it happened. */
  when?: 'pastCover';
  do: TriggerEffect[];
}

export type TriggerEffect =
  | { type: 'momentum' | 'heal' | 'mana' | 'block'; amount: number }
  /** Hurts every foe near where it happened. */
  | { type: 'blast'; powerPercent: number; radius: number }
  /** Hurts whoever attacked. */
  | { type: 'strikeBack'; powerPercent: number }
  /** Leaves a mine where it happened. */
  | { type: 'mine'; powerPercent: number }
  /** Its damage grows by `percent` (as rage), up to `max` (D-119). */
  | { type: 'grow'; percent: number; max: number }
  /** One step toward a node's mastery (D-125), counted on the battle for the run to collect. */
  | { type: 'progress'; node: string };

export type StrikeKind = 'blast' | 'mark' | 'strikeBack' | 'slam' | 'turncoat';

export interface Struck {
  unitId: string;
  pos: Hex;
  damage: number;
  killed: boolean;
  /** A shield pip took it. */
  blocked?: boolean;
  /** Damage Block soaked; `damage` is only what reached HP (D-157). */
  absorbed?: number;
}

/**
 * Damage from something other than a hit. It never fires `hit`, but its kills fire `kill`, so a chain
 * ends when there's nobody left to kill.
 */
export function strike(battle: Battle, by: Unit, kind: StrikeKind, victims: Unit[], damage: (v: Unit) => number, tiles: Hex[], out: TickEvent[], pos?: Hex): void {
  const lit: Hex[] = [];
  const hits = victims.map((v): Struck => {
    if (takeMark(v)) lit.push({ ...v.pos });
    const { damage: dealt, ...soaked } = absorb(v, damage(v));
    if (v.hp === 0) battle.units.splice(battle.units.indexOf(v), 1);
    return { unitId: v.id, pos: { ...v.pos }, damage: dealt, killed: v.hp === 0, ...soaked };
  });
  out.push({ type: 'strike', unitId: by.id, kind, tiles, hits, ...(pos ? { pos: { ...pos } } : {}) });
  for (const h of hits) if (h.killed) fire(battle, by, 'kill', { pos: h.pos }, out);
  setOffMarks(battle, by, lit, out);
}

/**
 * An explosion: hurts every foe of `by` within `radius` (everyone, `everyone` being a keg's), and sets off kegs and
 * mines there. Each thing explodes once, so it ends.
 */
export function blast(battle: Battle, by: Unit, kind: StrikeKind, pos: Hex, powerPercent: number, radius: number, out: TickEvent[], everyone = false): void {
  const near = (h: Hex) => hexDistance(h, pos) <= radius;
  const at = out.length;
  strike(battle, by, kind, battle.units.filter((u) => (everyone || u.team !== by.team) && near(u.pos)), (v) => hitDamage(powerPercent, by.stats, v.stats, false), battle.tiles.filter(near), out, pos);
  const e = out[at];
  if (everyone && e?.type === 'strike') e.everyone = true;
  for (const o of battle.obstacles.filter((o) => near(o.pos))) explodeAt(battle, by, o.pos, out);
}

/** Sets off the keg or mine on this tile, if there is one (`kegsOnly`: it has to be something that blocks the way). */
export function explodeAt(battle: Battle, by: Unit, pos: Hex, out: TickEvent[], kegsOnly = false): boolean {
  const o = battle.obstacles.find((x) => x.blastPercent && hexDistance(x.pos, pos) === 0 && (!kegsOnly || x.blocksMovement));
  if (!o) return false;
  battle.obstacles.splice(battle.obstacles.indexOf(o), 1);
  blast(battle, by, 'blast', o.pos, o.blastPercent!, 1, out, o.hurtsAll);
  return true;
}

/** Removes the unit's mark. True if it had one. */
export function takeMark(unit: Unit): boolean {
  const i = unit.statuses.findIndex((s) => s.id === 'marked');
  if (i >= 0) unit.statuses.splice(i, 1);
  return i >= 0;
}

/** Marks going off where they were. */
export function setOffMarks(battle: Battle, by: Unit, at: Hex[], out: TickEvent[]): void {
  for (const pos of at) blast(battle, by, 'mark', pos, MARK_PERCENT, 1, out);
}

/** Fires the unit's triggers for `on`. `pos` is where it happened; `other` is who did it. */
function holds(battle: Battle, when: NonNullable<Trigger['when']>, unit: Unit, pos: Hex): boolean {
  // pastCover: the only condition so far.
  const between = hexLine(unit.pos, pos).slice(1, -1);
  return when === 'pastCover' && battle.obstacles.some((o) => o.blocksProjectiles && between.some((h) => hexEquals(h, o.pos)));
}

export function fire(battle: Battle, unit: Unit, on: Trigger['on'], at: { skill?: string; pos: Hex; other?: Unit }, out: TickEvent[]): void {
  for (const t of unit.triggers) {
    if (unit.hp <= 0 || t.on !== on || (t.skills && !t.skills.includes(at.skill ?? '')) || (t.when && !holds(battle, t.when, unit, at.pos))) continue;
    for (const e of t.do) {
      if (e.type === 'blast') blast(battle, unit, 'blast', at.pos, e.powerPercent, e.radius, out);
      else if (e.type === 'strikeBack') {
        if (at.other && at.other.hp > 0) strike(battle, unit, 'strikeBack', [at.other], (v) => hitDamage(e.powerPercent, unit.stats, v.stats, false), [], out);
      } else if (e.type === 'mine') {
        if (battle.obstacles.some((o) => hexDistance(o.pos, at.pos) === 0)) continue;
        const mines = battle.obstacles.filter((o) => o.kind === 'mine');
        if (mines.length >= MAX_MINES) battle.obstacles.splice(battle.obstacles.indexOf(mines[0]!), 1);
        battle.obstacles.push({ kind: 'mine', pos: { ...at.pos }, blocksMovement: false, blocksProjectiles: false, blastPercent: e.powerPercent });
      } else if (e.type === 'grow') {
        let rage = unit.statuses.find((s) => s.id === 'rage');
        if (!rage) unit.statuses.push((rage = { id: 'rage', ticks: 999, potency: 0, appliedTick: battle.tick }));
        rage.potency = Math.min(e.max, rage.potency + e.percent);
      } else if (e.type === 'progress') (battle.progress ??= {})[e.node] = (battle.progress[e.node] ?? 0) + 1;
      else if (e.type === 'block') gainBlock(unit, e.amount, out);
      else if (e.type === 'mana') unit.mana = Math.min(unit.stats.maxMana, unit.mana + e.amount);
      else if (e.type === 'momentum') unit.momentum = Math.min(MAX_MOMENTUM, unit.momentum + e.amount);
      else {
        const amount = Math.min(e.amount, unit.stats.maxHp - unit.hp);
        unit.hp += amount;
        if (amount > 0) out.push({ type: 'heal', unitId: unit.id, pos: { ...unit.pos }, amount });
      }
    }
  }
}
