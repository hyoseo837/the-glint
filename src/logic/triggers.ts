// Triggered effects: when something happens to a unit or because of it, something else follows. Builds are made of these.
// Data on the unit. See docs/design/stats.md (Effect system).

import { type Battle, type TickEvent, type Unit, absorb, addCharge, afflict, bump, counter, gainBlock, nudge } from './battle.ts';
import { type Hex, hexDistance, hexEquals, hexLine, hexToward } from './hex.ts';
import { hitDamage } from './stats.ts';
import type { StatusApplication } from './statuses.ts';

export const MAX_MOMENTUM = 6;
/** Damage of a mark going off, as a % of Power. */
const MARK_PERCENT = 200;
const MAX_MINES = 2;

export interface Trigger {
  /**
   * hit: per unit its attack hits. crit: per unit its attack crits. kill: per unit it kills, however. hurt: per hit it takes and survives. block: it
   * uses a skill that gives Block (Brace). move: it leaves a tile. turn: every turn. slam: a unit it knocked back hits
   * something (D-125). pass: it ends its turn without having done anything. shielded: its shield stopped a hit.
   * use: it uses a skill. burst: it burst an enemy (Burst Vein). blocked: its Block or a shield stopped some of a melee hit.
   */
  on: 'execute' | 'blocked' | 'hit' | 'crit' | 'kill' | 'hurt' | 'block' | 'move' | 'turn' | 'slam' | 'pass' | 'shielded' | 'use' | 'burst';
  /** Only for these actions (by id). */
  skills?: string[];
  /**
   * Only if this also holds. pastCover: a rock (anything that stops arrows) lies between it and where it happened.
   * back: it was a back attack. melee: the attack was a melee one. first: the first hit of its attack on that enemy.
   * stance: the unit was in its stance when hit. wall: the unit pushed into something was Dazed by it.
   */
  when?: 'pastCover' | 'back' | 'melee' | 'first' | 'stance' | 'wall';
  /** Only on the skill's nth use this turn. */
  nth?: number;
  /** Only at this % of Max HP or less. */
  hpBelow?: number;
  /** Only every nth time. */
  every?: number;
  /** At most this many times a turn. */
  perTurn?: number;
  /** Turns it rests after firing. */
  cooldown?: number;
  do: TriggerEffect[];
}

export type TriggerEffect =
  | { type: 'momentum' | 'heal' | 'mana' | 'block'; amount: number }
  /** Hurts every foe near where it happened. */
  | { type: 'blast'; powerPercent: number; radius: number }
  /** Hurts whoever attacked: a % of Power, or of Defense. */
  | { type: 'strikeBack'; powerPercent?: number; defensePercent?: number }
  /**
   * On foes next to the other unit (it too, with `centre`, which takes no damage): damage, statuses, and Defense lowered
   * for the fight.
   */
  | { type: 'around'; powerPercent: number; statuses?: StatusApplication[]; centre?: boolean; shred?: number }
  /** Gives back the charge of the skill used, once per enemy per turn (Unstoppable). */
  | { type: 'refund' }
  /** Relentless Stride now goes for the other unit. */
  | { type: 'stride' }
  /** Pushes the other unit 1 tile away. */
  | { type: 'push' }
  /** The hit taken, again, as damage to every foe next to the unit; double at half HP or less (Echoing Body). */
  | { type: 'echo' }
  /** Heals this % of the HP lost this turn. */
  | { type: 'recover'; percent: number }
  /** Leaves a mine where it happened. */
  | { type: 'mine'; powerPercent: number }
  /** Its damage grows by `percent` (as rage), up to `max` (D-119). */
  | { type: 'grow'; percent: number; max: number }
  /** Puts a status on the other unit (the one hit). */
  | { type: 'status'; status: StatusApplication }
  /** Shields up to `amount` (never stacks past it). */
  | { type: 'shield'; amount: number }
  /** Loses this % of its current HP: past Block and shields, never the last point. */
  | { type: 'drain'; percent: number }
  /** Appears behind the other unit and hits it (Phantom Counter). */
  | { type: 'counter'; powerPercent: number }
  /** One step toward a node's mastery (D-125), counted on the battle for the run to collect. */
  | { type: 'progress'; node: string };

