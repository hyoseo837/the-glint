// The hero's skills: which are ready, what they can be aimed at, and what they do.
// A slot holds one skill; its later stages replace the earlier ones.

import { type Direction, type Hex, hexDistance, hexEquals, hexNeighbors, hexToward } from '../hex.ts';
import { DIRECTIONS, TILES, onBoard, step, turned } from './board.ts';
import { roll } from './ball.ts';
import { coinShot, coinsPerTurn, goldCap } from './coin.ts';
import { inHand, knifeTile, stick, throwable } from './knives.ts';
import { canCatch, comeBack, cut, moonTiles } from './moon.ts';
import { blink, landings } from './needle.ts';
import { type Chain, push } from './push.ts';
import { rip } from './rip.ts';
import { stomp } from './quake.ts';
import { type Foe, type State, anyHidden, foeAt, foeById, has, hurtFoe, isFree, isHeavy, isHidden, rockAt } from './state.ts';

/** `extra`: a free use that isn't a skill of its own (the ball pushed again, the blade caught). */
export type Slot = 'bough' | 'second' | 'line' | 'extra';
export const SLOTS: Slot[] = ['bough', 'second', 'line', 'extra'];

export interface SkillUse {
  k: 'skill';
  slot: Slot;
  foe?: number;
  dir?: Direction;
  at?: Hex;
  /** Several throws at once. */
  ats?: Hex[];
  knife?: number;
  /** A coin tossed with gold in it. */
  gold?: boolean;
}

export interface Skill {
  name: string;
  /** The node it is: its text is the skill's. */
  id: string;
  swift: boolean;
  /** Momentum it costs (Fast). */
  cost?: number;
  /** Ready again every this many turns (0: once a turn if swift). */
  wait: number | ((s: State) => number);
  /** Uses a turn, if Swift (1 if not said). */
  perTurn?: (s: State) => number;
  /** Every way it could be used now. */
  options: (s: State) => SkillUse[];
  /** The tiles to tap, in order, to choose this use. */
  taps: (s: State, use: SkillUse) => Hex[];
  run: (s: State, use: SkillUse, c: Chain) => void;
}

const aimFoe = (s: State, use: SkillUse) => foeById(s, use.foe!)!;
const further = (s: State) => (has(s, 'further') ? 1 : 0);

/**
 * A skill aimed at one enemy next to the hero. Against someone unseen it can be aimed at any tile;
 * `iron`: it may also send a piece of iron flying.
 */
const atNeighbour = (run: (s: State, f: Foe, c: Chain) => void, iron = false) => ({
  options: (s: State): SkillUse[] =>
    hexNeighbors(s.hero.pos).flatMap((h): SkillUse[] => {
      const f = foeAt(s, h);
      if (f && !isHidden(s, f)) return [{ k: 'skill', slot: 'line', foe: f.id }];
      const air = anyHidden(s) && onBoard(h) && !rockAt(s, h);
      return air || (iron && s.iron.some((t) => hexEquals(t, h))) ? [{ k: 'skill', slot: 'line', at: h }] : [];
    }),
  taps: (s: State, use: SkillUse) => [use.at ?? aimFoe(s, use).pos],
  run: (s: State, use: SkillUse, c: Chain) => {
    const f = use.at ? foeAt(s, use.at) : aimFoe(s, use);
    if (f) return run(s, f, c);
    const piece = s.iron.findIndex((t) => hexEquals(t, use.at!));
    if (piece >= 0 && iron) slide(s, piece, hexToward(s.hero.pos, use.at!), 3 + further(s));
  },
});

/** A pushed piece of iron slides until something is in the way. */
function slide(s: State, piece: number, d: Direction, distance: number): void {
  let at = s.iron[piece]!;
  for (let i = 0; i < distance && isFree(s, step(at, d)); i++) at = step(at, d);
  s.iron[piece] = at;
}

const SHOVE: Skill = {
  name: 'Shove',
  id: 'shove',
  swift: false,
  wait: 2,
  ...atNeighbour((s, f, c) => push(s, c, f, hexToward(s.hero.pos, f.pos), 3 + further(s)), true),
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
  options: (s) => DIRECTIONS.filter((d) => anyHidden(s) || inFront(s, d).length > 0 || [-1, 0, 1].some((by) => s.iron.some((t) => hexEquals(t, step(s.hero.pos, turned(d, by)))))).map((dir) => ({ k: 'skill', slot: 'bough', dir })),
  taps: (s, use) => [step(s.hero.pos, use.dir!)],
  run: (s, use, c) => {
    const targets = inFront(s, use.dir!);
    for (const by of [-1, 0, 1]) {
      const d = turned(use.dir!, by);
      const piece = s.iron.findIndex((t) => hexEquals(t, step(s.hero.pos, d)));
      if (piece >= 0) slide(s, piece, d, distance + further(s));
    }
    const run = has(s, 'runUp') && s.last.straight ? 2 : 0;
    for (const { f, d } of targets) {
      if (f.hp <= 0) continue;
      f.rammed = true;
      push(s, c, f, d, distance + further(s) + run, bounces);
    }
    if (id === 'breakShot' && targets.length === 1 && has(s, 'chalk')) s.wait[use.slot]!--;
    if (has(s, 'followDust')) s.extra = { walk: 1 };
  },
});
const RAM = ram('Shoulder Ram', 'ram', 4, false);
const BREAK_SHOT = ram('Break Shot', 'breakShot', 7, true);

