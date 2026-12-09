// The fights: the hero, powers, enemies and fights. One tap is one full turn against a crowd.
// Player actions are 0/1/0, so the player is never locked in.

// How fights look and read: src/render/brawlView.ts and src/main.ts.

import type { ActionDef, AttackTag, Battle, Effect, UnitSpec } from '../logic/battle.ts';
import type { FightTier } from '../logic/run.ts';
import { BASE_STATS, type Stats } from '../logic/stats.ts';
import { createBattle } from '../logic/battle.ts';
import { type Hex, hexBoard, hexDistance } from '../logic/hex.ts';
import type { StatusApplication } from '../logic/statuses.ts';
import type { Trigger } from '../logic/triggers.ts';
import { KEG, ROCK } from './obstacles.ts';

export const HERO_ID = 'hero';

const hex = (q: number, r: number): Hex => ({ q, r });
const ARC = [hex(1, 0), hex(1, -1), hex(0, 1)];
const CONE = [...ARC, hex(2, 0), hex(2, -1), hex(1, 1), hex(2, -2), hex(0, 2)];
/** Everything within 2 tiles. */
const AROUND = hexBoard(3, 3, 3)
  .map((h) => hex(h.q - 2, h.r - 2))
  .filter((h) => hexDistance(h, hex(0, 0)) > 0);
/** Archers can't shoot what's right next to them. */
const LINE = [2, 3, 4, 5].map((n) => hex(n, 0));

// --- The hero -------------------------------------------------------------------------------

const INSTANT = { windup: 0, active: 1, recovery: 0 };
/** The hero's stats before any growth. */
export const HERO_STATS: Stats = { ...BASE_STATS, maxHp: 100, critDamage: 150 };

const STEP: ActionDef = { id: 'step', ...INSTANT, effect: { type: 'move' } };

/** An attack: tap an enemy to hit the first one in that direction. */
const lineAttack = (id: string, tag: AttackTag, effect: Omit<Extract<Effect, { type: 'line' }>, 'type'>): ActionDef => ({ id, ...INSTANT, keywords: ['chip'], tags: [tag], effect: { type: 'line', ...effect } });
/** The basic attack, until a weapon replaces it. */
const PUNCH = lineAttack('punch', 'melee', { powerPercent: 200, range: 1 });
const SWORD_SLASH = lineAttack('sword slash', 'melee', { powerPercent: 400, range: 1 });
const ARROW_SHOT = lineAttack('arrow shot', 'projectile', { powerPercent: 200, range: 4 });
const FIRE_BLAST = lineAttack('fire blast', 'spell', { powerPercent: 200, range: 2, burstPercent: 100 });
const ATTACK_IDS = [PUNCH, SWORD_SLASH, ARROW_SHOT, FIRE_BLAST].map((a) => a.id);
const ATTACK_TEXT: Record<string, string> = {
  punch: '20 to an enemy next to you.',
  'sword slash': '40 to an enemy next to you.',
  'arrow shot': '20 to the first enemy within 4 tiles, in a straight line.',
  'fire blast': '20 to the first enemy within 2 tiles, in a straight line, and 10 to every enemy around it.',
};
const DASH: ActionDef = { id: 'dash', ...INSTANT, cost: 2, keywords: ['chip'], effect: { type: 'dash', range: 3, powerPercent: 100 } };
/** Knockback. In the real tree, a node near the root. */
const KICK: ActionDef = { id: 'kick', ...INSTANT, cooldown: 3, effect: { type: 'hit', powerPercent: 100, pattern: ARC, knockback: 2, collide: 100, wallStatuses: [{ id: 'dazed', ticks: 1 }] } };
const UNLEASH: ActionDef = { id: 'unleash', ...INSTANT, cost: 6, effect: { type: 'hit', powerPercent: 300, pattern: AROUND, radial: true } };
const BRACE: ActionDef = { id: 'brace', ...INSTANT, effect: { type: 'brace' } };

/** What every hero has: fighting earns Momentum, kills heal. */
const INNATE: Trigger[] = [
  { on: 'hit', skills: [...ATTACK_IDS, 'kick'], do: [{ type: 'momentum', amount: 1 }] },
  { on: 'hurt', do: [{ type: 'momentum', amount: 1 }] },
  { on: 'kill', do: [{ type: 'heal', amount: 3 }] },
];

// --- Builds: a taste of what the tree could do ------------------------------------------------

