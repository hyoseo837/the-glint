// Encounter content: a board and who starts where.

import type { UnitSpec } from '../logic/battle.ts';
import { ARCHER, GOBLIN, HERO } from './units.ts';

export interface Encounter {
  /** Board side lengths, see hexBoard. */
  board: [number, number, number];
  units: UnitSpec[];
}

/** Player bottom-left, enemies top-right (Pokémon-battle framing), facing each other. */
export const DEMO_FIGHT: Encounter = {
  board: [4, 4, 6],
  units: [
    { ...HERO, id: 'hero', team: 'player', pos: { q: 1, r: 7 }, facing: 1 },
    { ...GOBLIN, id: 'goblin', team: 'enemy', pos: { q: 7, r: 1 }, facing: 4 },
    { ...ARCHER, id: 'archer', team: 'enemy', pos: { q: 8, r: 2 }, facing: 4 },
  ],
};