/** Straight along `dir`: the first enemy within `range`, and the tile to stop on in front of it. */
function inReach(s: State, dir: Direction, range: number): { f: Foe; stop: Hex } | null {
  let stop = s.hero.pos;
  for (let i = 0; i < range; i++) {
    const next = step(stop, dir);
    const f = foeAt(s, next);
    if (f) return { f, stop };
    if (!isFree(s, next)) return null;
    stop = next;
  }
  return null;
}

/** The Fast tempo's Ram and Break Shot: rush at an enemy, hit, push, take its tile. `wide`: the 3 in front. */
const charge = (name: string, id: string, range: number, distance: number, wide: boolean): Skill => ({
  name,
  id,
  swift: false,
  wait: 0,
  cost: 2,
  options: (s) => DIRECTIONS.filter((d) => inReach(s, d, range)).map((dir) => ({ k: 'skill', slot: 'bough', dir })),
  taps: (s, use) => [inReach(s, use.dir!, range)!.f.pos],
  run: (s, use, c) => {
    const { f: first, stop } = inReach(s, use.dir!, range)!;
    const tile = first.pos;
    const run = (to: Hex) => {
      if (hexEquals(to, s.hero.pos)) return;
      s.log.push({ t: 'move', id: 0, path: [s.hero.pos, to] });
      s.hero.pos = to;
    };
    run(stop);
    const targets = wide ? inFront(s, use.dir!) : [{ f: first, d: use.dir! }];
    for (const { f } of targets) if (hurtFoe(s, f, 6, stop)) c.hit.add(f.id);
    for (const { f, d } of targets) push(s, c, f, d, distance, wide);
    if (isFree(s, tile)) run(tile);
  },
});
const FAST_RAM = charge('Ram', 'fastRam', 2, 2, false);
const FAST_BREAK = charge('Break Shot', 'fastBreakShot', 3, 4, true);

/** Enemies pushed this turn or last, 2 or more tiles away. */
const followable = (s: State) => s.foes.filter((f) => !isHidden(s, f) && f.pushedTurn >= s.turn - 1 && hexDistance(s.hero.pos, f.pos) >= 2);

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
  if (has(s, 'runTheTable') && f.hp <= 0) delete s.used[use.slot];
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
const FAST_FOLLOW = followThrough('Follow Through', 'fastFollow', 3, false);

