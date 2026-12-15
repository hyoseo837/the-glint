// Battle state and the shared tick clock. Plain data, no rendering.

import { type Direction, type Hex, HEX_DIRECTIONS, hexAdd, hexDistance, hexEquals, hexLine, hexNeighbors, hexRotate, hexToward } from './hex.ts';
import { type Keyword, interrupts } from './keywords.ts';
import { BASE_STATS, type Stats, healing, hitDamage, reduceByPercent } from './stats.ts';
import {
  STATUS_RULES,
  type Status,
  type StatusApplication,
  type StatusId,
  applyStatus,
  dealtPercent,
  hasRule,
} from './statuses.ts';
import { MAX_MOMENTUM, type StrikeKind, type Struck, type Trigger, explodeAt, fire, setOffMarks, strike, takeMark } from './triggers.ts';

export type Team = 'player' | 'enemy';
export type Phase = 'windup' | 'active' | 'recovery';

/** What an action does on its first active tick. */
export type Effect =
  | { type: 'move' } // step one tile in the action's direction
  /** Moves 2 to `range` tiles in a straight line, hitting every enemy passed (nobody at 0 damage). Rocks stop it, units don't. */
  | {
      type: 'dash';
      range: number;
      powerPercent: number;
      /** Stopping behind a passed enemy makes it Vulnerable. */
      behind?: boolean;
      /** A crit or kill on the way gives back the Momentum and a PP, once per enemy per turn (Endless Shadow). */
      refund?: boolean;
      /** Lowers each passed enemy's Defense by this, for the fight. */
      shred?: number;
    }
  /** Hits the first foe in a straight line. How its modifiers combine: see `lineAttack` below. */
  | {
      type: 'line';
      powerPercent: number;
      range: number;
      /** Passes through everyone in the line (only along one of the six straight lines). */
      pierce?: boolean;
      /** Can be aimed at any tile within `range`, not only along the six straight lines (D-112). */
      anywhere?: boolean;
      /** Goes straight to any foe within `range`: nothing on the way stops it (a spell, not a projectile). */
      seeks?: boolean;
      /** Hits this many times (1 if missing). */
      hits?: number;
      /** After the last hit, which keeps Vulnerable: one more hit at this % for every hit landed this turn (Blood Storm). */
      storm?: number;
      /** Those extra hits are Internal. */
      stormInternal?: boolean;
      /** From behind or on a Vulnerable enemy: spends no PP (once per enemy per turn) and bounces (Shadow Needle). */
      needle?: boolean;
      /** Each foe hit bursts: this % of Power to every other foe next to it. */
      burstPercent?: number;
      /** Statuses on each foe hit directly. They go on after the bursts. */
      statuses?: StatusApplication[];
      /** As on a 'hit': pushes each foe along the line, with what happens when something stops it. */
      knockback?: number;
      collide?: number;
      wallStatuses?: StatusApplication[];
    }
  /**
   * Gives Block (D-157): `powerPercent` of the user's Power to each of its own team standing on the pattern's tiles (offsets
   * from the user, rotated to the action's direction; [0,0] is the user itself). Tile-locked, like a hit's.
   */
  /** `stance`: the user also takes this % less damage and can't be pushed until the turn ends (Grip Stance). */
  | { type: 'block'; powerPercent: number; pattern: Hex[]; stance?: number }
  /**
   * After a boulder hit (Bull Charge): push that enemy 1 tile along the throw and move in next to it, up to `range` tiles.
   */
  | { type: 'charge'; range: number }
  /** Calls a new unit onto a free tile next to the user, fixed when it starts; at most `max` of its own alive (D-121). */
  | { type: 'summon'; unit: Omit<UnitSpec, 'id' | 'pos' | 'team'>; max: number }
  | {
      type: 'hit';
      /** Damage as a % of the user's Power (200 = twice Power). See stats.ts hitDamage. */
      powerPercent: number;
      /** Tiles hit, as offsets from the attacker facing direction 0 (right); rotated to the action's direction. */
      pattern: Hex[];
      /** Statuses put on each unit hit (that survives). */
      statuses?: StatusApplication[];
      /** Pushes each unit hit this many tiles along the hit's direction; stops at anything in the way. */
      knockback?: number;
      /** Travels in straight lines from the attacker: tiles behind a projectile-blocking obstacle are safe. */
      projectile?: boolean;
      /** Knockback stopped by something deals this % of Power, to the unit pushed and to a teammate it was pushed into. */
      collide?: number;
      /** Put on a unit knocked into a rock, a keg or the edge of the board (not into another unit). */
      wallStatuses?: StatusApplication[];
      /** A unit knocked back by this also hits its own team with the attack it lands this tick, for double. */
      turncoat?: boolean;
      /** Spreads out from the attacker, so back attacks go by where each victim stands. */
      radial?: boolean;
      // The rest is set by the engine, for attacks made of several hits or made outside the attacker's own action.
      /** The first and the last hit of its attack on a target (both, if missing). */
      first?: boolean;
      last?: boolean;
      /** How many hits its attack has (1 if missing; 0: not a skill, so no single-hit penalty). */
      of?: number;
      /** Doesn't use Vulnerable up. */
      keepsVulnerable?: boolean;
      /** Instead of the current action's nature and tags. */
      nature?: Nature;
      tags?: AttackTag[];
    };

/** What a hit is made of (D-159). Every attack has one. It does nothing by itself; nodes and enemies react to it. */
export type Nature = 'sharp' | 'blunt' | 'internal';
const isNature = (t: AttackTag): t is Nature => t === 'sharp' || t === 'blunt' || t === 'internal';
/** Rules of the hero's that change how hits are worked out, by amount. Builds add them up. */
export type PerkId = 'sawFlat' | 'sawCrit' | 'vitalPoint' | 'pressurePoint' | 'burstEvery' | 'burstPenalty' | 'singleHitPenalty' | 'noDefense' | 'blockGain' | 'knockbackResist' | 'grit' | 'echoRadius' | 'plantFeet' | 'monster' | 'boneBreaker' | 'guillotine' | 'rangedTaken' | 'chargeExposes';
export type Perks = Partial<Record<PerkId, number>>;
/** An action: timing in ticks, effect, keywords. Content data. */
export type AttackTag = 'melee' | 'projectile' | 'spell' | 'swift' | Nature;

export interface ActionDef {
  id: string;
  windup: number;
  active: number;
  recovery: number;
  effect?: Effect;
  keywords?: Keyword[];
  /** What kind of attack it is, its nature included. Nodes go by these. */
  tags?: AttackTag[];
  /** Ticks after it fires before it can be started again (0 = none). Shortened by Cooldown Reduction. */
  cooldown?: number;
  /** Times it can be used in one turn (1 if missing). Only a Swift skill can use more than one. */
  pp?: number;
  /** Stored uses: each use takes one, and one comes back every `recharge` turns. These, not PP or a cooldown, limit it. */
  charges?: number;
  recharge?: number;
  /** Only if you didn't Step last turn. */
  planted?: boolean;
  /** The turn after: no Swift skills, and half Defense. */
  winded?: boolean;
  /** Momentum spent when it fires. */
  cost?: number;
  /** Mana spent when it fires (D-116). */
  mana?: number;
  /** A step of a combo: [which step, of how many]. Only the unit's current step can be started (D-119). */
  combo?: [step: number, of: number];
}

