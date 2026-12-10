// In-run growth: XP and levels (each level-up is an augment pick, D-128), augments, potions. Pure helpers; run.ts holds the state.

import { type Rng, randInt, shuffled } from './random.ts';
import type { Modifier } from './stats.ts';

/** A potion: a stat buff for the next few fights, drunk on purchase. Content data. */
export interface PotionDef {
  id: string;
  name: string;
  price: number;
  /** Fights it lasts (fight, elite and boss rooms count; heal and shop don't). */
  fights: number;
  modifiers: Modifier[];
}

/** Where equipment is worn (D-128): one item each. */
export type GearSlot = 'head' | 'body' | 'trinket';
export const GEAR_SLOTS: GearSlot[] = ['head', 'body', 'trinket'];

/** Equipment: stats only, for one run (D-128). Elites drop it, shops sell it. Content data. */
export interface ItemDef {
  /** Never the same as a potion's: a shop's stock lists both. */
  id: string;
  name: string;
  slot: GearSlot;
  modifiers: Modifier[];
  price: number;
}

export interface ActivePotion {
  potion: PotionDef;
  fightsLeft: number;
}

/** How the hero grows during a run. Content data. */
export interface GrowthConfig {
  /** XP from level 0 to 1; each later level needs `xpStep` more than the one before. */
  xpBase: number;
  xpStep: number;
  /** What a shop sells. */
  potions: PotionDef[];
  /** Equipment elites drop and shops sell (D-128). None: no equipment. */
  items?: ItemDef[];
  /** Augments a run can offer (D-117). None: no augment offers. */
  augments?: Augment[];
}

/** A small boon for one run, picked 1 of 3 (D-085, D-117). Smaller than a tree node. Content data. */
export interface Augment {
  id: string;
  name: string;
  /** The tree direction it belongs to; none = any build. */
  direction?: string;
  text: string;
  modifiers?: Modifier[];
  /** A build (by id) it adds to the hero, for anything beyond stats. */
  build?: string;
  /** Offered only to a hero with this build (e.g. a Dash augment needs Dash). */
  needs?: string;
}

/** How often an offer holds one augment from a direction you haven't put points in (D-086). */
const OFF_DIRECTION_CHANCE = 1 / 3;
const AUGMENT_CHOICES = 3;

/**
 * Up to 3 augments: none owned, none for a skill you lack. Weighted by the points `invested` in each direction
 * (generic ones by the average); about 1 offer in 3 swaps one for a direction you haven't touched. Nothing invested: random.
 */
export function rollAugments(rng: Rng, pool: readonly Augment[], invested: Record<string, number>, owned: string[], powers: string[]): Augment[] {
  const eligible = pool.filter((a) => !owned.includes(a.id) && (!a.needs || powers.includes(a.needs)));
  const spent = Object.values(invested).filter((n) => n > 0);
  if (spent.length === 0) return shuffled(rng, eligible).slice(0, AUGMENT_CHOICES);
  const untouched = (a: Augment) => !!a.direction && !invested[a.direction];
  const out: Augment[] = [];
  const off = eligible.filter(untouched);
  if (off.length && rng() < OFF_DIRECTION_CHANCE) out.push(off[randInt(rng, off.length)]!);
  const average = spent.reduce((s, n) => s + n, 0) / spent.length;
  const rest = eligible.filter((a) => !untouched(a)).map((a) => ({ a, w: a.direction ? invested[a.direction]! : average }));
  while (out.length < AUGMENT_CHOICES && rest.length) {
    let roll = rng() * rest.reduce((s, x) => s + x.w, 0);
    const i = Math.max(0, rest.findIndex((x) => (roll -= x.w) < 0));
    out.push(rest.splice(i, 1)[0]!.a);
  }
  return out;
}

/** XP needed to go from `level` to the next. */
export function xpToNext(growth: GrowthConfig, level: number): number {
  return growth.xpBase + growth.xpStep * level;
}

/** Adds XP; returns the new level, the XP left over toward the next one, and how many levels were gained. */
export function addXp(growth: GrowthConfig, level: number, xp: number, gained: number) {
  let total = xp + gained;
  let next = level;
  while (total >= xpToNext(growth, next)) total -= xpToNext(growth, next++);
  return { level: next, xp: total, levels: next - level };
}

/** Drinks a potion: starts it, or refreshes it to full duration if already active (no stacking). */
export function drinkPotion(active: ActivePotion[], potion: PotionDef): void {
  const existing = active.find((a) => a.potion.id === potion.id);
  if (existing) existing.fightsLeft = potion.fights;
  else active.push({ potion, fightsLeft: potion.fights });
}

/** After a fight: every potion has one fight less; used-up ones are gone. */
export function tickPotions(active: ActivePotion[]): ActivePotion[] {
  return active.map((a) => ({ ...a, fightsLeft: a.fightsLeft - 1 })).filter((a) => a.fightsLeft > 0);
}
