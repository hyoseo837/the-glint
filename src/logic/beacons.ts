// The Engineer's turrets and beacons (content/engineer.ts, axis 2). A construct is an ally that never acts on its own.

import { type ActionDef, type Battle, type Effect, type TickEvent, type Unit, VULNERABLE, afflict, bump, createUnit, gainBlock, isFree, isVulnerable, relocate } from './battle.ts';
import { bleed } from './bleed.ts';
import { decoyGone } from './decoy.ts';
import { gainScrap } from './forge.ts';
import { type Hex, hexDistance, hexEquals, hexLine, hexStraight, hexToward } from './hex.ts';
import { push } from './push.ts';
import { hitDamage } from './stats.ts';
import { burn } from './talisman.ts';
import { MAX_MOMENTUM, strike } from './triggers.ts';

export type Construct = 'turret' | 'beacon' | 'crate' | 'barricade';

const enemiesOf = (battle: Battle, hero: Unit) => battle.units.filter((u) => u.team !== hero.team && u.hp > 0);
const heroOf = (battle: Battle) => battle.units.find((u) => u.team === 'player' && !u.decoy);
export const constructs = (battle: Battle, kind?: Construct) => battle.units.filter((u) => u.construct && u.hp > 0 && (!kind || u.construct === kind));
export const constructAt = (battle: Battle, pos: Hex) => constructs(battle).find((u) => hexEquals(u.pos, pos));
const once = (unit: Unit, key: string) => !unit.turn?.[key] && !!bump(unit, 'turn', key);
const nearest = (units: Unit[], from: Hex) => [...units].sort((a, b) => hexDistance(a.pos, from) - hexDistance(b.pos, from))[0];

export const maxLevel = (hero: Unit) => (hero.perks?.fortress ? 3 : hero.perks?.upgrade ? 2 : 1);
export const canBuild = (battle: Battle, hero: Unit, kind: Construct) =>
  constructs(battle, kind).length < (kind === 'barricade' ? 3 + (hero.perks?.moreWalls ?? 0) : kind === 'crate' ? 1 : 2 + (hero.perks?.moreBuilds ?? 0));
/** What Deploy can upgrade: your own, next to you (within 3 with Remote Mod). */
export const upgradable = (battle: Battle, hero: Unit, kind: Construct) =>
  constructs(battle, kind).filter((u) => (u.level ?? 1) < maxLevel(hero) && hexDistance(u.pos, hero.pos) <= (hero.perks?.remoteMod ? 3 : 1));

export function deploy(battle: Battle, hero: Unit, kind: Construct, at: Hex, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const old = constructAt(battle, at);
  if (old) return upgrade(battle, hero, old, out);
  if (hero.tally) delete hero.tally.freeDeploy;
  if (kind === 'barricade') (hero.tally ??= {}).walled = 1;
  const base = kind === 'turret' ? 20 : kind === 'beacon' ? (perk.lightBeacons ?? 15) : kind === 'barricade' ? 12 + (perk.sturdy ?? 0) : 15 + (perk.nailedShut ?? 0);
  const hp = base + (perk.toughBuild ?? 0);
  let n = 1;
  while (battle.units.some((u) => u.id === `${kind} ${n}`)) n++;
  const unit = createUnit({ id: `${kind} ${n}`, team: hero.team, pos: at, hp, facing: hero.facing });
  unit.decoy = true;
  if (kind === 'barricade' && perk.rebar) unit.perks = { knockbackResist: 9 };
  unit.construct = kind;
  unit.born = battle.tick * 10 + n;
  battle.units.push(unit);
  out.push({ type: 'summon', unitId: hero.id, newId: unit.id, pos: { ...at } });
}

function upgrade(battle: Battle, hero: Unit, unit: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  unit.level = (unit.level ?? 1) + 1;
  const max = unit.stats.maxHp + (unit.level === 3 ? 30 : 15);
  unit.stats = { ...unit.stats, maxHp: max };
  unit.hp = max;
  if (perk.shieldGen && (hero.tally?.generated ?? 0) < perk.shieldGen) {
    bump(hero, 'tally', 'generated');
    for (const u of [unit, hero]) u.shield = (u.shield ?? 0) + 1;
  }
  if (perk.upgradeBlock) bump(hero, 'tally', 'frameBlock', perk.upgradeBlock);
}

