// The Engineer's field forging (content/engineer.ts, axis 1): Scrap, weapon modules, the nail gun, Heat and Charge.

import { type ActionDef, type Battle, type Effect, type TickEvent, type Unit, VULNERABLE, afflict, bump, gainBlock, inArena } from './battle.ts';
import { bleed, stacksOf } from './bleed.ts';
import { type Direction, HEX_DIRECTIONS, type Hex, hexAdd, hexDistance, hexEquals, hexNeighbors, hexToward } from './hex.ts';
import { push, stunsWith } from './push.ts';
import { hitDamage } from './stats.ts';
import { burn, burnOf } from './talisman.ts';
import { MAX_MOMENTUM, strike } from './triggers.ts';

export type Module = 'saw' | 'vibration' | 'heat' | 'nails';

const enemiesOf = (battle: Battle, hero: Unit) => battle.units.filter((u) => u.team !== hero.team && u.hp > 0);
const once = (unit: Unit, key: string) => !unit.turn?.[key] && !!bump(unit, 'turn', key);
const momentum = (hero: Unit) => (hero.momentum = Math.min(MAX_MOMENTUM, hero.momentum + 1));

export const holds = (unit: Unit, id: Module) => !!unit.modules?.some((m) => m.id === id);
export const heatOf = (unit: Unit) => unit.tally?.heat ?? 0;
export const overheated = (unit: Unit) => !!unit.perks?.preheat && heatOf(unit) >= 3;
/** A free attack: what the modules work on. */
export const isWeapon = (action: ActionDef | undefined) => !!action && !action.cooldown && !action.mana && !action.pp && !action.cost && !action.scrap && !action.hpCost && action.effect?.type === 'line';

export function gainScrap(hero: Unit, n: number): void {
  hero.scrap = Math.min(hero.perks?.scrapCap ?? 6, (hero.scrap ?? 0) + n);
}

function addHeat(hero: Unit, n: number): void {
  if (!n) return;
  (hero.tally ??= {}).heat = Math.min(3, heatOf(hero) + n);
  (hero.turn ??= {}).heated = 1;
}

/** Scrap it takes: the first swap of a turn (Quick Swap) and the first Scrap skill of a fight (Circuit Tuning) come off. */
export function scrapOf(unit: Unit, action: ActionDef): number {
  if (!action.scrap) return 0;
  const perk = unit.perks ?? {};
  // Emergency Drop, and Demolition Expert's next one.
  if (action.effect?.type === 'deploy' && ((perk.freeDeploy && !unit.tally?.deployed) || unit.tally?.freeDeploy)) return 0;
  if (perk.quickBuild && action.id === 'barricade' && !unit.tally?.walled) return 0;
  const free = action.effect?.type === 'temper' && (unit.turn?.tempers ?? 0) < (perk.freeSwaps ?? 0);
  const multi = perk.multitask && (unit.turn?.kinds ?? 0) >= 2 && !unit.turn?.multi ? 1 : 0;
  return free ? 0 : Math.max(0, action.scrap - multi - (unit.tally?.scrapUsed ? 0 : (perk.tuned ?? 0)));
}

export function payScrap(unit: Unit, action: ActionDef, out: TickEvent[]): void {
  const cost = scrapOf(unit, action);
  if (!action.scrap) return;
  (unit.tally ??= {}).scrapUsed = 1;
  if (action.effect?.type === 'deploy') unit.tally.deployed = 1;
  unit.scrap = (unit.scrap ?? 0) - cost;
  if (cost && unit.perks?.spare) bump(unit, 'turn', 'spent', cost);
}

/** Field Tempering: fit a module, pushing out the oldest if there's no room. */
export function temper(battle: Battle, hero: Unit, id: Module): void {
  const perk = hero.perks ?? {};
  const slots = 1 + (perk.rack ?? 0);
  const turn = (hero.turn ??= {});
  const rest = (hero.modules ?? []).filter((m) => m.id !== id);
  const swapped = !!hero.modules?.length;
  const gone = rest.splice(0, Math.max(0, rest.length + 1 - slots));
  hero.modules = [...rest, { id, until: battle.tick + 3 + (perk.longTemper ?? 0) }];
  bump(hero, 'turn', 'tempers');
  if (id === 'heat') addHeat(hero, (perk.rapidHeat ?? 0) + (swapped ? (perk.hotSwap ?? 0) : 0));
  if (!swapped) return;
  const swaps = bump(hero, 'turn', 'swaps');
  turn.fresh = 1;
  if (perk.partingShot) for (const m of gone) (hero.tally ??= {})[`part:${m.id}`] = 1;
  if (perk.swapMomentum && swaps === 2) momentum(hero);
  if (perk.cleanChange && once(hero, 'clean')) hero.statuses.pop();
}