export interface RunningAction {
  // A copy, so in-run modifiers (e.g. upgrades) can change the numbers per use.
  action: ActionDef;
  /** Ticks already spent in this action. */
  elapsed: number;
  dir: Direction;
  /** How many tiles a dash covers. */
  distance?: number;
  /** The tile a line attack is aimed at, when it's off the six straight lines: it hits just what's there (D-112). */
  target?: Hex;
  /** Tiles a hit lands on, fixed when the action starts (tile-locked) unless the unit is knocked back. Empty for non-hits. */
  tiles: Hex[];
}

export interface Unit {
  id: string;
  team: Team;
  pos: Hex;
  hp: number;
  /** Max HP, Power, Defense, ... (see stats.ts), with modifiers already applied. */
  stats: Stats;
  /** Orders enemies within a tick (higher first). The player always resolves first. A fixed property, not a stat. */
  speed: number;
  /** Direction of the unit's last action. */
  facing: Direction;
  /** Actions this unit can use (AI picks from these; a 'move' skill is how it walks). */
  skills: ActionDef[];
  /** Lasting effects (dazed, rooted, ...). See statuses.ts. */
  statuses: Status[];
  /** null = idle, free to start an action. */
  current: RunningAction | null;
  /** Action id → the tick it can be started again. */
  cooldowns: Record<string, number>;
  /** Charges left by action id (missing = full), and the tick each one's next comes back. */
  charges?: Record<string, number>;
  refills?: Record<string, number>;
  /** The enemy a Bull Charge can go for, and which way the boulder flew; until the turn ends. */
  charging?: { id: string; dir: Direction };
  /** The enemy Relentless Stride is after: the next Step toward it is Swift, or the next melee hit is bigger. */
  stride?: string;
  /** The turn (tick) of its last Step. */
  stepped?: number;
  /** Uses of each action this turn (PP). Missing = none. */
  used?: Record<string, number>;
  /** Earned by fighting (see triggers), spent on actions with a cost. */
  momentum: number;
  /** Refills 1 a turn up to stats.maxMana, spent on actions with a mana cost (D-116). */
  mana: number;
  /** Shield pips left: each blocks one whole hit, collision or blast, then breaks for good (D-118). */
  shield?: number;
  /** Block (D-157): soaks damage before HP, after shields. Missing = none. Enemies lose theirs when their team acts next; the hero's ends with the turn. */
  block?: number;
  /** The combo step it's on (0 = the first). A push sends it back to 0 (D-119). */
  combo?: number;
  perks?: Perks;
  /** Counts that last the turn (hits, refunds, extra PP) and the fight (Internal hits taken). See `bump`. */
  turn?: Record<string, number>;
  tally?: Record<string, number>;
  /** A boss: some rules hit it less. */
  boss?: boolean;
  /** A sentry (D-120): while ready, it hits whatever comes next to it, any side, then rests. */
  guards?: boolean;
  /** Who called it into the fight (D-121). */
  summonedBy?: string;
  /** Effects that fire when something happens to or because of this unit. See triggers.ts. */
  triggers: Trigger[];
  /** When nothing closer is free, it walks sideways around the crowd. */
  flanks: boolean;
  /** Gets next to its target before attacking, unless the way is taken. */
  closesIn: boolean;
  /** For the view, where it isn't clear from the skills. */
  kind?: string;
  /** Made to hit its own team this tick, and by whom (see `turncoat`). */
  turned?: { tick: number; by: string };
}

export interface UnitSpec {
  id: string;
  team: Team;
  pos: Hex;
  /** Current HP. Lower than stats.maxHp = starts the fight hurt (HP carries over in a run). */
  hp: number;
  /** Anything not given uses BASE_STATS; maxHp defaults to hp. */
  stats?: Partial<Stats>;
  speed?: number;
  facing?: Direction;
  skills?: ActionDef[];
  momentum?: number;
  triggers?: Trigger[];
  flanks?: boolean;
  closesIn?: boolean;
  kind?: string;
  shield?: number;
  /** Starts with this much Block. */
  block?: number;
  guards?: boolean;
  perks?: Perks;
  boss?: boolean;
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
  /** It explodes for this % of the Power of whoever set it off, within 1 tile: when hit, when something is knocked into it, when an explosion reaches it, or when an enemy stands on it. */
  blastPercent?: number;
  /** Its explosion hurts everyone in it, the hero too (a keg). Without it, only the foes of whoever set it off (a mine). */
  hurtsAll?: boolean;
}

export interface Battle {
  tick: number;
  /** Every tile of the arena, obstacle tiles included. */
  tiles: Hex[];
  obstacles: Obstacle[];
  /** Living units. Units are removed when their HP reaches 0. */
  units: Unit[];
  /** Steps toward node masteries made in this fight, by node id (D-125); the run collects them each turn. */
  progress?: Record<string, number>;
}

const arenas = new WeakMap<Hex[], Set<string>>();
export function inArena(battle: Battle, h: Hex): boolean {
  let keys = arenas.get(battle.tiles);
  if (!keys) arenas.set(battle.tiles, (keys = new Set(battle.tiles.map((t) => `${t.q},${t.r}`))));
  return keys.has(`${h.q},${h.r}`);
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
    battle.units.push(makeUnit(u));
  }
  return battle;
}