/** Turret fire at one enemy. */
function fireAt(battle: Battle, hero: Unit, turret: Unit, foe: Unit, extra: number, module: string | undefined, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const shot = bump(hero, 'turn', `shots:${turret.id}`);
  let power = ((170 + (perk.turretUp ?? 0)) * (100 + extra + (perk.amplified ?? 0) + ((turret.level ?? 1) > 1 ? 35 : 0))) / 100;
  if (perk.gatling) power *= 1.25 ** (shot - 1);
  power = Math.round(power);
  if (perk.gatling && once(hero, `gat:${foe.id}`)) afflict(battle, foe, [VULNERABLE]);
  const crit = isVulnerable(foe) && !foe.shield;
  if (crit) foe.statuses = foe.statuses.filter((s) => s.id !== 'vulnerable');
  const flat = perk.gold ? Math.min(12, Math.floor((hero.gold ?? 0) / 50)) : 0;
  const stats = { ...hero.stats, critDamage: hero.stats.critDamage + (perk.longAim ?? 0) + (perk.pierceShot ? 35 : 0) };
  const damage = (v: Unit) => hitDamage(power, stats, { ...v.stats, defense: perk.pierceShot ? Math.floor(v.stats.defense * 0.7) : v.stats.defense }, crit, 100, flat);
  const at = { ...foe.pos };
  strike(battle, hero, 'burst', [foe], damage, [at], out, turret.pos);
  if (perk.heavyTurret && (turret.level ?? 1) > 1) {
    const beside = enemiesOf(battle, hero).filter((u) => u !== foe && hexDistance(u.pos, at) === 1);
    if (beside.length) strike(battle, hero, 'blast', beside, (v) => Math.floor((damage(v) * 2) / 5), [], out, at);
  }
  if (foe.hp <= 0) return;
  if (module === 'saw') bleed(battle, hero, foe, 1, out);
  if (module === 'heat') burn(hero, foe, 1);
  if (module === 'vibration') push(battle, hero, foe, hexToward(turret.pos, foe.pos), 1, { collide: 100 }, out);
}

const reachOf = (hero: Unit) => 4 + (hero.perks?.longAim ? 1 : 0);
export const pulseRadius = (hero: Unit, beacon: Unit) => ((beacon.level ?? 1) > 2 ? 5 : 3 + (hero.perks?.pulseUp ?? 0));

interface Pulse {
  relayed?: boolean;
  /** Beacons already set off in this chain. */
  done?: Set<string>;
  /** Turrets hit this much harder (Remote Pulse with Clean Signal). */
  extra?: number;
  module?: string;
}

/** A beacon goes off: the turrets in its reach fire, and what else it has. */
export function pulse(battle: Battle, hero: Unit, beacon: Unit, out: TickEvent[], how: Pulse = {}): void {
  const perk = hero.perks ?? {};
  const done = how.done ?? new Set<string>();
  if (done.has(beacon.id) || beacon.hp <= 0) return;
  const limit = perk.hyper ?? (perk.sensor ? 4 : 3);
  const free = how.relayed && perk.efficient;
  if (!free && (hero.turn?.[`pulse:${beacon.id}`] ?? 0) >= limit) return;
  if (!free) bump(hero, 'turn', `pulse:${beacon.id}`);
  done.add(beacon.id);
  const radius = pulseRadius(hero, beacon);
  const inside = () => enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, beacon.pos) <= radius);
  if (perk.grid) for (const u of inside()) if (once(hero, `grid:${u.id}`)) afflict(battle, u, [VULNERABLE]);
  if (perk.interference) for (const u of inside()) (hero.turn ??= {})[`interfered:${u.id}`] = 1;
  if ((beacon.level ?? 1) > 1) {
    const near = enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, beacon.pos) === 1);
    if (near.length) strike(battle, hero, 'blast', near, (v) => hitDamage(80, hero.stats, v.stats, false), [], out, beacon.pos);
  }
  const synced = !!how.relayed && !!perk.synced && once(hero, 'synced');
  for (const turret of constructs(battle, 'turret')) {
    if (hexDistance(turret.pos, beacon.pos) > radius) continue;
    const shots = ((turret.level ?? 1) > 2 ? 2 : 1) * (how.relayed && perk.grid ? 2 : 1);
    for (let i = 0; i < shots; i++) {
      const range = enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, turret.pos) <= reachOf(hero));
      const foe = synced ? [...range].sort((a, b) => a.hp - b.hp)[0] : nearest(range, turret.pos);
      if (!foe) break;
      if (synced) afflict(battle, foe, [VULNERABLE]);
      fireAt(battle, hero, turret, foe, how.extra ?? 0, how.module, out);
    }
  }
  if (perk.fieldLines) {
    const others = constructs(battle, 'beacon').filter((b) => b !== beacon && hexStraight(b.pos, beacon.pos));
    const caught = enemiesOf(battle, hero).filter((u) => others.some((b) => hexLine(beacon.pos, b.pos).some((t) => hexEquals(t, u.pos))));
    if (caught.length) strike(battle, hero, 'blast', caught, (v) => hitDamage(perk.fieldLines!, hero.stats, v.stats, false), [], out, beacon.pos);
  }
  if (!perk.relay) return;
  for (const next of constructs(battle, 'beacon')) {
    if (done.has(next.id) || hexDistance(next.pos, beacon.pos) > radius) continue;
    bump(hero, 'turn', 'relays');
    pulse(battle, hero, next, out, { ...how, relayed: true, done });
  }
}

