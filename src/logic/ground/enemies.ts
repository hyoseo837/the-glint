// The enemies' turn: what they showed happens, then each walks and shows what's next.

import { type Direction, type Hex, hexDistance, hexEquals, hexNeighbors, hexStraight, hexToward } from '../hex.ts';
import { FOES } from '../../content/ground/foes.ts';
import { TILES, flood, hexAdd, inArc, key, onBoard, pathTo, step, turned } from './board.ts';
import { attackTiles, ringTiles } from './danger.ts';
import { escape } from './needle.ts';
import { type Foe, type State, burst, foeAt, has, hurtFoe, hurtHero, isFree, knivesIn, remove, rockAt, scaled, taffyAt } from './state.ts';

export { attackTiles, scaled };

const NEIGHBOR = hexNeighbors({ q: 0, r: 0 });
const ZERO: Hex = { q: 0, r: 0 };

/** Never Look Back. */
const braced = (s: State) => (s.now.full && has(s, 'neverLookBack') ? 4 : 0);
/** Someone else is drumming within 4. */
const drummed = (s: State, f: Foe | undefined) => (f && s.foes.some((d) => d !== f && d.intent.t === 'drum' && hexDistance(d.pos, f.pos) <= 4) ? scaled(s, 4) : 0);

/** An enemy's blow reaches the hero: what weakens and what braces against it. */
function land(s: State, damage: number, f: Foe | undefined): void {
  let amount = damage + drummed(s, f);
  if (f?.weak) amount = Math.round(amount * 0.7);
  if (f) {
    if (has(s, 'rust')) amount -= knivesIn(s, f);
    if (f.rammed && has(s, 'ironShoulder')) amount -= 4;
  }
  hurtHero(s, Math.max(0, amount - braced(s)));
}

/** The champion's throw: straight away from him, until something is in the way. */
function hurl(s: State, f: Foe): void {
  const d = hexToward(f.pos, s.hero.pos);
  const path = [s.hero.pos];
  for (let i = 0; i < 4 - (has(s, 'lowCentre') ? 1 : 0); i++) {
    const next = step(path.at(-1)!, d);
    if (!onBoard(next) || rockAt(s, next) || foeAt(s, next)) break;
    path.push(next);
  }
  s.hero.pos = path.at(-1)!;
  if (path.length > 1) s.log.push({ t: 'move', id: 0, path });
  // His friends get a free swing.
  for (const friend of s.foes.filter((x) => x.kind === 'club' && hexDistance(x.pos, s.hero.pos) === 1)) {
    s.log.push({ t: 'swing', id: friend.id, tiles: [s.hero.pos] });
    land(s, scaled(s, 11), friend);
  }
}

/** Everything shown happens: swings around their owners, stones where they were thrown, rings one tile further. */
export function strikes(s: State): void {
  escape(s);
  for (const f of [...s.foes]) {
    if (f.hp <= 0) continue;
    const intent = f.intent;
    if (intent.t === 'pour') {
      s.taffy = [...s.taffy.filter((t) => !intent.tiles.some((x) => hexEquals(x, t.at))), ...intent.tiles.map((at) => ({ at, turns: 3 }))];
      s.log.push({ t: 'land', tiles: intent.tiles });
    }
    if (intent.t === 'hop') hop(s, f, intent.to, intent.damage);
    if (intent.t === 'attack') {
      const tiles = attackTiles(s, f);
      const caught = tiles.some((t) => hexEquals(t, s.hero.pos));
      if (intent.effect === 'burst') {
        // It goes up: dying is bursting.
        remove(s, f);
        burst(s, f.pos);
      } else {
        s.log.push({ t: 'swing', id: f.id, tiles });
        if (intent.effect === 'throwClub') s.club = tiles.at(-1) ?? f.pos;
        if (caught && intent.effect === 'steal') {
          s.gold = Math.max(0, s.gold - 20);
          s.log.push({ t: 'text', at: s.hero.pos, text: '-20 gold' });
          f.gone = 4;
        } else if (caught) {
          land(s, intent.damage, f);
          if (intent.effect === 'grab') hurl(s, f);
        }
      }
    }
    if (f.intent.t !== 'drum') f.intent = { t: 'none' };
  }
  for (const stone of s.stones) {
    s.log.push({ t: 'land', tiles: stone.tiles });
    if (stone.tiles.some((t) => hexEquals(t, s.hero.pos))) land(s, stone.damage, s.foes.find((f) => f.id === stone.by));
    if (stone.iron) s.iron.push(...stone.tiles.filter((t) => isFree(s, t)));
  }
  s.stones = [];
  for (const ring of s.rings) {
    if (ring.wait > 0) {
      ring.wait--;
      continue;
    }
    const tiles = ringTiles(ring.center, ring.r);
    s.log.push({ t: 'land', tiles });
    if (tiles.some((t) => hexEquals(t, s.hero.pos))) hurtHero(s, Math.max(0, ring.damage - braced(s)));
    ring.r++;
    ring.left--;
  }
  s.rings = s.rings.filter((r) => r.left > 0);
  for (const f of s.foes) f.weak = f.rammed = false;
  s.taffy = s.taffy.map((t) => ({ ...t, turns: t.turns - 1 })).filter((t) => t.turns > 0);
}