export type StrikeKind = 'tremor' | 'echo' | 'blast' | 'mark' | 'strikeBack' | 'slam' | 'turncoat' | 'drain' | 'burst';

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
  for (const h of hits) if (h.killed) fire(battle, by, 'kill', { skill: kind, pos: h.pos }, out);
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

/** What happened: where, with which skill, the other unit in it, and what the hit was like. */
export interface Occasion {
  skill?: string;
  pos: Hex;
  other?: Unit;
  hit?: { back?: boolean; melee?: boolean; first?: boolean; stance?: boolean; wall?: boolean };
  /** What the hit taken would have done with nothing in its way. */
  raw?: number;
}

function holds(battle: Battle, when: NonNullable<Trigger['when']>, unit: Unit, at: Occasion): boolean {
  if (when !== 'pastCover') return !!at.hit?.[when];
  const between = hexLine(unit.pos, at.pos).slice(1, -1);
  return battle.obstacles.some((o) => o.blocksProjectiles && between.some((h) => hexEquals(h, o.pos)));
}

/** Whether a trigger goes off now; counts what its limits need. `key`: which of the unit's triggers it is. */
function ready(battle: Battle, unit: Unit, t: Trigger, key: string, at: Occasion): boolean {
  if (t.when && !holds(battle, t.when, unit, at)) return false;
  if (t.nth && unit.used?.[at.skill ?? ''] !== t.nth) return false;
  if (t.hpBelow && unit.hp * 100 > unit.stats.maxHp * t.hpBelow) return false;
  if (t.cooldown && (unit.cooldowns[key] ?? 0) > battle.tick) return false;
  if (t.every && bump(unit, 'tally', key) % t.every) return false;
  if (t.perTurn) {
    if ((unit.turn?.[key] ?? 0) >= t.perTurn) return false;
    bump(unit, 'turn', key);
  }
  if (t.cooldown) unit.cooldowns[key] = battle.tick + 1 + t.cooldown;
  return true;
}

