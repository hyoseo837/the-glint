// The "Momentum brawl" combat prototype (proto.html): one tap is one full turn against a crowd.
// Player actions are 0/1/0, so the player is never locked in.

import type { ActionDef, Battle, Effect, UnitSpec } from '../logic/battle.ts';
import { createBattle } from '../logic/battle.ts';
import { type Hex, hexBoard, hexDistance } from '../logic/hex.ts';
import type { Trigger } from '../logic/triggers.ts';
import { STEP } from './actions.ts';
import { ROCK } from './obstacles.ts';

export const HERO_ID = 'hero';

const hex = (q: number, r: number): Hex => ({ q, r });
const ARC = [hex(1, 0), hex(1, -1), hex(0, 1)];
const CONE = [...ARC, hex(2, 0), hex(2, -1), hex(1, 1), hex(2, -2), hex(0, 2)];
/** Everything within 2 tiles. */
const AROUND = hexBoard(3, 3, 3)
  .map((h) => hex(h.q - 2, h.r - 2))
  .filter((h) => hexDistance(h, hex(0, 0)) > 0);
const LINE = [1, 2, 3, 4, 5].map((n) => hex(n, 0));

// --- The hero -------------------------------------------------------------------------------

const INSTANT = { windup: 0, active: 1, recovery: 0 };

/** Tap an enemy: cut the three front tiles. */
const SWING: ActionDef = { id: 'swing', ...INSTANT, keywords: ['chip'], effect: { type: 'hit', powerPercent: 200, pattern: ARC } };
/** The same, but tapping an empty tile next to you steps in first, for half the damage. Only if it hits someone. */
const LUNGE: ActionDef = { ...SWING, effect: { type: 'hit', powerPercent: 200, pattern: ARC, lungePercent: 100 } };
const DASH: ActionDef = { id: 'dash', ...INSTANT, cost: 2, keywords: ['chip'], effect: { type: 'dash', range: 3, powerPercent: 100 } };
const SHOVE: ActionDef = { id: 'shove', ...INSTANT, cooldown: 3, effect: { type: 'hit', powerPercent: 100, pattern: ARC, knockback: 2, collide: 10 } };
const UNLEASH: ActionDef = { id: 'unleash', ...INSTANT, cost: 6, effect: { type: 'hit', powerPercent: 300, pattern: AROUND, radial: true } };
const BRACE: ActionDef = { id: 'brace', ...INSTANT, effect: { type: 'brace' } };

/** fight: move only by lunging and dashing. walk: step freely instead of lunging. */
export type Mode = 'fight' | 'walk';
const SKILLS: Record<Mode, ActionDef[]> = {
  fight: [LUNGE, DASH, SHOVE, UNLEASH, BRACE],
  walk: [STEP, SWING, DASH, SHOVE, UNLEASH, BRACE],
};

/** What every hero has: fighting earns Momentum, kills heal. */
const INNATE: Trigger[] = [
  { on: 'hit', skills: ['swing', 'shove'], do: [{ type: 'momentum', amount: 1 }] },
  { on: 'hurt', do: [{ type: 'momentum', amount: 1 }] },
  { on: 'kill', do: [{ type: 'heal', amount: 3 }] },
];

// --- Builds: a taste of what the tree could do ------------------------------------------------

export interface Build {
  id: string;
  name: string;
  text: string;
  triggers?: Trigger[];
  /** Changes to the hero's skills, by id. */
  skills?: Record<string, { cooldown?: number; effect?: object }>;
}

export const MAX_BUILDS = 2;
export const BUILDS: Build[] = [
  {
    id: 'thorns',
    name: 'Thorns',
    text: 'Whoever hits you takes 20, at any range. Bracing gives 1 Momentum.',
    triggers: [
      { on: 'hurt', do: [{ type: 'strikeBack', powerPercent: 200 }] },
      { on: 'brace', do: [{ type: 'momentum', amount: 1 }] },
    ],
  },
  {
    id: 'reaper',
    name: 'Reaper',
    text: 'Enemies you kill explode for 20 on everything next to them. It chains.',
    triggers: [{ on: 'kill', do: [{ type: 'blast', powerPercent: 200, radius: 1 }] }],
  },
  {
    id: 'wind',
    name: 'Wind',
    text: 'Dashing cuts for 20 instead of 10, and gives 1 Momentum per enemy you pass.',
    triggers: [{ on: 'hit', skills: ['dash'], do: [{ type: 'momentum', amount: 1 }] }],
    skills: { dash: { effect: { powerPercent: 200 } } },
  },
  {
    id: 'breaker',
    name: 'Breaker',
    text: 'Shove every turn. Collisions deal 20, and shoved enemies hit each other for double.',
    skills: { shove: { cooldown: 0, effect: { collide: 20, turncoat: true } } },
  },
];

