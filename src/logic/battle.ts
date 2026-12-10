// Battle state and the shared tick clock. Plain data, no rendering.

import { type Direction, type Hex, HEX_DIRECTIONS, hexAdd, hexDistance, hexEquals, hexLine, hexNeighbors, hexRotate, hexToward } from './hex.ts';
import { type Keyword, interrupts, validateKeywords } from './keywords.ts';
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
import { type StrikeKind, type Struck, type Trigger, explodeAt, fire, setOffMarks, strike, takeMark } from './triggers.ts';

export type Team = 'player' | 'enemy';
export type Phase = 'windup' | 'active' | 'recovery';

/** What an action does on its first active tick. */
export type Effect =
  | { type: 'move' } // step one tile in the action's direction
  /** Moves 2 to `range` tiles in a straight line, hitting every enemy passed (nobody at 0 damage). Rocks stop it, units don't. */
  | { type: 'dash'; range: number; powerPercent: number }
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
      /** Each foe hit bursts: this % of Power to every other foe next to it. */
      burstPercent?: number;
      /** Statuses on each foe hit directly. They go on after the bursts. */
      statuses?: StatusApplication[];
    }
  /** Hits taken while bracing deal half damage. */
  | { type: 'brace' }
  /** Calls a new unit onto a free tile next to the user, fixed when it starts; at most `max` of its own alive (D-121). */
  | { type: 'summon'; unit: Omit<UnitSpec, 'id' | 'pos' | 'team'>; max: number }
  | {
      type: 'hit';
      /** Damage as a % of the user's Power (200 = twice Power). See stats.ts hitDamage. */
      powerPercent: number;
      /** Always a crit (on top of the usual crit conditions). */
      crit?: boolean;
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
    };

/** An action: timing in ticks, effect, keywords. Content data. */
export type AttackTag = 'melee' | 'projectile' | 'spell';