export interface Build {
  id: string;
  direction: 'Warrior' | 'Archer' | 'Mage' | 'Engineer';
  name: string;
  /** For a weapon, empty: its attack says it all (see `powerText`). */
  text: string;
  triggers?: Trigger[];
  /** Changes to the hero's skills, by id. */
  skills?: Record<string, { cooldown?: number; effect?: object }>;
  /** The first weapon takes Punch's place; each one adds its own attack. */
  weapon?: ActionDef;
  /** Takes Punch's place with no attack at all. */
  noAttack?: true;
  /** Changes to every attack with this tag. They add up. */
  modifies?: { tag: AttackTag; reach?: number; pierce?: true; statuses?: StatusApplication[] };
}

export const MAX_BUILDS = 3;
export const BUILDS: Build[] = [
  { id: 'sword', direction: 'Warrior', name: 'Sword', text: '', weapon: SWORD_SLASH },
  { id: 'stun', direction: 'Warrior', name: 'Stunning Blow', text: 'Melee attacks daze: no attack this turn or next, and your hits on it deal half again as much.', modifies: { tag: 'melee', statuses: [{ id: 'dazed', ticks: 1 }] } },
  {
    id: 'thorns',
    direction: 'Warrior',
    name: 'Thorns',
    text: 'Whoever hits you takes 20, at any range. Bracing gives 1 Momentum.',
    triggers: [
      { on: 'hurt', do: [{ type: 'strikeBack', powerPercent: 200 }] },
      { on: 'brace', do: [{ type: 'momentum', amount: 1 }] },
    ],
  },
  { id: 'bow', direction: 'Archer', name: 'Bow', text: '', weapon: ARROW_SHOT },
  { id: 'pierce', direction: 'Archer', name: 'Piercing', text: 'Projectiles go through everyone in the line, and reach 1 tile further.', modifies: { tag: 'projectile', reach: 1, pierce: true } },
  {
    id: 'wind',
    direction: 'Archer',
    name: 'Wind',
    text: 'Dashing cuts for 20 instead of 10, and gives 1 Momentum per enemy you pass.',
    triggers: [{ on: 'hit', skills: ['dash'], do: [{ type: 'momentum', amount: 1 }] }],
    skills: { dash: { effect: { powerPercent: 200 } } },
  },
  { id: 'staff', direction: 'Mage', name: 'Fire Staff', text: '', weapon: FIRE_BLAST },
  { id: 'mark', direction: 'Mage', name: 'Arcane Mark', text: 'Spells mark the enemies they hit directly. The next thing that hurts a marked enemy sets it off: 20 to it and everyone next to it.', modifies: { tag: 'spell', statuses: [{ id: 'marked', ticks: 99 }] } },
  { id: 'reaper', direction: 'Mage', name: 'Reaper', text: 'Enemies you kill explode for 20 on everything next to them. It chains.', triggers: [{ on: 'kill', do: [{ type: 'blast', powerPercent: 200, radius: 1 }] }] },
  { id: 'mines', direction: 'Engineer', name: 'Mines', noAttack: true, text: 'Replaces Punch with mines: you drop one on every tile you leave (up to 2). Enemies that touch one blow up: 15 to everyone around. You have no other attack.', triggers: [{ on: 'move', do: [{ type: 'mine', powerPercent: 150 }] }] },
  { id: 'engine', direction: 'Engineer', name: 'Engine', text: 'Gain 1 Momentum every turn.', triggers: [{ on: 'turn', do: [{ type: 'momentum', amount: 1 }] }] },
  { id: 'breaker', direction: 'Engineer', name: 'Breaker', text: 'Kick every other turn. Collisions deal 20, and kicked enemies hit each other for double.', skills: { kick: { cooldown: 1, effect: { collide: 200, turncoat: true } } } },
];

/** The hero's attacks: every weapon's, each with the modifiers for its tag. */
function attacks(builds: Build[]): ActionDef[] {
  const own = builds.flatMap((b) => b.weapon ?? []);
  if (own.length === 0 && !builds.some((b) => b.noAttack)) own.push(PUNCH);
  return own.map((attack) =>
    builds.reduce((a, { modifies: m }) => {
      if (!m || !a.tags?.includes(m.tag) || a.effect?.type !== 'line') return a;
      const { range, pierce, statuses = [] } = a.effect;
      return { ...a, effect: { ...a.effect, range: range + (m.reach ?? 0), pierce: pierce ?? m.pierce ?? false, statuses: [...statuses, ...(m.statuses ?? [])] } };
    }, attack),
  );
}

export const titleCase = (id: string) => id.replace(/\b[a-z]/g, (c) => c.toUpperCase());

