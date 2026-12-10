// In-run growth: XP and levels (each level-up is an augment pick, D-128), augments, potions. Pure helpers; run.ts holds the state.

import { type Rng, shuffled } from './random.ts';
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

/**
 * A boon for one run, picked 1 of 3 at each level-up (D-138). Augments give what the tree and equipment never do: the
 * engine and the run (loadout slots, healing between fights, gold, XP, prices, resources at the start of a fight).
 * Stronger than a small node, below a big one. Content data.
 */
export interface Augment {
  id: string;
  name: string;
  /** The tree direction it belongs to; none = general, for any build. */
  direction?: string;
  text: string;
  /** Only in runs saved before D-138: augments no longer give stats (equipment does). */
  modifiers?: Modifier[];
  /** A build (by id) it adds to the hero, for what happens in fights (e.g. Mana refilling faster). */
  build?: string;
  /** Offered only if one of these builds is brought this run (e.g. a Mana augment needs a Mana skill). */
  needs?: string[];
  /** +1 skill slot for this run, holding a skill left at home; offered only if one was. `{skill}` in the text names it. */
  slot?: true;
  /** Heals this much after each won fight (`fight`), or only after elites (`elite`). */
  heal?: { amount: number; after: 'fight' | 'elite' };
  /** Rests heal this % more. */
  restPercent?: number;
  /** Fights pay this % more gold, and XP. */
  goldPercent?: number;
  xpPercent?: number;
  /** Elites pay this % more gold and XP. */
  elitePercent?: number;
  /** Shop prices are this % lower. */
  discount?: number;
  /** Momentum every fight starts with (instead of the usual). */
  startMomentum?: number;
}

const AUGMENT_CHOICES = 3;

/**
 * Up to 3 augments: none owned, none the run can't use (`usable`). General ones and ones for the directions the
 * character put points in (D-138); untouched directions are never offered. A mix when it can: one for a direction,
 * one general, then the last weighted by the points `invested` (general ones by the average). Nothing invested: general only.
 */
export function rollAugments(rng: Rng, pool: readonly Augment[], invested: Record<string, number>, owned: string[], usable: (a: Augment) => boolean): Augment[] {
  const eligible = pool.filter((a) => !owned.includes(a.id) && usable(a) && (!a.direction || invested[a.direction]));
  const spent = Object.values(invested).filter((n) => n > 0);
  const average = spent.length ? spent.reduce((s, n) => s + n, 0) / spent.length : 1;
  const rest = shuffled(rng, eligible).map((a) => ({ a, w: a.direction ? invested[a.direction]! : average }));
  const out: Augment[] = [];
  const take = (i: number) => i >= 0 && out.push(rest.splice(i, 1)[0]!.a);
  take(rest.findIndex((x) => x.a.direction));
  take(rest.findIndex((x) => !x.a.direction));
  while (out.length < AUGMENT_CHOICES && rest.length) {
    let roll = rng() * rest.reduce((s, x) => s + x.w, 0);
    take(Math.max(0, rest.findIndex((x) => (roll -= x.w) < 0)));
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
