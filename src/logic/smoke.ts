// The Rogue's Smoke (content/rogue.ts, axis 2): smoke on the ground, Poison, Whisper, Hidden and floating coins.

import { type ActionDef, type Battle, type HitResult, type TickEvent, type Unit, VULNERABLE, afflict, cancelAction, gainBlock, hitTiles, inArena, isFree, obstacleAt, readyAgain, relocate, resolveHit, unitAt } from './battle.ts';
import { bleed } from './bleed.ts';
import { behind } from './decoy.ts';
import { type Direction, type Hex, hexDistance, hexEquals, hexLine, hexNeighbors, hexToward } from './hex.ts';
import { hitDamage } from './stats.ts';
import { strike } from './triggers.ts';

/** How far the bomb, Assassinate and a coin are thrown, and how far a coin flies on. */
export const SMOKE_RANGE = 3;
export const COIN_PRICE = 10;
const COIN_FLIGHT = 4;
const COIN_HIT = 240;
const RICH = 200;
/** Poison a Venom gives. */
const VENOM = 3;

const heroes = (battle: Battle) => battle.units.filter((u) => u.team === 'player' && !u.decoy);
const enemies = (battle: Battle) => battle.units.filter((u) => u.team === 'enemy');
const perkOf = (battle: Battle, id: 'mist' | 'distrust' | 'concentrate' | 'choke' | 'erosion' | 'aftermath' | 'choking') => heroes(battle).find((h) => h.perks?.[id])?.perks?.[id] ?? 0;

export const smokeAt = (battle: Battle, h: Hex) => !!battle.smoke?.some((s) => hexEquals(s.pos, h));
/** Standing in it, or (No Footprints) having stood in it this turn. */
export const inSmoke = (battle: Battle, unit: Unit) => smokeAt(battle, unit.pos) || !!(unit.perks?.footprints && unit.turn?.smoked);
export const isHidden = (unit: Unit) => unit.statuses.some((s) => s.id === 'hidden');
export const unhide = (unit: Unit) => {
  unit.statuses = unit.statuses.filter((s) => s.id !== 'hidden');
  delete unit.tally?.patience;
};

/** Smoke on these tiles until `until` (the last turn it stays). */
function lay(battle: Battle, tiles: Hex[], until: number): void {
  battle.smoke ??= [];
  for (const pos of tiles) {
    if (!inArena(battle, pos)) continue;
    const old = battle.smoke.find((s) => hexEquals(s.pos, pos));
    if (old) old.until = Math.max(old.until, until);
    else battle.smoke.push({ pos: { ...pos }, until });
  }
}

/** What standing in the smoke does to them, at once and every turn: a ranged attack stops; Strange Mist; Distrust. */
export function breathe(battle: Battle): void {
  const inside = enemies(battle).filter((u) => smokeAt(battle, u.pos));
  const misfire = heroes(battle).some((h) => h.perks?.misfire);
  for (const u of inside) {
    const action = u.current?.action;
    if (action?.effect?.type === 'hit' && !action.tags?.includes('melee') && !(misfire && u.turned?.on)) cancelAction(u);
    if (perkOf(battle, 'mist')) afflict(battle, u, [VULNERABLE, { id: 'weakened', ticks: 1, potency: perkOf(battle, 'mist') }]);
    if (inside.length >= 2 && perkOf(battle, 'distrust') && !u.tally?.distrusted && u.stats.defense > 0) {
      u.stats.defense = Math.max(0, u.stats.defense - 10 * perkOf(battle, 'distrust'));
      (u.tally ??= {}).distrusted = 1;
    }
  }
}

export function bomb(battle: Battle, unit: Unit, at: Hex, turns: number): void {
  lay(battle, [at, ...hexNeighbors(at)], battle.tick + turns - 1);
  breathe(battle);
  if (smokeAt(battle, unit.pos)) (unit.turn ??= {}).smoked = 1;
}

export const poisonOf = (unit: Unit) => unit.statuses.find((s) => s.id === 'poison')?.potency ?? 0;

export function poison(battle: Battle, victim: Unit, stacks: number): void {
  if (victim.hp <= 0 || stacks <= 0) return;
  let s = victim.statuses.find((x) => x.id === 'poison');
  if (!s) victim.statuses.push((s = { id: 'poison', ticks: 999, potency: 0, appliedTick: battle.tick }));
  s.potency += stacks;
  if (perkOf(battle, 'choke') && s.potency >= 5) afflict(battle, victim, [{ id: 'chilled', ticks: 1 }]);
}