/** Dokgakgwi comes down, and the ground runs out from under it. */
function hop(s: State, f: Foe, to: Hex, damage: number): void {
  const tiles = [to, ...hexNeighbors(to)].filter(onBoard);
  const landing = [to, ...hexNeighbors(to), ...TILES].find((t) => onBoard(t) && (hexEquals(t, f.pos) || isFree(s, t)))!;
  s.log.push({ t: 'move', id: f.id, path: [f.pos, landing] });
  f.pos = landing;
  s.log.push({ t: 'swing', id: f.id, tiles });
  if (tiles.some((t) => hexEquals(t, s.hero.pos))) land(s, damage, f);
  const ring = { center: to, r: 2, left: 3, wait: 1, damage: scaled(s, 10) };
  s.rings.push({ ...ring });
  if (f.hp <= f.maxHp / 2) s.rings.push({ ...ring, wait: 2 });
}

/** The tiles an enemy would like to stand on; null: it stays where it is. */
function goals(s: State, f: Foe): Hex[] | null {
  const hero = s.hero.pos;
  const within = (at: Hex, n: number) => TILES.filter((t) => hexDistance(t, at) <= n && !hexEquals(t, hero) && !rockAt(s, t));
  const next = FOES[f.kind].rhythm[f.beat % FOES[f.kind].rhythm.length];
  switch (f.kind) {
    case 'sling':
      return within(hero, 7);
    case 'drummer': {
      const friends = s.foes.filter((x) => x !== f);
      const near = friends.sort((a, b) => hexDistance(a.pos, f.pos) - hexDistance(b.pos, f.pos))[0];
      return near ? within(near.pos, 2) : null;
    }
    case 'taffy':
      return within(hero, f.beat % 3 === 0 ? 6 : 1);
    case 'pickpocket':
      // Once he has it, the nearest edge.
      return f.gone === undefined ? within(hero, 1) : TILES.filter((t) => !rockAt(s, t) && hexNeighbors(t).some((n) => !onBoard(n)));
    case 'hat':
      // Where its hook can reach next.
      return within(hero, 4).filter((t) => hexStraight(t, hero));
    case 'band': {
      // Each has its own side of you.
      const side = [0, 2, 3, 5][(f.id - 1) % 4] as Direction;
      const spot = step(hero, side);
      return onBoard(spot) && !rockAt(s, spot) ? [spot] : within(hero, 1);
    }
    case 'bulgasari':
      if (hexDistance(f.pos, hero) === 1) return null;
      return s.iron.length ? [...s.iron] : within(hero, 1);
    case 'king':
      return next === 'breath' && s.club ? within(s.club, 1) : within(hero, 1);
    case 'dokgakgwi':
      return null;
    default:
      return within(hero, 1);
  }
}