/** The Engineer's own effects. */
export function forgeEffect(battle: Battle, hero: Unit, effect: Effect, target: Unit, dir: Direction, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  if (effect.type === 'temper') temper(battle, hero, effect.module);
  if (effect.type === 'overdrive') {
    (hero.turn ??= {}).overdrive = 1;
    if (perk.fastHands) momentum(hero);
  }
  if (effect.type === 'stoke') {
    addHeat(hero, 2 + (perk.bellows ?? 0));
    gainBlock(hero, 5, out);
  }
  if (effect.type === 'ripOut') {
    const rooted = enemiesOf(battle, hero).filter((u) => u.statuses.some((s) => s.id === 'rooted') && hexDistance(u.pos, hero.pos) <= 4);
    if (!rooted.length) return;
    strike(battle, hero, 'blast', rooted, (v) => hitDamage(200, hero.stats, v.stats, false), [], out, hero.pos);
    for (const u of rooted) {
      if (u.hp <= 0) continue;
      if (perk.ripBleed) bleed(battle, hero, u, perk.ripBleed, out);
      drag(battle, hero, u, hexToward(u.pos, hero.pos), 1, out);
    }
  }
  if (effect.type === 'magnet' && target !== hero) {
    const dirTo = effect.pull ? hexToward(target.pos, hero.pos) : hexToward(hero.pos, target.pos);
    drag(battle, hero, target, dirTo, 2, out);
    if (effect.pull && target.hp > 0) pulled(battle, hero, target);
  }
  if (effect.type === 'repulse') {
    for (const u of enemiesOf(battle, hero).filter((u) => hexDistance(u.pos, hero.pos) === 1)) {
      if (perk.strongField) strike(battle, hero, 'burst', [u], (v) => hitDamage(perk.strongField!, hero.stats, v.stats, false), [], out);
      if (u.hp > 0) push(battle, hero, u, hexToward(hero.pos, u.pos), 2, { collide: 100, stuns: stunsWith(hero, hero.current?.action.id) }, out);
    }
  }
  if (effect.type === 'electromagnet') {
    hero.charge = 0;
    const all = enemiesOf(battle, hero)
      .filter((u) => (perk.widePull && hexDistance(u.pos, hero.pos) <= 3) || u.block || u.shield)
      .sort((a, b) => hexDistance(a.pos, hero.pos) - hexDistance(b.pos, hero.pos));
    for (const u of all) {
      drag(battle, hero, u, hexToward(u.pos, hero.pos), 2, out);
      if (u.hp > 0) pulled(battle, hero, u);
    }
  }
  if (effect.type === 'vent') vent(battle, hero, dir, out);
}

/** Moved by magnetism: up to `reach` tiles that way; what stops it, it runs into. */
function drag(battle: Battle, hero: Unit, u: Unit, dir: Direction, reach: number, out: TickEvent[]): void {
  if (u.perks?.knockbackResist) return;
  push(battle, hero, u, dir, reach, { collide: 100, stuns: stunsWith(hero, hero.current?.action.id) }, out);
}

function pulled(battle: Battle, hero: Unit, u: Unit): void {
  const perk = hero.perks ?? {};
  (hero.turn ??= {})[`pulled:${u.id}`] = 1;
  if (perk.lodestone) afflict(battle, u, [{ id: 'chilled', ticks: 2 }]);
  if (perk.polarity && hexDistance(u.pos, hero.pos) === 1) charge(hero, 1);
}

function charge(hero: Unit, n: number): void {
  if (hero.perks?.magnetic) hero.charge = Math.min(5, (hero.charge ?? 0) + n);
}

/** Vent: all the Heat, down a line of 3, past Defense; it melts rocks and Block. */
function vent(battle: Battle, hero: Unit, dir: Direction, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  (hero.tally ??= {}).heat = 0;
  delete hero.tally.hotTurns;
  let h: Hex = hero.pos;
  const tiles: Hex[] = [];
  for (let i = 0; i < 3; i++) {
    h = hexAdd(h, HEX_DIRECTIONS[dir]!);
    if (inArena(battle, h)) tiles.push(h);
  }
  battle.obstacles = battle.obstacles.filter((o) => !(o.breakable && tiles.some((t) => hexEquals(t, o.pos))));
  const hit = enemiesOf(battle, hero).filter((u) => tiles.some((t) => hexEquals(t, u.pos)));
  if (!hit.length) return;
  for (const u of hit) delete u.block;
  strike(battle, hero, 'blast', hit, (v) => hitDamage(perk.vent!, hero.stats, { ...v.stats, defense: 0 }, false), tiles, out, tiles[0]);
  if (perk.ventBurn) for (const u of hit) if (u.hp > 0) burn(hero, u, 2);
}