/** A unit as it enters the fight. */
function makeUnit(u: UnitSpec): Unit {
    const stats: Stats = { ...BASE_STATS, maxHp: u.hp, ...u.stats };
    if (stats.maxHp < u.hp) throw new Error(`Unit ${u.id} has more HP than max HP`);
    return {
      id: u.id,
      team: u.team,
      pos: { ...u.pos },
      hp: u.hp,
      stats,
      speed: u.speed ?? 0,
      facing: u.facing ?? 0,
      skills: u.skills ?? [],
      statuses: [],
      current: null,
      cooldowns: {},
      momentum: u.momentum ?? 0,
      mana: stats.maxMana, // every fight starts full
      triggers: u.triggers ?? [],
      flanks: u.flanks ?? false,
      closesIn: u.closesIn ?? false,
      ...(u.kind ? { kind: u.kind } : {}),
      ...(u.shield ? { shield: u.shield } : {}),
      ...(u.block ? { block: u.block } : {}),
      ...(u.guards ? { guards: true } : {}),
      ...(u.perks ? { perks: { ...u.perks } } : {}),
      ...(u.boss ? { boss: true } : {}),
    };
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

/** Ticks until the unit's hit lands: 0 = this tick (the glint). Null if it has no hit coming. */
export function ticksToStrike(unit: Unit): number | null {
  if (unit.current?.action.effect?.type !== 'hit') return null;
  const left = unit.current.action.windup - unit.current.elapsed;
  return left >= 0 ? left : null;
}

/** Idle and not prevented by a status (e.g. dazed) from starting an action. */
export function isFreeToAct(unit: Unit): boolean {
  return !unit.current && !hasRule(unit.statuses, 'preventsActions');
}

function removeUnit(battle: Battle, unit: Unit): void {
  battle.units.splice(battle.units.indexOf(unit), 1);
}

export function isFree(battle: Battle, h: Hex): boolean {
  return isPassable(battle, h) && !unitAt(battle, h);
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
  // A summon's tile: the free one that way, or the next free one around (D-121).
  if (effect?.type === 'summon') {
    const free = [0, 1, 5, 2, 4, 3].map((k) => hexAdd(pos, HEX_DIRECTIONS[(dir + k) % 6]!)).find((h) => isFree(battle, h));
    return free ? [free] : [];
  }
  if (effect?.type !== 'hit' && effect?.type !== 'block') return [];
  const tiles = effect.pattern.map((o) => hexAdd(pos, hexRotate(o, dir))).filter((h) => inArena(battle, h));
  if (effect.type !== 'hit' || !effect.projectile) return tiles;
  // A projectile stops at the first thing that blocks it: a rock is cover, a keg is hit and explodes (D-113).
  return tiles.filter((t) => {
    const path = hexLine(pos, t).slice(1, -1);
    return !path.some((h) => blocksProjectile(battle, h)) && (!blocksProjectile(battle, t) || !!kegAt(battle, t));
  });
}

/** What a shot aimed off the straight lines at `to` would hit: the first unit or keg on its way, or nothing past a rock. */
export function shotTarget(battle: Battle, from: Hex, to: Hex): Hex | null {
  for (const h of hexLine(from, to).slice(1)) {
    if (kegAt(battle, h) || unitAt(battle, h)) return h;
    if (blocksProjectile(battle, h)) return null;
  }
  return null;
}

/** The tiles a line attack from here would strike: the first foe or keg in the line, or all of them if it pierces. */
export function lineTargets(battle: Battle, unit: Unit, effect: Extract<Effect, { type: 'line' }>, dir: Direction): Hex[] {
  const out: Hex[] = [];
  let h = unit.pos;
  for (let n = 0; n < effect.range; n++) {
    h = hexAdd(h, HEX_DIRECTIONS[dir]!);
    const block = obstacleAt(battle, h);
    if (!inArena(battle, h) || (block?.blocksMovement && !block.blastPercent)) break;
    const foe = unitAt(battle, h);
    if (block?.blocksMovement || (foe && foe.team !== unit.team)) {
      out.push(h);
      if (!effect.pierce) break;
    }
  }
  return out;
}

/** Ticks until the unit can start `action` again (0 = ready). */
export function cooldownLeft(battle: Battle, unit: Unit, action: ActionDef): number {
  return Math.max(0, (unit.cooldowns[action.id] ?? 0) - battle.tick);
}

/** Puts the action on cooldown, counted in tick ends after the current tick. */
function startCooldown(battle: Battle, unit: Unit, action: ActionDef): void {
  if (action.cooldown) unit.cooldowns[action.id] = battle.tick + 1 + reduceByPercent(action.cooldown, unit.stats.cooldownReduction);
}

/** A Swift action doesn't end the turn: the player acts again before time moves on. */
export const isSwift = (action: ActionDef) => !!action.tags?.includes('swift');

export const chargesLeft = (unit: Unit, action: ActionDef) => unit.charges?.[action.id] ?? action.charges ?? 0;

/** Gives back (or takes, `n` -1) a stored use; full is stored as nothing. */
export function addCharge(unit: Unit, action: ActionDef, n: number): void {
  const left = Math.min(action.charges!, chargesLeft(unit, action) + n);
  if (left < action.charges!) (unit.charges ??= {})[action.id] = left;
  else {
    delete unit.charges?.[action.id];
    delete unit.refills?.[action.id];
  }
}

/** A turn has ended: charges whose time has come are back. */
function refill(battle: Battle, unit: Unit): void {
  for (const a of unit.skills) {
    if (!a.charges || chargesLeft(unit, a) >= a.charges) continue;
    const wait = reduceByPercent(a.recharge!, unit.stats.cooldownReduction);
    const due = ((unit.refills ??= {})[a.id] ??= battle.tick + wait);
    if (due > battle.tick) continue;
    unit.refills[a.id] = battle.tick + wait;
    addCharge(unit, a, 1);
  }
}

/** Where a Bull Charge would end, or null if it can't go: next to the enemy, on the side the boulder came from. */
export function chargeTo(battle: Battle, unit: Unit, range: number): Hex | null {
  const foe = unit.charging && battle.units.find((u) => u.id === unit.charging!.id);
  if (!foe) return null;
  const dir = unit.charging!.dir;
  // Pushed on, it leaves its tile to the hero; held, the hero stops in front of it.
  const to = isFree(battle, hexAdd(foe.pos, HEX_DIRECTIONS[dir]!)) ? foe.pos : hexAdd(foe.pos, HEX_DIRECTIONS[(dir + 3) % 6]!);
  const open = hexEquals(to, unit.pos) || hexEquals(to, foe.pos) || isFree(battle, to);
  return open && hexDistance(unit.pos, to) <= range ? { ...to } : null;
}

/** PP left this turn, and off cooldown: one that starts this turn doesn't stop the uses left in it. */
export function isReady(battle: Battle, unit: Unit, action: ActionDef): boolean {
  const used = unit.used?.[action.id] ?? 0;
  if (action.planted && (unit.stepped ?? -2) >= battle.tick - 1) return false;
  if (isSwift(action) && unit.tally?.winded === battle.tick) return false;
  if (action.charges) return chargesLeft(unit, action) > 0;
  return used < (action.pp ?? 1) + (unit.turn?.[`pp:${action.id}`] ?? 0) && (used > 0 || cooldownLeft(battle, unit, action) === 0);
}

/** Adds to a unit's count for this turn or this fight; returns the new count. */
export function bump(unit: Unit, bag: 'turn' | 'tally', key: string, by = 1): number {
  const counts = (unit[bag] ??= {});
  return (counts[key] = (counts[key] ?? 0) + by);
}

/** True if a step from the unit's tile in `dir` is allowed right now. */
export function canStep(battle: Battle, unit: Unit, dir: Direction): boolean {
  return !hasRule(unit.statuses, 'preventsMoving') && isFree(battle, hexAdd(unit.pos, HEX_DIRECTIONS[dir]!));
}

/**
 * The action begins in the current tick, facing `dir` (default: current facing).
 * Its effect happens when its first active tick resolves.
 */
export function startAction(battle: Battle, unitId: string, action: ActionDef, dir?: Direction, distance?: number, target?: Hex): void {
  const unit = getUnit(battle, unitId);
  if (unit.current) throw new Error(`Unit ${unitId} is busy`);
  if (hasRule(unit.statuses, 'preventsActions')) throw new Error(`Unit ${unitId} can't act (status)`);
  const phases = [action.windup, action.active, action.recovery];
  if (!phases.every((n) => Number.isInteger(n) && n >= 0) || action.active < 1) {
    throw new Error(`Invalid timing for action ${action.id}`);
  }
  if (!isReady(battle, unit, action)) throw new Error(`${action.id} is on cooldown or out of PP`);
  if (isSwift(action) && (action.windup > 0 || action.recovery > 0)) throw new Error(`A Swift action fires at once: ${action.id}`);
  if ((action.cost ?? 0) > unit.momentum) throw new Error(`Not enough Momentum for ${action.id}`);
  if ((action.mana ?? 0) > (unit.mana ?? 0)) throw new Error(`Not enough Mana for ${action.id}`);
  const facing = dir ?? unit.facing;
  const effect = action.effect;
  if (effect?.type === 'move' && !canStep(battle, unit, facing)) {
    throw new Error(`Invalid move target for ${unitId}`);
  }
  unit.facing = facing;
  unit.current = { action, elapsed: 0, dir: facing, ...(distance ? { distance } : {}), ...(target ? { target: { ...target } } : {}), tiles: hitTiles(battle, unit.pos, action, facing) };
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
  /** The target was Vulnerable. */
  crit: boolean;
  /** A back attack: its own damage bonus, not a crit. */
  back: boolean;
  interrupted: boolean;
  killed: boolean;
  /** Statuses applied by this hit. */
  statuses: StatusId[];
  /** Where knockback pushed the unit, or null if it didn't move. */
  knockedTo: Hex | null;
  /** A shield pip took it: no damage (D-118). */
  blocked?: boolean;
  /** Damage Block soaked (D-157); `damage` is only what reached HP. */
  absorbed?: number;
  /** What the hit would have done with nothing in its way. */
  raw: number;
}

/** One step of a tick, in order. Views play these one by one (later: animations). */
export type TickEvent =
  | { type: 'move'; unitId: string; actionId: string; from: Hex; to: Hex; moved: boolean }
  /** `healed`: HP the attacker got back from Lifesteal. */
  | { type: 'hit'; unitId: string; actionId: string; tiles: Hex[]; hits: HitResult[]; healed: number }
  /** `unitId` called `newId` onto `pos` (D-121). */
  | { type: 'summon'; unitId: string; newId: string; pos: Hex }
  /** Damage from something other than the hit itself (a blast, a collision, ...), by `unitId`. `pos`: where it exploded. `statuses`: what a slam put on the unit pushed (shown at the impact). */
  | { type: 'strike'; unitId: string; kind: StrikeKind; tiles: Hex[]; hits: Struck[]; pos?: Hex; statuses?: StatusId[]; everyone?: boolean }
  /** HP a trigger gave `unitId`. */
  | { type: 'heal'; unitId: string; pos: Hex; amount: number }
  /** Block `unitId` gained (D-157). */
  | { type: 'block'; unitId: string; pos: Hex; amount: number }
  /** A keg `unitId` pushed, sliding from one tile to another (it may then explode there). */
  | { type: 'shove'; unitId: string; from: Hex; to: Hex };

type HitEffect = Extract<Effect, { type: 'hit' }>;

/**
 * The hit travels the way the victim faces (±1 direction), so it comes from the victim's back half.
 * `dir` is the swing's direction, or from the attacker to this victim for a wide hit (D-164).
 */
function isBackAttack(victim: Unit, dir: Direction): boolean {
  const d = (dir - victim.facing + 6) % 6;
  return d === 0 || d === 1 || d === 5;
}

const VULNERABLE: StatusApplication = { id: 'vulnerable', ticks: 999 }; // no timer

/** The next hit on this unit crits. Crits come only from this, never chance. */
export const isVulnerable = (victim: Unit) => hasRule(victim.statuses, 'critsAgainst');

/** Cancels the victim's action (it goes on no cooldown). */
function cancelAction(unit: Unit): void {
  if (unit.combo) unit.combo = 0; // an interrupted combo starts over
  unit.current = null; // idle from the next tick
}

/** Puts statuses on a unit. */
export function afflict(battle: Battle, victim: Unit, apps: StatusApplication[]): StatusId[] {
  return apps.map((wanted) => {
    // Dazed never chains: still dazed, or just over it, a new Daze only leaves the unit Vulnerable.
    const app = wanted.id === 'dazed' && victim.statuses.some((s) => s.id === 'dazed' || s.id === 'steadied') ? VULNERABLE : wanted;
    // ponytail: every status today is a debuff, so Tenacity shortens all of them; mark debuffs once buffs exist.
    applyStatus(victim.statuses, { ...app, ticks: reduceByPercent(app.ticks, victim.stats.tenacity) }, battle.tick);
    if (STATUS_RULES[app.id].preventsActions && victim.current) cancelAction(victim); // e.g. dazed cancels any action, unflinching or not
    const also = STATUS_RULES[app.id].brings;
    if (also) applyStatus(victim.statuses, { id: also, ticks: 999 }, battle.tick); // ponytail: 999 = no timer; Infinity wouldn't survive JSON
    return app.id;
  });
}

function hit(battle: Battle, attacker: Unit, victim: Unit, effect: HitEffect, dir: Direction, out: TickEvent[]): HitResult {
  const from = effect.radial ? hexToward(attacker.pos, victim.pos) : dir;
  // A wide hit (D-164) judges "from behind" by where each victim stands; a single-tile one goes by its direction.
  const back = attacker.team === 'player' && isBackAttack(victim, effect.radial || effect.pattern.length > 1 ? hexToward(attacker.pos, victim.pos) : dir);
  const tags = effect.tags ?? attacker.current?.action.tags ?? [];
  const perk = (id: PerkId) => attacker.perks?.[id] ?? 0;
  let nature = effect.nature ?? tags.find(isNature);
  const melee = tags.includes('melee');
  let pct = (dealtPercent(attacker.statuses) * (back ? 100 + attacker.stats.backAttack : 100)) / 100;
  if (!melee) pct = (pct * (100 + (victim.perks?.rangedTaken ?? 0))) / 100;
  if (melee && attacker.stride) {
    pct = (pct * 130) / 100;
    delete attacker.stride;
  }
  if (melee) {
    // Plant Feet: holding your ground. Monster Strength: the more HP lost, the harder.
    if ((attacker.stepped ?? -2) < battle.tick - 1) pct = (pct * (100 + perk('plantFeet'))) / 100;
    if (perk('monster')) pct = (pct * (100 + perk('monster') * Math.floor(((attacker.stats.maxHp - attacker.hp) * 10) / attacker.stats.maxHp))) / 100;
  }
  const breaks = melee && !!perk('boneBreaker') && isVulnerable(victim);
  // The Guillotine: a crit on a Dazed enemy goes past Block, and finishes a low one.
  const axe = melee && !!perk('guillotine') && isVulnerable(victim) && victim.statuses.some((s) => s.id === 'dazed');
  // Vital Point: the last hit of a melee attack goes past Defense and Block.
  const pierce = !!perk('vitalPoint') && (effect.last ?? true) && melee;
  if (pierce) {
    nature = 'internal';
    pct = (pct * (100 + perk('vitalPoint'))) / 100;
  }
  // Pressure Point: badly hurt, the first hit is Internal too.
  if (perk('pressurePoint') && (effect.first ?? true) && attacker.hp * 2 <= attacker.stats.maxHp) nature = 'internal';
  if (breaks) nature = 'internal';
  if (nature === 'sharp' || nature === 'blunt') pct = (pct * (100 - perk('burstPenalty'))) / 100;
  if ((effect.of ?? 1) === 1) pct = (pct * (100 - perk('singleHitPenalty'))) / 100;
  // Saw Blade: each hit already landed on it this turn makes the next one bigger.
  const sawn = attacker.turn?.[`hit:${victim.id}`] ?? 0;
  const tripped = victim.statuses.some((s) => s.id === 'tripped');
  const critUp = sawn * perk('sawCrit') + (tripped ? 50 : 0) + (breaks ? perk('boneBreaker') : 0);
  const by = critUp ? { ...attacker.stats, critDamage: attacker.stats.critDamage + critUp } : attacker.stats;
  const winded = victim.tally?.winded === battle.tick;
  const on = pierce || breaks || axe ? { ...victim.stats, defense: 0 } : winded ? { ...victim.stats, defense: Math.floor(victim.stats.defense / 2) } : victim.stats;
  // Grit: what was blocked last goes into the next melee hit.
  const grit = perk('grit') && melee ? (attacker.tally?.grit ?? 0) : 0;
  if (grit) delete attacker.tally!.grit;
  const damageOf = (crit: boolean) => hitDamage(effect.powerPercent, by, on, crit, pct, sawn * perk('sawFlat') + grit);
  // Only the hero crits. A crit that would be fully soaked isn't one, so Block can't be farmed for Momentum.
  const crit = by.critDamage > 100 && isVulnerable(victim) && !victim.shield && damageOf(true) > (pierce || axe ? 0 : (victim.block ?? 0));
  if (crit && !effect.keepsVulnerable) victim.statuses = victim.statuses.filter((s) => !STATUS_RULES[s.id].critsAgainst); // used up
  if (crit && tripped) victim.statuses = victim.statuses.filter((s) => s.id !== 'tripped');
  const full = damageOf(crit);
  let { damage, ...soaked } = absorb(victim, full, pierce || axe);
  const executed = axe && crit && victim.hp > 0 && victim.hp * 100 <= victim.stats.maxHp * (perk('guillotine') / (victim.boss ? 2 : 1));
  if (executed) {
    damage += victim.hp;
    victim.hp = 0;
  }
  const landed = !soaked.blocked;
  if (landed && attacker.team === 'player') {
    bump(attacker, 'turn', 'hits');
    bump(attacker, 'turn', `hit:${victim.id}`);
  }
  const result: HitResult = {
    unitId: victim.id,
    pos: { ...victim.pos },
    damage,
    raw: full,
    crit,
    back,
    interrupted: false,
    killed: victim.hp === 0,
    statuses: [],
    knockedTo: null,
    ...soaked,
  };
  if (result.killed) {
    removeUnit(battle, victim);
    if (executed) fire(battle, attacker, 'execute', { pos: result.pos }, out);
    return result;
  }
  if (phaseOf(victim) === 'windup' && interrupts(attacker.current?.action.keywords, victim.current?.action.keywords)) {
    cancelAction(victim);
    result.interrupted = true;
  }
  const wasActing = !!victim.current;
  result.statuses.push(...afflict(battle, victim, effect.statuses ?? []));
  result.interrupted ||= wasActing && !victim.current;
  const internal = landed && nature === 'internal';
  if (internal && perk('pressurePoint')) result.statuses.push(...afflict(battle, victim, [{ id: 'brittle', ticks: 2 }]));
  const bursts = internal && !!perk('burstEvery') && bump(victim, 'tally', 'internal') % perk('burstEvery') === 0;
  const reach = victim.turn?.stance ? 0 : Math.max(0, (effect.knockback ?? 0) - (victim.perks?.knockbackResist ?? 0));
  if (reach && victim.combo) victim.combo = 0; // pushed: its combo starts over (D-119)
  let pushed = 0;
  while (pushed < reach) {
    // A radial hit (the upgraded flail) pushes away from the attacker; any other, along its own direction.
    const next = hexAdd(victim.pos, HEX_DIRECTIONS[from]!);
    if (!isFree(battle, next)) {
      const other = unitAt(battle, next);
      const slammed = other?.team === victim.team ? [victim, other] : [victim];
      // The hero is never dazed by a push: losing a whole turn feels unfair (D-154).
      const onWall = (effect.wallStatuses ?? []).filter((a) => victim.team !== 'player' || a.id !== 'dazed');
      const wall = !other && onWall.length ? afflict(battle, victim, onWall) : [];
      const at = out.length;
      if (effect.collide) strike(battle, attacker, 'slam', slammed, (v) => hitDamage(effect.collide!, attacker.stats, v.stats, false), [], out);
      fire(battle, attacker, 'slam', { skill: attacker.current?.action.id, pos: victim.pos, other: victim, hit: { wall: wall.includes('dazed') } }, out);
      // Statuses from hitting something belong to the impact, so they show after the slide.
      const slam = out[at];
      if (slam?.type === 'strike') slam.statuses = wall;
      else result.statuses.push(...wall);
      explodeAt(battle, attacker, next, out);
      break;
    }
    victim.pos = next;
    pushed++;
    if (explodeAt(battle, attacker, next, out)) break;
  }
  if (effect.turncoat && victim.hp > 0) victim.turned = { tick: battle.tick, by: attacker.id };
  if (pushed > 0) {
    result.knockedTo = { ...victim.pos };
    // Its attack moves with it, so it lands where the unit is seen swinging.
    if (victim.current) victim.current.tiles = hitTiles(battle, victim.pos, victim.current.action, victim.current.dir);
    guardReact(battle, victim, result.pos, out);
  }
  // Last, so a unit that dies of it has already been pushed.
  if (bursts && victim.hp > 0) burst(battle, attacker, victim, out);
  return result;
}

/** Burst Vein: a share of its Max HP past Defense, then Dazed; half of it comes back as Block. */
function burst(battle: Battle, by: Unit, victim: Unit, out: TickEvent[]): void {
  const amount = Math.round((victim.stats.maxHp * (victim.boss ? 8 : 16)) / 100);
  const at = out.length;
  strike(battle, by, 'burst', [victim], () => amount, [], out);
  const event = out[at];
  if (victim.hp > 0 && event?.type === 'strike') event.statuses = afflict(battle, victim, [{ id: 'dazed', ticks: 1 }]);
  gainBlock(by, Math.floor(amount / 2), out);
  fire(battle, by, 'burst', { pos: victim.pos }, out);
}

/**
 * Phantom Counter: the unit appears behind `foe` (straight behind, then the other two back tiles clockwise; none free:
 * nothing), which makes it Vulnerable, and hits it. It happens in the enemy's turn.
 */
export function counter(battle: Battle, unit: Unit, foe: Unit, powerPercent: number, out: TickEvent[]): void {
  const to = [3, 2, 4].map((k) => hexAdd(foe.pos, HEX_DIRECTIONS[(foe.facing + k) % 6]!)).find((h) => hexEquals(h, unit.pos) || isFree(battle, h));
  if (!to) return;
  const from = { ...unit.pos };
  if (!hexEquals(from, to)) {
    unit.pos = to;
    out.push({ type: 'move', unitId: unit.id, actionId: 'phantom counter', from, to, moved: true });
    guardReact(battle, unit, from, out);
    if (unit.hp <= 0) return;
  }
  const dir = hexToward(unit.pos, foe.pos);
  unit.facing = dir;
  afflict(battle, foe, [VULNERABLE]);
  out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent, pattern: [], of: 0, nature: 'sharp', tags: ['sharp'] }, [foe.pos], dir, 'phantom counter'));
}

