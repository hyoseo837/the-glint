// The tiles that are about to hurt: enemies' attacks from where they stand now, stones, hops and rings.

import { type Hex, hexDistance, hexNeighbors } from '../hex.ts';
import { TILES, hexAdd, onBoard } from './board.ts';
import { type Foe, type State, taffyAt } from './state.ts';

export function attackTiles(s: State, f: Foe): Hex[] {
  if (f.intent.t === 'hop') return [f.intent.to, ...hexNeighbors(f.intent.to)].filter(onBoard);
  if (f.intent.t !== 'attack') return [];
  const tiles = f.intent.rel.map((r) => hexAdd(f.pos, r)).filter(onBoard);
  // The tray only reaches those stuck in the taffy.
  return f.intent.effect === 'sticky' ? tiles.filter((t) => taffyAt(s, t)) : tiles;
}

export const ringTiles = (center: Hex, r: number) => TILES.filter((t) => hexDistance(t, center) === r);

/** Every tile something shown will hurt at the end of this turn (one entry per thing). */
export const dangers = (s: State): Hex[][] => [
  ...s.foes.map((f) => attackTiles(s, f)),
  ...s.stones.map((x) => x.tiles),
  ...s.rings.filter((r) => r.wait === 0).map((r) => ringTiles(r.center, r.r)),
];
