// Evasion Charges (Mirage): a big enough hit spends one, does nothing, and the hero slips behind the attacker.

import { type Battle, type TickEvent, type Unit, isFree, relocate } from './battle.ts';
import { HEX_DIRECTIONS, hexAdd, hexEquals } from './hex.ts';

/** A spent charge comes back after this many turns. */
export const EVADE_EVERY = 3;
/** Behind the attacker (straight behind, then the other two back tiles), then beside it, clockwise. */
const AWAY = [3, 2, 4, 1, 5];

/** Spends a charge on a hit of `damage`, if it is big enough. True if it did: the hit does nothing. */
export function evade(battle: Battle, unit: Unit, damage: number): boolean {
  if (!unit.evade || damage < (unit.perks?.evadeAt ?? Infinity)) return false;
  unit.evade--;
  unit.evadeDue ??= battle.tick + 1 + EVADE_EVERY;
  return true;
}

/** Where an evasion goes: none free, the unit stays. */
export function slip(battle: Battle, unit: Unit, attacker: Unit, out: TickEvent[]): void {
  const to = AWAY.map((k) => hexAdd(attacker.pos, HEX_DIRECTIONS[(attacker.facing + k) % 6]!)).find((h) => hexEquals(h, unit.pos) || isFree(battle, h));
  if (to) relocate(battle, unit, to, 'evade', out);
}

/** A turn has ended: a charge whose time has come is back. */
export function refillEvasion(battle: Battle, unit: Unit): void {
  const max = unit.perks?.evadeMax ?? 0;
  if ((unit.evade ?? 0) >= max) {
    delete unit.evadeDue;
    return;
  }
  unit.evadeDue ??= battle.tick + EVADE_EVERY;
  if (unit.evadeDue > battle.tick) return;
  unit.evade = (unit.evade ?? 0) + 1;
  unit.evadeDue = battle.tick + EVADE_EVERY;
}
