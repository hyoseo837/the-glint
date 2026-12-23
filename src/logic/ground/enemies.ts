// The enemies' turn: what they showed happens, then they walk and show what's next.

import { type Hex, hexDistance, hexEquals, hexNeighbors, hexToward } from '../hex.ts';
import { FOES } from '../../content/ground/foes.ts';
import { TILES, flood, hexAdd, key, onBoard, pathTo, turned } from './board.ts';
import { attackTiles } from './danger.ts';
import { escape } from './needle.ts';
import { type Foe, type State, has, hurtFoe, hurtHero, isFree, knivesIn, rockAt } from './state.ts';

/** Damage at this strength. */
export const scaled = (s: State, base: number) => Math.round(base * (1 + 0.6 * (s.strength - 1)));

export { attackTiles };

/** Everything shown happens: swings around their owners, stones where they were thrown. */
export function strikes(s: State): void {
  escape(s);
  for (const f of s.foes) {
    if (f.intent.t !== 'attack') continue;
    const tiles = attackTiles(f);
    s.log.push({ t: 'swing', id: f.id, tiles });
    if (tiles.some((t) => hexEquals(t, s.hero.pos))) {
      const rust = has(s, 'rust') ? knivesIn(s, f) : 0;
      const amount = (f.weak ? Math.round(f.intent.damage * 0.7) : f.intent.damage) - rust;
      hurtHero(s, Math.max(0, amount - (f.rammed && has(s, 'ironShoulder') ? 4 : 0) - braced(s)));
    }
    f.intent = { t: 'none' };
  }
  for (const stone of s.stones) {
    s.log.push({ t: 'land', tiles: stone.tiles });
    if (stone.tiles.some((t) => hexEquals(t, s.hero.pos))) hurtHero(s, Math.max(0, stone.damage - braced(s)));
  }
  s.stones = [];
  for (const f of s.foes) f.weak = f.rammed = false;
}

/** Never Look Back. */
const braced = (s: State) => (s.now.full && has(s, 'neverLookBack') ? 4 : 0);

/** How near the hero an enemy wants to be. */
const reach = (f: Foe) => (f.kind === 'sling' ? 7 : 1);

/** Walks `f` toward where it can attack, up to its Mobility. */
function walk(s: State, f: Foe): void {
  const own = FOES[f.kind].mobility - (has(s, 'pinnedShadow') && knivesIn(s, f) ? 1 : 0);
  // `slow` below 1 is a share (Chilled), else a cap.
  const mobility = f.slow === null ? own : f.slow < 1 ? Math.floor(own * f.slow) : Math.min(own, f.slow);
  f.slow = null;
  if (hexDistance(f.pos, s.hero.pos) <= reach(f)) return;
  const goals = TILES.filter((t) => hexDistance(t, s.hero.pos) <= reach(f) && !hexEquals(t, s.hero.pos) && !rockAt(s, t));
  const far = flood(goals, (t) => !rockAt(s, t) && !hexEquals(t, s.hero.pos));
  const found = flood([f.pos], (t) => isFree(s, t), mobility);
  const score = (t: Hex) => far.get(key(t))?.steps ?? 1000 + hexDistance(t, s.hero.pos);
  let best = f.pos;
  for (const { tile } of found.values()) if (score(tile) < score(best)) best = tile;
  const path = pathTo(found, best);
  if (path.length === 0) return;
  s.log.push({ t: 'move', id: f.id, path: [f.pos, ...path] });
  f.pos = best;
  // Pincushion: each knife makes it bleed when it walks.
  if (has(s, 'pincushion') && knivesIn(s, f)) hurtFoe(s, f, knivesIn(s, f));
}

/** Shows `f`'s next beat: an attack with its exact tiles, or a breath. */
export function show(s: State, f: Foe): void {
  const { rhythm } = FOES[f.kind];
  const beat = rhythm[f.beat % rhythm.length]!;
  if (hexDistance(f.pos, s.hero.pos) > 0) f.facing = hexToward(f.pos, s.hero.pos);
  f.intent = { t: 'none' };
  if (beat === 'breath') {
    f.intent = { t: 'breath' };
    f.beat++;
    return;
  }
  if (f.kind === 'sling') {
    // Out of range: it only walks, and keeps its beat.
    if (hexDistance(f.pos, s.hero.pos) > reach(f)) return;
    s.stones.push({ tiles: [s.hero.pos, ...hexNeighbors(s.hero.pos).filter(onBoard)], damage: scaled(s, 9) });
  } else {
    const offset = (d: number) => NEIGHBOR[turned(f.facing, d)]!;
    f.intent = { t: 'attack', rel: (f.kind === 'club' ? [-1, 0, 1] : [0]).map(offset), damage: scaled(s, f.kind === 'club' ? 11 : 9) };
  }
  f.beat++;
  // Dazed: the attack it was about to show is lost.
  if (f.dazed && f.intent.t !== 'none') {
    f.dazed = false;
    f.intent = { t: 'none' };
  }
}

const NEIGHBOR = hexNeighbors({ q: 0, r: 0 });

/** The enemies' whole turn. They all strike first, so what was shown is what happens. */
export function enemyTurn(s: State): void {
  s.log.push({ t: 'enemies' });
  strikes(s);
  if (s.hero.hp <= 0) return;
  for (const f of [...s.foes]) {
    if (f.hp <= 0) continue;
    // Those in a ball that stayed together can't walk away from each other.
    if (s.ball?.turn !== s.turn || !s.ball.ids.includes(f.id)) walk(s, f);
    if (f.hp > 0) show(s, f);
  }
}