/** What a power says, given the ones picked so far. */
export function powerText(b: Build, picked: Build[]): string {
  if (b.weapon) {
    const first = picked.find((p) => p.weapon) ?? b;
    return `${first === b ? 'Replaces Punch with' : 'Adds'} ${titleCase(b.weapon.id)} (${b.weapon.tags!.join(', ')}): ${ATTACK_TEXT[b.weapon.id]}`;
  }
  const tag = b.modifies?.tag;
  const idle = tag && !attacks(picked).some((a) => a.tags?.includes(tag));
  return idle ? `${b.text} (You have no ${tag === 'melee' ? 'melee attack' : tag} yet.)` : b.text;
}

/** An attack's tooltip: what it does, then every modifier on it. */
export function attackLines(attack: ActionDef, builds: Build[]): string[] {
  return [`Tap an enemy: ${ATTACK_TEXT[attack.id]}`, ...builds.filter((b) => b.modifies && attack.tags?.includes(b.modifies.tag)).map((b) => `+ ${b.name}: ${b.text}`)];
}

// --- Enemies ----------------------------------------------------------------------------------

export type Kind = 'goblin' | 'flailer' | 'archer' | 'brute' | 'chief';
/** Attacks with no windup land the turn they're shown; with 1, the turn after. */
const attack = (id: string, windup: number, effect: Omit<Extract<Effect, { type: 'hit' }>, 'type'>, keywords: ActionDef['keywords'] = []): ActionDef => ({ id, windup, active: 1, recovery: 1, keywords, effect: { type: 'hit', ...effect } });

/** What an enemy's info card says. */
export const ENEMY_TEXT: Record<Kind, string> = {
  goblin: 'Runs up and swings a club: 15. Hits from behind hurt it half again as much.',
  flailer: 'Runs up and swings a chain at everything within 2 tiles: 15. Take it out first.',
  archer: "Shoots in straight lines: 10. Can't shoot you up close.",
  brute: 'Takes a turn to wind up, then stomps everything within 2 tiles: 25. Kick it to stop it.',
  chief: 'The boss. Takes a turn to wind up, then stomps everything within 2 tiles: 25. A kick won\'t stop it, unless it hits a rock.',
};

const ENEMIES: Record<Kind, Pick<UnitSpec, 'hp' | 'speed'> & { attack: ActionDef }> = {
  goblin: { hp: 40, speed: 3, attack: attack('swing wide', 0, { powerPercent: 150, pattern: CONE }) },
  flailer: { hp: 30, speed: 2, attack: attack('flail', 0, { powerPercent: 150, pattern: AROUND }) },
  archer: { hp: 20, speed: 1, attack: attack('shot', 0, { powerPercent: 100, pattern: LINE, projectile: true }) },
  brute: { hp: 80, speed: 0, attack: attack('stomp', 1, { powerPercent: 250, pattern: AROUND }) },
  // ponytail: a stand-in boss until the real ones (D-065).
  chief: { hp: 200, speed: 0, attack: attack('stomp', 1, { powerPercent: 250, pattern: AROUND }, ['unflinching']) },
};

// --- Fights -----------------------------------------------------------------------------------

type At = [q: number, r: number];
export interface Fight {
  name: string;
  /** One word on how hard it is. */
  note: string;
  /** Teaches the basics. */
  first?: boolean;
  /** Which run rooms it's fought in. None: practice only. */
  tier?: FightTier;
  hero: At;
  enemies: Partial<Record<Kind, At[]>>;
  rocks: At[];
  kegs: At[];
}

const CENTER: Pick<Fight, 'hero' | 'rocks' | 'kegs'> = { hero: [5, 4], rocks: [[4, 3], [6, 5], [7, 3]], kegs: [[7, 4]] };

/** Hero on the left, enemies on the right. */
const SIDE: Pick<Fight, 'hero' | 'rocks' | 'kegs'> = { hero: [3, 4], rocks: [[5, 3], [6, 6], [8, 3]], kegs: [[5, 4]] };
const AMBUSH: Fight['enemies'] = { goblin: [[8, 3], [2, 5], [7, 1], [4, 7]], archer: [[10, 2], [1, 7]] };