/** A unit moved one tile by an effect, not by itself: no damage, and nothing happens if it can't. */
export function nudge(battle: Battle, unit: Unit, dir: Direction, out: TickEvent[]): void {
  const to = hexAdd(unit.pos, HEX_DIRECTIONS[dir]!);
  if (!isFree(battle, to)) return;
  const from = { ...unit.pos };
  unit.pos = to;
  if (unit.combo) unit.combo = 0;
  if (unit.current) unit.current.tiles = hitTiles(battle, unit.pos, unit.current.action, unit.current.dir);
  out.push({ type: 'move', unitId: unit.id, actionId: 'push', from, to: { ...to }, moved: true });
  guardReact(battle, unit, from, out);
}

/** What being hit sets off on the unit hit (still standing): a melee hit its Block or a shield stopped, then being hurt. */
function hurt(battle: Battle, victim: Unit, by: Unit, result: HitResult, melee: boolean, out: TickEvent[]): void {
  const at = { pos: result.pos, other: by, raw: result.raw, hit: { melee, stance: !!victim.turn?.stance } };
  if (melee && (result.blocked || result.absorbed)) fire(battle, victim, 'blocked', at, out);
  fire(battle, victim, 'hurt', at, out);
}

/** A sentry is ready: idle and able to act. */
export const guardReady = (s: Unit) => !!s.guards && !s.current && !hasRule(s.statuses, 'preventsActions');

