// Obstacle kinds. Place them in encounters with a position: { ...ROCK, pos }.

import type { Obstacle } from '../logic/battle.ts';

export type ObstacleKind = Omit<Obstacle, 'pos'>;

/** Blocks movement and projectiles: cover from arrows. */
export const ROCK: ObstacleKind = { kind: 'rock', blocksMovement: true, blocksProjectiles: true };

/** Blocks movement only: arrows fly over it. */
export const POND: ObstacleKind = { kind: 'pond', blocksMovement: true, blocksProjectiles: false };

/** Explodes when hit, or when someone is knocked into it. */
export const KEG: ObstacleKind = { kind: 'keg', blocksMovement: true, blocksProjectiles: true, blastPercent: 300 };