export const FIGHTS: Fight[] = [
  {
    name: 'First fight',
    note: 'learn',
    first: true,
    hero: [3, 4],
    enemies: { goblin: [[7, 4], [9, 3]], flailer: [[9, 5]], archer: [[10, 3]] },
    rocks: [[6, 2], [5, 6]],
    kegs: [[8, 4]],
  },
  { name: 'Patrol', note: '', tier: 'fight', ...SIDE, enemies: { goblin: [[7, 3], [7, 4], [6, 5], [8, 4]], archer: [[10, 2]] } },
  { name: 'Archers', note: '', tier: 'fight', ...SIDE, enemies: { archer: [[10, 2], [8, 6], [9, 4]], goblin: [[7, 3], [7, 4], [6, 5]] } },
  { name: 'Chains', note: '', tier: 'fight', ...SIDE, enemies: { flailer: [[8, 2], [7, 6], [9, 4]], goblin: [[7, 4], [7, 3]] } },
  { name: 'Brute gang', note: '', tier: 'fight', ...SIDE, enemies: { brute: [[9, 3]], goblin: [[7, 3], [7, 4], [6, 5]] } },
  { name: 'Ambush', note: '', tier: 'fight', ...CENTER, enemies: AMBUSH },
  { name: 'Ambush of seven', note: '', tier: 'fight', ...CENTER, enemies: { ...AMBUSH, flailer: [[8, 4]] } },
  { name: 'Ambush of eight', note: '', tier: 'fight', ...CENTER, enemies: { ...AMBUSH, flailer: [[8, 4]], goblin: [...AMBUSH.goblin!, [3, 3]] } },
  {
    name: 'Horde',
    note: 'easy',
    tier: 'elite',
    hero: [3, 4],
    enemies: { goblin: [[7, 3], [7, 4], [6, 5], [8, 4], [9, 3]], flailer: [[8, 2], [7, 6]], archer: [[10, 2], [8, 6]], brute: [[10, 3]] },
    rocks: [[5, 3], [6, 6], [8, 3]],
    kegs: [[5, 4]],
  },
  {
    name: 'Surrounded',
    note: 'medium',
    tier: 'elite',
    ...CENTER,
    enemies: { goblin: [[8, 3], [2, 5], [7, 1], [4, 7], [3, 3], [9, 4]], flailer: [[8, 4], [2, 4]], archer: [[10, 2], [1, 7]] },
  },
  { name: 'Warband', note: '', tier: 'boss', ...SIDE, enemies: { chief: [[9, 3]], goblin: [[7, 3], [7, 4], [6, 5], [8, 4]], flailer: [[8, 2], [7, 6]], archer: [[10, 2], [8, 6]] } },
  {
    name: 'Swarm',
    note: 'hard',
    ...CENTER,
    enemies: { goblin: [[8, 3], [2, 5], [7, 1], [4, 7], [3, 3], [9, 4], [6, 6], [5, 1]], flailer: [[8, 4], [2, 4], [7, 5]], archer: [[10, 2], [1, 7]], brute: [[9, 2]] },
  },
  {
    name: 'Flood',
    note: 'for full builds',
    ...CENTER,
    enemies: { goblin: [[8, 3], [2, 5], [7, 1], [4, 7], [3, 3], [9, 4], [6, 6], [5, 1], [2, 6], [9, 2]], flailer: [[8, 4], [2, 4], [7, 5], [4, 2]], archer: [[10, 2], [1, 7], [8, 1]], brute: [[10, 3], [1, 6]] },
  },
];

const BOARD = hexBoard(8, 5, 5);

/** A fresh fight. Enemies haven't decided yet. In a run, the hero comes in with the run's HP and stats. */
export function createBrawl(fight: Fight, builds: Build[], hero: { hp: number; stats: Stats } = { hp: HERO_STATS.maxHp, stats: HERO_STATS }): Battle {
  const skills = [STEP, ...attacks(builds), DASH, KICK, UNLEASH, BRACE].map((a) =>
    builds.reduce((s, b) => {
      const patch = b.skills?.[s.id];
      return patch ? ({ ...s, ...patch, effect: { ...s.effect, ...patch.effect } } as ActionDef) : s;
    }, a),
  );
  const you: UnitSpec = {
    id: HERO_ID,
    team: 'player',
    pos: hex(...fight.hero),
    hp: hero.hp,
    stats: hero.stats,
    momentum: 4,
    skills,
    triggers: [...INNATE, ...builds.flatMap((b) => b.triggers ?? [])],
  };
  const enemies = (Object.keys(fight.enemies) as Kind[]).flatMap((kind) =>
    fight.enemies[kind]!.map((at, i): UnitSpec => {
      const { attack, ...rest } = ENEMIES[kind];
      // Crit Damage 100: their damage is always the number you expect.
      return { ...rest, id: `${kind} ${i + 1}`, kind, team: 'enemy', pos: hex(...at), facing: 3, stats: { critDamage: 100 }, skills: [attack, STEP], flanks: true, closesIn: kind === 'goblin' || kind === 'flailer' };
    }),
  );
  return createBattle(BOARD, [you, ...enemies], [...fight.rocks.map((at) => ({ ...ROCK, pos: hex(...at) })), ...fight.kegs.map((at) => ({ ...KEG, pos: hex(...at) }))]);
}