export interface ActionDef {
  id: string;
  windup: number;
  active: number;
  recovery: number;
  effect?: Effect;
  keywords?: Keyword[];
  /** What kind of attack it is. Nodes go by these. */
  tags?: AttackTag[];
  /** Ticks after it fires before it can be started again (0 = none). Shortened by Cooldown Reduction. */
  cooldown?: number;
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
  /** Max HP, Power, Defense, Haste, ... (see stats.ts), with modifiers already applied. */
  stats: Stats;
  /** Orders enemies within a tick (higher first). The player always resolves first. A fixed property, not a stat. */
  speed: number;
  /** Direction of the unit's last action. */
  facing: Direction;
  /** Actions this unit can use (AI picks from these; a 'move' skill is how it walks). */
  skills: ActionDef[];
  /** Lasting effects (bleed, stun, ...). See statuses.ts. */
  statuses: Status[];
  /** null = idle, free to start an action. */
  current: RunningAction | null;
  /** Action id → the tick it can be started again. */
  cooldowns: Record<string, number>;
  /** Earned by fighting (see triggers), spent on actions with a cost. */
  momentum: number;
  /** Refills 1 a turn up to stats.maxMana, spent on actions with a mana cost (D-116). */
  mana: number;
  /** Shield pips left: each blocks one whole hit, collision or blast, then breaks for good (D-118). */
  shield?: number;
  /** The combo step it's on (0 = the first). A push sends it back to 0 (D-119). */
  combo?: number;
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
  guards?: boolean;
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
      ...(u.guards ? { guards: true } : {}),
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

/** Idle and not prevented by a status (e.g. stun) from starting an action. */
export function isFreeToAct(unit: Unit): boolean {
  return !unit.current && !hasRule(unit.statuses, 'preventsActions');
}

function removeUnit(battle: Battle, unit: Unit): void {
  battle.units.splice(battle.units.indexOf(unit), 1);
}

export function isFree(battle: Battle, h: Hex): boolean {
  return isPassable(battle, h) && !unitAt(battle, h);
}

/** Tiles the unit can step to right now: adjacent, on the board, unoccupied. None while rooted. */
export function moveTargets(battle: Battle, unitId: string): Hex[] {
  const unit = getUnit(battle, unitId);
  if (hasRule(unit.statuses, 'preventsMoving')) return [];
  return hexNeighbors(unit.pos).filter((h) => isFree(battle, h));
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
  if (effect?.type !== 'hit') return [];
  const tiles = effect.pattern.map((o) => hexAdd(pos, hexRotate(o, dir))).filter((h) => inArena(battle, h));
  if (!effect.projectile) return tiles;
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

/** The windup this unit would actually have for `action`, after Haste: never below 1 tick, unless it has none to begin with. */
export function effectiveWindup(unit: Unit, action: ActionDef): number {
  return Math.min(action.windup, Math.max(1, reduceByPercent(action.windup, unit.stats.haste)));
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
  validateKeywords(action.keywords);
  if (cooldownLeft(battle, unit, action) > 0) throw new Error(`${action.id} is on cooldown`);
  if ((action.cost ?? 0) > unit.momentum) throw new Error(`Not enough Momentum for ${action.id}`);
  if ((action.mana ?? 0) > (unit.mana ?? 0)) throw new Error(`Not enough Mana for ${action.id}`);
  const facing = dir ?? unit.facing;
  const effect = action.effect;
  if (effect?.type === 'move' && !canStep(battle, unit, facing)) {
    throw new Error(`Invalid move target for ${unitId}`);
  }
  unit.facing = facing;
  const own = { ...action, windup: effectiveWindup(unit, action) };
  unit.current = { action: own, elapsed: 0, dir: facing, ...(distance ? { distance } : {}), ...(target ? { target: { ...target } } : {}), tiles: hitTiles(battle, unit.pos, action, facing) };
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
  crit: boolean;
  /** Why it crit (null: it didn't). */
  why: CritReason | null;
  interrupted: boolean;
  killed: boolean;
  /** Statuses applied by this hit. */
  statuses: StatusId[];
  /** Where knockback pushed the unit, or null if it didn't move. */
  knockedTo: Hex | null;
  /** A shield pip took it: no damage (D-118). */
  blocked?: boolean;
}

/** One step of a tick, in order. Views play these one by one (later: animations). */
export type TickEvent =
  | { type: 'move'; unitId: string; actionId: string; from: Hex; to: Hex; moved: boolean }
  /** `healed`: HP the attacker got back from Lifesteal. */
  | { type: 'hit'; unitId: string; actionId: string; tiles: Hex[]; hits: HitResult[]; healed: number }
  /** `unitId` called `newId` onto `pos` (D-121). */
  | { type: 'summon'; unitId: string; newId: string; pos: Hex }
  /** A status doing something at tick end (e.g. bleed damage). */
  | { type: 'status'; unitId: string; status: StatusId; pos: Hex; damage: number; killed: boolean }
  /** Damage from something other than the hit itself (a blast, a collision, ...), by `unitId`. `pos`: where it exploded. `statuses`: what a slam put on the unit pushed (shown at the impact). */
  | { type: 'strike'; unitId: string; kind: StrikeKind; tiles: Hex[]; hits: Struck[]; pos?: Hex; statuses?: StatusId[]; everyone?: boolean }
  /** HP a trigger gave `unitId`. */
  | { type: 'heal'; unitId: string; pos: Hex; amount: number }
  /** A keg `unitId` pushed, sliding from one tile to another (it may then explode there). */
  | { type: 'shove'; unitId: string; from: Hex; to: Hex };

type HitEffect = Extract<Effect, { type: 'hit' }>;

/**
 * The hit travels the way the victim faces (±1 direction), so it comes from the victim's back half.
 * ponytail: uses the action's direction, not each tile's; fine while patterns point forward.
 */
function isBackAttack(victim: Unit, dir: Direction): boolean {
  const d = (dir - victim.facing + 6) % 6;
  return d === 0 || d === 1 || d === 5;
}

/** Why a hit crits. Crits come only from conditions, never chance. */
export type CritReason = 'crit skill' | 'dazed' | 'vulnerable' | 'winding up' | 'from behind';

/** Why any hit on this unit crits right now, wherever it comes from (a status, or mid-windup); null if none does. */
export function critState(victim: Unit): CritReason | null {
  const s = victim.statuses.find((x) => STATUS_RULES[x.id].critsAgainst);
  if (s) return s.id === 'dazed' ? 'dazed' : 'vulnerable';
  return phaseOf(victim) === 'windup' ? 'winding up' : null;
}

/** Why this hit crits: crit skills, a status or windup on the victim, or hitting it from behind. Null: no crit. */
function critReason(victim: Unit, effect: HitEffect, dir: Direction): CritReason | null {
  if (effect.crit) return 'crit skill';
  return critState(victim) ?? (isBackAttack(victim, dir) ? 'from behind' : null);
}

/** Cancels the victim's action; a committed skill still goes on cooldown. */
function cancelAction(battle: Battle, unit: Unit): void {
  const action = unit.current!.action;
  if (action.keywords?.includes('committed')) startCooldown(battle, unit, action);
  if (unit.combo) unit.combo = 0; // an interrupted combo starts over
  unit.current = null; // idle from the next tick
}

/** Puts statuses on a unit. */
function afflict(battle: Battle, victim: Unit, apps: StatusApplication[]): StatusId[] {
  for (const app of apps) {
    // ponytail: every status today is a debuff, so Tenacity shortens all of them; mark debuffs once buffs exist.
    applyStatus(victim.statuses, { ...app, ticks: reduceByPercent(app.ticks, victim.stats.tenacity) }, battle.tick);
    if (STATUS_RULES[app.id].preventsActions && victim.current) cancelAction(battle, victim); // e.g. stun cancels any action, unflinching or not
  }
  return apps.map((a) => a.id);
}

function hit(battle: Battle, attacker: Unit, victim: Unit, effect: HitEffect, dir: Direction, out: TickEvent[]): HitResult {
  const from = effect.radial ? hexToward(attacker.pos, victim.pos) : dir;
  const why = attacker.stats.critDamage > 100 ? critReason(victim, effect, from) : null;
  const crit = !!why;
  const full = hitDamage(effect.powerPercent, attacker.stats, victim.stats, crit, dealtPercent(attacker.statuses));
  const braced = victim.current?.action.effect?.type === 'brace';
  const blocked = breakShield(victim);
  const damage = blocked ? 0 : Math.min(victim.hp, braced ? Math.ceil(full / 2) : full);
  victim.hp -= damage;
  const result: HitResult = {
    unitId: victim.id,
    pos: { ...victim.pos },
    damage,
    crit,
    why,
    interrupted: false,
    killed: victim.hp === 0,
    statuses: [],
    knockedTo: null,
    ...(blocked ? { blocked } : {}),
  };
  if (result.killed) {
    removeUnit(battle, victim);
    return result;
  }
  if (phaseOf(victim) === 'windup' && interrupts(attacker.current?.action.keywords, victim.current?.action.keywords)) {
    cancelAction(battle, victim);
    result.interrupted = true;
  }
  const wasActing = !!victim.current;
  result.statuses.push(...afflict(battle, victim, effect.statuses ?? []));
  result.interrupted ||= wasActing && !victim.current;
  if (effect.knockback && victim.combo) victim.combo = 0; // pushed: its combo starts over (D-119)
  let pushed = 0;
  while (pushed < (effect.knockback ?? 0)) {
    const next = hexAdd(victim.pos, HEX_DIRECTIONS[dir]!);
    if (!isFree(battle, next)) {
      const other = unitAt(battle, next);
      const slammed = other?.team === victim.team ? [victim, other] : [victim];
      const wall = !other && effect.wallStatuses ? afflict(battle, victim, effect.wallStatuses) : [];
      const at = out.length;
      if (effect.collide) strike(battle, attacker, 'slam', slammed, (v) => hitDamage(effect.collide!, attacker.stats, v.stats, false), [], out);
      fire(battle, attacker, 'slam', { skill: attacker.current?.action.id, pos: victim.pos }, out);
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
  return result;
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
    if (!result.killed) fire(battle, unit, 'hurt', { pos: result.pos, other: s }, out);
    s.current = { action: { ...action, recovery: 2 }, elapsed: action.windup + action.active, dir, tiles: [] };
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
  out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent: effect.powerPercent, pattern: [] }, targets));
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
function resolveHit(battle: Battle, unit: Unit, effect: HitEffect, tiles: Hex[]): TickEvent[] {
  const run = unit.current!;
  const hits: HitResult[] = [];
  const lit: Hex[] = [];
  const after: TickEvent[] = [];
  for (const tile of tiles) {
    const victim = unitAt(battle, tile);
    // ponytail: hits only the opposing team; friendly fire is a later keyword if wanted.
    if (victim && victim.team !== unit.team) {
      if (takeMark(victim)) lit.push({ ...victim.pos });
      hits.push(hit(battle, unit, victim, effect, run.dir, after));
    }
  }
  const dealt = hits.reduce((sum, h) => sum + h.damage, 0);
  // Not if the attacker went down in its own hit (pushed someone into a keg next to it).
  const healed = battle.units.includes(unit) ? Math.min(unit.stats.maxHp - unit.hp, healing((dealt * unit.stats.lifesteal) / 100, unit.stats)) : 0;
  unit.hp += healed;
  for (const h of hits) {
    fire(battle, unit, 'hit', { skill: run.action.id, pos: h.pos }, after);
    if (h.killed) fire(battle, unit, 'kill', { skill: run.action.id, pos: h.pos }, after);
    const victim = battle.units.find((u) => u.id === h.unitId);
    if (victim) fire(battle, victim, 'hurt', { pos: h.pos, other: unit }, after);
  }
  setOffMarks(battle, unit, lit, after);
  return [{ type: 'hit', unitId: unit.id, actionId: run.action.id, tiles: tiles.map((t) => ({ ...t })), hits, healed }, ...after];
}

function resolveEffect(battle: Battle, unit: Unit): TickEvent[] {
  const run = unit.current!;
  const effect = run.action.effect;
  startCooldown(battle, unit, run.action); // the action fires now
  unit.momentum -= run.action.cost ?? 0;
  if (run.action.mana) unit.mana -= run.action.mana;
  if (run.action.combo) unit.combo = (run.action.combo[0] + 1) % run.action.combo[1];
  const ahead = (n: number) => ({ q: unit.pos.q + HEX_DIRECTIONS[run.dir]!.q * n, r: unit.pos.r + HEX_DIRECTIONS[run.dir]!.r * n });
  const out: TickEvent[] = [];
  const go = (to: Hex) => {
    const move = moveTo(battle, unit, to);
    out.push(move);
    if (move.type !== 'move' || !move.moved) return;
    fire(battle, unit, 'move', { pos: move.from }, out);
    guardReact(battle, unit, move.from, out);
    const foe = unit.team === 'enemy' && battle.units.find((u) => u.team === 'player');
    if (foe) explodeAt(battle, foe, unit.pos, out);
  };
  if (effect?.type === 'move') go(ahead(1));
  if (effect?.type === 'line') out.push(...lineAttack(battle, unit, effect, run.dir));
  if (effect?.type === 'brace') fire(battle, unit, 'brace', { pos: unit.pos }, out);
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
    if (passed.length && effect.powerPercent > 0) out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent: effect.powerPercent, pattern: [] }, passed));
  }
  if (effect?.type === 'hit') {
    out.push(...resolveHit(battle, unit, effect, run.tiles));
    // Anyone's attack sets off a keg it reaches; one that pushes slides it instead (D-108).
    for (const t of run.tiles) {
      const keg = effect.knockback ? kegAt(battle, t) : undefined;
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

/** Tick end for one unit's statuses: tick damage, then count down (skipping the tick they were applied in). */
function* tickStatuses(battle: Battle, unit: Unit): Generator<TickEvent, void, void> {
  for (const s of unit.statuses) {
    if (s.appliedTick >= battle.tick) continue;
    const damage = STATUS_RULES[s.id].tickDamage?.(s) ?? 0;
    if (damage > 0) {
      unit.hp = Math.max(0, unit.hp - damage);
      const killed = unit.hp === 0;
      if (killed) removeUnit(battle, unit);
      yield { type: 'status', unitId: unit.id, status: s.id, pos: { ...unit.pos }, damage, killed };
      if (killed) return;
    }
    s.ticks--;
  }
  unit.statuses = unit.statuses.filter((s) => s.ticks > 0);
}

/**
 * Resolves and ends the current tick, one step at a time. Units go in resolution order; an
 * action's effect happens on its first active tick, and each effect is yielded as an event
 * with the battle already updated up to that point. Then statuses tick (bleed, durations), and
 * every action advances one tick. The tick only completes when the generator is run to the end.
 */
export function* tickSteps(battle: Battle): Generator<TickEvent, void, void> {
  for (const events of teamSteps(battle, 'player')) yield* events;
  for (const events of teamSteps(battle, 'enemy')) yield* events;
  yield* endTick(battle);
}

/** The first two parts of a tick: what one team does, unit by unit. Players go first. */
export function* teamSteps(battle: Battle, team: Team): Generator<TickEvent[], void, void> {
  for (const unit of resolutionOrder(battle)) {
    // Skip units killed or interrupted earlier in this tick.
    if (unit.team === team && unit.hp > 0 && unit.current && unit.current.elapsed === unit.current.action.windup) {
      yield resolveEffect(battle, unit);
    }
  }
}

/** The last part of a tick: statuses, then time moves on. */
export function* endTick(battle: Battle): Generator<TickEvent, void, void> {
  for (const unit of resolutionOrder(battle)) {
    yield* tickStatuses(battle, unit);
    const out: TickEvent[] = [];
    fire(battle, unit, 'turn', { pos: unit.pos }, out);
    if (unit.stats.maxMana) unit.mana = Math.min(unit.stats.maxMana, (unit.mana ?? 0) + 1);
    yield* out;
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
