// The Earthquake line: a shock that passes from enemy to enemy.

import { type Hex, hexDistance, hexNeighbors, hexToward } from '../hex.ts';
import { step } from './board.ts';
import { type Chain, push } from './push.ts';
import { type Foe, type State, foeAt, has, hurtFoe, isFree } from './state.ts';

/** The shock's waves: who touches the epicentre, then whoever touches them, and so on. */
function waves(s: State, at: Hex): Foe[][] {
  const out: Foe[][] = [];
  const seen = new Set<Foe>();
  let front = [at, ...hexNeighbors(at)].flatMap((h) => foeAt(s, h) ?? []);
  while (front.length) {
    front.forEach((f) => seen.add(f));
    out.push(front);
    front = [...new Set(front.flatMap((f) => hexNeighbors(f.pos).flatMap((h) => foeAt(s, h) ?? [])))].filter((f) => !seen.has(f));
  }
  return out;
}

export function stomp(s: State, c: Chain, at: Hex): void {
  /** Everyone touched, in order. */
  const touched: Foe[] = [];
  const quakes = [at];
  for (let i = 0; i < quakes.length && i < 30; i++) {
    const epicentre = quakes[i]!;
    const found = waves(s, epicentre);
    const depth = new Map(found.flatMap((wave, d) => wave.map((f) => [f, d] as const)));
    let last: Foe[] = [];
    const blows: { f: Foe; amount: number; from: Hex }[] = [];
    for (const [d, wave] of found.entries()) {
      const base = has(s, 'faultLine') ? 12 : 12 - 4 * d;
      if (base <= 0) break;
      last = wave;
      for (const f of wave) {
        // Its sides: the epicentre, and every touching enemy the shock reached no later.
        const sources = [...depth].filter(([g, gd]) => g !== f && gd <= d && hexDistance(f.pos, g.pos) === 1).map(([g]) => g.pos);
        if (hexDistance(f.pos, epicentre) === 1) sources.push(epicentre);
        const sides = sources.length;
        const times = sides < 2 ? 1 : has(s, 'quake2') ? Math.min(3, sides) : has(s, 'quake') ? 1.5 : 1;
        blows.push({ f, amount: Math.round(base * times), from: hexDistance(f.pos, epicentre) ? epicentre : s.hero.pos });
      }
    }
    for (const { f, amount, from } of blows) {
      const where = f.pos;
      const alive = f.hp > 0;
      hurtFoe(s, f, amount, from);
      if (!touched.includes(f)) touched.push(f);
      if (alive && f.hp <= 0 && has(s, 'quake3')) quakes.push(where);
    }
    if (has(s, 'cracks')) for (const f of last) f.slow = 1;
  }
  if (has(s, 'uplift')) for (const f of [...touched].sort((a, b) => hexDistance(b.pos, at) - hexDistance(a.pos, at))) if (f.hp > 0 && hexDistance(f.pos, at) > 0) push(s, c, f, hexToward(at, f.pos), 1);
  if (has(s, 'pullTogether')) pull(s, touched.filter((f) => f.hp > 0));
  if (has(s, 'aftershock') && touched[0] && touched[0].hp > 0) hurtFoe(s, touched[0], 8, at);
}

/** Each takes a step toward the middle of them all, if the tile is free. */
function pull(s: State, group: Foe[]): void {
  if (group.length < 2) return;
  const mid = { q: group.reduce((n, f) => n + f.pos.q, 0) / group.length, r: group.reduce((n, f) => n + f.pos.r, 0) / group.length };
  const far = (h: Hex) => hexDistance(h, mid);
  for (const f of group) {
    const next = [0, 1, 2, 3, 4, 5].map((d) => step(f.pos, d as 0)).filter((h) => isFree(s, h) && far(h) < far(f.pos)).sort((a, b) => far(a) - far(b))[0];
    if (!next) continue;
    s.log.push({ t: 'move', id: f.id, path: [f.pos, next] });
    f.pos = next;
  }
}
