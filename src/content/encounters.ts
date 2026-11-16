// Encounter content: a board and who starts where.
// Player bottom-left, enemies top-right (Pokémon-battle framing), facing each other.

import type { UnitSpec } from '../logic/battle.ts';
import { ARCHER, BRUTE, GOBLIN, HERO } from './units.ts';

export interface Encounter {
  name: string;
  /** Board side lengths, see hexBoard. */
  board: [number, number, number];
  units: UnitSpec[];
}

const hero: UnitSpec = { ...HERO, id: 'hero', team: 'player', pos: { q: 1, r: 7 }, facing: 1 };

export const ENCOUNTERS: Encounter[] = [
  {
    name: 'Lone goblin',
    board: [4, 4, 6],
    units: [hero, { ...GOBLIN, id: 'goblin', team: 'enemy', pos: { q: 7, r: 1 }, facing: 4 }],
  },
  {
    name: 'Goblin and archer',
    board: [4, 4, 6],
    units: [
      hero,
      { ...GOBLIN, id: 'goblin', team: 'enemy', pos: { q: 7, r: 1 }, facing: 4 },
      { ...ARCHER, id: 'archer', team: 'enemy', pos: { q: 8, r: 2 }, facing: 4 },
    ],
  },
  {
    name: 'Brute',
    board: [4, 4, 6],
    units: [hero, { ...BRUTE, id: 'brute', team: 'enemy', pos: { q: 7, r: 2 }, facing: 4 }],
  },
];
