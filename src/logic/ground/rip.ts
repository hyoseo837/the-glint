// The Thousand Stings line: pull them all out.

import { type Hex, hexDistance, hexLine } from '../hex.ts';
import { cutAlong, knifeTile, nearest, pulled, weaponHit } from './knives.ts';
import { type State, foeAt, foeById, has, isFree, knivesIn } from './state.ts';

export function rip(s: State): void {
  const origins = s.knives.map((_, i) => knifeTile(s, i));
  const stuck = s.foes.map((f) => ({ f, n: knivesIn(s, f) })).filter((x) => x.n > 0);
  s.knives = [];
  for (const { f, n } of stuck) {
    const deep = has(s, 'stings2') ? Math.max(0, n - 3) : 0;
    const at = f.pos;
    for (let i = 0; i < n; i++) pulled(s, f);
    weaponHit(s, f, 7 * (n + deep), s.hero.pos);
    // Clean Pull: a Rip that kills sends the knives on into the nearest enemy.
    if (f.hp <= 0 && has(s, 'cleanPull')) {
      const next = nearest(s, at);
      if (next) for (let i = 0; i < n; i++) s.knives.push({ in: next.id });
    }
  }
  if (has(s, 'redRain')) for (const from of origins) cutAlong(s, from, s.hero.pos, 7);
  if (has(s, 'stings3')) for (const { f, n } of stuck) if (f.hp > 0) drag(s, f.id, n);
}

/** Thousand Stings III: the enemy comes along; whoever is in the way gets half the knives. */
function drag(s: State, id: number, n: number): void {
  const f = foeById(s, id)!;
  const path: Hex[] = [f.pos];
  for (const next of hexLine(f.pos, s.hero.pos).slice(1)) {
    if (hexDistance(f.pos, s.hero.pos) <= 1) break;
    const other = foeAt(s, next);
    if (other) {
      for (let i = 0; i < Math.floor(n / 2); i++) s.knives.push({ in: other.id });
      break;
    }
    if (!isFree(s, next)) break;
    f.pos = next;
    path.push(next);
  }
  if (path.length > 1) s.log.push({ t: 'move', id: f.id, path });
}
