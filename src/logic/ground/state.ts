// The ground's fight state (plain data, so it can be copied for previews) and the basic questions about it.

import { type Direction, type Hex, hexEquals } from '../hex.ts';
import { inArc, onBoard } from './board.ts';
import { FOES, type FoeKind } from '../../content/ground/foes.ts';

/** What an enemy has shown. `rel`: tiles relative to it, so the attack moves with it. */
export type Intent = { t: 'attack'; rel: Hex[]; damage: number } | { t: 'breath' } | { t: 'none' };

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
  over: 'won' | 'lost' | null;
  /** What the last action did, in order. */
  log: GroundEvent[];
}

export const has = (s: State, node: string) => s.hero.nodes.includes(node);
export const rockAt = (s: State, h: Hex) => s.rocks.some((r) => hexEquals(r, h));
export const foeAt = (s: State, h: Hex) => s.foes.find((f) => hexEquals(f.pos, h));
export const foeById = (s: State, id: number) => s.foes.find((f) => f.id === id);
/** Nobody and nothing stands there. */
export const isFree = (s: State, h: Hex) => onBoard(h) && !rockAt(s, h) && !foeAt(s, h) && !hexEquals(s.hero.pos, h);
export const isHeavy = (f: Foe) => FOES[f.kind].heavy === true;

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
  if (f.vulnerable) {
    amount = Math.round(amount * 1.5);
    f.vulnerable = false;
  }
  f.hp = Math.max(0, f.hp - amount);
  s.log.push({ t: 'hurt', id: f.id, amount, at: f.pos });
  if (f.hp > 0) return true;
  s.foes = s.foes.filter((x) => x.id !== f.id);
  s.log.push({ t: 'die', id: f.id, at: f.pos });
  s.now.killed = true;
  // Its knives fall where it did.
  s.knives = s.knives.map((k) => (k.in === f.id ? { at: f.pos } : k));
  return true;
}

export function hurtHero(s: State, amount: number): void {
  const soaked = Math.min(s.hero.block, amount);
  s.hero.block -= soaked;
  const lost = Math.min(s.hero.hp, amount - soaked);
  s.hero.hp -= lost;
  s.log.push(lost ? { t: 'hurt', id: 0, amount: lost, at: s.hero.pos } : { t: 'text', at: s.hero.pos, text: 'blocked' });
}
