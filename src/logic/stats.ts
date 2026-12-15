// Unit stats, modifiers, and the formulas that use them. See docs/design/stats.md.

export interface Stats {
  maxHp: number;
  /** The one damage stat: a hit deals its skill's percentage of this. Also scales healing and summons. */
  power: number;
  /** Damage taken × 100 / (100 + Defense). */
  defense: number;
  // The rest are percentages.
  /** Shortens cooldowns (rounded up). Max 100. */
  cooldownReduction: number;
  /** Heals this % of damage dealt. */
  lifesteal: number;
  /** Shortens debuffs on the unit (rounded up). Max 100. */
  tenacity: number;
  /** A crit deals this % of the hit's damage. */
  critDamage: number;
  /** % added to healing the unit does. */
  healingBonus: number;
  /** How much more a back attack deals. */
  backAttack: number;
  /** How much more damage the unit takes. */
  damageTaken: number;
  /** Mana it can hold; 0 = it has no Mana. Starts every fight full and refills 1 a turn (D-116). */
  maxMana: number;
}

export type StatId = keyof Stats;

/** Defaults for anything a unit's content doesn't set. */
export const BASE_STATS: Omit<Stats, 'maxHp'> = {
  power: 10,
  defense: 0,
  cooldownReduction: 0,
  lifesteal: 0,
  tenacity: 0,
  critDamage: 120,
  healingBonus: 0,
  maxMana: 0,
  backAttack: 50,
  damageTaken: 0,
};

const CAPPED: StatId[] = ['cooldownReduction', 'tenacity'];

/** One change to a stat from any source (level, potion, equipment, node). */
export interface Modifier {
  stat: StatId;
  add: number;
}

/** Stats with every modifier added, reduction stats capped at 100. */
export function withModifiers(base: Stats, modifiers: readonly Modifier[]): Stats {
  const out = { ...base };
  for (const m of modifiers) out[m.stat] += m.add;
  for (const id of CAPPED) out[id] = Math.min(100, out[id]);
  return out;
}

/** n shortened by pct percent, rounded up, in integer math: ceil(n × (100 − pct) / 100). */
export function reduceByPercent(n: number, pct: number): number {
  const p = Math.min(100, Math.max(0, pct));
  return Math.floor((n * (100 - p) + 99) / 100);
}

/**
 * Damage a hit deals: the skill's % of the attacker's Power, then statuses (`dealtPct`, e.g. rage), crit, and the
 * victim's Defense and Damage Taken. Rounded once at the end; a hit that deals anything deals at least 1. `flat`: damage
 * added to the skill's before all that (Saw Blade).
 */
export function hitDamage(skillPct: number, attacker: Stats, victim: Stats, crit: boolean, dealtPct = 100, flat = 0): number {
  const raw = (attacker.power * skillPct) / 100 + flat;
  if (raw <= 0) return 0;
  let d = (raw * dealtPct) / 100;
  if (crit) d = (d * attacker.critDamage) / 100;
  d = (d * 100) / (100 + victim.defense);
  d = (d * (100 + victim.damageTaken)) / 100;
  return Math.max(1, Math.round(d));
}

/** Healing the unit does from a base amount, with Healing Bonus. Rounded down. */
export function healing(base: number, healer: Stats): number {
  return Math.floor((base * (100 + healer.healingBonus)) / 100);
}