export function venom(battle: Battle, unit: Unit): void {
  for (const u of enemies(battle)) if (smokeAt(battle, u.pos) || hexDistance(u.pos, unit.pos) === 1) poison(battle, u, VENOM);
}

/** Aftermath: what dies poisoned passes half on to the nearest. */
function pass(battle: Battle, dead: Unit, stacks: number): void {
  const near = enemies(battle).filter((u) => u.hp > 0);
  if (!near.length || !perkOf(battle, 'aftermath')) return;
  poison(battle, near.reduce((a, b) => (hexDistance(dead.pos, b.pos) < hexDistance(dead.pos, a.pos) ? b : a)), Math.floor(stacks / 2));
}

/** Poison's damage, at the end of the enemies' turn: Internal, past Block, as much as its stacks. */
export function poisonTick(battle: Battle, unit: Unit, out: TickEvent[]): void {
  const s = unit.statuses.find((x) => x.id === 'poison');
  const hero = heroes(battle)[0];
  if (!s || !hero) return;
  const damage = Math.round((s.potency * (100 + perkOf(battle, 'concentrate'))) / 100);
  if (perkOf(battle, 'erosion') && unit.block) unit.block = Math.max(0, unit.block - s.potency);
  const stacks = s.potency;
  strike(battle, hero, 'poison', [unit], () => damage, [], out, undefined, true);
  if (unit.hp <= 0) return pass(battle, unit, stacks);
  // Out of the smoke it wears off.
  if (!smokeAt(battle, unit.pos) && --s.potency <= 0) unit.statuses.splice(unit.statuses.indexOf(s), 1);
}

/** Ignite: the smoke burns, and the Poison with it. Both are used up. */
export function ignite(battle: Battle, unit: Unit, powerPercent: number, out: TickEvent[]): void {
  const wide = unit.perks?.choking ? 1 : 0;
  const burns = (h: Hex) => !!battle.smoke?.some((s) => hexDistance(s.pos, h) <= wide);
  const caught = enemies(battle).filter((u) => burns(u.pos));
  const tiles = battle.tiles.filter(burns);
  const stacks = new Map(caught.map((u) => [u, poisonOf(u)]));
  strike(battle, unit, 'blast', caught, (v) => hitDamage(powerPercent, unit.stats, v.stats, false) + 3 * stacks.get(v)!, tiles, out);
  for (const u of caught) {
    u.statuses = u.statuses.filter((s) => s.id !== 'poison');
    if (u.hp <= 0) pass(battle, u, stacks.get(u)!);
    else if (unit.perks?.embers) poison(battle, u, Math.min(unit.perks.embers, stacks.get(u)!));
  }
  delete battle.smoke;
}

/** What Whisper can make `foe` do: its attacks that reach another enemy from where it stands, and at whom. */
export function whispers(battle: Battle, hero: Unit, foe: Unit): { target: Unit; action: ActionDef; dir: Direction }[] {
  if (!smokeAt(battle, foe.pos) || foe.statuses.some((s) => s.id === 'dazed')) return [];
  const attacks = foe.skills.filter((a) => a.effect?.type === 'hit' && (hero.perks?.misfire || a.tags?.includes('melee')));
  return enemies(battle)
    .filter((u) => u !== foe)
    .flatMap((target) => {
      for (const action of attacks) {
        const dir = ([0, 1, 2, 3, 4, 5] as Direction[]).find((d) => hitTiles(battle, foe.pos, action, d).some((h) => hexEquals(h, target.pos)));
        if (dir !== undefined) return [{ target, action, dir }];
      }
      return [];
    });
}

/** Whisper: this turn it attacks that one instead of the hero. */
export function whisper(battle: Battle, hero: Unit, from: Hex, to: Hex): void {
  const foe = unitAt(battle, from);
  const pick = foe && whispers(battle, hero, foe).find((w) => hexEquals(w.target.pos, to));
  if (!foe || !pick) return;
  foe.facing = pick.dir;
  // It goes off with this turn's enemies.
  foe.current = { action: pick.action, elapsed: pick.action.windup, dir: pick.dir, tiles: [{ ...to }] };
  foe.turned = { tick: battle.tick, by: hero.id, on: pick.target.id };
  (hero.turn ??= {}).whispered = 1;
}