/** What the forge adds to a hit of the hero's, before it lands. */
export function forgeBefore(battle: Battle, hero: Unit, victim: Unit, action: ActionDef | undefined, melee: boolean, back: boolean) {
  const perk = hero.perks ?? {};
  const turn = hero.turn ?? {};
  const weapon = isWeapon(action);
  const has = (id: Module) => weapon && holds(hero, id);
  let more = 0;
  let crit = 0;
  let ignore = 0;
  let flat = 0;
  let nature: 'sharp' | 'blunt' | 'internal' | undefined;
  if (victim.block) more += perk.demolition ?? 0;
  if (turn[`pulled:${victim.id}`]) more += perk.attractStrike ?? 0;
  if (turn.overdrive) more += 30;
  if (weapon && hero.modules?.length) {
    flat += perk.toolDamage ?? 0;
    if (hero.modules.length >= 2) more += perk.alloy ?? 0;
  }
  if (has('saw')) {
    nature = 'sharp';
    if (back) more += 25;
    crit += perk.keenSaw ?? 0;
  }
  if (has('vibration')) nature = 'blunt';
  if (has('heat')) {
    nature = 'internal';
    flat += (perk.hotWeld ?? 0) * heatOf(hero);
  }
  if (has('nails')) more -= perk.lightNails ?? 0;
  more += Math.min(45, (perk.rhythm ?? 0) * (turn.swaps ?? 0));
  more += (perk.juggle ?? 0) * (turn.swaps ?? 0);
  if (perk.juggle && turn.fresh && once(hero, `juggled:${victim.id}`)) afflict(battle, victim, [VULNERABLE]);
  if ((perk.heatSaw || perk.juggle) && holds(hero, 'heat') && holds(hero, 'saw') && (stacksOf(victim) || burnOf(victim))) crit += 40;
  if (overheated(hero) && melee) {
    crit += perk.incandescent ?? 0;
    if (once(hero, `melted:${victim.id}`)) {
      flat += perk.preheat!;
      afflict(battle, victim, [VULNERABLE]);
    }
  }
  return { more, crit, ignore, flat, nature };
}

/** Vibration (and its parting shot) push a free attack's victim further. */
export function forgeKnockback(hero: Unit, action: ActionDef | undefined): number {
  if (hero.team !== 'player' || !isWeapon(action)) return 0;
  return (holds(hero, 'vibration') ? 1 + (hero.perks?.highOutput ?? 0) : 0) + (hero.tally?.['part:vibration'] ? 1 : 0);
}

/** A hit of the hero's has landed. */
export function forgeHit(battle: Battle, hero: Unit, victim: Unit, action: ActionDef | undefined, crit: boolean, back: boolean, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  if (overheated(hero) && perk.meltStrike) victim.stats = { ...victim.stats, defense: Math.max(0, victim.stats.defense - perk.meltStrike) };
  if (!isWeapon(action) || victim.hp <= 0) return;
  if (holds(hero, 'heat')) addHeat(hero, 1);
  if (holds(hero, 'saw') && crit && perk.keenSaw) bleed(battle, hero, victim, 1, out);
  if (holds(hero, 'vibration') && perk.highOutput) afflict(battle, victim, [{ id: 'chilled', ticks: 2 }]);
  const parts = hero.tally ?? {};
  if (parts['part:saw']) bleed(battle, hero, victim, 1, out);
  if (parts['part:heat']) addHeat(hero, 2);
  delete parts['part:saw'];
  delete parts['part:heat'];
  delete parts['part:vibration'];
  // Nails pin what has something behind it.
  if (holds(hero, 'nails')) {
    const beyond = hexAdd(victim.pos, HEX_DIRECTIONS[hexToward(hero.pos, victim.pos)]!);
    const solid = !inArena(battle, beyond) || battle.obstacles.some((o) => o.blocksMovement && hexEquals(o.pos, beyond)) || battle.units.some((u) => hexEquals(u.pos, beyond));
    if (solid) {
      afflict(battle, victim, [{ id: 'rooted', ticks: 2 }]);
      (hero.turn ??= {})[`nailed:${victim.id}`] = (hero.turn?.[`nailed:${victim.id}`] ?? 0) + 1;
      if (perk.storm4 && hero.turn[`nailed:${victim.id}`] === 4) afflict(battle, victim, [{ id: 'dazed', ticks: 1 }, VULNERABLE]);
    }
  }
}

/** The hero was hit. */
export function forgeHurt(battle: Battle, hero: Unit, attacker: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  if (perk.reactive && heatOf(hero)) strike(battle, hero, 'strikeBack', [attacker], (v) => hitDamage(perk.reactive! * heatOf(hero), hero.stats, v.stats, false), [], out);
  if (!hero.modules?.length) return;
  charge(hero, 1);
  if (perk.hitTemper && once(hero, `warmed:${attacker.id}`)) {
    addHeat(hero, 2);
    bump(hero, 'tally', 'hitBlocks', perk.hitTemperBlock ?? 0);
  }
}

