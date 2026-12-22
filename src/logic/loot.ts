// Loot (Pickpocket): an enemy's weapon, taken. Its attack this turn is off, and the weapon can be thrown.

import { type Battle, type Nature, type Unit, cancelAction, natureOf } from './battle.ts';

export interface Loot {
  nature: Nature;
  /** What kind it is, for what it does when thrown. */
  kind: 'blade' | 'club' | 'bow' | 'magic';
  /** Whose weapon it was. */
  from: string;
}

/** The same enemy can be robbed once in this many turns. */
const EVERY = 3;

export const lootMax = (hero: Unit) => hero.perks?.lootMax ?? 0;

/** A weapon it could take from `foe` right now. */
export const robbable = (battle: Battle, hero: Unit, foe: Unit) =>
  (hero.loot?.length ?? 0) < lootMax(hero) && battle.tick - (foe.tally?.robbed ?? -EVERY) >= EVERY && foe.skills.some((a) => a.effect?.type === 'hit' && natureOf(a.tags));

/** Takes `foe`'s weapon, if the hero has a hand free and the foe has one. True if it did. */
export function steal(battle: Battle, hero: Unit, foe: Unit): boolean {
  if (foe.hp <= 0 || (hero.loot?.length ?? 0) >= lootMax(hero)) return false;
  if (battle.tick - (foe.tally?.robbed ?? -EVERY) < EVERY) return false;
  const shown = foe.current?.action.effect?.type === 'hit' ? foe.current.action : undefined;
  const weapon = shown ?? foe.skills.find((a) => a.effect?.type === 'hit');
  const nature = weapon && natureOf(weapon.tags);
  if (!nature) return false;
  (foe.tally ??= {}).robbed = battle.tick;
  const bow = weapon!.effect?.type === 'hit' && weapon!.effect.projectile;
  (hero.loot ??= []).push({ nature, kind: bow ? 'bow' : nature === 'blunt' ? 'club' : nature === 'sharp' ? 'blade' : 'magic', from: foe.id });
  // An unflinching wind-up goes on, weapon or no weapon (keywords.md).
  if (shown && !shown.keywords?.includes('unflinching')) cancelAction(foe);
  return true;
}