// --- Enemies ----------------------------------------------------------------------------------

type Kind = 'goblin' | 'flailer' | 'archer' | 'brute';
/** Attacks with no windup land the turn they're shown; with 1, the turn after. */
const attack = (id: string, windup: number, effect: Omit<Extract<Effect, { type: 'hit' }>, 'type'>): ActionDef => ({ id, windup, active: 1, recovery: 1, effect: { type: 'hit', ...effect } });

const ENEMIES: Record<Kind, Pick<UnitSpec, 'hp' | 'speed'> & { attack: ActionDef }> = {
  goblin: { hp: 40, speed: 3, attack: attack('swing wide', 0, { powerPercent: 100, pattern: CONE }) },
  flailer: { hp: 30, speed: 2, attack: attack('flail', 0, { powerPercent: 100, pattern: AROUND }) },
  archer: { hp: 20, speed: 1, attack: attack('shot', 0, { powerPercent: 100, pattern: LINE, projectile: true }) },
  brute: { hp: 80, speed: 0, attack: attack('stomp', 1, { powerPercent: 200, pattern: AROUND }) },
};

// --- Fights -----------------------------------------------------------------------------------

type At = [q: number, r: number];
export interface Fight {
  name: string;
  hero: At;
  enemies: Partial<Record<Kind, At[]>>;
  rocks: At[];
}

const CENTER: Pick<Fight, 'hero' | 'rocks'> = { hero: [5, 4], rocks: [[4, 3], [6, 5], [7, 3]] };

export const FIGHTS: Fight[] = [
  {
    name: 'Horde',
    hero: [3, 4],
    enemies: { goblin: [[7, 3], [7, 4], [6, 5], [8, 4], [9, 3]], flailer: [[8, 2], [7, 6]], archer: [[10, 2], [8, 6]], brute: [[10, 3]] },
    rocks: [[5, 3], [6, 6], [8, 3]],
  },
  {
    name: 'Surrounded',
    ...CENTER,
    enemies: { goblin: [[8, 3], [2, 5], [7, 1], [4, 7], [3, 3], [9, 4]], flailer: [[8, 4], [2, 4]], archer: [[10, 2], [1, 7]] },
  },
  {
    name: 'Swarm',
    ...CENTER,
    enemies: { goblin: [[8, 3], [2, 5], [7, 1], [4, 7], [3, 3], [9, 4], [6, 6], [5, 1]], flailer: [[8, 4], [2, 4], [7, 5]], archer: [[10, 2], [1, 7]], brute: [[9, 2]] },
  },
];

const BOARD = hexBoard(8, 5, 5);

/** A fresh fight. Enemies haven't decided yet. */
export function createBrawl(fight: Fight, mode: Mode, builds: Build[]): Battle {
  const skills = SKILLS[mode].map((a) =>
    builds.reduce((s, b) => {
      const patch = b.skills?.[s.id];
      return patch ? ({ ...s, ...patch, effect: { ...s.effect, ...patch.effect } } as ActionDef) : s;
    }, a),
  );
  const hero: UnitSpec = {
    id: HERO_ID,
    team: 'player',
    pos: hex(...fight.hero),
    hp: 100,
    stats: { critDamage: 150 },
    momentum: 4,
    skills,
    triggers: [...INNATE, ...builds.flatMap((b) => b.triggers ?? [])],
  };
  const enemies = (Object.keys(fight.enemies) as Kind[]).flatMap((kind) =>
    fight.enemies[kind]!.map((at, i): UnitSpec => {
      const { attack, ...rest } = ENEMIES[kind];
      // Crit Damage 100: their damage is always the number you expect.
      return { ...rest, id: `${kind} ${i + 1}`, kind, team: 'enemy', pos: hex(...at), facing: 3, stats: { critDamage: 100 }, skills: [attack, STEP], flanks: true };
    }),
  );
  return createBattle(BOARD, [hero, ...enemies], fight.rocks.map((at) => ({ ...ROCK, pos: hex(...at) })));
}