/** What the board looked like before the hero's action, to see what it broke. */
export const forgeSnapshot = (battle: Battle) => ({
  rocks: battle.obstacles.filter((o) => o.breakable).length,
  blocking: battle.units.filter((u) => u.team === 'enemy' && u.block).map((u) => u.id),
});

/** After the hero's action: Scrap and Charge for what broke, and what the pushes did. */
export function forgeAfter(battle: Battle, hero: Unit, action: ActionDef, before: ReturnType<typeof forgeSnapshot>, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  if (perk.scrapper) {
    const rocks = before.rocks - battle.obstacles.filter((o) => o.breakable).length;
    const blocks = before.blocking.filter((id) => !battle.units.find((u) => u.id === id)?.block && once(hero, `scrapped:${id}`)).length;
    gainScrap(hero, rocks + blocks);
    charge(hero, rocks + blocks);
    if (rocks && once(hero, 'demolished')) hero.turn!.again = 1;
  }
  const pushes = out.flatMap((e) => (e.type === 'move' && e.actionId === 'push' && e.unitId !== hero.id ? [e.unitId] : []));
  const walled = out.some((e) => e.type === 'strike' && e.kind === 'slam');
  if (perk.piston && walled && pushes.length && once(hero, 'piston')) gainScrap(hero, 1);
  if ((perk.vibeHeat || perk.juggle) && holds(hero, 'vibration') && holds(hero, 'heat')) {
    for (const id of new Set(pushes)) {
      const u = battle.units.find((x) => x.id === id);
      if (!u) continue;
      const near = enemiesOf(battle, hero).filter((x) => hexDistance(x.pos, u.pos) === 1);
      if (near.length) strike(battle, hero, 'blast', near, (v) => hitDamage(100, hero.stats, v.stats, false), hexNeighbors(u.pos), out, u.pos);
    }
  }
  if (action.effect?.type === 'line' && action.effect.powerPercent && hero.turn) {
    delete hero.turn.overdrive;
    delete hero.turn.fresh;
  }
}

/** The hero's action has ended, before the enemies act. */
export function forgeEnd(hero: Unit, out: TickEvent[]): void {
  const perk = hero.perks ?? {};
  const turn = hero.turn ?? {};
  let block = (perk.spare ?? 0) * (turn.spent ?? 0) + (hero.tally?.hitBlocks ?? 0) + (perk.practised ?? 0) * (turn.swaps ?? 0);
  if (hero.tally) delete hero.tally.hitBlocks;
  if ((hero.modules?.length ?? 0) >= 2) block += perk.rackBlock ?? 0;
  if (overheated(hero)) block += (perk.heatShield ?? 0) + (perk.preheatBlock ?? 0);
  if (block) gainBlock(hero, block, out);
  // Critical Warning: too long at full Heat and it burns you.
  if (perk.warning && overheated(hero)) {
    if (bump(hero, 'tally', 'hotTurns') > 2) {
      const damage = Math.min(hero.hp, Math.floor((hero.stats.maxHp * perk.warning) / 100));
      hero.hp -= damage;
      (hero.tally ??= {}).jammed = 1;
      out.push({ type: 'hit', unitId: hero.id, actionId: 'deferred', tiles: [{ ...hero.pos }], healed: 0, hits: [{ unitId: hero.id, pos: { ...hero.pos }, raw: damage, damage, crit: false, back: false, killed: hero.hp <= 0, interrupted: false, statuses: [], knockedTo: null }] });
    }
  } else if (hero.tally) delete hero.tally.hotTurns;
  // Heat fades after a turn that made none.
  if (!perk.heatKeep && !turn.heated && hero.tally?.heat) delete hero.tally.heat;
}

/** A new turn: modules wear off. */
export function forgeTurn(battle: Battle, hero: Unit): void {
  if (hero.modules) hero.modules = hero.modules.filter((m) => battle.tick < m.until);
  if (hero.perks?.heatCoat && burnOf(hero)) addHeat(hero, 1);
}

/** The nail gun in place of the free attack. */
export function nailGun(unit: Unit, action: ActionDef): ActionDef {
  const perk = unit.perks ?? {};
  const count = 3 + (perk.storm4 ?? 0);
  return { ...action, tags: ['projectile', 'sharp'], effect: { type: 'line', range: 2 + (perk.longNail ?? 0), powerPercent: 70 + (perk.nailUp ?? 0), hits: count, ...(perk.lastNail && { pierceLast: true }) } };
}