/** The nearest beacon goes off (Shock Return, Combo Sync). */
function pulseNearest(battle: Battle, hero: Unit, from: Hex, out: TickEvent[]): void {
  const beacon = nearest(constructs(battle, 'beacon'), from);
  if (beacon) pulse(battle, hero, beacon, out);
}

/** Impact Sensor's mastery: every 3rd pulse it starts gives a Scrap, once a turn. */
function sensed(hero: Unit): void {
  if (hero.perks?.sensorScrap && bump(hero, 'tally', 'sensed') % 3 === 0 && once(hero, 'sensed')) gainScrap(hero, 1);
}

/** Impact Sensor: a unit thrown into a beacon sets it off. */
export function bumpedBeacon(battle: Battle, hero: Unit, beacon: Unit, out: TickEvent[]): void {
  if (!hero.perks?.sensor || beacon.hp <= 0) return;
  pulse(battle, hero, beacon, out);
  sensed(hero);
}

/** An enemy's hit landed on a construct. */
export function constructHit(battle: Battle, unit: Unit, attacker: Unit, out: TickEvent[]): void {
  const hero = heroOf(battle);
  if (!hero) return;
  const perk = hero.perks ?? {};
  if (perk.shockReturn && attacker.hp > 0) {
    strike(battle, hero, 'strikeBack', [attacker], (v) => hitDamage(perk.shockReturn!, hero.stats, v.stats, false), [], out);
    pulseNearest(battle, hero, unit.pos, out);
  }
  if (perk.sensor && unit.construct === 'beacon') {
    pulse(battle, hero, unit, out);
    sensed(hero);
  }
}

/** A construct was destroyed or torn down; it's off the board already. */
export function constructGone(battle: Battle, unit: Unit, out: TickEvent[]): void {
  const hero = heroOf(battle);
  if (!hero) return;
  const perk = hero.perks ?? {};
  if (perk.levelScrap && (unit.level ?? 1) > 1) gainScrap(hero, 1);
  if (!perk.demolish) return;
  const radius = perk.demolish;
  const tiles = battle.tiles.filter((t) => hexDistance(t, unit.pos) <= radius);
  const near = enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, unit.pos) <= radius);
  if (near.length) strike(battle, hero, 'blast', near, (v) => hitDamage(360 * (unit.unstable ? 2 : 1), hero.stats, { ...v.stats, defense: 0 }, false), tiles, out, unit.pos);
  for (const u of near) {
    if (u.hp <= 0) continue;
    afflict(battle, u, [{ id: 'vulnerable', ticks: 1 }]);
    if (perk.demolishBurn) burn(hero, u, 2);
  }
  gainScrap(hero, 1);
  (hero.tally ??= {}).freeDeploy = 1;
}

function teardown(battle: Battle, hero: Unit, unit: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const level = unit.level ?? 1;
  gainScrap(hero, level + (perk.salvage && once(hero, 'salvaged') ? 1 : 0));
  const near = enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, unit.pos) === 1);
  const pos = { ...unit.pos };
  decoyGone(battle, unit, out);
  if (near.length) strike(battle, hero, 'blast', near, (v) => hitDamage(perk.shrapnelSpray ?? 160, hero.stats, v.stats, false), [], out, pos);
  for (const u of near) {
    if (u.hp <= 0) continue;
    if (perk.shrapnelSpray) bleed(battle, hero, u, 2, out);
    push(battle, hero, u, hexToward(pos, u.pos), 1, { collide: 100 }, out);
  }
  if (perk.teardownBlock) bump(hero, 'turn', 'torn', perk.teardownBlock);
  if (perk.retreat && once(hero, 'retreat')) (hero.turn ??= {}).freeStep = 1;
}

export function buildEffect(battle: Battle, hero: Unit, effect: Effect, target: Hex | undefined, from: Hex | undefined, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  if (effect.type === 'deploy' && target) deploy(battle, hero, effect.kind, target, out);
  if (effect.type === 'remotePulse' && target) {
    const beacon = constructAt(battle, target);
    if (beacon) pulse(battle, hero, beacon, out, { extra: perk.cleanSignal ?? 0 });
  }
  if (effect.type === 'focusFire' && target) {
    const foe = enemiesOf(battle, hero).find((u) => hexEquals(u.pos, target));
    if (foe && perk.tracer) afflict(battle, foe, [VULNERABLE]);
    for (const turret of constructs(battle, 'turret')) if (foe && foe.hp > 0 && hexDistance(turret.pos, foe.pos) <= reachOf(hero)) fireAt(battle, hero, turret, foe, 0, undefined, out);
  }
  if (effect.type === 'relocate' && from && target) {
    const unit = constructAt(battle, from);
    if (!unit || !isFree(battle, target)) return;
    relocate(battle, unit, target, 'relocate', out);
    if (perk.wellOiled) unit.hp = Math.min(unit.stats.maxHp, unit.hp + perk.wellOiled);
  }
  if (effect.type === 'teardown' && target) {
    const unit = constructAt(battle, target);
    if (unit) teardown(battle, hero, unit, out);
  }
}