/**
 * Sentries (D-120): one rule, no exceptions. A ready sentry hits whatever comes next to it (a step, a dash, a push),
 * whichever side it's on, at once; then it rests through the next turn.
 */
function guardReact(battle: Battle, unit: Unit, from: Hex, out: TickEvent[]): void {
  for (const s of battle.units.filter(guardReady)) {
    if (s === unit || unit.hp <= 0 || hexDistance(s.pos, unit.pos) !== 1 || hexDistance(s.pos, from) <= 1) continue;
    const action = s.skills.find((a) => a.effect?.type === 'hit');
    if (!action) continue;
    const dir = hexToward(s.pos, unit.pos);
    s.facing = dir;
    const result = hit(battle, s, unit, { ...(action.effect as HitEffect), statuses: [] }, dir, out);
    out.push({ type: 'hit', unitId: s.id, actionId: 'guard', tiles: [{ ...result.pos }], hits: [result], healed: 0 });
    if (!result.killed) hurt(battle, unit, s, result, !!action.tags?.includes('melee'), out);
    // Its recovery, then a turn's rest; an upgraded sentry with no recovery rests only the turn it reacted in.
    s.current = { action: { ...action, recovery: action.recovery + 1 }, elapsed: action.windup + action.active, dir, tiles: [] };
  }
}