const ROLL_DISTANCE = 5;
const rolling = (name: string, id: string): Skill => ({
  name,
  id,
  swift: false,
  wait: 3,
  ...atNeighbour((s, f, c) => {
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
  options: (s) => (ballOf(s).length ? DIRECTIONS.map((dir) => ({ k: 'skill', slot: 'extra', dir })) : []),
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

/** Throwing Knife, Twin Knives, Knife Fan. */
const thrower = (name: string, id: string, uses: number, many: number): Skill => ({
  name,
  id,
  swift: true,
  wait: 0,
  perTurn: () => uses,
  options: (s): SkillUse[] => {
    if (inHand(s) === 0) return [];
    const tiles = throwable(s);
    const one: SkillUse[] = tiles.map((at) => ({ k: 'skill', slot: 'bough', ats: [at] }));
    if (many === 1) return one;
    // A fan: every choice of two or three of the enemies and coins in reach, besides the single throws.
    const marks = tiles.filter((t) => foeAt(s, t) || s.coins.some((c) => hexEquals(c.at, t)));
    const most = Math.min(many, inHand(s), marks.length);
    const pick = (from: number, chosen: Hex[]): Hex[][] => [...(chosen.length > 1 ? [chosen] : []), ...(chosen.length < most ? marks.slice(from).flatMap((t, i) => pick(from + i + 1, [...chosen, t])) : [])];
    return [...one, ...pick(0, []).map((ats): SkillUse => ({ k: 'skill', slot: 'bough', ats }))];
  },
  taps: (_, use) => use.ats!,
  run: (s, use) => {
    const showman = has(s, 'showman') && use.ats!.filter((t) => foeAt(s, t)).length > 1 ? 3 : 0;
    for (const at of use.ats!) throwKnife(s, at, showman);
  },
});

function throwKnife(s: State, at: Hex, bonus: number): void {
  s.log.push({ t: 'text', at, text: '†' });
  if (s.coins.some((c) => hexEquals(c.at, at))) return coinShot(s, at, bonus);
  const f = foeAt(s, at);
  if (f) stick(s, f, s.hero.pos, bonus);
  else s.knives.push({ at });
}

const KNIFE = thrower('Throwing Knife', 'knife', 1, 1);
const TWIN = thrower('Twin Knives', 'twin', 2, 1);
const FAN = thrower('Knife Fan', 'fan', 1, 3);

const blinking = (name: string, id: string, wait: number): Skill => ({
  name,
  id,
  swift: true,
  wait: (s) => wait - (has(s, 'readyHand') ? 1 : 0),
  options: (s) => s.knives.flatMap((_, knife) => landings(s, knife).map((at): SkillUse => ({ k: 'skill', slot: 'line', knife, at }))),
  taps: (s, use) => [knifeTile(s, use.knife!), use.at!],
  run: (s, use) => blink(s, use.knife!, use.at!),
});
const BLINK = blinking('Blink', 'blink', 4);
const HOMECOMING = blinking('Homecoming', 'homecoming', 3);
const THERE_AND_BACK = blinking('There and Back', 'thereAndBack', 3);

const ripping = (name: string, id: string): Skill => ({
  name,
  id,
  swift: false,
  wait: 3,
  options: (s) => (s.knives.some((k) => k.in !== undefined) || (id === 'redRain' && s.knives.length > 0) ? [{ k: 'skill', slot: 'line' }] : []),
  taps: (s) => [s.hero.pos],
  run: (s) => rip(s),
});
const RIP = ripping('Rip', 'rip');
const RED_RAIN = ripping('Red Rain', 'redRain');

const tossing = (name: string, id: string): Skill => ({
  name,
  id,
  swift: true,
  wait: 0,
  perTurn: coinsPerTurn,
  options: (s): SkillUse[] =>
    TILES.filter((t) => isFree(s, t) && hexDistance(t, s.hero.pos) <= 4 && !s.coins.some((c) => hexEquals(c.at, t))).flatMap((at): SkillUse[] => [
      { k: 'skill', slot: 'line', at },
      ...(goldCap(s) && s.gold > 0 ? [{ k: 'skill', slot: 'line', at, gold: true } as SkillUse] : []),
    ]),
  taps: (_, use) => [use.at!],
  run: (s, use) => {
    const gold = use.gold ? Math.min(goldCap(s), s.gold) : 0;
    s.gold -= gold;
    s.coins.push({ at: use.at!, gold });
    s.log.push({ t: 'text', at: use.at!, text: gold ? `coin +${gold}` : 'coin' });
  },
});
const COIN = tossing('Coin', 'coin');
const DOUBLE = tossing('Double or Nothing', 'doubleOrNothing');
const ALL_IN = tossing('All In', 'allIn');

const MOON: Skill = {
  name: 'Moon Blade',
  id: 'moonBlade',
  swift: false,
  wait: 2,
  options: (s): SkillUse[] => {
    if (s.moon) return [];
    const ways: (Direction | undefined)[] = [...DIRECTIONS.filter((d) => moonTiles(s, s.hero.pos, d).length), ...(has(s, 'lowOrbit') ? [undefined] : [])];
    return ways.map((dir) => ({ k: 'skill', slot: 'line', dir }));
  },
  taps: (s, use) => [use.dir === undefined ? s.hero.pos : step(s.hero.pos, use.dir)],
  run: (s, use) => {
    s.moon = { from: s.hero.pos, dir: use.dir ?? null, turn: s.turn };
    s.now.caught = false;
    cut(s, s.hero.pos, use.dir ?? null);
  },
};

/** Catch: take it on its way back, and throw it again for free. */
const CATCH: Skill = {
  name: 'Catch',
  id: 'catch',
  swift: true,
  wait: 0,
  options: (s) => (canCatch(s) ? [{ k: 'skill', slot: 'extra' }] : []),
  taps: (s) => [s.hero.pos],
  run: (s) => {
    comeBack(s);
    delete s.wait['line'];
    delete s.used['line'];
    s.now.caught = true;
  },
};

/** Latest stage first. */
const BOUGH_SKILLS: Record<string, Skill[]> = { push: [BREAK_SHOT, RAM, SHOVE, FAST_BREAK, FAST_RAM], throw: [FAN, TWIN, KNIFE] };
const LINE_SKILLS = [FAST_FOLLOW, RUN_TABLE, CUE_BALL, FOLLOW, LANDSLIDE, SNOWBALL, ROLL, EPICENTRE, FAULT_LINE, STOMP, THERE_AND_BACK, HOMECOMING, BLINK, RED_RAIN, RIP, ALL_IN, DOUBLE, COIN, MOON];

function find(s: State, slot: Slot): Skill | null {
  if (slot === 'extra') return ballOf(s).length ? BALL_PUSH : has(s, 'catch') && canCatch(s) ? CATCH : null;
  if (slot === 'line') return LINE_SKILLS.find((k) => has(s, k.id)) ?? null;
  const bough = slot === 'bough' ? s.hero.main : Object.keys(BOUGH_SKILLS).find((b) => b !== s.hero.main)!;
  return BOUGH_SKILLS[bough]!.find((k) => has(s, k.id)) ?? null;
}

/** The skill in `slot`, its uses marked with that slot. */
export function skillIn(s: State, slot: Slot): Skill | null {
  const skill = find(s, slot);
  if (!skill) return null;
  // The blade just caught flies again without ending the turn.
  const swift = skill === MOON && s.now.caught ? true : skill.swift;
  return { ...skill, swift, options: (x) => skill.options(x).map((o) => ({ ...o, slot })) };
}