/** The turned enemy's attack lands on its own side. */
export function turnedStrike(battle: Battle, foe: Unit, powerPercent: number, out: TickEvent[]): void {
  const hero = battle.units.find((u) => u.id === foe.turned?.by);
  const victim = battle.units.find((u) => u.id === foe.turned?.on);
  if (!hero || !victim) return;
  const more = 100 + (hero.perks?.incite ?? 0);
  if (hero.perks?.contagion) for (const u of [foe, victim]) afflict(battle, u, [VULNERABLE]);
  strike(battle, hero, 'turncoat', [victim], (v) => Math.round((hitDamage(powerPercent, foe.stats, v.stats, false) * more) / 100), [{ ...victim.pos }], out);
  if (hero.perks?.inciteBlood) bleed(battle, hero, victim, hero.perks.inciteBlood, out);
  if (hero.perks?.incite) hero.momentum = Math.min(6, hero.momentum + 1);
  if (!hero.perks?.betrayal) return;
  // Fog of Betrayal: the one hit strikes back; a death readies Whisper.
  const back = victim.skills.find((a) => a.effect?.type === 'hit');
  if (victim.hp > 0 && foe.hp > 0 && back?.effect?.type === 'hit') {
    const power = back.effect.powerPercent;
    strike(battle, hero, 'turncoat', [foe], (v) => hitDamage(power, victim.stats, v.stats, false), [{ ...foe.pos }], out);
  }
  if ((victim.hp <= 0 || foe.hp <= 0) && !hero.turn?.betrayed) {
    (hero.turn ??= {}).betrayed = 1;
    delete hero.cooldowns.whisper;
  }
}

export function vanish(battle: Battle, unit: Unit, skill: string): void {
  unhide(unit);
  unit.statuses.push({ id: 'hidden', ticks: 999, potency: 1, appliedTick: battle.tick });
  // No cooldown in smoke.
  if (smokeAt(battle, unit.pos)) readyAgain(unit, skill);
  if (!unit.perks?.markPrey) return;
  const foes = enemies(battle);
  if (foes.length) afflict(battle, foes.reduce((a, b) => (hexDistance(unit.pos, b.pos) < hexDistance(unit.pos, a.pos) ? b : a)), [VULNERABLE]);
}

/** Behind the enemy chosen, and a cut; from Hidden, double. */
export function assassinate(battle: Battle, unit: Unit, powerPercent: number, at: Hex, out: TickEvent[]): void {
  const foe = unitAt(battle, at);
  const spot = foe && behind(battle, foe);
  if (!foe || !spot) return;
  const from = isHidden(unit) ? 2 : 1;
  relocate(battle, unit, spot, 'assassinate', out);
  const tiles = [{ ...foe.pos }];
  out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent: powerPercent * from, pattern: [], nature: 'sharp', tags: ['melee', 'sharp'], back: true }, tiles, hexToward(unit.pos, foe.pos)));
  if (foe.hp > 0 || !unit.perks?.unseen) return;
  (unit.turn ??= {}).again = 1;
  lay(battle, [tiles[0]!, ...hexNeighbors(tiles[0]!)], battle.tick + 1);
  readyAgain(unit, 'vanish');
}

export const coinPrice = (unit: Unit) => (unit.perks?.highRoller && (unit.gold ?? 0) >= RICH ? 0 : COIN_PRICE);
const coins = (battle: Battle) => battle.obstacles.filter((o) => o.kind === 'coin');
export const coinTiles = (battle: Battle, unit: Unit) => battle.tiles.filter((t) => hexDistance(unit.pos, t) <= SMOKE_RANGE && !obstacleAt(battle, t));

export function toss(battle: Battle, unit: Unit, at: Hex): void {
  unit.gold = (unit.gold ?? 0) - coinPrice(unit);
  battle.obstacles.push({ kind: 'coin', pos: { ...at }, blocksMovement: false, blocksProjectiles: false, expires: battle.tick + 1 });
}

