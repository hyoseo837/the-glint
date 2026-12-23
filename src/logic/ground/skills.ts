// The hero's skills: which are ready, what they can be aimed at, and what they do.
// A slot holds one skill; its later stages replace the earlier ones.

import { type Direction, type Hex, hexDistance, hexNeighbors, hexToward } from '../hex.ts';
import { DIRECTIONS, TILES, onBoard, step, turned } from './board.ts';
import { roll } from './ball.ts';
import { type Chain, push } from './push.ts';
import { stomp } from './quake.ts';
import { type Foe, type State, foeAt, foeById, has, isFree, isHeavy } from './state.ts';

/** `ball`: Landslide's free push. */
export type Slot = 'bough' | 'line' | 'ball';
export const SLOTS: Slot[] = ['bough', 'line', 'ball'];

export interface SkillUse {
  k: 'skill';
  slot: Slot;
  foe?: number;
  dir?: Direction;
  at?: Hex;
}

export interface Skill {
  name: string;
  /** The node it is: its text, and the texts of what changes it, are the skill's. */
  id: string;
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
const further = (s: State) => (has(s, 'further') ? 1 : 0);

/** A skill aimed at one enemy next to the hero. */
const atNeighbour = (slot: Slot, run: (s: State, f: Foe, c: Chain) => void) => ({
  options: (s: State): SkillUse[] => adjacentFoes(s).map((f) => ({ k: 'skill', slot, foe: f.id })),
  taps: (s: State, use: SkillUse) => [aimFoe(s, use).pos],
  run: (s: State, use: SkillUse, c: Chain) => run(s, aimFoe(s, use), c),
});

const SHOVE: Skill = {
  name: 'Shove',
  id: 'shove',
  swift: false,
  wait: 2,
  ...atNeighbour('bough', (s, f, c) => push(s, c, f, hexToward(s.hero.pos, f.pos), 3 + further(s))),
};

/** The enemies in the three tiles in front, facing `dir`, each with the way it goes: straight away. */
const inFront = (s: State, dir: Direction) =>
  [-1, 0, 1].flatMap((by) => {
    const d = turned(dir, by);
    const f = foeAt(s, step(s.hero.pos, d));
    return f ? [{ f, d }] : [];
  });

/** Shoulder Ram and Break Shot: all three in front at once. */
const ram = (name: string, id: string, distance: number, bounces: boolean): Skill => ({
  name,
  id,
  swift: false,
  wait: 3,
  options: (s) => DIRECTIONS.filter((d) => inFront(s, d).length > 0).map((dir) => ({ k: 'skill', slot: 'bough', dir })),
  taps: (s, use) => [step(s.hero.pos, use.dir!)],
  run: (s, use, c) => {
    const targets = inFront(s, use.dir!);
    const run = has(s, 'runUp') && s.last.straight ? 2 : 0;
    for (const { f, d } of targets) {
      if (f.hp <= 0) continue;
      f.rammed = true;
      push(s, c, f, d, distance + further(s) + run, bounces);
    }
    if (id === 'breakShot' && targets.length === 1 && has(s, 'chalk')) s.wait['bough']!--;
    if (has(s, 'followDust')) s.extra = { walk: 1 };
  },
});
const RAM = ram('Shoulder Ram', 'ram', 4, false);
const BREAK_SHOT = ram('Break Shot', 'breakShot', 7, true);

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
  if (has(s, 'runTheTable') && f.hp <= 0) delete s.used['line'];
}

const followThrough = (name: string, id: string, distance: number, aimed: boolean): Skill => ({
  name,
  id,
  swift: true,
  wait: 0,
  options: (s) => followable(s).flatMap((f): SkillUse[] => (aimed ? DIRECTIONS.map((dir) => ({ k: 'skill', slot: 'line', foe: f.id, dir })) : [{ k: 'skill', slot: 'line', foe: f.id }])),
  taps: (s, use) => {
    const f = aimFoe(s, use);
    return use.dir === undefined ? [f.pos] : [f.pos, step(f.pos, use.dir)];
  },
  run: (s, use, c) => rush(s, use, c, distance),
});
const FOLLOW = followThrough('Follow Through', 'followThrough', 2, false);
const CUE_BALL = followThrough('Cue Ball', 'cueBall', 4, true);
const RUN_TABLE = followThrough('Run the Table', 'runTheTable', 4, true);

const ROLL_DISTANCE = 5;
const rolling = (name: string, id: string): Skill => ({
  name,
  id,
  swift: false,
  wait: 3,
  ...atNeighbour('line', (s, f, c) => {
    const d = hexToward(s.hero.pos, f.pos);
    f.pushedTurn = s.turn;
    roll(s, c, [f], d, ROLL_DISTANCE - (isHeavy(f) ? 2 : 0));
  }),
});
const ROLL = rolling('Roll', 'roll');
const SNOWBALL = rolling('Snowball', 'snowball');
const LANDSLIDE = rolling('Landslide', 'landslide');

/** Landslide: the ball of last turn, pushed once more. */
const BALL_PUSH: Skill = {
  name: 'Push the ball',
  id: 'landslide',
  swift: true,
  wait: 0,
  options: (s) => (ballOf(s).length ? DIRECTIONS.map((dir) => ({ k: 'skill', slot: 'ball', dir })) : []),
  taps: (s, use) => [step(ballOf(s)[0]!.pos, use.dir!)],
  run: (s, use, c) => {
    roll(s, c, ballOf(s), use.dir!, ROLL_DISTANCE);
    s.ball = null;
  },
};
const ballOf = (s: State) => (s.ball && s.ball.turn === s.turn - 1 ? s.ball.ids.flatMap((id) => foeById(s, id) ?? []) : []);

/** Whether a shock from `at` would touch anyone. */
const reaches = (s: State, at: Hex) => [at, ...hexNeighbors(at)].some((h) => foeAt(s, h));
const stomping = (name: string, id: string, aimed: boolean): Skill => ({
  name,
  id,
  swift: false,
  wait: 3,
  options: (s): SkillUse[] => {
    if (!aimed) return reaches(s, s.hero.pos) ? [{ k: 'skill', slot: 'line', at: s.hero.pos }] : [];
    return TILES.filter((t) => hexDistance(t, s.hero.pos) <= 3 && reaches(s, t)).map((at) => ({ k: 'skill', slot: 'line', at }));
  },
  taps: (_, use) => [use.at!],
  run: (s, use, c) => stomp(s, c, use.at!),
});
const STOMP = stomping('Stomp', 'stomp', false);
const FAULT_LINE = stomping('Fault Line', 'faultLine', false);
const EPICENTRE = stomping('Epicentre', 'epicentre', true);

/** Latest stage first. */
const STAGES: Record<Exclude<Slot, 'ball'>, Skill[]> = {
  bough: [BREAK_SHOT, RAM, SHOVE],
  line: [RUN_TABLE, CUE_BALL, FOLLOW, LANDSLIDE, SNOWBALL, ROLL, EPICENTRE, FAULT_LINE, STOMP],
};

export function skillIn(s: State, slot: Slot): Skill | null {
  if (slot === 'ball') return ballOf(s).length ? BALL_PUSH : null;
  return STAGES[slot].find((k) => has(s, k.id)) ?? null;
}