/**
 * A line attack, in this order, so every mix of modifiers has one meaning: 1. everyone in its way takes the damage (and
 * marks on them go off), 2. kegs explode, 3. each foe hit bursts, nearest first (bursts add up), 4. its statuses go on
 * whoever was hit directly and is still standing.
 */
function lineAttack(battle: Battle, unit: Unit, effect: Extract<Effect, { type: 'line' }>, dir: Direction): TickEvent[] {
  // Aimed off the straight lines: just the first thing on its way, never piercing (D-112).
  const aimed = unit.current?.target;
  const off = aimed && (effect.seeks ? ((unitAt(battle, aimed) || kegAt(battle, aimed)) && aimed) : shotTarget(battle, unit.pos, aimed));
  const targets = aimed ? (off ? [off] : []) : lineTargets(battle, unit, effect, dir);
  const struck = targets.map((t) => unitAt(battle, t)).filter((u) => u !== undefined) as Unit[];
  const spots = struck.map((u) => ({ ...u.pos }));
  const out: TickEvent[] = [];
  const hits = effect.hits ?? 1;
  const alive = () => struck.some((u) => u.hp > 0);
  const exposed = !!struck[0] && isVulnerable(struck[0]);
  const { knockback, collide, wallStatuses } = effect;
  const swing = (more: Partial<HitEffect>) => out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent: effect.powerPercent, pattern: [], of: hits, ...(knockback && { knockback, collide, wallStatuses }), ...more }, targets));
  for (let i = 0; i < hits && (i === 0 || alive()); i++) swing({ first: i === 0, last: i === hits - 1, keepsVulnerable: !!effect.storm && i === hits - 1 });
  // Bull Charge: a boulder that lands opens the charge; one that hits nobody ends the turn.
  if (unit.current?.action.id === 'boulder toss' && unit.skills.some((a) => a.effect?.type === 'charge')) {
    if (!out.some((e) => e.type === 'hit' && e.hits.some((h) => !h.blocked))) (unit.turn ??= {}).miss = 1;
    else if (struck[0] && struck[0].hp > 0) unit.charging = { id: struck[0].id, dir };
  }
  if (effect.storm) {
    // Counted before the extra hits, which don't count themselves.
    const landed = unit.turn?.hits ?? 0;
    for (let i = 0; i < landed && alive(); i++) swing({ powerPercent: effect.storm, first: false, last: false, ...(effect.stormInternal && { nature: 'internal' }) });
  }
  if (effect.needle && struck[0]) needle(battle, unit, effect, struck[0], spots[0]!, exposed, out);
  for (const t of targets) explodeAt(battle, unit, t, out);
  if (effect.burstPercent) {
    for (const spot of spots) {
      const around = battle.units.filter((u) => u.team !== unit.team && hexDistance(u.pos, spot) === 1);
      if (around.length) strike(battle, unit, 'blast', around, (v) => hitDamage(effect.burstPercent!, unit.stats, v.stats, false), hexNeighbors(spot).filter((h) => inArena(battle, h)), out, spot);
      for (const h of hexNeighbors(spot)) explodeAt(battle, unit, h, out);
    }
  }
  for (const u of struck) {
    if (u.hp <= 0 || !effect.statuses) continue;
    const put = afflict(battle, u, effect.statuses);
    for (const e of out) if (e.type === 'hit') e.hits.find((h) => h.unitId === u.id)?.statuses.push(...put);
  }
  return out;
}

/**
 * Shadow Needle: a knife from behind, or on a Vulnerable enemy, spends no PP (once per enemy per turn) and bounces to
 * the first enemy next to it, clockwise from its front, which it leaves Vulnerable.
 */
function needle(battle: Battle, unit: Unit, effect: Extract<Effect, { type: 'line' }>, target: Unit, spot: Hex, exposed: boolean, out: TickEvent[]): void {
  const first = out[0];
  if (first?.type !== 'hit' || !(exposed || first.hits[0]?.back)) return;
  if (!unit.turn?.[`needle:${target.id}`]) {
    bump(unit, 'turn', `needle:${target.id}`);
    bump(unit, 'turn', `pp:${unit.current!.action.id}`);
  }
  const next = [0, 1, 2, 3, 4, 5]
    .map((k) => unitAt(battle, hexAdd(spot, HEX_DIRECTIONS[(target.facing - k + 6) % 6]!)))
    .find((u) => u && u !== target && u.team !== unit.team);
  if (!next) return;
  const events = resolveHit(battle, unit, { type: 'hit', powerPercent: effect.powerPercent, pattern: [] }, [next.pos], hexToward(spot, next.pos));
  if (next.hp > 0 && events[0]?.type === 'hit') events[0].hits[0]?.statuses.push(...afflict(battle, next, [VULNERABLE]));
  out.push(...events);
}

/** A keg on this tile: something that explodes and blocks the way. */
export const kegAt = (battle: Battle, h: Hex) => battle.obstacles.find((o) => o.blastPercent && o.blocksMovement && hexEquals(o.pos, h));

/** The tiles a blast would cover if the kegs on `from` went off, following the chain to every keg and mine it reaches. */
export function blastArea(battle: Battle, from: Hex[]): Hex[] {
  const area = new Map<string, Hex>();
  const gone = new Set<Obstacle>();
  const queue = from.map((h) => kegAt(battle, h)).filter((o) => o !== undefined);
  for (let o = queue.pop(); o; o = queue.pop()) {
    if (gone.has(o)) continue;
    gone.add(o);
    for (const t of battle.tiles.filter((t) => hexDistance(t, o.pos) <= 1)) {
      area.set(`${t.q},${t.r}`, t);
      const next = battle.obstacles.find((x) => x.blastPercent && hexEquals(x.pos, t));
      if (next) queue.push(next);
    }
  }
  return [...area.values()];
}

/**
 * A pushed keg slides like a unit. It explodes where it hits something (a rock, the edge, a unit, another keg); if
 * nothing stops it, it comes to rest, still a keg (D-108).
 */
