// The ground's fight state (plain data, so it can be copied for previews) and the basic questions about it.

import { type Direction, type Hex, hexEquals, hexNeighbors } from '../hex.ts';
import { inArc, onBoard } from './board.ts';
import { FOES, type FoeKind } from '../../content/ground/foes.ts';

/** What an enemy has shown. `rel`: tiles relative to it, so the attack moves with it; `tiles` and `to` stay put. */
export type Intent =
  | { t: 'attack'; rel: Hex[]; damage: number; effect?: 'grab' | 'sticky' | 'steal' | 'burst' | 'throwClub' }
  | { t: 'pour'; tiles: Hex[] }
  | { t: 'hop'; to: Hex; damage: number }
  | { t: 'drum' }
  | { t: 'breath' }
  | { t: 'none' };

export interface Foe {
  id: number;
  kind: FoeKind;
  pos: Hex;
  hp: number;
  maxHp: number;
  facing: Direction;
  /** Where it is in its rhythm. */
  beat: number;
  intent: Intent;
  vulnerable: boolean;
  weak: boolean;
  /** Mobility is at most this on its next walk (null: its own). */
  slow: number | null;
  /** The last turn the hero's doing moved it. */
  pushedTurn: number;
  /** Shoulder-rammed this turn. */
  rammed: boolean;
  /** Loses its next attack. */
  dazed: boolean;
  /** Hat Brothers: seen until this turn. */
  seenUntil?: number;
  /** Bulgasari: iron eaten, and whether it has spat some back. */
  eaten?: number;
  spat?: boolean;
  /** Pickpocket: turns left before it is gone, once it has stolen. */
  gone?: number;
  /** Where it walked from and through last turn (footprints). */
  trail?: Hex[];
}

/** A ring running outward: it next reaches the tiles `r` from `center`. */
export interface Ring {
  center: Hex;
  r: number;
  left: number;
  /** Turns before it starts. */
  wait: number;
  damage: number;
}

export type BetKind = 'still' | 'twice' | 'close' | 'unhit';
export interface Bet {
  kind: BetKind;
  taken: boolean;
  /** Turns left to decide it. */
  left: number;
  hits: number;
}

/** What the hero did with its feet in one turn. */
export interface Walked {
  walked: boolean;
  /** A straight line of 2 or more. */
  straight: boolean;
  /** At least its whole Mobility. */
  full: boolean;
  /** What else happened this turn. */
  attacked?: boolean;
  killed?: boolean;
  blinked?: boolean;
  /** Sharp Arrival still waiting for an attack. */
  arrived?: boolean;
  /** Behind You: attacks on this one count as from behind. */
  behind?: number;
  /** Shadow Needle III used. */
  escaped?: boolean;
  /** Caught the blade: the next throw of it is Swift. */
  caught?: boolean;
}

export type Knife = { at: Hex; in?: undefined } | { in: number; at?: undefined };

export interface Hero {
  /** The bough whose lines it grew; the other is its second. */
  main: string;
  pos: Hex;
  hp: number;
  maxHp: number;
  block: number;
  /** The tree nodes it has, by id. */
  nodes: string[];
}

/** Something already thrown: it lands on these tiles at the end of the next turn. */
export interface Stone {
  tiles: Hex[];
  damage: number;
  /** Who threw it (a drummer may be drumming for him). */
  by?: number;
  /** Iron lands where it does. */
  iron?: boolean;
}

export type GroundEvent =
  /** `id` 0 is the hero. */
  | { t: 'move'; id: number; path: Hex[] }
  | { t: 'hurt'; id: number; amount: number; at: Hex }
  | { t: 'die'; id: number; at: Hex }
  | { t: 'text'; at: Hex; text: string }
  /** The player's part is over: what follows is the enemies'. */
  | { t: 'enemies' }
  | { t: 'swing'; id: number; tiles: Hex[] }
  | { t: 'land'; tiles: Hex[] };

export interface State {
  turn: number;
  /** The Fast tempo: the small board, a 1-tile walk, Momentum instead of waits. */
  fast: boolean;
  /** Fast only: what skills cost. 0 to MAX_MOMENTUM. */
  momentum: number;
  /** Enemy strength: HP times this, damage times 1 + 0.6 × (this − 1). */
  strength: number;
  rocks: Hex[];
  hero: Hero;
  foes: Foe[];
  stones: Stone[];
  now: Walked;
  last: Walked;
  /** After an action that would have ended the turn: what may still be done. `walk`: how many tiles. */
  extra: { walk?: number; attack?: boolean } | null;
  /** A ball that stayed together (Landslide): who is in it, and the turn it rolled. */
  ball: { ids: number[]; turn: number } | null;
  /** Turns until each skill is ready, by slot. */
  wait: Record<string, number>;
  /** Uses of each slot this turn. */
  used: Record<string, number>;
  /** Knives out of the hand: on the floor, or in an enemy. */
  knives: Knife[];
  coins: { at: Hex; gold: number }[];
  gold: number;
  /** The moon blade in the air: thrown from where, which way, and when. */
  moon: { from: Hex; dir: Direction | null; turn: number } | null;
  /** Catches in a row. */
  streak: number;
  taffy: { at: Hex; turns: number }[];
  iron: Hex[];
  rings: Ring[];
  /** Where the King's thrown club lies. */
  club: Hex | null;
  bet: Bet | null;
  /** Turns since the Market Band last played. */
  bandClock: number;
  over: 'won' | 'lost' | null;
  /** What the last action did, in order. */
  log: GroundEvent[];
}

