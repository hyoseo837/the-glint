// The hero's skills: which are ready, what they can be aimed at, and what they do.

import { type Direction, type Hex, hexDistance, hexNeighbors, hexToward } from '../hex.ts';
import { DIRECTIONS, onBoard, step, turned } from './board.ts';
import { type Chain, push } from './push.ts';
import { type Foe, type State, foeAt, foeById, has, isFree } from './state.ts';

export type Slot = 'bough' | 'line';
export interface SkillUse {
  k: 'skill';
  slot: Slot;
  foe?: number;
  dir?: Direction;
}

export interface Skill {
  name: string;
  swift: boolean;
  /** Ready again every this many turns (0: once a turn if swift). */
  wait: number;
  /** Every way it could be used now. */
  options: (s: State) => SkillUse[];
  /** The tiles to tap, in order, to choose this use. */
  taps: (s: State, use: SkillUse) => Hex[];
  run: (s: State, use: SkillUse, c: Chain) => void;
}

const adjacentFoes = (s: State) => hexNeighbors(s.hero.pos).flatMap((h) => foeAt(s, h) ?? []);
const aimFoe = (s: State, use: SkillUse) => foeById(s, use.foe!)!;

const shove: Skill = {
  name: 'Shove',
  swift: false,
  wait: 2,
  options: (s) => adjacentFoes(s).map((f) => ({ k: 'skill', slot: 'bough', foe: f.id })),
  taps: (s, use) => [aimFoe(s, use).pos],
  run: (s, use, c) => {
    const f = aimFoe(s, use);
    push(s, c, f, hexToward(s.hero.pos, f.pos), 3 + (has(s, 'further') ? 1 : 0));
  },
};

/** The enemies in the three tiles in front, facing `dir`, each with the way it goes: straight away. */
const inFront = (s: State, dir: Direction) =>
  [-1, 0, 1].flatMap((by) => {
    const d = turned(dir, by);
    const f = foeAt(s, step(s.hero.pos, d));
    return f ? [{ f, d }] : [];
  });

const breakShot: Skill = {
  name: 'Break Shot',
  swift: false,
  wait: 3,
  options: (s) => DIRECTIONS.filter((d) => inFront(s, d).length > 0).map((dir) => ({ k: 'skill', slot: 'bough', dir })),
  taps: (s, use) => [step(s.hero.pos, use.dir!)],
  run: (s, use, c) => {
    for (const { f, d } of inFront(s, use.dir!)) if (f.hp > 0) push(s, c, f, d, 7 + (has(s, 'further') ? 1 : 0), true);
  },
};

/** Enemies pushed this turn or last, 2 or more tiles away. */
const followable = (s: State) => s.foes.filter((f) => f.pushedTurn >= s.turn - 1 && hexDistance(s.hero.pos, f.pos) >= 2);

function rush(s: State, use: SkillUse, c: Chain, distance: number): void {
  const f = aimFoe(s, use);
  const from = s.hero.pos;
  const tile = f.pos;
  const dir = use.dir ?? hexToward(from, tile);
  const behind = step(tile, turned(dir, 3));
  const landing = isFree(s, behind) ? behind : (hexNeighbors(tile).filter((h) => isFree(s, h)).sort((a, b) => hexDistance(a, from) - hexDistance(b, from))[0] ?? from);
  s.log.push({ t: 'move', id: 0, path: [from, landing] });
  // In flight it isn't in anyone's way.
  s.hero.pos = { q: -99, r: -99 };
  push(s, c, f, dir, distance);
  // It takes the tile the enemy left; a blocked enemy keeps it, and the hero stays beside it.
  s.hero.pos = isFree(s, tile) && onBoard(tile) ? tile : landing;
  if (s.hero.pos !== landing) s.log.push({ t: 'move', id: 0, path: [landing, tile] });
}

const followThrough = (name: string, distance: number, aimed: boolean): Skill => ({
  name,
  swift: true,
  wait: 0,
  options: (s) => followable(s).flatMap((f): SkillUse[] => (aimed ? DIRECTIONS.map((dir) => ({ k: 'skill', slot: 'line', foe: f.id, dir })) : [{ k: 'skill', slot: 'line', foe: f.id }])),
  taps: (s, use) => {
    const f: Foe = aimFoe(s, use);
    return use.dir === undefined ? [f.pos] : [f.pos, step(f.pos, use.dir)];
  },
  run: (s, use, c) => rush(s, use, c, distance),
});

/** The skill in each slot: a skill's later stage replaces the earlier one. */
export function skillIn(s: State, slot: Slot): Skill | null {
  if (slot === 'bough') return has(s, 'breakShot') ? breakShot : has(s, 'shove') ? shove : null;
  return has(s, 'cueBall') ? CUE_BALL : has(s, 'followThrough') ? FOLLOW : null;
}

const FOLLOW = followThrough('Follow Through', 2, false);
const CUE_BALL = followThrough('Cue Ball', 4, true);

export const SLOTS: Slot[] = ['bough', 'line'];
