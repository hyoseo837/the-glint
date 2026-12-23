// The tiles an enemy's shown attack covers, from where it stands now.

import type { Hex } from '../hex.ts';
import { hexAdd, onBoard } from './board.ts';
import type { Foe } from './state.ts';

export const attackTiles = (f: Foe): Hex[] => (f.intent.t === 'attack' ? f.intent.rel.map((r) => hexAdd(f.pos, r)).filter(onBoard) : []);
