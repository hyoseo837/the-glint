// Encounter content: a board and who starts where.
// Player bottom-left, enemies top-right (Pokémon-battle framing), facing each other.

import type { Obstacle, UnitSpec } from '../logic/battle.ts';
import type { Hex } from '../logic/hex.ts';
import type { FightTier } from '../logic/run.ts';
import { type ObstacleKind, POND, ROCK } from './obstacles.ts';
import { ARCHER, BRUTE, GOBLIN, HERO, MORTAR } from './units.ts';

export interface Encounter {
  name: string;
  /** Which run-map rooms draw this fight. */
  tier: FightTier;
  /** Board side lengths, see hexBoard. */
  board: [number, number, number];
  units: UnitSpec[];
  obstacles?: Obstacle[];
}

const place = (kind: ObstacleKind, tiles: Hex[]): Obstacle[] => tiles.map((pos) => ({ ...kind, pos }));

const hero: UnitSpec = { ...HERO, id: 'hero', team: 'player', pos: { q: 1, r: 7 }, facing: 1 };

export const ENCOUNTERS: Encounter[] = [
  {
    name: 'Lone goblin',
    tier: 'fight',
    board: [6, 4, 6],
    units: [hero, { ...GOBLIN, id: 'goblin', team: 'enemy', pos: { q: 9, r: 1 }, facing: 4 }],
  },
  {
    name: 'Goblin and archer',
    tier: 'fight',
    board: [6, 4, 6],
    units: [
      hero,
      { ...GOBLIN, id: 'goblin', team: 'enemy', pos: { q: 9, r: 1 }, facing: 4 },
      { ...ARCHER, id: 'archer', team: 'enemy', pos: { q: 10, r: 2 }, facing: 4 },
    ],
  },
  {
    name: 'Brute',
    tier: 'elite',
    board: [6, 4, 6],
    units: [hero, { ...BRUTE, id: 'brute', team: 'enemy', pos: { q: 9, r: 2 }, facing: 4 }],
  },
  {
    // A rock wall across the board with a two-tile pass: fight the goblins one at a time.
    name: 'Narrow pass',
    tier: 'fight',
    board: [6, 4, 6],
    units: [
      hero,
      { ...GOBLIN, id: 'goblin 1', team: 'enemy', pos: { q: 9, r: 1 }, facing: 4 },
      { ...GOBLIN, id: 'goblin 2', team: 'enemy', pos: { q: 10, r: 1 }, facing: 4 },
      { ...GOBLIN, id: 'goblin 3', team: 'enemy', pos: { q: 8, r: 2 }, facing: 4 },
    ],
    obstacles: place(ROCK, [
      { q: 3, r: 2 },
      { q: 3, r: 3 },
      { q: 4, r: 3 },
      { q: 5, r: 5 },
      { q: 6, r: 5 },
      { q: 6, r: 6 },
      { q: 7, r: 6 },
    ]),
  },
  {
    // Rocks block the archer's arrows; the pond only blocks walking; the mortar lobs over everything.
    name: 'Cover and mortar',
    tier: 'elite',
    board: [6, 4, 6],
    units: [
      hero,
      { ...ARCHER, id: 'archer', team: 'enemy', pos: { q: 10, r: 2 }, facing: 4 },
      { ...MORTAR, id: 'mortar', team: 'enemy', pos: { q: 9, r: 1 }, facing: 4 },
    ],
    obstacles: [
      ...place(ROCK, [
        { q: 4, r: 4 },
        { q: 6, r: 3 },
        { q: 3, r: 6 },
      ]),
      ...place(POND, [
        { q: 5, r: 5 },
        { q: 6, r: 5 },
        { q: 5, r: 6 },
      ]),
    ],
  },
  {
    // Placeholder boss: the brute with a goblin and an archer covering it.
    name: 'Warband',
    tier: 'boss',
    board: [6, 4, 6],
    units: [
      hero,
      { ...BRUTE, id: 'brute', team: 'enemy', pos: { q: 9, r: 2 }, facing: 4 },
      { ...GOBLIN, id: 'goblin', team: 'enemy', pos: { q: 9, r: 1 }, facing: 4 },
      { ...ARCHER, id: 'archer', team: 'enemy', pos: { q: 10, r: 2 }, facing: 4 },
    ],
  },
];
