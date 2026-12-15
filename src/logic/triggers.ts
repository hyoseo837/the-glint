// Triggered effects: when something happens to a unit or because of it, something else follows. Builds are made of these.
// Data on the unit. See docs/design/stats.md (Effect system).

import { type Battle, type TickEvent, type Unit, absorb, addCharge, afflict, bump, counter, gainBlock, isSwift, turnToward } from './battle.ts';
import { bleed } from './bleed.ts';
import { planted } from './guard.ts';
import { decoyGone } from './decoy.ts';
import { steal } from './loot.ts';
import { perk, shoveOne, shred } from './push.ts';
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
   * end: its action ends, before enemies act. avoided: a shield or an Evasion Charge stopped a whole hit. bleed: it
   * added a stack of Bleed. attack: an attack of its landed `atLeast` hits. mark: it set off an afterimage mark.
   * sprint: a Sprint hit. bounce: its knife bounced. steal: it took a weapon.
   */
  on: 'execute' | 'blocked' | 'hit' | 'crit' | 'kill' | 'hurt' | 'block' | 'move' | 'turn' | 'slam' | 'pass' | 'shielded' | 'use' | 'burst' | 'end' | 'avoided' | 'bleed' | 'attack' | 'mark' | 'sprint' | 'bounce' | 'steal' | 'clinch' | 'throw' | 'chain' | 'break' | 'vanguard' | 'combo';
  /** Only for these actions (by id). */
  skills?: string[];
  /**
   * Only if this also holds. pastCover: a rock (anything that stops arrows) lies between it and where it happened.
   * back: it was a back attack. melee: the attack was a melee one. first: the first hit of its attack on that enemy.
   * stance: the unit was in its stance when hit. wall: the unit pushed into something was Dazed by it.
   * side: from the side. sharp: a Sharp hit. last: its attack's last hit. low: the enemy was at half HP or less.
   * moved: it moved this turn. thrown: a thrown weapon.
   */
  when?: 'pastCover' | 'back' | 'side' | 'melee' | 'sharp' | 'first' | 'last' | 'low' | 'stance' | 'wall' | 'moved'
    // The Warrior's: about the hit (the enemy was Dazed or recently pushed; Grudge or Bone Breaker went into it; a wall
    // stopped the push; Block stopped all of it), or about the unit.
    | 'dazed' | 'pushed' | 'grudge' | 'broke' | 'solid' | 'whole' | 'planted' | 'still' | 'bloodied' | 'bulwark' | 'bulwarkMelee' | 'holding' | 'farMoved' | 'hitTwo' | 'bothCharge' | 'afterStance';
  /** At most this many times a fight. */
  perFight?: number;
  /** Only the nth hit on that enemy this turn; only the unit's nth hit this turn; only attacks of this many hits. */
  nthOn?: number;
  nthHit?: number;
  atLeast?: number;
  /** Once a turn for each enemy. */
  eachEnemy?: boolean;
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
  | { type: 'momentum' | 'heal' | 'mana'; amount: number }
  /** `per`: the amount, times what was counted this turn (or the Momentum left). */
  | { type: 'block'; amount: number; per?: 'spent' | 'momentum' | 'setoffs' | 'harm' | 'adjacent' | 'defense' | 'maxHp' | 'gold' }
  /** A Shoulder Ram Charge back. */
  | { type: 'ramCharge' }
  /** Bleed on the other unit. */
  | { type: 'bleed'; stacks: number }
  /** The next Evasion Charge comes back a turn sooner. */
  | { type: 'hasten' }
  /** Adjacent enemies' shown attacks turn toward the unit (`evading`: only while it holds an Evasion Charge). */
  | { type: 'taunt'; evading?: boolean }
  /** Takes the other unit's weapon. */
  | { type: 'steal' }
  /** The next Swift skill this turn doesn't use up PP. */
  | { type: 'freeUse' }
  /** Gives back 1 PP of the skill used. */
  | { type: 'pp' }
  /** The first Step of the next turn is Swift. */
  | { type: 'swiftStep' }
  /** Hurts every foe near where it happened. */
  | { type: 'blast'; powerPercent: number; radius: number }
  /** Hurts whoever attacked: a % of Power, or of Defense. */
  | { type: 'strikeBack'; powerPercent?: number; defensePercent?: number }
  /**
   * On foes next to the other unit (it too, with `centre`, which takes no damage): damage, statuses, and Defense lowered
   * for the fight.
   */
  /** `noDefense`: past Defense. `kind`: Tremor's and Shrapnel's own nodes grow theirs. */
  | { type: 'around'; powerPercent: number; statuses?: StatusApplication[]; centre?: boolean; shred?: number; noDefense?: boolean; kind?: 'quake' | 'shrapnel' }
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
  /** Loses a % of its current HP (the `drain` perk): past Block and shields, never the last point. */
  | { type: 'drain' }
  /** Appears behind the other unit and hits it (Phantom Counter). */
  | { type: 'counter'; powerPercent: number }
  /** One step toward a node's mastery (D-125), counted on the battle for the run to collect. */
  | { type: 'progress'; node: string };