/** After the hero's action: beacons its hits reached, combos, and the belt. */
export function buildAfter(battle: Battle, hero: Unit, action: ActionDef, tiles: Hex[], out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const turn = (hero.turn ??= {});
  if (action.effect?.type === 'line') {
    for (const beacon of constructs(battle, 'beacon').filter((b) => tiles.some((t) => hexEquals(t, b.pos)))) {
      const module = perk.signalAmp ? hero.modules?.at(-1)?.id : undefined;
      for (let i = 0; i < (perk.sensor ? (action.effect.hits ?? 1) : 1); i++) {
        pulse(battle, hero, beacon, out, { module });
        if (perk.sensor) sensed(hero);
      }
      if (perk.backflowBlock) turn.backflow = 1;
      if (perk.swiftSignal && once(hero, 'signal')) turn.again = 1;
    }
    const counts: Record<string, number> = {};
    for (const e of out) if (e.type === 'hit' && e.unitId === hero.id) for (const h of e.hits) counts[h.unitId] = (counts[h.unitId] ?? 0) + 1;
    if (perk.comboSync && Object.values(counts).some((n) => n >= 3) && once(hero, 'combo')) pulseNearest(battle, hero, hero.pos, out);
  }
  if (action.effect?.type !== 'move' && (action.cooldown || action.pp || action.mana || action.scrap)) {
    if (!turn[`used:${action.id}`]) {
      turn[`used:${action.id}`] = 1;
      bump(hero, 'turn', 'kinds');
    }
    bump(hero, 'turn', 'actives');
    // Multitask: the discount was used by this one.
    if ((turn.kinds ?? 0) > 2) turn.multi = 1;
    if (perk.beltMomentum && (turn.kinds ?? 0) === 3 && once(hero, 'belt3')) hero.momentum = Math.min(MAX_MOMENTUM, hero.momentum + 1);
  }
}

/** The hero's action has ended, before the enemies act. */
export function buildEnd(battle: Battle, hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const turn = hero.turn ?? {};
  const mine = constructs(battle);
  let block = (turn.backflow ? (perk.backflowBlock ?? 0) : 0) + (turn.torn ?? 0) + (hero.tally?.frameBlock ?? 0);
  block += (perk.relayBlock ?? 0) * (turn.relays ?? 0);
  block += (perk.dugIn ?? 0) * mine.filter((u) => hexDistance(u.pos, hero.pos) === 1).length;
  if ((turn.kinds ?? 0) >= 2) block += perk.beltBlock ?? 0;
  block += (perk.maintenance ?? 0) * (turn.actives ?? 0);
  if (perk.cooling) {
    for (const u of constructs(battle, 'turret')) {
      if ((turn[`shots:${u.id}`] ?? 0) < 3) continue;
      block += perk.cooling;
      gainBlock(u, perk.cooling, out);
    }
  }
  if (perk.overcharge && (turn.relays ?? 0) >= 2) (hero.tally ??= {}).charged = 1;
  if (block) gainBlock(hero, block, out);
  for (const u of mine) {
    if (perk.repair) u.hp = Math.min(u.stats.maxHp, u.hp + perk.repair);
    if (perk.unstable) u.unstable = u.hp * 2 <= u.stats.maxHp;
  }
}

/** A new turn: Overcharge's Scrap, and Chain Grid's oldest beacon. */
export function buildTurn(battle: Battle, hero: Unit, out: TickEvent[]): void {
  if (hero.tally?.charged) {
    delete hero.tally.charged;
    gainScrap(hero, 1);
  }
  const beacons = constructs(battle, 'beacon');
  if (hero.perks?.grid && beacons.length >= 2) pulse(battle, hero, beacons.sort((a, b) => a.born! - b.born!)[0]!, out);
}

/** Proximity Pulse: an enemy ended its move beside a beacon. */
export function proximity(battle: Battle, enemy: Unit, out: TickEvent[]): void {
  const hero = heroOf(battle);
  if (!hero?.perks?.proximity) return;
  for (const beacon of constructs(battle, 'beacon')) if (hexDistance(beacon.pos, enemy.pos) === 1 && once(hero, `near:${beacon.id}`)) pulse(battle, hero, beacon, out);
}