/** Fires the unit's triggers for `on`. */
export function fire(battle: Battle, unit: Unit, on: Trigger['on'], at: Occasion, out: TickEvent[]): void {
  for (const [i, t] of unit.triggers.entries()) {
    if (unit.hp <= 0 || t.on !== on || (t.skills && !t.skills.includes(at.skill ?? '')) || !ready(battle, unit, t, `trigger ${i}`, at)) continue;
    for (const e of t.do) {
      if (e.type === 'blast') blast(battle, unit, 'blast', at.pos, e.powerPercent, e.radius, out);
      else if (e.type === 'strikeBack') {
        const flat = e.defensePercent ? Math.round((unit.stats.defense * e.defensePercent) / 100) : 0;
        const damage = (v: Unit) => (e.defensePercent ? flat : hitDamage(e.powerPercent!, unit.stats, v.stats, false));
        if (at.other && at.other.hp > 0 && (!e.defensePercent || flat > 0)) strike(battle, unit, 'strikeBack', [at.other], damage, [], out);
      } else if (e.type === 'around') {
        const centre = at.other?.pos ?? at.pos;
        const next = battle.units.filter((u) => u.team !== unit.team && u !== at.other && hexDistance(u.pos, centre) === 1);
        const all = e.centre && at.other && at.other.hp > 0 ? [at.other, ...next] : next;
        for (const u of all) if (e.shred) u.stats.defense = Math.max(0, u.stats.defense - e.shred);
        if (e.powerPercent && next.length) strike(battle, unit, 'tremor', next, (v) => hitDamage(e.powerPercent, unit.stats, v.stats, false), battle.tiles.filter((h) => hexDistance(h, centre) === 1), out);
        for (const u of all) if (u.hp > 0 && e.statuses) afflict(battle, u, e.statuses);
      } else if (e.type === 'refund') {
        const action = unit.skills.find((a) => a.id === at.skill);
        const key = `storm:${at.other?.id}`;
        if (action?.charges && !unit.turn?.[key]) {
          bump(unit, 'turn', key);
          addCharge(unit, action, 1);
        }
      } else if (e.type === 'stride') {
        if (at.other && at.other.hp > 0) unit.stride = at.other.id;
      } else if (e.type === 'push') {
        if (at.other && at.other.hp > 0) nudge(battle, at.other, hexToward(unit.pos, at.other.pos), out);
      } else if (e.type === 'echo') {
        const amount = (at.raw ?? 0) * (unit.hp * 2 <= unit.stats.maxHp ? 2 : 1);
        const radius = 1 + (unit.perks?.echoRadius ?? 0);
        const near = (h: Hex) => hexDistance(h, unit.pos) <= radius;
        const foes = battle.units.filter((u) => u.team !== unit.team && near(u.pos));
        if (amount > 0 && foes.length) strike(battle, unit, 'echo', foes, () => amount, battle.tiles.filter(near), out);
      } else if (e.type === 'mine') {
        if (battle.obstacles.some((o) => hexDistance(o.pos, at.pos) === 0)) continue;
        const mines = battle.obstacles.filter((o) => o.kind === 'mine');
        if (mines.length >= MAX_MINES) battle.obstacles.splice(battle.obstacles.indexOf(mines[0]!), 1);
        battle.obstacles.push({ kind: 'mine', pos: { ...at.pos }, blocksMovement: false, blocksProjectiles: false, blastPercent: e.powerPercent });
      } else if (e.type === 'grow') {
        let rage = unit.statuses.find((s) => s.id === 'rage');
        if (!rage) unit.statuses.push((rage = { id: 'rage', ticks: 999, potency: 0, appliedTick: battle.tick }));
        rage.potency = Math.min(e.max, rage.potency + e.percent);
      } else if (e.type === 'status') {
        if (at.other && at.other.hp > 0) afflict(battle, at.other, [e.status]);
      } else if (e.type === 'shield') unit.shield = Math.max(unit.shield ?? 0, e.amount);
      else if (e.type === 'drain') {
        const damage = Math.min(Math.floor((unit.hp * e.percent) / 100), unit.hp - 1);
        if (damage <= 0 || !battle.units.some((u) => u.team !== unit.team)) continue;
        unit.hp -= damage;
        out.push({ type: 'strike', unitId: unit.id, kind: 'drain', tiles: [], hits: [{ unitId: unit.id, pos: { ...unit.pos }, damage, killed: false }] });
      } else if (e.type === 'counter') {
        if (at.other && at.other.hp > 0) counter(battle, unit, at.other, e.powerPercent, out);
      } else if (e.type === 'progress') (battle.progress ??= {})[e.node] = (battle.progress[e.node] ?? 0) + 1;
      else if (e.type === 'block') gainBlock(unit, e.amount, out);
      else if (e.type === 'mana') unit.mana = Math.min(unit.stats.maxMana, unit.mana + e.amount);
      else if (e.type === 'momentum') unit.momentum = Math.min(MAX_MOMENTUM, unit.momentum + e.amount);
      else {
        const heals = e.type === 'recover' ? Math.floor(((unit.turn?.lost ?? 0) * e.percent) / 100) : e.amount;
        const amount = Math.min(heals, unit.stats.maxHp - unit.hp);
        unit.hp += amount;
        if (amount > 0) out.push({ type: 'heal', unitId: unit.id, pos: { ...unit.pos }, amount });
      }
    }
  }
}