/** Walks `f` toward where it wants to be, up to its Mobility. */
function walk(s: State, f: Foe): void {
  const own = FOES[f.kind].mobility - (has(s, 'pinnedShadow') && knivesIn(s, f) ? 1 : 0);
  // `slow` below 1 is a share (Chilled), else a cap.
  let mobility = f.slow === null ? own : f.slow < 1 ? Math.floor(own * f.slow) : Math.min(own, f.slow);
  if (taffyAt(s, f.pos)) mobility = Math.min(mobility, 1);
  f.slow = null;
  f.trail = undefined;
  const wanted = goals(s, f);
  if (!wanted?.length || wanted.some((t) => hexEquals(t, f.pos))) return;
  const far = flood(wanted, (t) => !rockAt(s, t) && !hexEquals(t, s.hero.pos));
  const found = flood([f.pos], (t) => isFree(s, t), mobility, (t) => taffyAt(s, t));
  const score = (t: Hex) => far.get(key(t))?.steps ?? 1000 + hexDistance(t, s.hero.pos);
  let best = f.pos;
  for (const { tile } of found.values()) if (score(tile) < score(best)) best = tile;
  const path = pathTo(found, best);
  if (path.length === 0) return;
  s.log.push({ t: 'move', id: f.id, path: [f.pos, ...path] });
  f.trail = [f.pos, ...path.slice(0, -1)];
  f.pos = best;
  // Pincushion: each knife makes it bleed when it walks.
  if (has(s, 'pincushion') && knivesIn(s, f)) hurtFoe(s, f, knivesIn(s, f));
}

/** Relative tiles by direction offsets from the way `f` faces. */
const ahead = (f: Foe, ...by: number[]) => by.map((d) => NEIGHBOR[turned(f.facing, d)]!);
const around = (n: number) => TILES.map((t) => ({ q: t.q - 8, r: t.r - 6 })).filter((t) => hexDistance(t, ZERO) <= n);
/** A straight line of `n` tiles the way `f` faces. */
const line = (f: Foe, n: number) => Array.from({ length: n }, (_, i) => step(ZERO, f.facing, i + 1));

/** What `f` does on a beat. False: it can't yet, and keeps its beat. */
function beat(s: State, f: Foe): boolean {
  const hero = s.hero.pos;
  const far = hexDistance(f.pos, hero);
  const attack = (rel: Hex[], damage: number, effect?: 'grab' | 'sticky' | 'steal' | 'burst' | 'throwClub') => {
    f.intent = { t: 'attack', rel, damage: scaled(s, damage), effect };
    return true;
  };
  switch (f.kind) {
    case 'club':
      return attack(ahead(f, -1, 0, 1), 11);
    case 'potLid':
      return attack(ahead(f, 0), 9);
    case 'sling':
      if (far > 7) return false;
      s.stones.push({ tiles: [hero, ...hexNeighbors(hero).filter(onBoard)], damage: scaled(s, 9), by: f.id });
      return true;
    case 'wisp':
      return far <= 1 && attack([ZERO, ...NEIGHBOR], 16, 'burst');
    case 'drummer':
      f.intent = { t: 'drum' };
      return true;
    case 'taffy':
      if (f.beat % 3 === 0) {
        if (far > 6) return false;
        f.intent = { t: 'pour', tiles: [hero, ...hexNeighbors(hero)].filter((t) => onBoard(t) && !rockAt(s, t)) };
        return true;
      }
      return attack(ahead(f, -1, 0, 1), 14, 'sticky');
    case 'pickpocket':
      return f.gone === undefined && far === 1 && attack(ahead(f, 0), 0, 'steal');
    case 'champion':
      return f.beat % 3 === 0 ? attack([...NEIGHBOR], 14, 'grab') : attack(around(2).filter((t) => hexDistance(t, ZERO) > 0), 20);
    case 'hat':
      return attack(line(f, 4), 15);
    case 'band':
      return attack(ahead(f, -1, 0, 1), 9);
    case 'bulgasari': {
      const more = 3 * (f.eaten ?? 0);
      return f.beat % 4 === 2 ? attack(around(2).filter((t) => hexDistance(t, ZERO) > 0), 21 + more) : attack(ahead(f, -1, 0, 1), 15 + more);
    }
    case 'king':
      // The front half of the ring round him, two deep.
      if (f.beat % 3 === 0) return attack(around(2).filter((t) => hexDistance(t, ZERO) > 0 && inArc(ZERO, f.facing, t, 90)), 16);
      return attack(line(f, 6), 18, 'throwClub');
    case 'dokgakgwi':
      f.intent = { t: 'hop', to: hero, damage: scaled(s, 22) };
      return true;
  }
}

