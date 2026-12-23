// The Returning Moon line: throw it, and be there when it comes back.

import { type Direction, type Hex, hexDistance, hexEquals } from '../hex.ts';
import { TILES, onBoard, step } from './board.ts';
import { weaponHit } from './knives.ts';
import { type State, foeAt, has, rockAt } from './state.ts';

const range = (s: State) => 4 + (has(s, 'wideOrbit') ? 2 : 0);

/** The tiles the blade passes: out in a line, or with `dir` null a circle round where it was thrown. */
export function moonTiles(s: State, from: Hex, dir: Direction | null): Hex[] {
  if (has(s, 'moon3') && s.streak >= 5) return TILES.filter((t) => !hexEquals(t, from) && hexDistance(t, from) <= range(s));
  const line: Hex[] = [];
  if (dir === null) line.push(...TILES.filter((t) => hexDistance(t, from) === 2));
  else
    for (let i = 1; i <= range(s); i++) {
      const t = step(from, dir, i);
      if (!onBoard(t) || rockAt(s, t)) break;
      line.push(t);
    }
  const wider = has(s, 'moon2') ? Math.min(2, s.streak) : 0;
  return wider ? TILES.filter((t) => !hexEquals(t, from) && line.some((l) => hexDistance(l, t) <= wider)) : line;
}

export function cut(s: State, from: Hex, dir: Direction | null): void {
  const tiles = moonTiles(s, from, dir);
  s.log.push({ t: 'land', tiles });
  const amount = 10 + (has(s, 'moon') ? 3 * s.streak : 0);
  for (const t of tiles) {
    const f = foeAt(s, t);
    if (!f) continue;
    weaponHit(s, f, amount, from);
    if (has(s, 'moonlight')) f.weak = true;
  }
}

/** How near where it was thrown from the hero has to be. */
export const canCatch = (s: State) => !!s.moon && s.moon.turn < s.turn && hexDistance(s.hero.pos, s.moon.from) <= (has(s, 'juggler') ? 2 : 0);

/** The blade comes back: caught, or missed. */
export function comeBack(s: State): void {
  const moon = s.moon!;
  const caught = canCatch(s);
  if (has(s, 'brightEdge')) cut(s, moon.from, moon.dir);
  s.streak = caught ? s.streak + 1 : 0;
  s.moon = null;
  if (caught && has(s, 'goodArm')) delete s.wait['line'];
  s.log.push({ t: 'text', at: s.hero.pos, text: caught ? `caught ×${s.streak}` : 'missed' });
}