function shoveKeg(battle: Battle, by: Unit, keg: Obstacle, dir: Direction, distance: number, out: TickEvent[]): void {
  const from = { ...keg.pos };
  for (let n = 0; n < distance; n++) {
    const next = hexAdd(keg.pos, HEX_DIRECTIONS[dir]!);
    if (!isFree(battle, next) || obstacleAt(battle, next)) {
      out.push({ type: 'shove', unitId: by.id, from, to: { ...keg.pos } });
      explodeAt(battle, by, keg.pos, out);
      return;
    }
    keg.pos = next;
  }
  out.push({ type: 'shove', unitId: by.id, from, to: { ...keg.pos } });
}

/** A shield pip takes the hit instead, and breaks. True if it did. */
export function breakShield(unit: Unit): boolean {
  if (!unit.shield) return false;
  unit.shield--;
  return true;
}

/**
 * What `full` damage does to a unit (D-157), the one rule for every way of being hurt: a shield pip stops the whole thing
 * (Block untouched), else Block soaks first and the rest comes off HP. Spends them and takes the HP; `damage` is HP only.
 */
export function absorb(unit: Unit, full: number, pastBlock = false): { damage: number; blocked?: true; absorbed?: number } {
  if (breakShield(unit)) return { damage: 0, blocked: true };
  const cut = Math.round((full * (unit.turn?.stance ?? 0)) / 100);
  const absorbed = pastBlock ? 0 : Math.min(unit.block ?? 0, full - cut);
  if (absorbed) unit.block! -= absorbed;
  const damage = Math.min(unit.hp, full - cut - absorbed);
  unit.hp -= damage;
  if (damage) bump(unit, 'turn', 'lost', damage);
  if (unit.perks?.grit && cut + absorbed) (unit.tally ??= {}).grit = bump(unit, 'turn', 'reduced', cut + absorbed);
  return { damage, ...(absorbed ? { absorbed } : {}) };
}

/** Gives `unit` Block, with the event for the view. */
export function gainBlock(unit: Unit, gain: number, out: TickEvent[]): void {
  const more = Math.floor((gain * (100 + (unit.perks?.blockGain ?? 0))) / 100);
  const amount = hasRule(unit.statuses, 'halvesBlock') ? Math.floor(more / 2) : more;
  unit.block = (unit.block ?? 0) + amount;
  out.push({ type: 'block', unitId: unit.id, pos: { ...unit.pos }, amount });
}

/** A team's Block ends: enemies' when their team next acts, the hero's with the turn (D-157). */
function clearBlock(battle: Battle, team: Team): void {
  for (const u of battle.units) if (u.team === team) delete u.block;
}

/** Moves the unit if the tile is free and nothing holds it. Rooted stops steps, not dashes (D-118). */
function moveTo(battle: Battle, unit: Unit, to: Hex): TickEvent {
  const from = { ...unit.pos };
  // Blocked (or rooted since it started): stays put, time is still spent.
  const stepping = unit.current!.action.effect?.type === 'move';
  const moved = !(stepping && hasRule(unit.statuses, 'preventsMoving')) && isFree(battle, to);
  if (moved) unit.pos = to;
  return { type: 'move', unitId: unit.id, actionId: unit.current!.action.id, from, to, moved };
}

/** Hits every foe on `tiles`, then fires what that triggers on both sides. */
function resolveHit(battle: Battle, unit: Unit, effect: HitEffect, tiles: Hex[], dir = unit.current!.dir, skill = unit.current!.action.id): TickEvent[] {
  const melee = !!(effect.tags ?? unit.current?.action.tags)?.includes('melee');
  const hits: HitResult[] = [];
  const lit: Hex[] = [];
  const after: TickEvent[] = [];
  const victims: Unit[] = [];
  for (const tile of tiles) {
    const victim = unitAt(battle, tile);
    // ponytail: hits only the opposing team; friendly fire is a later keyword if wanted.
    // Once each: a unit pushed onto another of the hit's tiles isn't hit again.
    if (victim && victim.team !== unit.team && !hits.some((h) => h.unitId === victim.id)) {
      if (takeMark(victim)) lit.push({ ...victim.pos });
      victims.push(victim);
      hits.push(hit(battle, unit, victim, effect, dir, after));
    }
  }
  const dealt = hits.reduce((sum, h) => sum + h.damage, 0);
  // Not if the attacker went down in its own hit (pushed someone into a keg next to it).
  const healed = battle.units.includes(unit) ? Math.min(unit.stats.maxHp - unit.hp, healing((dealt * unit.stats.lifesteal) / 100, unit.stats)) : 0;
  unit.hp += healed;
  for (const [i, h] of hits.entries()) {
    const at = { skill, pos: h.pos, other: victims[i], hit: { back: h.back, melee, first: effect.first ?? true } };
    fire(battle, unit, 'hit', at, after);
    if (h.crit) fire(battle, unit, 'crit', at, after);
    if (h.killed) fire(battle, unit, 'kill', at, after);
    const victim = battle.units.find((u) => u.id === h.unitId);
    if (victim && h.blocked) fire(battle, victim, 'shielded', { pos: h.pos, other: unit, hit: { melee } }, after);
    if (victim) hurt(battle, victim, unit, h, melee, after);
  }
  setOffMarks(battle, unit, lit, after);
  return [{ type: 'hit', unitId: unit.id, actionId: skill, tiles: tiles.map((t) => ({ ...t })), hits, healed }, ...after];
}