/** How many turns apart the band plays: faster for each that has fallen. */
const tempo = (s: State) => Math.max(1, s.foes.filter((f) => f.kind === 'band').length - 1);

/** Shows `f`'s next beat: an attack with its exact tiles, or a breath. */
export function show(s: State, f: Foe): void {
  const data = FOES[f.kind];
  const next = () => data.rhythm[f.beat % data.rhythm.length]!;
  if (hexDistance(f.pos, s.hero.pos) > 0) f.facing = hexToward(f.pos, s.hero.pos);
  f.intent = { t: 'none' };
  // Daze costs a boss its breath, not an attack.
  if (data.boss && f.dazed && next() === 'breath') {
    f.dazed = false;
    while (next() === 'breath') f.beat++;
  }
  if (f.kind === 'band' && s.bandClock < tempo(s) - 1) {
    f.intent = { t: 'breath' };
    return;
  }
  if (next() === 'breath') {
    // The King's breath lasts until he has his club back.
    if (f.kind === 'king' && s.club && hexDistance(f.pos, s.club) > 1) {
      f.intent = { t: 'breath' };
      return;
    }
    if (f.kind === 'king') s.club = null;
    f.intent = { t: 'breath' };
    f.beat++;
    return;
  }
  if (!beat(s, f)) return;
  f.beat++;
  // Dazed: the attack it was about to show is lost.
  if (f.dazed && !data.boss) {
    f.dazed = false;
    f.intent = { t: 'none' };
    s.stones = s.stones.filter((x) => x.by !== f.id);
  }
}

/** Bulgasari eats what it stands on, and at half its HP spits half of it back. */
function eat(s: State, f: Foe): void {
  if (s.iron.some((t) => hexEquals(t, f.pos))) {
    s.iron = s.iron.filter((t) => !hexEquals(t, f.pos));
    f.eaten = (f.eaten ?? 0) + 1;
    f.hp += 15;
    f.maxHp += 15;
    s.log.push({ t: 'text', at: f.pos, text: 'eats iron' });
  }
  if (f.spat || f.hp > f.maxHp / 2 || !f.eaten) return;
  f.spat = true;
  const n = Math.ceil(f.eaten / 2);
  const ring = ringTiles(f.pos, 3).filter((t) => !rockAt(s, t));
  for (let i = 0; i < Math.min(n, ring.length); i++) s.stones.push({ tiles: [ring[Math.floor((i * ring.length) / n)]!], damage: scaled(s, 12), by: f.id, iron: true });
  s.log.push({ t: 'text', at: f.pos, text: 'spits' });
}

/** The King's bet, every third turn: taking it is up to you. */
function bets(s: State, f: Foe): void {
  if (s.bet || s.turn % 3 !== 0) return;
  const kinds = ['still', 'twice', 'close', 'unhit'] as const;
  const kind = kinds[Math.floor(s.turn / 3) % 4]!;
  s.bet = { kind, taken: false, left: kind === 'still' || kind === 'unhit' ? 2 : 1, hits: 0 };
  s.log.push({ t: 'text', at: f.pos, text: 'I bet…' });
}

/** The enemies' whole turn. They all strike first, so what was shown is what happens. */
export function enemyTurn(s: State): void {
  s.log.push({ t: 'enemies' });
  strikes(s);
  if (s.hero.hp <= 0) return;
  const playing = s.bandClock >= tempo(s) - 1;
  for (const f of [...s.foes]) {
    if (f.hp <= 0) continue;
    if (f.gone !== undefined && --f.gone <= 0) {
      s.log.push({ t: 'text', at: f.pos, text: 'gone' });
      remove(s, f);
      continue;
    }
    // Those in a ball that stayed together can't walk away from each other.
    if (s.ball?.turn !== s.turn || !s.ball.ids.includes(f.id)) walk(s, f);
    if (f.hp <= 0) continue;
    if (f.kind === 'bulgasari') eat(s, f);
    if (f.kind === 'king') bets(s, f);
    show(s, f);
  }
  s.bandClock = playing ? 0 : s.bandClock + 1;
}
