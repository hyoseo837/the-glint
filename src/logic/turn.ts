// One full turn: every player picks one thing, all of it happens, then every enemy acts. Nothing moves in between.
// Works for any number of players: wait for a choice from each, then resolve them together.

import { chooseAction } from './ai.ts';
import { type ActionDef, type Battle, type TickEvent, type Unit, battleResult, blinkSpot, canEnter, knivesOf, canStep, endSwift, endTick, heldBy, hitTiles, inArena, isFree, isFreeToAct, isReady, isSwift, kegAt, lineTargets, obstacleAt, pushedFoes, shotTarget, startAction, teamSteps, unitAt, isVulnerable, ticking, costOf, stuck } from './battle.ts';
import { REACH } from './hold.ts';
import { SMOKE_RANGE, canAssassinate, coinPrice, coinTiles, isHidden, smokeAt, whispers } from './smoke.ts';
import { robbable } from './loot.ts';
import { bounces } from './shot.ts';
import { recallable } from './barb.ts';
import { leapTiles } from './hunt.ts';
import { isGuarded } from './karma.ts';
import { bombsHeld, canMine } from './walls.ts';
import { canBuild, constructs, upgradable } from './beacons.ts';
import { holds, isWeapon, nailGun, overheated, scrapOf } from './forge.ts';
import { judging } from './smite.ts';
import { markTiles } from './talisman.ts';
import { canPay } from './time.ts';
import { hexKey } from './path.ts';
import { throwTiles } from './throw.ts';
import { type Direction, HEX_DIRECTIONS, type Hex, hexAdd, hexDistance, hexEquals, hexNeighbors, hexStraight, hexToward } from './hex.ts';

export interface Choice {
  unitId: string;
  action: ActionDef;
  dir?: Direction;
  distance?: number;
  /** A line attack aimed at a tile off the six straight lines (D-112), or where a thrown enemy goes. */
  target?: Hex;
  /** The enemy being thrown. */
  from?: Hex;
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
  for (const c of choices) startAction(battle, c.unitId, c.action, c.dir, c.distance, c.target, c.from);
}

/** Only if every player chose something Swift does the turn go on. */
export const endsTurn = (choices: Choice[]) => choices.length === 0 || choices.some((c) => !isSwift(c.action));

/** The turn goes on: everything was Swift, or something keeps it (an execution). */
export const keepsTurn = (battle: Battle, choices: Choice[]) => !endsTurn(choices) || battle.units.some((u) => u.turn?.again);

export function resolveTurn(battle: Battle, choices: Choice[]): TickEvent[] {
  startChoices(battle, choices);
  const events = [...teamSteps(battle, 'player')].flat();
  if (keepsTurn(battle, choices)) {
    endSwift(battle);
    return events;
  }
  events.push(...[...teamSteps(battle, 'enemy')].flat(), ...endTick(battle));
  if (!battleResult(battle)) enemiesDecide(battle);
  return events;
}

/** The tile a choice is aimed at: where a dash lands, or the neighbor it's done towards. Null if it has no direction. */
export function choiceTile(unit: Unit, c: Choice): Hex | null {
  if (c.target) return c.target;
  if (c.dir === undefined) return null;
  const d = HEX_DIRECTIONS[c.dir]!;
  const n = c.distance ?? 1;
  return { q: unit.pos.q + d.q * n, r: unit.pos.r + d.r * n };
}

/** Do nothing and let the turn pass: the End Turn button (D-158). */
export const WAIT: ActionDef = { id: 'wait', windup: 0, active: 1, recovery: 0 };

/** Ending the turn without acting. Always possible for a player free to act, so a turn never gets stuck. */
export const endTurn = (unit: Unit): Choice | null => (unit.team === 'player' && isFreeToAct(unit) ? { unitId: unit.id, action: WAIT } : null);

/** Everything the player can do now that isn't pointless (attacks have to hit someone). Passing is in it only when nothing else is (bots). */
export function legalChoices(battle: Battle, unit: Unit): Choice[] {
  const all = choicesOf(battle, unit);
  const pass = all.length ? null : endTurn(unit);
  return pass ? [pass] : all;
}