export type StrikeKind = 'tremor' | 'echo' | 'blast' | 'mark' | 'strikeBack' | 'slam' | 'turncoat' | 'drain' | 'burst' | 'bleed' | 'overkill';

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
export function strike(battle: Battle, by: Unit, kind: StrikeKind, victims: Unit[], damage: (v: Unit) => number, tiles: Hex[], out: TickEvent[], pos?: Hex, pure = false): void {
  const lit: Hex[] = [];
  const hits = victims.map((v): Struck => {
    if (takeMark(v)) lit.push({ ...v.pos });
    const { damage: dealt, ...soaked } = pure ? lose(v, damage(v)) : absorb(v, damage(v));
    if (v.hp === 0 && !v.decoy) battle.units.splice(battle.units.indexOf(v), 1);
    return { unitId: v.id, pos: { ...v.pos }, damage: dealt, killed: v.hp === 0, ...soaked };
  });
  out.push({ type: 'strike', unitId: by.id, kind, tiles, hits, ...(pos ? { pos: { ...pos } } : {}) });
  for (const [i, h] of hits.entries()) {
    if (!h.killed) continue;
    if (victims[i]!.decoy) decoyGone(battle, victims[i]!, out);
    else fire(battle, by, 'kill', { skill: kind, pos: h.pos }, out);
  }
  setOffMarks(battle, by, lit, out);
}

/** HP straight off: no shield or Block stops it (Bleed). */
function lose(unit: Unit, full: number): { damage: number } {
  const damage = Math.min(unit.hp, full);
  unit.hp -= damage;
  return { damage };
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
  hit?: { back?: boolean; side?: boolean; melee?: boolean; sharp?: boolean; first?: boolean; last?: boolean; low?: boolean; stance?: boolean; wall?: boolean; dazed?: boolean; pushed?: boolean; grudge?: boolean; broke?: boolean; solid?: boolean; whole?: boolean };
  /** How many hits the attack landed. */
  count?: number;
  /** What the hit taken would have done with nothing in its way. */
  raw?: number;
}

function holds(battle: Battle, when: NonNullable<Trigger['when']>, unit: Unit, at: Occasion): boolean {
  const beside = () => battle.units.filter((u) => u.team !== unit.team && hexDistance(u.pos, unit.pos) === 1);
  if (when === 'moved') return !!unit.turn?.moved;
  if (when === 'planted') return planted(battle, unit);
  if (when === 'still') return unit.stepped !== battle.tick;
  if (when === 'bloodied') return (unit.tally?.struckAt ?? -2) >= battle.tick - 1;
  if (when === 'bulwark') return !!unit.tally?.armed;
  if (when === 'bulwarkMelee') return !!unit.tally?.armed && !!at.hit?.melee;
  if (when === 'holding') return beside().some((u) => u.statuses.some((s) => s.id === 'rooted'));
  if (when === 'farMoved') return (unit.turn?.moved ?? 0) >= 3;
  if (when === 'hitTwo') return Object.keys(unit.turn ?? {}).filter((k) => k.startsWith('hit:')).length >= 2;
  if (when === 'bothCharge') return !!unit.turn?.ramHit && !!unit.turn?.slamHit;
  if (when === 'afterStance') return unit.tally?.stanceAt === battle.tick - 1;
  if (when !== 'pastCover') return !!at.hit?.[when];
  const between = hexLine(unit.pos, at.pos).slice(1, -1);
  return battle.obstacles.some((o) => o.blocksProjectiles && between.some((h) => hexEquals(h, o.pos)));
}