function resolveEffect(battle: Battle, unit: Unit): TickEvent[] {
  const run = unit.current!;
  const effect = run.action.effect;
  startCooldown(battle, unit, run.action); // the action fires now
  if (run.action.charges) {
    addCharge(unit, run.action, -1);
    (unit.refills ??= {})[run.action.id] ??= battle.tick + 1 + reduceByPercent(run.action.recharge!, unit.stats.cooldownReduction);
  }
  (unit.used ??= {})[run.action.id] = (unit.used[run.action.id] ?? 0) + 1;
  unit.momentum -= run.action.cost ?? 0;
  if (run.action.mana) unit.mana -= run.action.mana;
  if (run.action.combo) unit.combo = (run.action.combo[0] + 1) % run.action.combo[1];
  const ahead = (n: number) => ({ q: unit.pos.q + HEX_DIRECTIONS[run.dir]!.q * n, r: unit.pos.r + HEX_DIRECTIONS[run.dir]!.r * n });
  const out: TickEvent[] = [];
  fire(battle, unit, 'use', { skill: run.action.id, pos: unit.pos }, out);
  // Ending the turn having done nothing: Swift uses this turn are doing something.
  if (!effect && Object.keys(unit.used).length === 1) fire(battle, unit, 'pass', { pos: unit.pos }, out);
  const go = (to: Hex) => {
    const move = moveTo(battle, unit, to);
    out.push(move);
    if (move.type !== 'move' || !move.moved) return;
    fire(battle, unit, 'move', { pos: move.from }, out);
    guardReact(battle, unit, move.from, out);
    const foe = unit.team === 'enemy' && battle.units.find((u) => u.team === 'player');
    if (foe) explodeAt(battle, foe, unit.pos, out);
  };
  if (run.action.winded) (unit.tally ??= {}).winded = battle.tick + 1;
  if (effect?.type === 'move') {
    const from = unit.pos;
    go(ahead(1));
    if (unit.pos !== from) unit.stepped = battle.tick;
    if (run.action.id === 'stride') delete unit.stride;
  }
  if (effect?.type === 'charge' && chargeTo(battle, unit, effect.range)) {
    const foe = getUnit(battle, unit.charging!.id);
    const dir = unit.charging!.dir;
    delete unit.charging;
    nudge(battle, foe, dir, out);
    const to = hexAdd(foe.pos, HEX_DIRECTIONS[(dir + 3) % 6]!);
    if (!hexEquals(to, unit.pos)) go(to);
    if (foe.hp > 0 && unit.perks?.chargeExposes) afflict(battle, foe, [VULNERABLE]);
  }
  if (effect?.type === 'line') out.push(...lineAttack(battle, unit, effect, run.dir));
  if (effect?.type === 'block') {
    if (effect.stance) (unit.turn ??= {}).stance = effect.stance;
    const amount = Math.round((unit.stats.power * effect.powerPercent) / 100);
    for (const tile of run.tiles) {
      const ally = unitAt(battle, tile);
      if (ally?.team === unit.team) gainBlock(ally, amount, out);
    }
    fire(battle, unit, 'block', { skill: run.action.id, pos: unit.pos }, out);
  }
  if (effect?.type === 'summon') {
    const tile = run.tiles[0];
    const own = battle.units.filter((u) => u.summonedBy === unit.id).length;
    if (tile && isFree(battle, tile) && own < effect.max) {
      const id = `${effect.unit.kind ?? 'unit'} ${unit.id}·${battle.tick}`;
      battle.units.push({ ...makeUnit({ ...effect.unit, id, team: unit.team, pos: tile, facing: unit.facing }), summonedBy: unit.id });
      out.push({ type: 'summon', unitId: unit.id, newId: id, pos: { ...tile } });
    }
  }
  if (effect?.type === 'dash') {
    const line = Array.from({ length: run.distance ?? effect.range }, (_, i) => ahead(i + 1));
    go(line.pop()!);
    const passed = line.filter((h) => unitAt(battle, h));
    if (passed.length && effect.powerPercent > 0) {
      const events = resolveHit(battle, unit, { type: 'hit', powerPercent: effect.powerPercent, pattern: [] }, passed);
      out.push(...events);
      const first = events[0];
      if (effect.refund && first?.type === 'hit') {
        const paid = first.hits.find((h) => (h.crit || h.killed) && !unit.turn?.[`refund:${h.unitId}`]);
        if (paid) {
          bump(unit, 'turn', `refund:${paid.unitId}`);
          bump(unit, 'turn', `pp:${run.action.id}`);
          unit.momentum = Math.min(MAX_MOMENTUM, unit.momentum + (run.action.cost ?? 0));
        }
      }
    }
    for (const h of passed) {
      const foe = unitAt(battle, h);
      if (!foe || foe.team === unit.team) continue;
      if (effect.shred) foe.stats.defense = Math.max(0, foe.stats.defense - effect.shred);
      if (effect.behind && hexDistance(foe.pos, unit.pos) === 1 && isBackAttack(foe, hexToward(unit.pos, foe.pos))) afflict(battle, foe, [VULNERABLE]);
    }
  }
  if (effect?.type === 'hit') {
    out.push(...resolveHit(battle, unit, effect, run.tiles));
    // Anyone's attack sets off a keg it reaches; one that pushes slides it instead (D-108).
    for (const t of run.tiles) {
      // A radial push (the upgraded flail) is aimed at units: kegs in its reach go off as before.
      const keg = effect.knockback && !effect.radial ? kegAt(battle, t) : undefined;
      if (keg) shoveKeg(battle, unit, keg, run.dir, effect.knockback!, out);
      else explodeAt(battle, unit, t, out, true);
    }
    const turner = unit.turned?.tick === battle.tick && battle.units.find((u) => u.id === unit.turned?.by);
    if (turner) {
      const allies = run.tiles.map((t) => unitAt(battle, t)).filter((u) => u !== undefined && u !== unit && u.team === unit.team) as Unit[];
      const damage = (v: Unit) => hitDamage(effect.powerPercent * 2, unit.stats, v.stats, false);
      if (allies.length) strike(battle, turner, 'turncoat', allies, damage, run.tiles, out);
    }
  }
  return out;
}

/** Tick end for one unit's statuses: count down (skipping the tick they were applied in). */
function tickStatuses(battle: Battle, unit: Unit): void {
  const dazed = () => unit.statuses.some((s) => s.id === 'dazed');
  const was = dazed();
  for (const s of unit.statuses) if (s.appliedTick < battle.tick) s.ticks--;
  unit.statuses = unit.statuses.filter((s) => s.ticks > 0);
  // Lasts through the unit's next turn. Not through applyStatus: Tenacity shortens debuffs, and this isn't one.
  if (was && !dazed()) unit.statuses.push({ id: 'steadied', ticks: 1, potency: 1, appliedTick: battle.tick });
}

/**
 * Resolves and ends the current tick, one step at a time. Units go in resolution order; an
 * action's effect happens on its first active tick, and each effect is yielded as an event
 * with the battle already updated up to that point. Then statuses count down, and
 * every action advances one tick. The tick only completes when the generator is run to the end.
 */
export function* tickSteps(battle: Battle): Generator<TickEvent, void, void> {
  for (const events of teamSteps(battle, 'player')) yield* events;
  for (const events of teamSteps(battle, 'enemy')) yield* events;
  yield* endTick(battle);
}

/** The first two parts of a tick: what one team does, unit by unit. Players go first. */
export function* teamSteps(battle: Battle, team: Team): Generator<TickEvent[], void, void> {
  if (team === 'enemy') clearBlock(battle, 'enemy'); // it lasted through the hero's tap
  for (const unit of resolutionOrder(battle)) {
    // Skip units killed or interrupted earlier in this tick.
    if (unit.team === team && unit.hp > 0 && unit.current && unit.current.elapsed === unit.current.action.windup) {
      yield resolveEffect(battle, unit);
    }
  }
}

/** A Swift action: it happens and the player is free again. Time doesn't move and enemies don't act. */
export function swiftAct(battle: Battle): TickEvent[] {
  const events = [...teamSteps(battle, 'player')].flat();
  endSwift(battle);
  return events;
}

/** Frees whoever just did something Swift. */
export function endSwift(battle: Battle): void {
  for (const u of battle.units) if (u.current && isSwift(u.current.action)) u.current = null;
}

/** The last part of a tick: statuses, then time moves on. */
export function* endTick(battle: Battle): Generator<TickEvent, void, void> {
  clearBlock(battle, 'player'); // before the 'turn' triggers, so a new turn's Block stays
  for (const unit of resolutionOrder(battle)) {
    tickStatuses(battle, unit);
    const out: TickEvent[] = [];
    fire(battle, unit, 'turn', { pos: unit.pos }, out);
    if (unit.stats.maxMana) unit.mana = Math.min(unit.stats.maxMana, (unit.mana ?? 0) + 1);
    yield* out;
  }
  for (const unit of battle.units) {
    delete unit.used; // PP refills
    delete unit.turn;
    delete unit.charging;
    if (!unit.current) continue;
    unit.current.elapsed++;
    if (unit.current.elapsed >= totalTicks(unit.current.action)) unit.current = null;
  }
  battle.tick++;
  for (const unit of battle.units) refill(battle, unit);
}

/** Resolves and ends the current tick in one go. Returns what happened, in order. */
export function tick(battle: Battle): TickEvent[] {
  return [...tickSteps(battle)];
}