/** The hero's attack struck beside a coin, or through one: the coin flies on. */
export function strikeCoins(battle: Battle, unit: Unit, hits: HitResult[], action: ActionDef, out: TickEvent[]): void {
  for (const coin of coins(battle)) {
    const by = hits.find((h) => hexDistance(h.pos, coin.pos) <= 1 || hexLine(unit.pos, h.pos).some((t) => hexEquals(t, coin.pos)));
    if (!by || !battle.obstacles.includes(coin)) continue;
    let from = coin.pos;
    let passed = 0;
    battle.obstacles.splice(battle.obstacles.indexOf(coin), 1);
    // Ricochet: by way of the other coins, stronger for each.
    for (let next = unit.perks?.ricochet ? coins(battle)[0] : undefined; next; next = coins(battle)[0]) {
      battle.obstacles.splice(battle.obstacles.indexOf(next), 1);
      from = next.pos;
      passed++;
    }
    const reach = enemies(battle).filter((u) => u.id !== by.unitId && hexDistance(u.pos, from) <= COIN_FLIGHT);
    if (!reach.length) continue;
    // ponytail: Called Shot picks the weakest for you; a second tap when coins prove fun.
    const worth = (u: Unit) => (unit.perks?.called ? u.hp : hexDistance(u.pos, from));
    const target = reach.reduce((a, b) => (worth(b) < worth(a) ? b : a));
    const gilded = !!unit.perks?.trickster;
    const rich = gilded ? Math.min(50, 5 * Math.floor((unit.gold ?? 0) / 50)) : 0;
    const power = (COIN_HIT * (100 + (unit.perks?.ricochet ?? 0) * passed + rich)) / 100;
    if (gilded && by.crit) afflict(battle, target, [VULNERABLE]);
    const line = gilded && (action.effect?.type === 'dash' || action.effect?.type === 'line');
    const tiles = line ? hexLine(from, target.pos).slice(1) : [target.pos];
    const push = gilded && by.knockedTo ? { knockback: 1 } : {};
    out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent: power, pattern: [], of: 0, nature: 'internal', tags: ['projectile', 'internal'], ...push }, tiles, hexToward(from, target.pos), 'coin'));
    const marked = battle.units.find((u) => u.id === by.unitId);
    if (gilded && marked?.statuses.some((s) => s.id === 'bleed')) bleed(battle, unit, target, 1, out);
    if (unit.perks?.goldShield) gainBlock(unit, unit.perks.goldShield, out);
    if (unit.perks?.bribe && target.hp > 0 && target.current?.action.effect?.type === 'hit') afflict(battle, target, [{ id: 'weakened', ticks: 1, potency: unit.perks.bribe }]);
    if (target.hp <= 0) unit.gold = (unit.gold ?? 0) + coinPrice(unit);
  }
}

/** The hero's action has ended, before the enemies act. */
export function smokeEnd(battle: Battle, hero: Unit, out: TickEvent[]): void {
  if (smokeAt(battle, hero.pos) && hero.perks?.smokeRest) gainBlock(hero, hero.perks.smokeRest, out);
  if (hero.turn?.whispered && hero.perks?.bystander) gainBlock(hero, hero.perks.bystander, out);
  if (!hero.perks?.choking || !battle.smoke) return;
  // Choking Cloud: one tile toward the most enemies, and Poison to all in it.
  const covered = (step: Hex) => enemies(battle).filter((u) => smokeAt(battle, { q: u.pos.q - step.q, r: u.pos.r - step.r })).length;
  const steps = [{ q: 0, r: 0 }, ...hexNeighbors({ q: 0, r: 0 })];
  const best = steps.reduce((a, b) => (covered(b) > covered(a) ? b : a));
  battle.smoke = battle.smoke.map((s) => ({ ...s, pos: { q: s.pos.q + best.q, r: s.pos.r + best.r } })).filter((s) => inArena(battle, s.pos));
  breathe(battle);
  for (const u of enemies(battle)) if (smokeAt(battle, u.pos)) poison(battle, u, 1);
}

/** A turn is over: old smoke clears, what's left is breathed, and time hidden counts. */
export function smokeTurn(battle: Battle): void {
  if (battle.smoke) battle.smoke = battle.smoke.filter((s) => battle.tick < s.until);
  if (!battle.smoke?.length) delete battle.smoke;
  breathe(battle);
  for (const h of heroes(battle)) if (isHidden(h)) (h.tally ??= {}).patience = Math.min(3, (h.tally?.patience ?? 0) + 1);
}

/** Whether a unit could be where an Assassinate lands. */
export const canAssassinate = (battle: Battle, unit: Unit, foe: Unit) => hexDistance(unit.pos, foe.pos) <= SMOKE_RANGE && !!behind(battle, foe) && isFree(battle, behind(battle, foe)!);
