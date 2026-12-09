// Status effects: lasting conditions on a unit. See docs/design/keywords.md.
// To add one: add its id to StatusId and a rule to STATUS_RULES. Hits apply them as data.

export type StatusId = 'bleed' | 'weak' | 'vulnerable' | 'stun' | 'rooted' | 'dazed' | 'marked' | 'rage';

/** A status on a unit. */
export interface Status {
  id: StatusId;
  /** Tick ends left. It starts counting after the tick it was applied in. */
  ticks: number;
  /** Strength: bleed damage per tick (flat), weak's damage reduction (%). Unused by the rest. */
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
  /** Damage this unit deals, as a % of normal (100 = unchanged). */
  dealtPct?: (s: Status) => number;
  /** Hits against this unit are crits. */
  critsAgainst?: boolean;
  /** Can't start actions; applying it cancels the current action. */
  preventsActions?: boolean;
  /** Can't step (forced movement like knockback still works). */
  preventsMoving?: boolean;
}

export const STATUS_RULES: Record<StatusId, StatusRule> = {
  bleed: { tickDamage: (s) => s.potency },
  weak: { dealtPct: (s) => Math.max(0, 100 - s.potency) },
  vulnerable: { critsAgainst: true },
  stun: { preventsActions: true },
  rooted: { preventsMoving: true },
  dazed: { preventsActions: true, critsAgainst: true },
  marked: {}, // goes off when the unit is next hurt (triggers.ts)
  rage: { dealtPct: (s) => 100 + s.potency }, // grows every turn (the Glutton, D-119); potency = % added
};

export function hasRule(statuses: readonly Status[], flag: 'preventsActions' | 'preventsMoving' | 'critsAgainst'): boolean {
  return statuses.some((s) => STATUS_RULES[s.id][flag]);
}

/** Damage the unit deals as a % of normal, after its statuses (e.g. weak 30 → 70). */
export function dealtPercent(statuses: readonly Status[]): number {
  return statuses.reduce((pct, s) => (pct * (STATUS_RULES[s.id].dealtPct?.(s) ?? 100)) / 100, 100);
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