/** Whether a trigger goes off now; counts what its limits need. `key`: which of the unit's triggers it is. */
function ready(battle: Battle, unit: Unit, t: Trigger, key: string, at: Occasion): boolean {
  if (t.when && !holds(battle, t.when, unit, at)) return false;
  if (t.nth && unit.used?.[at.skill ?? ''] !== t.nth) return false;
  if (t.nthOn && unit.turn?.[`hit:${at.other?.id}`] !== t.nthOn) return false;
  if (t.nthHit && unit.turn?.hits !== t.nthHit) return false;
  if (t.atLeast && (at.count ?? 0) < t.atLeast) return false;
  if (t.eachEnemy) {
    if (unit.turn?.[`${key}:${at.other?.id}`]) return false;
    bump(unit, 'turn', `${key}:${at.other?.id}`);
  }
  if (t.hpBelow && unit.hp * 100 > unit.stats.maxHp * t.hpBelow) return false;
  if (t.cooldown && (unit.cooldowns[key] ?? 0) > battle.tick) return false;
  if (t.every && bump(unit, 'tally', key) % t.every) return false;
  if (t.perFight) {
    if ((unit.tally?.[key] ?? 0) >= t.perFight) return false;
    bump(unit, 'tally', key);
  }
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
        const flat = e.defensePercent ? Math.round((unit.stats.defense * e.defensePercent * (100 + perk(unit, 'thornsPlus'))) / 10000) : 0;
        const damage = (v: Unit) => (e.defensePercent ? flat : hitDamage(e.powerPercent!, unit.stats, v.stats, false));
        if (at.other && at.other.hp > 0 && (!e.defensePercent || flat > 0)) strike(battle, unit, 'strikeBack', [at.other], damage, [], out);
      } else if (e.type === 'around') {
        const centre = at.other?.pos ?? at.pos;
        const quake = e.kind === 'quake';
        const shrapnel = e.kind === 'shrapnel';
        const foes = battle.units.filter((u) => u.team !== unit.team && u !== at.other);
        // Earth's Roar: the 3 nearest within 2, not the ones next to it.
        const next = quake && perk(unit, 'roar') ? foes.filter((u) => hexDistance(u.pos, centre) <= 2).sort((a, b) => hexDistance(a.pos, centre) - hexDistance(b.pos, centre)).slice(0, 3) : foes.filter((u) => hexDistance(u.pos, centre) === 1);
        const all = e.centre && at.other && at.other.hp > 0 ? [at.other, ...next] : next;
        const less = (e.shred ?? 0) + (quake && perk(unit, 'tremorPlus') ? 10 : 0) + (shrapnel ? perk(unit, 'shrapnelShred') : 0);
        for (const u of all) if (less) shred(u, less);
        const percent = e.powerPercent + (quake ? perk(unit, 'tremorPlus') : shrapnel ? perk(unit, 'shrapnelPlus') : 0);
        const targets = e.centre ? all : next;
        if (e.powerPercent && targets.length) strike(battle, unit, 'tremor', targets, (v) => hitDamage(percent, unit.stats, e.noDefense ? { ...v.stats, defense: 0 } : v.stats, false), battle.tiles.filter((h) => hexDistance(h, centre) === 1), out);
        const extra: StatusApplication[] = [
          ...((quake && perk(unit, 'tremorChill')) || (shrapnel && perk(unit, 'shrapnelStun')) ? [{ id: 'chilled' as const, ticks: 1 }] : []),
          ...(shrapnel && perk(unit, 'shrapnelPlus') ? [{ id: 'vulnerable' as const, ticks: 999 }] : []),
        ];
        for (const u of all) if (u.hp > 0 && (e.statuses || extra.length)) afflict(battle, u, [...(e.statuses ?? []), ...extra]);
        if (quake && next.length >= 2 && perk(unit, 'tremorGain') && !unit.turn?.tremor) unit.momentum = Math.min(MAX_MOMENTUM, unit.momentum + bump(unit, 'turn', 'tremor'));
      } else if (e.type === 'ramCharge') {
        const ram = unit.skills.find((a) => a.id === 'shoulder ram');
        if (ram?.charges) addCharge(unit, ram, 1);
      } else if (e.type === 'refund') {
        const action = unit.skills.find((a) => a.id === at.skill);
        const key = `storm:${at.other?.id}`;
        if (action?.charges && !unit.turn?.[key]) {
          bump(unit, 'turn', key);
          addCharge(unit, action, 1);
        }
      } else if (e.type === 'stride') {
        if (at.other && at.other.hp > 0) unit.stride = at.other.id;
        delete unit.tally?.strode;
      } else if (e.type === 'push') {
        if (at.other && at.other.hp > 0 && !at.other.perks?.knockbackResist) shoveOne(battle, unit, at.other, hexToward(unit.pos, at.other.pos), out);
      } else if (e.type === 'echo') {
        const amount = (at.raw ?? 0) * (unit.hp * 2 <= unit.stats.maxHp ? 2 : 1);
        const radius = 1 + (unit.perks?.echoRadius ?? 0);
        const near = (h: Hex) => hexDistance(h, unit.pos) <= radius;
        const foes = battle.units.filter((u) => u.team !== unit.team && near(u.pos));
        if (amount > 0 && foes.length) {
          const from = out.length;
          strike(battle, unit, 'echo', foes, () => amount, battle.tiles.filter(near), out);
          // At half HP or less it heals a share of what it dealt, once a turn.
          const echo = out[from];
          const dealt = echo?.type === 'strike' ? echo.hits.reduce((n, h) => n + h.damage, 0) : 0;
          const back = Math.min(unit.stats.maxHp - unit.hp, Math.floor((dealt * perk(unit, 'echoHeal')) / 100));
          if (unit.hp * 2 <= unit.stats.maxHp && back > 0 && !unit.turn?.echoed) {
            bump(unit, 'turn', 'echoed');
            unit.hp += back;
            out.push({ type: 'heal', unitId: unit.id, pos: { ...unit.pos }, amount: back });
          }
        }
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
        const damage = Math.min(Math.floor((unit.hp * (unit.perks?.drain ?? 0)) / 100), unit.hp - 1);
        if (damage <= 0 || !battle.units.some((u) => u.team !== unit.team)) continue;
        unit.hp -= damage;
        out.push({ type: 'strike', unitId: unit.id, kind: 'drain', tiles: [], hits: [{ unitId: unit.id, pos: { ...unit.pos }, damage, killed: false }] });
        // It happens as the next turn starts: what goes by it looks at that turn.
        Object.assign((unit.tally ??= {}), { harm: damage, harmAt: battle.tick + 1 });
        if (unit.perks?.sublimation) {
          unit.momentum = Math.min(MAX_MOMENTUM, unit.momentum + 1);
          gainBlock(unit, 5, out);
        }
      } else if (e.type === 'bleed') {
        if (at.other) bleed(battle, unit, at.other, e.stacks, out);
      } else if (e.type === 'hasten') {
        if (unit.evadeDue) unit.evadeDue--;
      } else if (e.type === 'taunt') {
        if (!e.evading || unit.evade) for (const u of battle.units) if (u.team !== unit.team && hexDistance(u.pos, unit.pos) === 1 && u.current?.action.effect?.type === 'hit' && u.current.elapsed <= u.current.action.windup) turnToward(battle, u, hexToward(u.pos, unit.pos));
      } else if (e.type === 'steal') {
        if (at.other && steal(battle, unit, at.other)) fire(battle, unit, 'steal', { pos: at.other.pos, other: at.other }, out);
      } else if (e.type === 'freeUse') (unit.turn ??= {}).freeUse = 1;
      else if (e.type === 'pp') bump(unit, 'turn', `pp:${at.skill}`);
      else if (e.type === 'swiftStep') (unit.tally ??= {}).swiftStep = battle.tick + 1;
      else if (e.type === 'counter') {
        if (at.other && at.other.hp > 0) counter(battle, unit, at.other, e.powerPercent, out);
      } else if (e.type === 'progress') (battle.progress ??= {})[e.node] = (battle.progress[e.node] ?? 0) + 1;
      else if (e.type === 'block') {
        const count = e.per === 'momentum' ? unit.momentum
          : e.per === 'harm' ? (unit.tally?.harmAt === battle.tick ? unit.tally.harm! : 0)
          : e.per === 'adjacent' ? battle.units.filter((u) => u.team !== unit.team && hexDistance(u.pos, unit.pos) === 1).length
          : e.per === 'defense' ? Math.floor(unit.stats.defense / 10)
          : e.per === 'maxHp' ? unit.stats.maxHp
          : e.per === 'gold' ? Math.min(6, Math.floor((unit.gold ?? 0) / 50))
          : e.per ? (unit.turn?.[e.per] ?? 0) : 1;
        if (Math.round(e.amount * count) > 0) gainBlock(unit, Math.round(e.amount * count), out);
      }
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