export const MAX_MOMENTUM = 6;
export const gainMomentum = (s: State, n: number) => {
  if (s.fast) s.momentum = Math.min(MAX_MOMENTUM, s.momentum + n);
};

export const has = (s: State, node: string) => s.hero.nodes.includes(node);
export const rockAt = (s: State, h: Hex) => s.rocks.some((r) => hexEquals(r, h));
export const foeAt = (s: State, h: Hex) => s.foes.find((f) => hexEquals(f.pos, h));
export const foeById = (s: State, id: number) => s.foes.find((f) => f.id === id);
/** Nobody and nothing stands there. */
export const isFree = (s: State, h: Hex) => onBoard(h) && !rockAt(s, h) && !foeAt(s, h) && !hexEquals(s.hero.pos, h);
export const isHeavy = (f: Foe) => FOES[f.kind].heavy === true;
export const taffyAt = (s: State, h: Hex) => s.taffy.some((t) => hexEquals(t.at, h));
/** Damage at this strength. */
export const scaled = (s: State, base: number) => Math.round(base * (1 + 0.6 * (s.strength - 1)));
/** Unseen: a Hat Brother with its hat on. */
export const isHidden = (s: State, f: Foe) => f.kind === 'hat' && s.turn > (f.seenUntil ?? 0);
export const anyHidden = (s: State) => s.foes.some((f) => isHidden(s, f));

export const knivesIn = (s: State, f: Foe) => s.knives.filter((k) => k.in === f.id).length;

/**
 * Damage an enemy takes from the hero. `from`: where an attack came from; a crash has none.
 * False if a pot lid stopped it.
 */
export function hurtFoe(s: State, f: Foe, amount: number, from?: Hex): boolean {
  if (f.hp <= 0) return true;
  if (from && FOES[f.kind].shield && f.intent.t !== 'breath' && inArc(f.pos, f.facing, from, 60)) {
    s.log.push({ t: 'text', at: f.pos, text: 'lid!' });
    return false;
  }
  // The champion wiping his forehead.
  if (f.kind === 'champion' && f.intent.t === 'breath') amount = Math.round(amount * 1.25);
  if (f.vulnerable) {
    amount = Math.round(amount * 1.5);
    f.vulnerable = false;
  }
  f.hp = Math.max(0, f.hp - amount);
  s.log.push({ t: 'hurt', id: f.id, amount, at: f.pos });
  if (f.kind === 'hat') f.seenUntil = s.turn + 2;
  if (s.bet && f.kind === 'king') s.bet.hits++;
  if (f.hp > 0) return true;
  remove(s, f);
  s.now.killed = true;
  if (f.kind === 'wisp') burst(s, f.pos);
  // Caught: twice what he took.
  if (f.kind === 'pickpocket' && f.gone !== undefined) {
    s.gold += 40;
    s.log.push({ t: 'text', at: f.pos, text: '+40 gold' });
  }
  return true;
}

/** Off the board, however it went: its knives fall where it was. */
export function remove(s: State, f: Foe): void {
  s.foes = s.foes.filter((x) => x.id !== f.id);
  s.log.push({ t: 'die', id: f.id, at: f.pos });
  s.knives = s.knives.map((k) => (k.in === f.id ? { at: f.pos } : k));
}

/** A wisp going up: 16 to everyone within 1. */
export function burst(s: State, at: Hex): void {
  const tiles = [at, ...hexNeighbors(at)];
  s.log.push({ t: 'land', tiles: tiles.filter(onBoard) });
  if (tiles.some((t) => hexEquals(t, s.hero.pos))) hurtHero(s, scaled(s, 16));
  for (const f of tiles.flatMap((t) => foeAt(s, t) ?? [])) hurtFoe(s, f, scaled(s, 16));
}

export function hurtHero(s: State, amount: number): void {
  if (amount > 0) gainMomentum(s, 1);
  const soaked = Math.min(s.hero.block, amount);
  s.hero.block -= soaked;
  const lost = Math.min(s.hero.hp, amount - soaked);
  s.hero.hp -= lost;
  s.log.push(lost ? { t: 'hurt', id: 0, amount: lost, at: s.hero.pos } : { t: 'text', at: s.hero.pos, text: 'blocked' });
}
