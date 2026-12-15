// Obstacle kinds. Place them in fights with a position: { ...ROCK, pos }.

import type { Obstacle } from '../logic/battle.ts';

export type ObstacleKind = Omit<Obstacle, 'pos'>;

/** Blocks movement and projectiles: cover from arrows. */
export const ROCK: ObstacleKind = { kind: 'rock', blocksMovement: true, blocksProjectiles: true };

/** Explodes when hit by anyone, or when something is knocked into it; a push slides it. Its blast hurts everyone, the hero too (D-108). */
export const KEG: ObstacleKind = { kind: 'keg', blocksMovement: true, blocksProjectiles: true, blastPercent: 300, hurtsAll: true };

/** A rock that breaks when a unit is pushed into it (Siege Juggernaut steps through it). Stand-in look (enemy redesign). */
export const CRACKED: ObstacleKind = { kind: 'cracked', blocksMovement: true, blocksProjectiles: true, breakable: true };
