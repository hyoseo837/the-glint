// Status effects: lasting conditions on a unit. See docs/design/keywords.md.
// To add one: add its id to StatusId and a rule to STATUS_RULES. Hits apply them as data.

export type StatusId = 'rooted' | 'dazed' | 'marked' | 'rage' | 'vulnerable' | 'brittle' | 'steadied' | 'tripped' | 'bleed' | 'chilled' | 'sealed' | 'afterimage' | 'pushed' | 'floored' | 'weakened' | 'held' | 'grabbed' | 'poison' | 'hidden' | 'impaled' | 'burn' | 'frozen';

/** A status on a unit. */
export interface Status {
  id: StatusId;
  /** Tick ends left. It starts counting after the tick it was applied in. */
  ticks: number;
  /** Strength: rage's damage bonus (%). Unused by the rest. */
  potency: number;
  /** The tick it was applied in (that tick's end doesn't count). */
  appliedTick: number;
  /** Who made it bleed: the Bleed is dealt with their Power. */
  by?: string;
}

/** How a hit applies a status (content data). */
export interface StatusApplication {
  id: StatusId;
  ticks: number;
  potency?: number;
}

/** What a status does. Every hook is optional; a status uses only what it needs. */
interface StatusRule {
  /** Damage this unit deals, as a % of normal (100 = unchanged). */
  dealtPct?: (s: Status) => number;
  /** A hit on this unit crits, which uses the status up. */
  critsAgainst?: boolean;
  /** Applying this also puts that on the unit, with no timer. */
  brings?: StatusId;
  /** Can't start actions; applying it cancels the current action. */
  preventsActions?: boolean;
  /** Can't step (forced movement like knockback still works). */
  preventsMoving?: boolean;
  /** Block it gains is halved. */
  halvesBlock?: boolean;
  /** It gains no Block at all. */
  noBlock?: boolean;
}

export const STATUS_RULES: Record<StatusId, StatusRule> = {
  rooted: { preventsMoving: true },
  dazed: { preventsActions: true, brings: 'vulnerable' },
  vulnerable: { critsAgainst: true },
  brittle: { halvesBlock: true },
  steadied: {}, // just over Dazed: a new Daze only leaves it Vulnerable (battle.ts)
  tripped: {}, // made Vulnerable by a trip (Exploit, Off Balance)
  grabbed: { preventsActions: true, preventsMoving: true }, // Human Shield
  impaled: {}, // arrows stuck in it: each makes hits on it 8% harder (shot.ts)
  poison: {}, // stacks, ticking at turn end (smoke.ts)
  burn: {}, // turns left, ticking at turn end (talisman.ts)
  frozen: { preventsActions: true, preventsMoving: true },
  hidden: {}, // Vanish: no enemy starts an attack on it
  held: {}, // Collision Shrapnel: a crit doesn't use its Vulnerable up
  floored: {}, // tripped by Inner Trip: your next melee hit makes it Vulnerable again
  pushed: {}, // recently pushed: until the end of your next turn
  weakened: { dealtPct: (s) => 100 - s.potency },
  bleed: {}, // stacks, ticking at turn end (bleed.ts)
  chilled: { preventsMoving: true },
  sealed: { noBlock: true }, // Meridian Block
  afterimage: {}, // passed by Shadow Leap: passing again this turn makes it Vulnerable
  marked: {}, // goes off when the unit is next hurt (triggers.ts)
  rage: { dealtPct: (s) => 100 + s.potency }, // grows every turn (the Glutton, D-119); potency = % added
};

export function hasRule(statuses: readonly Status[], flag: 'preventsActions' | 'preventsMoving' | 'critsAgainst' | 'halvesBlock' | 'noBlock'): boolean {
  return statuses.some((s) => STATUS_RULES[s.id][flag]);
}

/** Damage the unit deals as a % of normal, after its statuses (e.g. rage 50 → 150). */
export function dealtPercent(statuses: readonly Status[]): number {
  return statuses.reduce((pct, s) => (pct * (STATUS_RULES[s.id].dealtPct?.(s) ?? 100)) / 100, 100);
}

/**
 * Adds a status, or refreshes it if already present (longest duration and strongest potency win).
 * ponytail: refresh-to-max stacking; revisit if a status should add up when stacked.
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
