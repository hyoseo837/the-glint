// Loot (Pickpocket): an enemy's weapon, taken. Its attack this turn is off, and the weapon can be thrown.

import { type Battle, type Nature, type Unit, cancelAction, natureOf } from './battle.ts';

export interface Loot {
  nature: Nature;
  /** Whose weapon it was. */
  from: string;
}

/** The same enemy can be robbed once in this many turns. */
const EVERY = 3;

export const lootMax = (hero: Unit) => hero.perks?.lootMax ?? 0;

/** Takes `foe`'s weapon, if the hero has a hand free and the foe has one. True if it did. */
export function steal(battle: Battle, hero: Unit, foe: Unit): boolean {
  if (foe.hp <= 0 || (hero.loot?.length ?? 0) >= lootMax(hero)) return false;
  if (battle.tick - (foe.tally?.robbed ?? -EVERY) < EVERY) return false;
  const shown = foe.current?.action.effect?.type === 'hit' ? foe.current.action : undefined;
  const weapon = shown ?? foe.skills.find((a) => a.effect?.type === 'hit');
  const nature = weapon && natureOf(weapon.tags);
  if (!nature) return false;
  (foe.tally ??= {}).robbed = battle.tick;
  (hero.loot ??= []).push({ nature, from: foe.id });
  // An unflinching wind-up goes on, weapon or no weapon (keywords.md).
  if (shown && !shown.keywords?.includes('unflinching')) cancelAction(foe);
  return true;
}