function choicesOf(battle: Battle, unit: Unit): Choice[] {
  if (!isFreeToAct(unit)) return [];
  // The hero can also aim a hit at a keg: to set it off, or to push it (D-108).
  const foeOn = (h: Hex) => {
    const u = unitAt(battle, h);
    return (!!u && u.team !== unit.team) || (unit.team === 'player' && (!!kegAt(battle, h) || (!!unit.perks?.deployer && u?.construct === 'beacon')));
  };
  // Relentless Stride: a Step toward an enemy the hero pushed is Swift.
  const prey = unit.perks?.stride && !unit.tally?.strode ? pushedFoes(battle, unit) : [];
  // Quick Step: the first Step of a turn is Swift. Rhythm Step: that, on the turn after a Flurry. Siege's mastery: every
  // Step on the first turn.
  const open = !!unit.perks?.openStep && battle.tick === 0;
  const ambush = !!unit.perks?.ambushStep && smokeAt(battle, unit.pos) && unit.stepped !== battle.tick;
  const elusive = (unit.turn?.moved ?? 0) < (unit.perks?.elusiveSteps ?? 0);
  const haste = !!unit.turn?.haste && (unit.turn.moved ?? 0) < 2;
  const holy = !!unit.perks?.holySteps && (unit.grace ?? 0) >= 15 && !unit.turn?.moved;
  const guardedStep = isGuarded(battle, unit) && (unit.turn?.moved ?? 0) < (unit.perks?.guiding ? 2 : 1);
  const quick = open || ambush || elusive || haste || holy || guardedStep || !!unit.turn?.freeStep || ((!!unit.perks?.quickStep || unit.tally?.swiftStep === battle.tick) && unit.stepped !== battle.tick);
  return unit.skills.flatMap((original): Choice[] => {
    // The nail gun takes the free attack's place.
    let action = holds(unit, 'nails') && isWeapon(original) ? nailGun(unit, original) : original;
    // Unbreakable Judge: one Smite for each enemy beside you that hasn't had it, Swift and free.
    if (judging(unit, action)) {
      const free = { ...action, mana: 0, pp: 99, tags: [...(action.tags ?? []), 'swift' as const] };
      const fresh = DIRECTIONS.filter((dir) => {
        const at = unitAt(battle, hexAdd(unit.pos, HEX_DIRECTIONS[dir]!));
        return !!at && at.team !== unit.team && !unit.turn?.[`judged:${at.id}`];
      });
      if (fresh.length) return fresh.map((dir) => ({ unitId: unit.id, action: free, dir }));
    }
    const effect = action.effect;
    const base = { unitId: unit.id, action };
    if (!canPay(unit, action) || !isReady(battle, unit, action) || scrapOf(unit, action) > (unit.scrap ?? 0)) return [];
    // Throwing the one Human Shield holds costs nothing.
    const held = effect?.type === 'throw' ? heldBy(battle, unit) : undefined;
    if (costOf(battle, unit, action) > unit.momentum && !held) return [];
    if (effect?.type === 'block' || effect?.type === 'watch') return [base];
    const aimAt = (target: Hex) => ({ ...base, dir: hexToward(unit.pos, target), target });
    const foes = battle.units.filter((u) => u.team !== unit.team);
    if (effect?.type === 'talisman') return markTiles(battle, unit, effect.range).map(aimAt);
    if (effect?.type === 'detonate') return battle.talismans?.length ? [base] : [];
    if (effect?.type === 'gather') return battle.tiles.filter((t) => hexDistance(unit.pos, t) <= effect.range && foes.some((f) => hexDistance(f.pos, t) <= 2 && hexDistance(f.pos, t) > 0)).map(aimAt);
    if (effect?.type === 'flame') return foes.filter((f) => hexDistance(unit.pos, f.pos) <= effect.range).map((f) => aimAt(f.pos));
    if (effect?.type === 'mirror' || effect?.type === 'manaSurge' || effect?.type === 'consecrate' || effect?.type === 'penance' || effect?.type === 'vow' || effect?.type === 'brace' || effect?.type === 'stoke' || effect?.type === 'repulse') return [base];
    if (effect?.type === 'temper') return unit.tally?.jammed || (holds(unit, effect.module) && !unit.perks?.partingShot) ? [] : [base];
    if (effect?.type === 'overdrive') return unit.turn?.overdrive ? [] : [base];
    if (effect?.type === 'electromagnet') return (unit.charge ?? 0) >= 5 ? [base] : [];
    if (effect?.type === 'ripOut') return foes.some((f) => hexDistance(unit.pos, f.pos) <= 4 && f.statuses.some((s) => s.id === 'rooted')) ? [base] : [];
    if (effect?.type === 'magnet') return foes.filter((f) => hexDistance(unit.pos, f.pos) <= 3).map((f) => aimAt(f.pos));
    if (effect?.type === 'deploy') {
      const up = effect.kind === 'crate' || effect.kind === 'barricade' ? [] : upgradable(battle, unit, effect.kind).map((c) => c.pos);
      const reach = 2 + (effect.kind === 'barricade' ? (unit.perks?.mortar ?? 0) : 0);
      const free = canBuild(battle, unit, effect.kind) ? battle.tiles.filter((t) => hexDistance(unit.pos, t) <= reach && isFree(battle, t)) : [];
      return [...free, ...up].map((t) => aimAt(t));
    }
    if (effect?.type === 'remotePulse') return constructs(battle, 'beacon').map((c) => aimAt(c.pos));
    if (effect?.type === 'focusFire') return constructs(battle, 'turret').length ? foes.map((f) => aimAt(f.pos)) : [];
    if (effect?.type === 'relocate') return constructs(battle).flatMap((c) => battle.tiles.filter((t) => hexDistance(c.pos, t) <= 3 && isFree(battle, t)).map((target) => ({ ...base, dir: hexToward(unit.pos, c.pos), from: c.pos, target })));
    if (effect?.type === 'teardown') return constructs(battle).filter((c) => hexDistance(unit.pos, c.pos) <= 2).map((c) => aimAt(c.pos));
    if (effect?.type === 'mine') {
      if (!canMine(battle, unit)) return [];
      const spots = battle.tiles.filter((t) => hexDistance(unit.pos, t) <= effect.range + (unit.perks?.longMine ?? 0) && isFree(battle, t) && !battle.mines?.some((m) => hexEquals(m.pos, t)));
      if (!unit.perks?.shaped) return spots.map((t) => aimAt(t));
      // Two taps: where, then which way it blows.
      return spots.flatMap((from) => DIRECTIONS.map((d) => hexAdd(from, HEX_DIRECTIONS[d]!)).filter((t) => inArena(battle, t)).map((target) => ({ ...base, dir: hexToward(unit.pos, from), from, target })));
    }
    if (effect?.type === 'slide') {
      const far = effect.range + (unit.perks?.longSlide ?? 0);
      return constructs(battle, 'barricade').filter((c) => hexDistance(unit.pos, c.pos) <= 3).flatMap((c) => battle.tiles.filter((t) => hexStraight(c.pos, t) && hexDistance(c.pos, t) >= 1 && hexDistance(c.pos, t) <= far).map((target) => ({ ...base, dir: hexToward(unit.pos, c.pos), from: c.pos, target })));
    }
    if (effect?.type === 'detonateMines') return battle.mines?.length ? [base] : [];
    if (effect?.type === 'satchel') return foes.filter((f) => hexDistance(unit.pos, f.pos) === 1 && bombsHeld(battle) < (unit.perks?.sticky ? 3 : 9)).map((f) => aimAt(f.pos));
    if (effect?.type === 'vent') return overheated(unit) ? DIRECTIONS.map((dir) => ({ ...base, dir })) : [];
    if (effect?.type === 'leap') return battle.tiles.filter((t) => hexDistance(unit.pos, t) <= effect.range && isFree(battle, t)).map((t) => aimAt(t));
    if (effect?.type === 'blessing') {
      const reach = effect.range + (unit.perks?.mandate && isGuarded(battle, unit) ? 2 : 0);
      return [base, ...foes.filter((f) => hexDistance(unit.pos, f.pos) <= reach).map((f) => aimAt(f.pos))];
    }
    if (effect?.type === 'holyBurst') return unit.grace ? [base] : [];
    // Yourself or an ally; an enemy too once a capstone lets it.
    if (effect?.type === 'mend') {
      const others = battle.units.filter((u) => u !== unit && (u.team === unit.team || unit.perks?.overload || unit.perks?.soulLink));
      return [base, ...others.filter((u) => hexDistance(unit.pos, u.pos) <= effect.range).map((u) => aimAt(u.pos))];
    }
    // On yourself, or on an enemy that is about to do something.
    if (effect?.type === 'moment') return [base, ...foes.filter((f) => f.current && hexDistance(unit.pos, f.pos) <= effect.range).map((f) => aimAt(f.pos))];
    if (effect?.type === 'echo') {
      // Wherever the last spell could go now, at no cost.
      const last = unit.skills.find((a) => a.id === unit.lastSpell);
      if (!last) return [];
      const free = { ...last, mana: 0, hpCost: 0, cooldown: 0, cost: 0 };
      const ghost: Unit = { ...unit, skills: [free], cooldowns: {}, used: {}, turn: { ...unit.turn, sealed: 1 } };
      return choicesOf(battle, ghost).map((c) => ({ ...c, action }));
    }
    if (effect?.type === 'phase') {
      const near = battle.units.filter((u) => u !== unit && hexDistance(unit.pos, u.pos) <= effect.range);
      if (!unit.perks?.weaver) return near.map((u) => aimAt(u.pos));
      // Space Weaver: two taps, any two within reach, the hero one of them or not.
      return near.flatMap((u) => [unit, ...near].filter((v) => v !== u).map((v) => ({ ...base, dir: hexToward(unit.pos, u.pos), from: u.pos, target: v.pos })));
    }
    if (effect?.type === 'banish') {
      return foes.filter((f) => hexDistance(unit.pos, f.pos) <= effect.range).flatMap((f) => battle.tiles.filter((t) => hexDistance(f.pos, t) <= effect.range && isFree(battle, t)).map((target) => ({ ...base, dir: hexToward(unit.pos, f.pos), from: f.pos, target })));
    }
    if (effect?.type === 'nova') return foes.some((f) => hexDistance(unit.pos, f.pos) === 1) ? [base] : [];
    if (effect?.type === 'area') return battle.tiles.filter((t) => hexDistance(unit.pos, t) <= effect.range && [t, ...hexNeighbors(t)].some(foeOn)).map(aimAt);
    if (effect?.type === 'bait') return battle.tiles.filter((t) => hexDistance(unit.pos, t) <= effect.range && isFree(battle, t)).map((target) => ({ ...base, dir: hexToward(unit.pos, target), target }));
    if (effect?.type === 'snare') {
      const tiles = leapTiles(battle, unit, effect.far);
      // A Driving Snare is two taps: where to leap, then which way it throws.
      if (!unit.perks?.driving) return tiles.map((target) => ({ ...base, dir: hexToward(unit.pos, target), target }));
      return tiles.flatMap((from) => hexNeighbors(unit.pos).filter((n) => inArena(battle, n)).map((target) => ({ ...base, dir: hexToward(unit.pos, from), from, target })));
    }
    // No cooldown in smoke, so not twice: Hidden already is Hidden.
    if (effect?.type === 'vanish') return isHidden(unit) ? [] : [base];
    if (effect?.type === 'recall') return recallable(battle, unit, effect.radius).length ? [base] : [];
    if (effect?.type === 'rope') return battle.units.filter((u) => u.team !== unit.team && hexDistance(u.pos, unit.pos) > 1 && hexDistance(u.pos, unit.pos) <= effect.range).map((f) => ({ ...base, dir: hexToward(unit.pos, f.pos), target: f.pos }));
    if (effect?.type === 'draw') return unit.tally?.heavy || !unit.perks?.headshot ? [] : [base];
    if (effect?.type === 'rain') return battle.tiles.filter((t) => hexDistance(unit.pos, t) <= effect.range && [t, ...hexNeighbors(t)].some(foeOn)).map((target) => ({ ...base, dir: hexToward(unit.pos, target), target }));
    // Bank Shot goes only where a straight arrow can't; Trick Shot Master lets every arrow turn.
    const turns = effect?.type === 'line' && action.tags?.includes('projectile') && !effect.loot && !effect.seeks && (effect.bank || unit.perks?.trick);
    const bounced = turns ? [...bounces(battle, unit, effect.range, effect.bank ? effect.bank + (unit.perks?.trick ?? 0) : 1).values()] : [];
    if (effect?.type === 'line' && effect.bank) return bounced.map((b) => ({ ...base, dir: hexToward(unit.pos, b.target), target: b.target }));
    if (effect?.type === 'smoke') return battle.tiles.filter((t) => hexDistance(unit.pos, t) <= SMOKE_RANGE).map((target) => ({ ...base, dir: hexToward(unit.pos, target), target }));
    if (effect?.type === 'venom') return battle.units.some((u) => u.team !== unit.team && (smokeAt(battle, u.pos) || hexDistance(u.pos, unit.pos) === 1)) ? [base] : [];
    if (effect?.type === 'ignite') return battle.units.some((u) => u.team !== unit.team && smokeAt(battle, u.pos)) ? [base] : [];
    if (effect?.type === 'coin') return (unit.gold ?? 0) >= coinPrice(unit) ? coinTiles(battle, unit).map((target) => ({ ...base, dir: hexToward(unit.pos, target), target })) : [];
    if (effect?.type === 'assassinate') return battle.units.filter((u) => u.team !== unit.team && canAssassinate(battle, unit, u)).map((f) => ({ ...base, dir: hexToward(unit.pos, f.pos), target: f.pos }));
    if (effect?.type === 'whisper') {
      return battle.units.filter((u) => u.team !== unit.team).flatMap((foe) => whispers(battle, unit, foe).map((w) => ({ ...base, dir: hexToward(unit.pos, foe.pos), from: foe.pos, target: w.target.pos })));
    }
    if (effect?.type === 'pushed') return pushedFoes(battle, unit).filter((f) => hexDistance(unit.pos, f.pos) > 1).map((f) => ({ ...base, dir: hexToward(unit.pos, f.pos), target: f.pos }));
    if (effect?.type === 'decoy') return battle.tiles.filter((t) => hexDistance(unit.pos, t) <= 2 && isFree(battle, t)).map((target) => ({ ...base, dir: hexToward(unit.pos, target), target }));
    if (effect?.type === 'snap') return unit.turn?.began && unit.turn.moved && unit.from && isFree(battle, unit.from) ? [{ ...base, dir: hexToward(unit.pos, unit.from), target: unit.from }] : [];
    if (effect?.type === 'filch') {
      // Next to the hero; Quick Fingers reaches anyone passed this turn too.
      return battle.units.filter((u) => u.team !== unit.team && (hexDistance(u.pos, unit.pos) === 1 || (unit.perks?.fingers && u.turn?.passed)) && robbable(battle, unit, u)).map((f) => ({ ...base, dir: hexToward(unit.pos, f.pos), target: f.pos }));
    }
    if (effect?.type === 'swap') return battle.units.some((u) => u.decoy) ? [base] : [];
    if (effect?.type === 'line' && effect.loot && !unit.loot?.length) return [];
    if (effect?.type === 'move') {
      const closer = (dir: Direction) => prey.some((p) => hexDistance(hexAdd(unit.pos, HEX_DIRECTIONS[dir]!), p.pos) < hexDistance(unit.pos, p.pos));
      const swiftAs = (id: string) => isReady(battle, unit, { ...action, id }) && { action: { ...action, id, tags: ['swift' as const] } };
      // Siege Juggernaut: a straight run of up to 3, through enemies and cracked rocks.
      if (unit.perks?.siege) {
        return runs(battle, unit, 3).map(({ dir, distance }) => ({
          ...base,
          dir,
          ...(distance > 1 && { distance }),
          ...(action.id === 'step' && quick && swiftAs('quick step')),
          ...(action.id === 'step' && closer(dir) && swiftAs('stride')),
        }));
      }
      const steps = DIRECTIONS.filter((dir) => canStep(battle, unit, dir)).map((dir): Choice => ({
        ...base,
        dir,
        ...(action.id === 'step' && quick && swiftAs('quick step')),
        ...(action.id === 'step' && closer(dir) && swiftAs('stride')),
      }));
      // Relentless Stride: a straight run that stops next to a pushed enemy, up to 3 tiles.
      const stride = action.id === 'step' && prey.length > 0 && !stuck(unit) && swiftAs('stride');
      const strides = stride ? DIRECTIONS.flatMap((dir): Choice[] => {
        const out: Choice[] = [];
        let h = unit.pos;
        for (let distance = 1; distance <= 3; distance++) {
          h = hexAdd(h, HEX_DIRECTIONS[dir]!);
          if (!canEnter(battle, unit, h)) break;
          if (distance > 1 && prey.some((p) => hexDistance(h, p.pos) === 1)) out.push({ ...base, ...stride, dir, distance });
        }
        return out;
      }) : [];
      return [...steps, ...strides];
    }
    if (effect?.type === 'trample') return runs(battle, unit, effect.range).map((r) => ({ ...base, ...r }));
    if (effect?.type === 'charge') {
      if (stuck(unit)) return [];
      // Any distance up to where the way is shut; past an enemy, the tiles left push it.
      return DIRECTIONS.flatMap((dir) => {
        const out: Choice[] = [];
        let h = unit.pos;
        for (let distance = 1; distance <= effect.range; distance++) {
          h = hexAdd(h, HEX_DIRECTIONS[dir]!);
          const foe = unitAt(battle, h);
          if (foe && foe.team !== unit.team) {
            for (let d = distance; d <= effect.range; d++) out.push({ ...base, dir, distance: d });
            break;
          }
          if (!canEnter(battle, unit, h)) break;
          out.push({ ...base, dir, distance });
        }
        return out;
      });
    }
    if (effect?.type === 'sidestep') return besideFree(battle, unit).map((target) => ({ ...base, dir: hexToward(unit.pos, target), target }));
    if (effect?.type === 'rupture') {
      return battle.units.filter((u) => u.team !== unit.team && hexDistance(u.pos, unit.pos) <= effect.radius && ticking(u)).map((f) => ({ ...base, dir: hexToward(unit.pos, f.pos), target: f.pos }));
    }
    if (effect?.type === 'blink') {
      return knivesOf(battle).flatMap((k) => {
        const target = blinkSpot(battle, unit, k);
        return target ? [{ ...base, dir: hexToward(unit.pos, target), target }] : [];
      });
    }
    if (effect?.type === 'provoke') return battle.units.some((u) => u.team !== unit.team && hexDistance(u.pos, unit.pos) <= effect.radius) ? [base] : [];
    if (effect?.type === 'reversal') {
      // An enemy next to the hero; with Inner Trip, one further off too.
      const reach = unit.perks?.innerTrip ? REACH : 1;
      return battle.units.filter((u) => u.team !== unit.team && hexDistance(u.pos, unit.pos) <= reach).map((f) => ({ ...base, dir: hexToward(unit.pos, f.pos), target: f.pos }));
    }
    if (effect?.type === 'cry') return battle.units.some((u) => u.team !== unit.team && hexDistance(u.pos, unit.pos) <= effect.radius) ? [base] : [];
    if (effect?.type === 'grab' || effect?.type === 'stomp') return besides(battle, unit).map((f) => ({ ...base, dir: hexToward(unit.pos, f.pos) }));
    if (effect?.type === 'shatter') return battle.units.some((u) => u.team !== unit.team && hexDistance(u.pos, unit.pos) <= effect.radius && isVulnerable(u)) ? [base] : [];
    if (effect?.type === 'throw' || effect?.type === 'toss') {
      // A boss stays where it is.
      return besides(battle, unit).filter((f) => !f.boss).flatMap((f) => {
        const free = held === f;
        if (!free && (action.cost ?? 0) > unit.momentum) return [];
        const to = effect.type === 'throw' ? throwTiles(battle, unit, f.pos, effect.range) : DIRECTIONS.map((d) => hexAdd(unit.pos, HEX_DIRECTIONS[d]!)).filter((h) => isFree(battle, h));
        return to.map((target) => ({ ...base, ...(free && { action: { ...action, cost: 0 } }), dir: hexToward(unit.pos, f.pos), from: f.pos, target }));
      });
    }
    if (effect?.type === 'hit' && effect.radial) return hitTiles(battle, unit.pos, action, 0).some(foeOn) ? [base] : [];
    if (effect?.type === 'hit') return DIRECTIONS.filter((dir) => inArena(battle, hexAdd(unit.pos, HEX_DIRECTIONS[dir]!)) && hitTiles(battle, unit.pos, action, dir).some(foeOn)).map((dir) => ({ ...base, dir }));
    if (effect?.type === 'line' && effect.seeks) {
      // A spell: any foe or keg within range, whatever is on the way.
      // Throwing Knife goes to a free tile too.
      return battle.tiles.filter((t) => hexDistance(unit.pos, t) <= effect.range && (foeOn(t) || (effect.knife && (isFree(battle, t) || !!unitAt(battle, t)?.construct))) && !hexEquals(t, unit.pos)).map((target) => ({ ...base, dir: hexToward(unit.pos, target), target }));
    }
    if (effect?.type === 'line') {
      const straight = DIRECTIONS.filter((dir) => lineTargets(battle, unit, effect, dir).length > 0).map((dir) => ({ ...base, dir }));
      if (!effect.anywhere) {
        const direct = new Set(straight.map((c) => hexKey(lineTargets(battle, unit, effect, c.dir)[0]!)));
        return [...straight, ...bounced.filter((b) => !direct.has(hexKey(b.target))).map((b) => ({ ...base, dir: hexToward(unit.pos, b.target), target: b.target }))];
      }
      // Aimed anywhere in range: every foe or keg off the straight lines that a shot would reach first.
      const aimed = battle.tiles.filter((t) => {
        if (hexStraight(unit.pos, t) || hexDistance(unit.pos, t) > effect.range || !foeOn(t)) return false;
        const first = shotTarget(battle, unit.pos, t);
        return !!first && hexEquals(first, t);
      });
      return [...straight, ...aimed.map((target) => ({ ...base, dir: hexToward(unit.pos, target), target }))];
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

/** The enemies next to it. */
const besides = (battle: Battle, unit: Unit) => battle.units.filter((u) => u.team !== unit.team && hexDistance(u.pos, unit.pos) === 1);

const besideFree = (battle: Battle, unit: Unit) => DIRECTIONS.map((d) => hexAdd(unit.pos, HEX_DIRECTIONS[d]!)).filter((h) => isFree(battle, h));

/** The straight runs through enemies and cracked rocks: each direction, up to `range` tiles or a solid rock. */
function runs(battle: Battle, unit: Unit, range: number): { dir: Direction; distance: number }[] {
  if (stuck(unit)) return [];
  return DIRECTIONS.flatMap((dir) => {
    const out: { dir: Direction; distance: number }[] = [];
    let h = unit.pos;
    for (let distance = 1; distance <= range; distance++) {
      h = hexAdd(h, HEX_DIRECTIONS[dir]!);
      const block = obstacleAt(battle, h);
      if (!inArena(battle, h) || (block?.blocksMovement && !block.breakable)) break;
      out.push({ dir, distance });
    }
    return out;
  });
}

export interface Outcome {
  /** HP the unit loses to hits, before any healing. */
  hpLost: number;
  healed: number;
  /** How many enemies get hurt, and how much each loses (by unit id). Shown only on request (D-094). */
  hit: number;
  dealt: Record<string, number>;
  /** How much of that their Block soaks, by unit id (D-157). */
  absorbed: Record<string, number>;
  /** Enemies dazed, and explosions set off. */
  dazed: number;
  booms: number;
  momentum: number;
  /** Tiles a keg it sets off would blast (the hero too, if standing there). */
  blast: Hex[];
  /** One of its hits crits; one is a back attack. */
  crit: boolean;
  back: boolean;
  /** Its hits a shield pip takes instead (D-118). */
  blocked: number;
  /** Sentries it makes strike, on anyone (D-120). */
  guarded: number;
  /** Every enemy it moves or newly Dazes, in the order they move: where from and to, and what it runs into. */
  shoves: Shove[];
  /** Where a rush or a run leaves the user. */
  end?: Hex;
}

export interface Shove {
  unitId: string;
  /** Each slide; empty for one Dazed where it stands. */
  path: { from: Hex; to: Hex; bump?: Hex }[];
  /** Where it ends up (or died). */
  end: Hex;
  dazed: boolean;
  /** Staggered, or would be if its attack weren't unflinching (`held`). */
  stagger: boolean;
  /** Newly Vulnerable. */
  vulnerable: boolean;
  held: boolean;
  killed: boolean;
}

function shovesOf(before: Battle, after: Battle, events: TickEvent[]): Shove[] {
  const foes = new Map(before.units.filter((u) => u.team === 'enemy').map((u) => [u.id, u]));
  const out = new Map<string, Shove>();
  const of = (id: string) => out.get(id) ?? out.set(id, { unitId: id, path: [], end: foes.get(id)!.pos, dazed: false, stagger: false, vulnerable: false, held: false, killed: false }).get(id)!;
  for (const e of events) {
    if (e.type === 'stagger' && foes.has(e.unitId)) {
      const s = of(e.unitId);
      s.stagger = true;
      s.held ||= !!e.held;
    }
    if (e.type === 'move' && (e.actionId === 'push' || e.actionId === 'thrown') && foes.has(e.unitId)) {
      const s = of(e.unitId);
      s.path.push({ from: e.from, to: e.to, ...(e.bump && { bump: e.bump }) });
      s.end = e.to;
    }
    if (e.type === 'strike' && e.kind === 'slam') for (const h of e.hits) if (foes.has(h.unitId)) of(h.unitId);
    if (e.type === 'hit' || e.type === 'strike') for (const h of e.hits) if (h.killed && foes.has(h.unitId)) of(h.unitId).killed = true;
  }
  // Newly put on, or (a Daze) started over.
  const got = (u: Unit, id: 'dazed' | 'vulnerable') => {
    const now = u.statuses.find((s) => s.id === id);
    return !!now && (!foes.get(u.id)!.statuses.some((s) => s.id === id) || (id === 'dazed' && now.appliedTick >= before.tick));
  };
  for (const u of after.units) {
    if (!foes.has(u.id)) continue;
    if (got(u, 'dazed')) of(u.id).dazed = true;
    // Only on one a push touched: other sources show on the unit itself.
    if (out.has(u.id) && got(u, 'vulnerable')) of(u.id).vulnerable = true;
  }
  // A kill that moved nothing isn't a shove: its HP bar already says it.
  return [...out.values()].filter((s) => s.path.length || s.dazed || s.stagger || s.vulnerable);
}

/** What a choice would lead to this turn. Exact (nothing is random), unless another player gets in the way. */
export function preview(battle: Battle, choice: Choice): Outcome {
  const copy = structuredClone(battle);
  const before = copy.units.find((u) => u.id === choice.unitId)!;
  const momentum = before.momentum;
  const out: Outcome = { hpLost: 0, healed: 0, hit: 0, dealt: {}, absorbed: {}, dazed: 0, booms: 0, momentum: 0, blast: [], crit: false, back: false, blocked: 0, guarded: 0, shoves: [] };
  const paid = before.tally?.paid ?? 0;
  const events = resolveTurn(copy, [choice]);
  // HP paid for a spell is HP lost too.
  out.hpLost += (before.tally?.paid ?? 0) - paid;
  out.shoves = shovesOf(battle, copy, events);
  out.dazed = out.shoves.filter((s) => s.dazed && !s.killed).length;
  for (const e of events) {
    if (e.type === 'heal' && e.unitId === choice.unitId) out.healed += e.amount;
    if (e.type === 'move' && (e.actionId === 'rush' || (e.unitId === choice.unitId && ['charge', 'trample'].includes(choice.action.effect?.type ?? '')))) out.end = e.to;
    // The Decoy's hits heal the hero too.
    if (e.type === 'hit' && (e.unitId === choice.unitId || e.actionId === 'phantom decoy')) out.healed += e.healed;
    if (e.type === 'hit' && e.unitId === choice.unitId) for (const h of e.hits) {
      out.crit ||= h.crit;
      out.back ||= h.back;
    }
    if (e.type === 'hit' && e.actionId === 'guard') out.guarded++;
    if (e.type !== 'hit' && e.type !== 'strike') continue;
    if (e.type === 'strike' && (e.kind === 'blast' || e.kind === 'mark')) out.booms++;
    if (e.type === 'strike' && e.everyone && e.unitId === choice.unitId) out.blast.push(...e.tiles);
    for (const h of e.hits) {
      if (h.blocked && e.unitId === choice.unitId) out.blocked++;
      if (h.unitId === choice.unitId) out.hpLost += h.damage;
      else {
        out.dealt[h.unitId] = (out.dealt[h.unitId] ?? 0) + h.damage;
        if (h.absorbed) out.absorbed[h.unitId] = (out.absorbed[h.unitId] ?? 0) + h.absorbed;
      }
    }
  }
  return { ...out, hit: Object.keys(out.dealt).length, momentum: before.momentum - momentum };
}
