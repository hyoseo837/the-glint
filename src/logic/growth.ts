// In-run growth: XP and levels, level-up stat offers, potions. Pure helpers; run.ts holds the state.

import { type Rng, randInt } from './random.ts';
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

export interface ActivePotion {
  potion: PotionDef;
  fightsLeft: number;
}

/** How the hero grows during a run. Content data. */
export interface GrowthConfig {
  /** XP from level 0 to 1; each later level needs `xpStep` more than the one before. */
  xpBase: number;
  xpStep: number;
  /** How many stat bonuses a level-up offers (pick one). */
  levelChoices: number;
  /** Stat bonuses a level-up can offer. */
  levelPool: Modifier[];
  /** What a shop sells. */
  potions: PotionDef[];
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

/** `n` different bonuses from the pool, in random order. */
export function rollLevelChoices(rng: Rng, growth: GrowthConfig): Modifier[] {
  const pool = [...growth.levelPool];
  const out: Modifier[] = [];
  while (out.length < growth.levelChoices && pool.length > 0) out.push(pool.splice(randInt(rng, pool.length), 1)[0]!);
  return out;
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
