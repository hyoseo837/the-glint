// Bleed and Chilled (docs/design/keywords.md). Bleed is status damage: it goes past Block and shields, and it is
// no hit, so it never crits and never counts as an Internal hit.

import { type Battle, type TickEvent, type Unit, afflict } from './battle.ts';
import { hitDamage, reduceByPercent } from './stats.ts';
import { fire, strike } from './triggers.ts';

const MAX_STACKS = 5;
const TURNS = 3;
/** Each stack's damage, as a % of the Power of whoever made it bleed. */
export const BLEED_PERCENT = 50;

export const stacksOf = (unit: Unit) => unit.statuses.find((s) => s.id === 'bleed')?.potency ?? 0;

/** Adds stacks and starts the timer over. `by`'s 'bleed' triggers go off once for each stack added. */
export function bleed(battle: Battle, by: Unit, victim: Unit, stacks: number, out: TickEvent[]): void {
  if (victim.hp <= 0) return;
  const over = !!by.perks?.overbleed;
  const ticks = reduceByPercent(TURNS + (over ? 1 : 0), victim.stats.tenacity);
  let s = victim.statuses.find((x) => x.id === 'bleed');
  if (!s) victim.statuses.push((s = { id: 'bleed', ticks: 0, potency: 0, appliedTick: 0 }));
  const added = over ? stacks : Math.min(stacks, MAX_STACKS - s.potency);
  s.potency += added;
  s.ticks = ticks;
  s.appliedTick = battle.tick - 1; // this turn's end already ticks
  s.by = by.id;
  for (let i = 0; i < added; i++) fire(battle, by, 'bleed', { pos: victim.pos, other: victim }, out);
}

/** `stacks` of it deal their damage now, and stay. */
export function setOffBleed(battle: Battle, victim: Unit, out: TickEvent[], stacks = 1): void {
  const s = victim.statuses.find((x) => x.id === 'bleed');
  const by = s && (battle.units.find((u) => u.id === s.by) ?? battle.units.find((u) => u.team !== victim.team && !u.decoy));
  if (!s || !by || victim.hp <= 0) return;
  strike(battle, by, 'bleed', [victim], (v) => hitDamage(BLEED_PERCENT * Math.min(stacks, s.potency), by.stats, v.stats, false), [], out, undefined, true);
}

/** Can't step on its next turn: applied from the hero's turn, it covers just the enemies' coming one. */
export function chill(battle: Battle, victim: Unit): void {
  afflict(battle, victim, [{ id: 'chilled', ticks: 1 }]);
  const s = victim.statuses.find((x) => x.id === 'chilled');
  if (s) s.appliedTick = battle.tick - 1;
}
