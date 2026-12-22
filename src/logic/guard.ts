// What stands between a hit and the Warrior: Bulwark, Iron Skin, Clinch, Iron Jaw, and Grudge.

import { type Battle, type TickEvent, type Unit, gainBlock } from './battle.ts';
import { hexDistance } from './hex.ts';
import { perk } from './push.ts';

/** Holding your ground: no Step this turn or the last. */
export const planted = (battle: Battle, unit: Unit) => (unit.stepped ?? -2) < battle.tick - 1;

/** Bulwark: armed by a turn without a Step (or with Grip Stance, Focused Guard), until the next Step. */
export function armBulwark(battle: Battle, unit: Unit, out: TickEvent[]): void {
  if (!perk(unit, 'bulwark')) return;
  if (unit.stepped === battle.tick) return;
  Object.assign((unit.tally ??= {}), { armed: 1 });
  (unit.turn ??= {}).brace = 1;
  gainBlock(unit, perk(unit, 'bulwark'), out);
}

/**
 * The hit as it reaches the unit. `stopped`: a guard of its own took some of it (Grip Stance, Bulwark or Clinch; passive
 * Defense and Iron Skin don't count, or every hit would trip).
 */
export function guarded(victim: Unit, attacker: Unit, full: number): { full: number; stopped: boolean } {
  let left = full;
  let stopped = !!victim.turn?.stance;
  const cut = (percent: number) => (left -= Math.round((left * percent) / 100));
  if (perk(victim, 'taken')) left += Math.round((left * perk(victim, 'taken')) / 100);
  if (perk(victim, 'ironSkin')) cut(Math.min(24, perk(victim, 'ironSkin') * Math.floor(victim.stats.defense / 10)));
  const beside = hexDistance(victim.pos, attacker.pos) === 1;
  if (beside && perk(victim, 'gateGuard')) cut(perk(victim, 'gateGuard'));
  if (victim.reversal && !victim.reversal.chosen.includes(attacker.id) && perk(victim, 'readyGuard')) cut(perk(victim, 'readyGuard'));
  if (victim.turn?.brace) {
    delete victim.turn.brace;
    cut(30);
    stopped = true;
  }
  if (victim.tally?.armed && perk(victim, 'bulwarkDef')) left = Math.round((left * 100) / (100 + perk(victim, 'bulwarkDef')));
  if (perk(victim, 'clinch') && attacker.statuses.some((s) => s.id === 'rooted')) {
    cut(perk(victim, 'clinch'));
    stopped = true;
  }
  if (perk(victim, 'ironJaw')) left = Math.min(left, Math.floor((victim.stats.maxHp * perk(victim, 'ironJaw')) / 100));
  return { full: left, stopped };
}

/** Grudge: what an enemy's hit took or was Blocked is stored, up to half of Max HP. */
export function storeGrudge(victim: Unit, amount: number): void {
  // Echoing Body takes the limit off.
  const limit = perk(victim, 'echoHeal') ? Infinity : Math.floor(victim.stats.maxHp / 2);
  if (perk(victim, 'grudge') && amount > 0) victim.grudge = Math.min(limit, (victim.grudge ?? 0) + amount);
}
