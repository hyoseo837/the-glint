// Status effects: lasting conditions on a unit. See docs/design/keywords.md.
// To add one: add its id to StatusId and a rule to STATUS_RULES. Hits apply them as data.

export type StatusId = 'bleed' | 'weak' | 'vulnerable' | 'stun' | 'rooted';

/** A status on a unit. */
export interface Status {
  id: StatusId;
  /** Tick ends left. It starts counting after the tick it was applied in. */
  ticks: number;
  /** Strength: bleed damage per tick, weak/vulnerable damage change. */
  potency: number;
  /** The tick it was applied in (that tick's end doesn't count). */
  appliedTick: number;
}

/** How a hit applies a status (content data). */
export interface StatusApplication {
  id: StatusId;
  ticks: number;
  potency?: number;
}

/** What a status does. Every hook is optional; a status uses only what it needs. */
interface StatusRule {
  /** HP lost at each tick end. */
  tickDamage?: (s: Status) => number;
  /** Changes damage this unit deals. */
  dealt?: (damage: number, s: Status) => number;
  /** Changes damage this unit takes. */
  taken?: (damage: number, s: Status) => number;
  /** Can't start actions; applying it cancels the current action. */
  preventsActions?: boolean;
  /** Can't step (forced movement like knockback still works). */
  preventsMoving?: boolean;
}

// ponytail: flat +/- potency for weak/vulnerable suits today's small damage numbers; switch to
// percentages if damage values grow.
export const STATUS_RULES: Record<StatusId, StatusRule> = {
  bleed: { tickDamage: (s) => s.potency },
  weak: { dealt: (d, s) => d - s.potency },
  vulnerable: { taken: (d, s) => d + s.potency },
  stun: { preventsActions: true },
  rooted: { preventsMoving: true },
};

export function hasRule(statuses: readonly Status[], flag: 'preventsActions' | 'preventsMoving'): boolean {
  return statuses.some((s) => STATUS_RULES[s.id][flag]);
}

/** Base damage after the attacker's and the victim's statuses, never below 0. */
export function modifiedDamage(base: number, attacker: readonly Status[], victim: readonly Status[]): number {
  let d = base;
  for (const s of attacker) d = STATUS_RULES[s.id].dealt?.(d, s) ?? d;
  for (const s of victim) d = STATUS_RULES[s.id].taken?.(d, s) ?? d;
  return Math.max(0, d);
}

/**
 * Adds a status, or refreshes it if already present (longest duration and strongest potency win).
 * ponytail: refresh-to-max stacking; revisit if stacking bleed should add up.
 */
export function applyStatus(statuses: Status[], app: StatusApplication, tick: number): void {
  const potency = app.potency ?? 1;
  const existing = statuses.find((s) => s.id === app.id);
  if (existing) {
    existing.ticks = Math.max(existing.ticks, app.ticks);
    existing.potency = Math.max(existing.potency, potency);
    existing.appliedTick = tick;
  } else {
    statuses.push({ id: app.id, ticks: app.ticks, potency, appliedTick: tick });
  }
}
