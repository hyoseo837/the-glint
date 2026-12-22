// The fights: the hero, powers, enemies and fights. One tap is one full turn against a crowd.
// Player actions are 0/1/0, so the player is never locked in.

// How fights look and read: src/render/brawlView.ts and src/main.ts.

import type { ActionDef, AttackTag, Battle, Effect, Nature, Perks, Unit, UnitSpec } from '../logic/battle.ts';
import type { FightTier, FoeRule } from '../logic/run.ts';
import { BASE_STATS, type Stats } from '../logic/stats.ts';
import { createBattle } from '../logic/battle.ts';
import { type Hex, hexBoard, hexDistance } from '../logic/hex.ts';
import type { StatusApplication } from '../logic/statuses.ts';
import type { Trigger } from '../logic/triggers.ts';
import { INSTANT, lineAttack } from './actions.ts';
import { CRACKED, KEG, ROCK } from './obstacles.ts';
import { DECOY, FLURRY, KNIFE, ROGUE_BUILDS, SHADOW_LEAP, THROW_LOOT, BLINK, PRESSURE, RUPTURE, SIDESTEP, SNAP_BACK, STEAL, SMOKE_BOMB, WHISPER, VENOM, IGNITE, VANISH, ASSASSINATE, COIN_TOSS } from './rogue.ts';
import { ARCHER_BUILDS, ARROW_RAIN, ARROW_SHOT, BANK_SHOT, HEAVY_DRAW, PIERCING_ARROW, SNAP_RELOAD, SPLIT_ARROW, SHORT_ARROW, PINNING_SHOT, ROPE_ARROW, FEATHER_RECALL, LEAD_SHAFT, SNARE_LEAP, OVERWATCH, BAIT, PARTING_SHOT } from './archer.ts';
import { CHAIN_BLAST, DRAWING_WIND, FIREBALL, FROST_NOVA, FROST_SHATTER, MAGE_BUILDS, SPREADING_FLAME, TALISMAN, WATER_MIRROR, LIGHT_RAY, YIN_YANG, FLYING_SLASH, PHASE_SWAP, BANISH, FLEETING_MOMENT, ECHO, FORBIDDEN_CHANT, BLOOD_SPEAR, MANA_SURGE } from './mage.ts';
import { BATTLE_HEAL, BITTER_LASH, BLESSING, CLERIC_BUILDS, CONSECRATE, CURSED_TOUCH, HOLY_BURST, HOLY_LEAP, OFFERING, PENANCE, RADIANT_BEAM, RECKLESS_VOW, SHIELD_BASH, SHIELD_WALL, SMITE } from './cleric.ts';
import { BARRICADE, BEACON, CRATE, DETONATE, LAUNCHER, MINE, SATCHEL, SLIDE, ELECTROMAGNET, FOCUS_FIRE, RELOCATE, REMOTE_PULSE, SCRAP_SHOT, TEARDOWN, TURRET, ENGINEER_BUILDS, HEAT, MAGNET_PULL, MAGNET_PUSH, NAILS, OVERDRIVE, REPULSE, RIP_OUT, SAW, STOKE, VENT, VIBRATION } from './engineer.ts';
import { CHARGE, FINISHER, FOLLOW_THROUGH, GRIP_STANCE, GRUDGE_BLOW, HARD_STOP, HIP_TOSS, HUMAN_SHIELD, LIFT_SLAM, PILE_DRIVER, PROVOKE, REVERSAL, SHATTER, SHOULDER_RAM, STOMP, THROW, TRAMPLE, WAR_CRY, WARRIOR_BUILDS } from './warrior.ts';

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

/** The hero's stats before any growth. */
export const HERO_STATS: Stats = { ...BASE_STATS, maxHp: 100, critDamage: 150, maxMana: 3 };

const STEP: ActionDef = { id: 'step', ...INSTANT, effect: { type: 'move' } };

/** The basic attack, until a weapon replaces it. */
const PUNCH = lineAttack('punch', ['melee', 'blunt'], { powerPercent: 200, range: 1 });
const SWORD_SLASH = lineAttack('sword slash', ['melee', 'sharp'], { powerPercent: 400, range: 1 });
// The player's Bow: 2 tiles along the six straight lines; tree nodes reach further and aim anywhere (D-112).
const FIRE_BLAST = lineAttack('fire blast', ['spell', 'internal'], { powerPercent: 200, range: 2, burstPercent: 100 });
const ATTACK_IDS = [PUNCH, SWORD_SLASH, ARROW_SHOT, FIRE_BLAST, FLURRY, KNIFE, LIFT_SLAM, SHOULDER_RAM, THROW_LOOT].map((a) => a.id).concat('siege run', FOLLOW_THROUGH.id, TRAMPLE.id, HARD_STOP.id, PILE_DRIVER.id, HIP_TOSS.id, STOMP.id, SHATTER.id, FINISHER.id, THROW.id, GRUDGE_BLOW.id, PRESSURE.id, BLINK.id, SNAP_BACK.id);
export const ATTACK_TEXT: Record<string, string> = {
  punch: '20 to an enemy next to you.',
  'sword slash': '40 to an enemy next to you.',
  'arrow shot': '20 to the first enemy within 2 tiles, in a straight line. A Keg in the way explodes; a rock stops it.',
  'fire blast': '20 to the first enemy within 2 tiles, in a straight line, and 10 to every enemy around it.',
  'arcane bolt': 'Spend 3 Mana: 30 to any enemy within 3 tiles. Nothing on the way stops it.',
  flurry: '2 hits of 10 on an enemy next to you.',
  'lift slam': '20 to an enemy next to you, with Knockback 1. Stopped by something, 10 more: into a wall it is Dazed, into an enemy both are Staggered and Vulnerable.',
  'shoulder ram': '20 to each enemy in the 3 tiles in front of you, all pushed the same way with Knockback 2. 2 Charges; one comes back every 3 turns.',
  'throwing knife': 'Swift, 2 PP: 12 to any enemy within 4 tiles, or onto a free tile. It stays there until your next turn ends.',
  'throw loot': 'Throws the oldest Loot you hold at an enemy within reach, for 24.',
};
/** Through enemies, hurting nobody until tree nodes grow it. */
const DASH: ActionDef = { id: 'dash', ...INSTANT, cost: 2, keywords: ['chip'], tags: ['sharp', 'swift'], effect: { type: 'dash', range: 2, powerPercent: 0 } };
/** Knockback. */
// One enemy, pushed 2 tiles: the damage is in where it lands (D-104). 10 for the kick, 20 more for hitting something.
const KICK: ActionDef = { id: 'kick', ...INSTANT, cooldown: 3, tags: ['blunt'], effect: { type: 'hit', powerPercent: 100, pattern: [hex(1, 0)], knockback: 2, collide: 200, wallStatuses: [{ id: 'dazed', ticks: 1 }] } };
const UNLEASH: ActionDef = { id: 'unleash', ...INSTANT, cost: 6, tags: ['blunt'], effect: { type: 'hit', powerPercent: 300, pattern: AROUND, radial: true } };
/** Gain Block: 200% of Power (20 at Power 10) until the end of the turn (D-157, D-163). */
const BRACE: ActionDef = { id: 'brace', ...INSTANT, effect: { type: 'block', powerPercent: 200, pattern: [hex(0, 0)] } };
/** The placeholder Mana spender (D-116): any enemy within 3, nothing on the way stops it. */
const ARCANE_BOLT: ActionDef = { ...lineAttack('arcane bolt', ['spell', 'blunt'], { powerPercent: 300, range: 3, seeks: true }), mana: 3 };

/** What every hero has: fighting earns Momentum. Step and Punch are the only skills everyone has. */
const INNATE: Trigger[] = [
  // Once per enemy per attack, however many hits it has.
  { on: 'hit', when: 'first', skills: [...ATTACK_IDS, 'kick'], do: [{ type: 'momentum', amount: 1 }] },
  { on: 'crit', do: [{ type: 'momentum', amount: 1 }] },
  { on: 'hurt', do: [{ type: 'momentum', amount: 1 }] },
];

// --- Builds: what tree nodes do (src/content/tree.ts) -----------------------------------------

export interface Build {
  id: string;
  name: string;
  /** For a weapon, empty: its attack says it all (see `powerText`). */
  text: string;
  triggers?: Trigger[];
  /** Rules that change how hits are worked out (see PerkId). They add up. */
  perks?: Perks;
  /** Changes to the hero's skills, by id: `effect` sets fields, `add` adds to number fields (so small steps stack). */
  skills?: Record<string, { cooldown?: number; minCooldown?: number; charges?: number; recharge?: number; pp?: number; tags?: AttackTag[]; effect?: object; add?: Record<string, number> }>;
  /** The first weapon takes Punch's place; each one adds its own attack. */
  weapon?: ActionDef;
  /** A skill that isn't an attack (Kick, Dash, ...). */
  adds?: ActionDef;
  /** Changes to every attack with this tag. They add up. */
  modifies?: { tag: AttackTag; reach?: number; pierce?: true; anywhere?: true; statuses?: StatusApplication[] };
  /**
   * A major node's mastery (D-125): its own condition on the trigger layer, counted to `goal` across runs; then
   * what it gives is the hero's for good: better numbers, or a new effect (D-182).
   */
  mastery?: { goal: number; when: Omit<Trigger, 'do'>; counts: string; gives: string } & Pick<Build, 'skills' | 'triggers' | 'perks' | 'modifies'>;
  /** Only if one of these skills (by build id) is brought: an oath's penalty, and what hangs on it. */
  needs?: string[];
  /** Buttons it gives outside the slots, shown only while usable (Shadow Swap, Throw Loot). Not a loadout card. */
  grants?: ActionDef[];
}

const VULNERABLE: StatusApplication = { id: 'vulnerable', ticks: 999 };

export const BUILDS: Build[] = [
  // Keyword terms (src/content/keywords.ts) are written exactly as listed there, so they link nodes.
  { id: 'kick', name: 'Kick', text: 'Kicks one enemy next to you for 10, with Knockback 2. If it hits something, 20 more. Into a rock, a Keg or the edge: Dazed (a Keg also makes an Explosion). Into another enemy: that one takes 20 too. A kicked Keg slides 2 tiles and explodes where it hits something. Ready every fourth turn.', adds: KICK, mastery: { goal: 20, when: { on: 'slam', skills: ['kick'] }, counts: 'enemies kicked into something', gives: 'a kicked enemy that hits something takes 30 more, not 20', skills: { kick: { add: { collide: 100 } } } } },
  { id: 't-3', name: 'Catch Your Breath', text: 'End Turn without having acted this turn: gain 10 Block. A Swift skill counts as acting.', triggers: [{ on: 'pass', do: [{ type: 'block', amount: 10 }] }] },

  ...WARRIOR_BUILDS,

  ...ROGUE_BUILDS, ...ARCHER_BUILDS, ...MAGE_BUILDS, ...CLERIC_BUILDS, ...ENGINEER_BUILDS,
];

/** What augments do beyond stats (D-117): small, for one run. See src/content/growth.ts. */
export const AUGMENT_BUILDS: Build[] = [{ id: 'aug-spring', name: 'Mana Spring', text: 'Mana refills 2 a turn, not 1.', triggers: [{ on: 'turn', do: [{ type: 'mana', amount: 1 }] }] }];

/**
 * The prototype's and the placeholder tree's powers, all off the tree (D-097, D-180). Kept so the engine features
 * they use (stun on hit, marks, thorns, mines, turncoats, bursts, Mana, piercing and aimed shots) stay tested.
 */
export const RETIRED_BUILDS: Build[] = [
  { id: 'dash', name: 'Dash', text: '', adds: DASH },
  { id: 'brace', name: 'Brace', text: '', adds: BRACE },
  { id: 'unleash', name: 'Unleash', text: '', adds: UNLEASH },
  { id: 'arcane', name: 'Arcane Bolt', text: '', adds: ARCANE_BOLT },
  { id: 'dash-cut', name: 'Cutting Dash', text: '', skills: { dash: { add: { powerPercent: 100 } } } },
  { id: 'dash-edge', name: 'Sharp Dash', text: '', skills: { dash: { add: { powerPercent: 100 } } } },
  { id: 'dash-reach', name: 'Long Dash', text: '', skills: { dash: { add: { range: 1 } } } },
  { id: 'dash-flow', name: 'Flowing Dash', text: '', triggers: [{ on: 'hit', skills: ['dash'], do: [{ type: 'momentum', amount: 1 }] }] },
  { id: 'bow', name: 'Bow', text: '', weapon: ARROW_SHOT },
  { id: 'bow-range', name: 'Long Shot', text: '', modifies: { tag: 'projectile', reach: 1 } },
  { id: 'bow-aim', name: 'Free Aim', text: '', modifies: { tag: 'projectile', anywhere: true } },
  { id: 'pierce', name: 'Piercing', text: 'Projectile attacks along a straight line go through everyone in it.', modifies: { tag: 'projectile', pierce: true } },
  { id: 'reaper', name: 'Reaper', text: '', triggers: [{ on: 'kill', do: [{ type: 'blast', powerPercent: 200, radius: 1 }] }] },
  { id: 'sword', name: 'Sword', text: '', weapon: SWORD_SLASH },
  { id: 'stun', name: 'Stunning Blow', text: 'Melee attacks daze: no attack this turn or next, and it is Vulnerable.', modifies: { tag: 'melee', statuses: [{ id: 'dazed', ticks: 1 }] } },
  {
    id: 'thorns',
    name: 'Thorns',
    text: 'Whoever hits you takes 20, at any range. Bracing gives 1 Momentum.',
    triggers: [
      { on: 'hurt', do: [{ type: 'strikeBack', powerPercent: 200 }] },
      { on: 'block', skills: ['brace'], do: [{ type: 'momentum', amount: 1 }] },
    ],
  },
  {
    id: 'wind',
    name: 'Wind',
    text: 'Dashing cuts every enemy you pass for 20, and gives 1 Momentum for each.',
    triggers: [{ on: 'hit', skills: ['dash'], do: [{ type: 'momentum', amount: 1 }] }],
    skills: { dash: { add: { powerPercent: 200 } } },
  },
  { id: 'staff', name: 'Fire Staff', text: '', weapon: FIRE_BLAST },
  { id: 'mark', name: 'Arcane Mark', text: 'Spells mark the enemies they hit directly. The next thing that hurts a marked enemy sets it off: 20 to it and everyone next to it.', modifies: { tag: 'spell', statuses: [{ id: 'marked', ticks: 99 }] } },
  { id: 'mines', name: 'Mines', text: 'You drop a mine on every tile you leave (up to 2). An enemy that touches one blows it up: 15 to everyone around.', triggers: [{ on: 'move', do: [{ type: 'mine', powerPercent: 150 }] }] },
  { id: 'engine', name: 'Engine', text: 'Gain 1 Momentum every turn.', triggers: [{ on: 'turn', do: [{ type: 'momentum', amount: 1 }] }] },
  { id: 'breaker', name: 'Breaker', text: 'Kick every other turn. Collisions deal 40.', skills: { kick: { cooldown: 1, effect: { collide: 400 } } } },
];

// --- The loadout (D-124): skills you press are brought in slots; passives are always on ---------

/** Punch as a build: the free attack when no weapon is chosen, kept even next to a weapon brought in a slot. */
export const PUNCH_BUILD: Build = { id: 'punch', name: 'Punch', text: '', weapon: PUNCH };
/** Slots for skills you press; the free attack takes none. */
export const SLOTS = 4;
/** A skill you press (a skill or a weapon), as opposed to a passive that's always on. */
export const isActive = (b: Build) => !!(b.adds || b.weapon);

/** What a character brings into a run: its free attack (Punch when none), every passive it owns, and its loadout's skills. */
export function brought(owned: Build[], attack: string | null, loadout: (string | null)[]): string[] {
  const has = (id: string) => id === attack || loadout.includes(id);
  return [attack ?? 'punch', ...owned.filter((b) => (isActive(b) ? loadout.includes(b.id) && b.id !== attack : !b.needs || b.needs.some(has))).map((b) => b.id)];
}

/** Skill slots: 4, more with Tool Belt and Mobile Fortress. */
export const slotsOf = (owned: Build[]) => SLOTS + owned.reduce((n, b) => n + (b.perks?.slots ?? 0), 0);

/** The loadout a character gets without choosing: its first weapon as the attack, then its other skills in the order bought. */
export function defaultLoadout(owned: Build[]): { attack: string | null; loadout: string[] } {
  const attack = owned.find((b) => b.weapon)?.id ?? null;
  return { attack, loadout: owned.filter((b) => isActive(b) && b.id !== attack).slice(0, slotsOf(owned)).map((b) => b.id) };
}

export interface Loadout {
  /** The free attack's build id; null: Punch. */
  attack: string | null;
  /** Skills by slot; null: an empty slot (a card stays in the slot it was put in). */
  loadout: (string | null)[];
}

/** Without trailing empty slots, so a loadout saves the same however it got there. */
const trim = (slots: (string | null)[]) => {
  const out = [...slots];
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
};

/**
 * Moves a card in the lobby's loadout (D-127, shown like policy cards): to the attack slot, to skill slot `to`, or
 * home. It goes into exactly that slot. Only attacks (Punch, weapons) fit the attack slot; Punch fits nowhere else. A
 * card dropped on a full slot swaps with it. Null: it doesn't fit there.
 */
export function placeCard(s: Loadout, id: string, to: 'attack' | 'home' | number, isWeapon: (id: string) => boolean, size = SLOTS): Loadout | null {
  const slots = Array.from({ length: size }, (_, i) => s.loadout[i] ?? null);
  const from = s.attack === id ? 'attack' : slots.indexOf(id);
  const lift = () => slots.map((x) => (x === id ? null : x));
  if (to === 'home') return { attack: s.attack === id ? null : s.attack, loadout: trim(lift()) };
  if (to === 'attack') return id === 'punch' ? { attack: null, loadout: s.loadout } : isWeapon(id) ? { attack: id, loadout: trim(lift()) } : null;
  if (id === 'punch' || to < 0 || to >= size) return null;
  const there = slots[to] ?? null;
  let attack = s.attack;
  // Slot to slot: the two swap. From the attack slot: a weapon there takes its place, anything else goes home.
  if (typeof from === 'number' && from >= 0) slots[from] = there;
  else if (from === 'attack') attack = there && isWeapon(there) ? there : null;
  slots[to] = id;
  return { attack, loadout: trim(slots) };
}

/** "Ranged skills reach 1 tile further": a build's reach goes for the skills with its tag too, not only the attacks. */
function longer(skills: ActionDef[], builds: Build[]): ActionDef[] {
  return skills.map((a) => {
    const effect = a.effect;
    const more = builds.reduce((n, { modifies: m }) => n + (m && a.tags?.includes(m.tag) ? (m.reach ?? 0) : 0), 0);
    return more && effect?.type === 'line' ? { ...a, effect: { ...effect, range: effect.range + more } } : a;
  });
}

/** The hero's attacks: every weapon's, each with the modifiers for its tag. */
function attacks(builds: Build[]): ActionDef[] {
  const own = builds.flatMap((b) => b.weapon ?? []);
  if (own.length === 0) own.push(PUNCH);
  return own.map((attack) =>
    builds.reduce((a, { modifies: m }) => {
      if (!m || !a.tags?.includes(m.tag) || a.effect?.type !== 'line') return a;
      const { range, pierce, anywhere, statuses = [] } = a.effect;
      return { ...a, effect: { ...a.effect, range: range + (m.reach ?? 0), pierce: pierce || !!m.pierce, anywhere: anywhere || !!m.anywhere, statuses: [...statuses, ...(m.statuses ?? [])] } };
    }, attack),
  );
}

export const titleCase = (id: string) => id.replace(/\b[a-z]/g, (c) => c.toUpperCase());

/** What a build says, given the ones picked so far. */
export function powerText(b: Build, picked: Build[]): string {
  if (b.weapon) {
    const first = picked.find((p) => p.weapon) ?? b;
    return `${first === b ? 'Replaces Punch with' : 'Adds'} ${titleCase(b.weapon.id)} (${titleCase(b.weapon.tags!.join(', '))}): ${ATTACK_TEXT[b.weapon.id]}`;
  }
  const tag = b.modifies?.tag;
  const idle = tag && !attacks(picked).some((a) => a.tags?.includes(tag));
  return idle ? `${b.text} (You have no ${tag === 'melee' ? 'melee' : titleCase(tag)} attack yet.)` : b.text;
}

/** An attack's tooltip: what it does, then every modifier on it. */
export function attackLines(attack: ActionDef, builds: Build[]): string[] {
  return [`Tap an enemy: ${ATTACK_TEXT[attack.id]}`, ...builds.filter((b) => b.modifies && attack.tags?.includes(b.modifies.tag)).map((b) => `+ ${b.name}: ${b.text}`)];
}

// --- Enemies ----------------------------------------------------------------------------------

export type Kind = 'goblin' | 'flailer' | 'archer' | 'brute' | 'chief' | 'shieldbearer' | 'snarer' | 'duelist' | 'glutton' | 'sentry' | 'summoner';
/** Attacks with no windup land the turn they're shown; with 1, the turn after. */
const attack = (id: string, nature: Nature, windup: number, effect: Omit<Extract<Effect, { type: 'hit' }>, 'type'>, keywords: ActionDef['keywords'] = []): ActionDef => ({ id, windup, active: 1, recovery: 1, keywords, tags: [nature, ...(effect.projectile ? [] : ['melee' as const])], effect: { type: 'hit', ...effect } });

/** What an enemy's info card says. */
export const ENEMY_TEXT: Record<Kind, string> = {
  goblin: 'Runs up and swings a club: 15. Hits from behind hurt it half again as much.',
  flailer: 'Runs up and swings a chain at everything within 2 tiles: 15. Take it out first.',
  archer: "Shoots in straight lines: 10. Can't shoot you up close. Rocks stop its arrows; a Keg in the way explodes.",
  brute: 'Takes a turn to wind up, then stomps everything within 2 tiles: 25. Kick it to stop it. Every fourth turn, with you within 3 tiles, it hunkers down instead: 20 Block.',
  chief: 'The boss. Takes a turn to wind up, then stomps everything within 2 tiles: 25. A push won\'t stop it, unless it runs into a rock, a Keg or the edge. Every fourth turn it rallies: 10 Block to itself and every ally within 2 tiles.',
  shieldbearer: 'Jabs a spear 2 tiles straight ahead: 20. Each shield blocks one whole hit, crash or blast, then breaks for good. Kick it into something: the kick and the crash break two. Every third turn, with an ally next to it, it covers each of them: 15 Block.',
  snarer: "Throws a net in straight lines, 2 to 4 tiles: 5, and you can't step next turn. Dash and Kick still work. Rocks stop it; a Keg in the way explodes.",
  duelist: 'A combo of four: a jab at the tile in front (10), a sweep at the three in front (10), a turn\'s warning and a lunge 2 tiles ahead (25), then a parry: 15 Block. Step out of each. Kick it: the combo starts over.',
  summoner: "Every fourth turn it takes a turn to call a goblin onto the outlined tile next to it (2 of its own at most). Kick it while it's calling: the call is lost. Pokes the tile in front: 10.",
  sentry: 'Never moves. While its eye is open, it hits whatever comes next to it at once, you or its allies (a step, a dash, a kick): 20. Then it rests a turn. On its own turn it hits you if you stand next to it.',
  glutton: 'Takes a turn to wind up, then bites the three tiles in front: 10, and 5 more for every turn it lives, up to 40. Kill it first.',
};

/** A turn's skill that gives Block (D-157): `percent` of its Power to its team on the pattern's tiles. Used the turn it's chosen. */
const blockSkill = (id: string, percent: number, pattern: Hex[], extra: Partial<ActionDef> = {}): ActionDef => ({ id, windup: 0, active: 1, recovery: 0, keywords: [], effect: { type: 'block', powerPercent: percent, pattern }, ...extra });
/** The six tiles around a unit. */
const RING = [hex(1, 0), hex(1, -1), hex(0, -1), hex(-1, 0), hex(-1, 1), hex(0, 1)];

const GOBLIN_SWING = attack('swing wide', 'blunt', 0, { powerPercent: 150, pattern: CONE });

// Sturdy enough that small nodes take a kill from 3 hits to 2, never to 1 (D-114): with the whole trunk and one +2 Power
// node (Power 15), nothing dies to one Punch or Arrow Shot, even a crit. One-hit kills need about Power 17-20 with crits.
const ENEMIES: Record<Kind, Pick<UnitSpec, 'hp' | 'speed' | 'shield' | 'triggers' | 'guards' | 'boss'> & { attack: ActionDef | ActionDef[]; still?: true }> = {
  goblin: { hp: 60, speed: 3, attack: GOBLIN_SWING },
  flailer: { hp: 55, speed: 2, attack: attack('flail', 'blunt', 0, { powerPercent: 150, pattern: AROUND }) },
  archer: { hp: 50, speed: 1, attack: attack('shot', 'sharp', 0, { powerPercent: 100, pattern: LINE, projectile: true }) },
  // Every fourth turn, with you within 3 tiles, it hunkers down: 20 Block (D-157).
  brute: { hp: 80, speed: 0, attack: [attack('stomp', 'blunt', 1, { powerPercent: 250, pattern: AROUND }), blockSkill('hunker', 200, [hex(0, 0)], { cooldown: 3 })] },
  // ponytail: a stand-in boss until the real ones (D-065).
  chief: { hp: 200, speed: 0, boss: true, attack: [attack('stomp', 'blunt', 1, { powerPercent: 250, pattern: AROUND }, ['unflinching']), blockSkill('rally', 100, [hex(0, 0), ...AROUND], { cooldown: 3 })] },
  // Enemies with a personality (D-118): each asks for its own answer.
  shieldbearer: { hp: 50, speed: 2, shield: 2, attack: [attack('jab', 'sharp', 0, { powerPercent: 200, pattern: [hex(1, 0), hex(2, 0)] }), blockSkill('cover', 150, RING, { cooldown: 2 })] },
  duelist: {
    hp: 60,
    speed: 2,
    attack: [
      { ...attack('jab', 'sharp', 0, { powerPercent: 100, pattern: [hex(1, 0)] }), recovery: 0, combo: [0, 4] },
      { ...attack('sweep', 'sharp', 0, { powerPercent: 100, pattern: ARC }), recovery: 0, combo: [1, 4] },
      { ...attack('lunge', 'sharp', 1, { powerPercent: 250, pattern: [hex(1, 0), hex(2, 0)] }), recovery: 0, combo: [2, 4] },
      // The turn after the lunge it guards instead of resting (D-157).
      blockSkill('parry', 150, [hex(0, 0)], { combo: [3, 4] }),
    ],
  },
  // Calls goblins (D-121): the call warns a turn ahead and a kick interrupts it.
  summoner: {
    hp: 50,
    speed: 1,
    attack: [
      { id: 'call', windup: 1, active: 1, recovery: 1, cooldown: 3, keywords: [], effect: { type: 'summon', max: 2, unit: { kind: 'goblin', hp: 60, speed: 3, stats: { critDamage: 100 }, skills: [GOBLIN_SWING, STEP], flanks: true, closesIn: true } } },
      attack('poke', 'blunt', 0, { powerPercent: 100, pattern: [hex(1, 0)] }),
    ],
  },
  // Never moves (no Step): it guards the tiles around it (D-120).
  sentry: { hp: 60, speed: 1, guards: true, still: true, attack: attack('guard', 'blunt', 0, { powerPercent: 200, pattern: [hex(1, 0), hex(1, -1), hex(0, -1), hex(-1, 0), hex(-1, 1), hex(0, 1)], radial: true }) },
  glutton: { hp: 70, speed: 0, triggers: [{ on: 'turn', do: [{ type: 'grow', percent: 50, max: 300 }] }], attack: attack('bite', 'sharp', 1, { powerPercent: 100, pattern: ARC }) },
  snarer: { hp: 50, speed: 1, attack: attack('net', 'blunt', 0, { powerPercent: 50, pattern: [2, 3, 4].map((n) => hex(n, 0)), projectile: true, statuses: [{ id: 'rooted', ticks: 1 }] }) },
};

// --- Fights -----------------------------------------------------------------------------------

type At = [q: number, r: number];
export interface Fight {
  name: string;
  /** A short line: how hard a practice fight is, or what an elite holds (shown on the run map, D-124). */
  note: string;
  /** Teaches the basics. */
  first?: boolean;
  /** Which run rooms it's fought in. None: practice only. */
  tier?: FightTier;
  /** The floors (from 1, both ends included) it can be met on, so fights grow harder as the run climbs (D-106). */
  floors?: [number, number];
  hero: At;
  enemies: Partial<Record<Kind, At[]>>;
  rocks: At[];
  kegs: At[];
  cracked?: At[];
}

const CENTER: Pick<Fight, 'hero' | 'rocks' | 'kegs' | 'cracked'> = { hero: [5, 4], rocks: [[4, 3], [7, 3]], kegs: [[7, 4]], cracked: [[6, 5]] };

/** Hero on the left, enemies on the right. */
const SIDE: Pick<Fight, 'hero' | 'rocks' | 'kegs' | 'cracked'> = { hero: [3, 4], rocks: [[5, 3], [8, 3]], kegs: [[5, 4]], cracked: [[6, 6]] };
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
  // Normal fights by floor: three enemies low down, up to eight near the boss, in step with level-ups (D-106).
  { name: 'Scouts', note: '', tier: 'fight', floors: [1, 3], ...SIDE, enemies: { goblin: [[7, 3], [7, 4]], archer: [[10, 2]] } },
  { name: 'Lookouts', note: '', tier: 'fight', floors: [1, 3], ...SIDE, enemies: { archer: [[10, 2], [9, 5]], goblin: [[7, 4]] } },
  { name: 'Goblin pack', note: '', tier: 'fight', floors: [1, 3], ...SIDE, enemies: { goblin: [[7, 3], [7, 4], [6, 5]] } },
  { name: 'Flail pair', note: '', tier: 'fight', floors: [1, 3], ...SIDE, enemies: { flailer: [[8, 2], [8, 6]], goblin: [[7, 4]] } },
  // New kinds one at a time by floor (D-118): each first comes with enemies you know.
  { name: 'Shield line', note: '', tier: 'fight', floors: [2, 4], ...SIDE, enemies: { shieldbearer: [[7, 4]], goblin: [[7, 3]], archer: [[10, 2]] } },
  { name: 'Snare', note: '', tier: 'fight', floors: [2, 4], ...SIDE, enemies: { snarer: [[10, 3]], goblin: [[7, 3], [7, 4]] } },
  { name: 'Duel', note: '', tier: 'fight', floors: [3, 5], ...SIDE, enemies: { duelist: [[8, 4]], goblin: [[7, 3], [7, 5]], archer: [[10, 2]] } },
  { name: 'Watchpost', note: '', tier: 'fight', floors: [4, 7], ...SIDE, enemies: { sentry: [[8, 4]], goblin: [[7, 2], [7, 6]], archer: [[10, 3]], flailer: [[9, 6]] } },
  { name: 'Feeding time', note: '', tier: 'fight', floors: [5, 8], ...SIDE, enemies: { glutton: [[9, 4]], goblin: [[7, 3], [7, 4], [6, 5]], archer: [[10, 2], [8, 6]] } },
  { name: 'Gathering', note: '', tier: 'fight', floors: [6, 9], ...SIDE, enemies: { summoner: [[10, 3]], goblin: [[7, 3], [7, 5]], archer: [[10, 1]], flailer: [[8, 6]] } },
  { name: 'Netters', note: '', tier: 'fight', floors: [5, 8], ...SIDE, enemies: { snarer: [[10, 2]], archer: [[9, 5]], shieldbearer: [[7, 4]], goblin: [[7, 3], [6, 5], [8, 4]] } },
  { name: 'Patrol', note: '', tier: 'fight', floors: [3, 6], ...SIDE, enemies: { goblin: [[7, 3], [7, 4], [6, 5], [8, 4]], archer: [[10, 2]] } },
  { name: 'Chains', note: '', tier: 'fight', floors: [3, 6], ...SIDE, enemies: { flailer: [[8, 2], [7, 6], [9, 4]], goblin: [[7, 4], [7, 3]] } },
  { name: 'Brute gang', note: '', tier: 'fight', floors: [4, 7], ...SIDE, enemies: { brute: [[9, 3]], goblin: [[7, 3], [7, 4], [6, 5]] } },
  { name: 'Archers', note: '', tier: 'fight', floors: [5, 8], ...SIDE, enemies: { archer: [[10, 2], [8, 6], [9, 4]], goblin: [[7, 3], [7, 4], [6, 5]] } },
  { name: 'Ambush', note: '', tier: 'fight', floors: [5, 8], ...CENTER, enemies: AMBUSH },
  { name: 'Ambush of seven', note: '', tier: 'fight', floors: [7, 9], ...CENTER, enemies: { ...AMBUSH, flailer: [[8, 4]] } },
  { name: 'Ambush of eight', note: '', tier: 'fight', floors: [8, 9], ...CENTER, enemies: { ...AMBUSH, flailer: [[8, 4]], goblin: [...AMBUSH.goblin!, [3, 3]] } },
  // Elites by floor too (D-109): five or six tough enemies early, the ten-enemy ones later.
  { name: 'Brutes', note: 'Two brutes that wind up big stomps, with goblins and an archer.', tier: 'elite', floors: [3, 6], ...SIDE, enemies: { brute: [[9, 3], [9, 5]], goblin: [[7, 4], [7, 5]], archer: [[10, 2]] } },
  { name: 'Flail gang', note: 'Four flailers that swing at everything around them, and two archers.', tier: 'elite', floors: [3, 6], ...SIDE, enemies: { flailer: [[8, 2], [7, 6], [9, 4], [8, 5]], archer: [[10, 2], [10, 4]] } },
  // Elites built on the new enemies (D-122).
  { name: 'Shield wall', note: 'Three shieldbearers in a line, a snarer and an archer behind them, and a keg.', tier: 'elite', floors: [3, 6], hero: [3, 4], rocks: [[5, 3], [6, 6], [8, 2]], kegs: [[5, 4], [8, 4]], enemies: { shieldbearer: [[7, 3], [7, 4], [7, 5]], snarer: [[10, 3]], archer: [[10, 5]] } },
  { name: 'Gatehouse', note: 'Two sentries guard a summoner that keeps calling goblins.', tier: 'elite', floors: [4, 7], ...SIDE, enemies: { summoner: [[10, 4]], sentry: [[9, 3], [9, 5]], goblin: [[7, 3], [7, 5]] } },
  { name: 'Feast', note: 'A glutton that grows every turn, a duelist, two snarers and goblins.', tier: 'elite', floors: [6, 9], ...SIDE, enemies: { glutton: [[9, 4]], duelist: [[9, 3]], snarer: [[10, 2], [9, 6]], goblin: [[7, 3], [7, 5], [8, 5]] } },
  {
    name: 'Horde',
    note: 'Ten at once: goblins, flailers, archers and a brute.',
    tier: 'elite',
    floors: [6, 9],
    hero: [3, 4],
    enemies: { goblin: [[7, 3], [7, 4], [6, 5], [8, 4], [9, 3]], flailer: [[8, 2], [7, 6]], archer: [[10, 2], [8, 6]], brute: [[10, 3]] },
    rocks: [[5, 3], [6, 6], [8, 3]],
    kegs: [[5, 4]],
  },
  {
    name: 'Surrounded',
    note: 'Ten enemies on every side of you from the start.',
    tier: 'elite',
    floors: [7, 9],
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

/** Skills a build can add, in the order their buttons and taps are tried. */
const ADDED = [KNIFE, ARCANE_BOLT, SHADOW_LEAP, DECOY, DASH, KICK, UNLEASH, BRACE, GRIP_STANCE, CHARGE, SHOULDER_RAM, FOLLOW_THROUGH, TRAMPLE, HARD_STOP, WAR_CRY, PILE_DRIVER, HIP_TOSS, STOMP, SHATTER, FINISHER, HUMAN_SHIELD, THROW, PROVOKE, REVERSAL, GRUDGE_BLOW, RUPTURE, SIDESTEP, PRESSURE, BLINK, SNAP_BACK, STEAL, SMOKE_BOMB, WHISPER, VENOM, IGNITE, VANISH, ASSASSINATE, COIN_TOSS, HEAVY_DRAW, PIERCING_ARROW, BANK_SHOT, SPLIT_ARROW, SNAP_RELOAD, ARROW_RAIN, SHORT_ARROW, PINNING_SHOT, ROPE_ARROW, FEATHER_RECALL, LEAD_SHAFT, SNARE_LEAP, OVERWATCH, BAIT, PARTING_SHOT, TALISMAN, CHAIN_BLAST, DRAWING_WIND, SPREADING_FLAME, FIREBALL, FROST_SHATTER, FROST_NOVA, WATER_MIRROR, LIGHT_RAY, YIN_YANG, FLYING_SLASH, PHASE_SWAP, BANISH, FLEETING_MOMENT, ECHO, FORBIDDEN_CHANT, BLOOD_SPEAR, MANA_SURGE, BATTLE_HEAL, HOLY_BURST, OFFERING, CONSECRATE, BLESSING, PENANCE, CURSED_TOUCH, BITTER_LASH, RADIANT_BEAM, SMITE, HOLY_LEAP, SHIELD_BASH, SHIELD_WALL, RECKLESS_VOW, SAW, VIBRATION, HEAT, NAILS, OVERDRIVE, RIP_OUT, STOKE, VENT, MAGNET_PULL, MAGNET_PUSH, REPULSE, ELECTROMAGNET, TURRET, BEACON, REMOTE_PULSE, FOCUS_FIRE, RELOCATE, TEARDOWN, SCRAP_SHOT, BARRICADE, SLIDE, MINE, CRATE, DETONATE, SATCHEL, LAUNCHER].map((a) => a.id);

/**
 * A fresh fight. Enemies haven't decided yet. In a run, the hero comes in with the run's HP and stats.
 */
/** Skills with the builds' changes applied: `effect` sets fields, `add` adds to number fields. Also for a mastery mid-fight. */
export function patchSkills(skills: ActionDef[], builds: Pick<Build, 'skills'>[]): ActionDef[] {
  return skills.map((a) =>
    builds.reduce((s, b) => {
      const patch = b.skills?.[s.id];
      if (!patch) return s;
      const { add = {}, ...set } = patch;
      const effect: Record<string, unknown> = { ...s.effect, ...set.effect };
      for (const [key, n] of Object.entries(add)) effect[key] = ((effect[key] as number | undefined) ?? 0) + n;
      return { ...s, ...set, effect } as ActionDef;
    }, a),
  );
}

// --- Mastery (D-125): each major node's condition is counted by a tracker build; once reached, a mastered build. ---

/** The tracker a run fight carries for a node not mastered yet: its condition, counting toward the node. */
export const trackerId = (id: string) => `${id}?mastery`;
/** What a mastered node adds: its numbers, improved. */
export const masteredId = (id: string) => `${id}+mastered`;
export const MASTERY_BUILDS: Build[] = BUILDS.flatMap((b) =>
  b.mastery
    ? [
        { id: trackerId(b.id), name: b.name, text: '', triggers: [{ ...b.mastery.when, do: [{ type: 'progress', node: b.id }] }] },
        { id: masteredId(b.id), name: `${b.name} (mastered)`, text: b.mastery.gives, skills: b.mastery.skills, triggers: b.mastery.triggers, perks: b.mastery.perks, modifies: b.mastery.modifies },
      ]
    : [],
);

/** The skills a fight's mastered builds improve, to mark their buttons. */
/** Perks from several builds, added up. */
const perksOf = (builds: Pick<Build, 'perks'>[]) =>
  builds.reduce<Perks>((sum, b) => {
    for (const [id, n] of Object.entries(b.perks ?? {}) as [keyof Perks, number][]) sum[id] = (sum[id] ?? 0) + n;
    return sum;
  }, {});

/** A mastery reached mid-fight: the hero gets it at once. */
export function applyBuild(hero: Unit, b: Build): void {
  hero.skills = patchSkills(hero.skills, [b]);
  hero.triggers = [...hero.triggers, ...(b.triggers ?? [])];
  hero.perks = perksOf([hero, b]);
  hero.stats = { ...hero.stats, defense: hero.stats.defense + (b.perks?.defenseUp ?? 0), damageTaken: hero.stats.damageTaken + (b.perks?.taken ?? 0) };
}

export const masteredSkills = (builds: Build[]) => new Set(builds.filter((b) => MASTERY_BUILDS.includes(b) && b.id.endsWith('+mastered')).flatMap((b) => Object.keys(b.skills ?? {})));

type Foe = Omit<UnitSpec, 'id' | 'pos' | 'team'>;
/** Wound-up hits: what an `unflinching` depth rule hardens. */
const woundUp = (a: ActionDef) => a.windup > 0 && a.effect?.type === 'hit';
/** The id of an enemy a depth rule adds, so its card can tell it from the fight's own. */
const addedId = (kind: string) => `${kind} (depth)`;

/** Does a depth rule change this enemy, or did it add it? For its card. */
export const foeFits = (r: FoeRule, u: { id: string; kind?: string; skills: ActionDef[] }): boolean =>
  r.add ? u.id === addedId(r.add) : (!r.kinds || r.kinds.includes(u.kind!)) && (!r.unflinching || u.skills.some(woundUp));

/** An enemy with the depth rules for its kind applied, the units it summons too. */
function hardened<T extends Foe>(foe: T, rules: FoeRule[]): T {
  const mine = rules.filter((r) => !r.add && (!r.kinds || r.kinds.includes(foe.kind!)));
  const flinch = !mine.some((r) => r.unflinching);
  const skills = foe.skills && patchSkills(foe.skills, mine).map((a): ActionDef => {
    if (a.effect?.type === 'summon') return { ...a, effect: { ...a.effect, unit: hardened(a.effect.unit, rules) } };
    return flinch || !woundUp(a) || a.keywords?.includes('unflinching') ? a : { ...a, keywords: [...(a.keywords ?? []), 'unflinching'] };
  });
  const power = mine.reduce((p, r) => p + (r.power ?? 0), 0);
  const block = mine.reduce((b, r) => b + (r.block ?? 0), 0);
  return {
    ...foe,
    skills,
    hp: mine.reduce((h, r) => r.hp ?? h, foe.hp),
    shield: mine.reduce((s, r) => r.shield ?? s, foe.shield),
    // Block each turn: it starts the fight with it, and the next ones start with it too (the hero's tap comes first).
    ...(block && { block }),
    triggers: [...(foe.triggers ?? []), ...mine.flatMap((r) => r.triggers ?? []), ...(block ? [{ on: 'turn' as const, do: [{ type: 'block' as const, amount: block }] }] : [])],
    stats: { ...foe.stats, ...(power && { power: Math.round(((foe.stats?.power ?? BASE_STATS.power) * (100 + power)) / 100) }) },
  };
}

/** A fresh enemy of `kind`. */
function foe(kind: Kind, at: Hex, id: string): UnitSpec {
  const { attack, still, ...rest } = ENEMIES[kind];
  // Crit Damage 100: their damage is always the number you expect.
  return { ...rest, id, kind, team: 'enemy', pos: at, facing: 3, stats: { critDamage: 100 }, skills: [...[attack].flat(), ...(still ? [] : [STEP])], flanks: true, closesIn: ['goblin', 'flailer', 'shieldbearer', 'duelist', 'glutton'].includes(kind) };
}

/**
 * A free tile (in the arena, no unit, rock or keg) about `near` tiles from the hero, nearest the enemies among those:
 * where a depth rule's extra enemy stands. Deterministic, so a fight looks the same every time.
 */
function freeTile(hero: Hex, taken: Hex[], enemies: Hex[], near: number): Hex | undefined {
  const mid = { q: enemies.reduce((s, h) => s + h.q, 0) / enemies.length, r: enemies.reduce((s, h) => s + h.r, 0) / enemies.length };
  const free = BOARD.filter((t) => !taken.some((h) => h.q === t.q && h.r === t.r));
  const score = (t: Hex) => Math.abs(hexDistance(t, hero) - near) * 100 + hexDistance(t, mid);
  return free.reduce<Hex | undefined>((best, t) => (!best || score(t) < score(best) ? t : best), undefined);
}

/**
 * A fresh fight. Enemies haven't decided yet. In a run, the hero comes in with the run's HP and stats, and `foes`
 * are the depth's rules for this room (`roomFoes`); practice fights have none.
 */
export function createBrawl(fight: Fight, builds: Build[], hero: { hp: number; stats: Stats; momentum?: number; gold?: number } = { hp: HERO_STATS.maxHp, stats: HERO_STATS }, foes: FoeRule[] = []): Battle {
  const added = builds.flatMap((b) => b.adds ?? []).sort((a, b) => ADDED.indexOf(a.id) - ADDED.indexOf(b.id));
  const skills = patchSkills([STEP, ...attacks(builds), ...longer(added, builds), ...builds.flatMap((b) => b.grants ?? [])], builds);
  const perks = perksOf(builds);
  // Golden Armour: more Max HP for the gold held.
  const gilded = Math.min(30, (perks.golden ?? 0) * Math.floor((hero.gold ?? 0) / 50));
  // Alms of Grace: Max HP and healing for the gold held.
  const fifties = Math.floor((hero.gold ?? 0) / 50);
  const alms = { maxHp: Math.min(20, (perks.alms ?? 0) * fifties * 2), healing: Math.min(24, (perks.alms ?? 0) * fifties * 3) };
  const you: UnitSpec = {
    id: HERO_ID,
    team: 'player',
    pos: hex(...fight.hero),
    hp: hero.hp,
    stats: { ...hero.stats, healingBonus: hero.stats.healingBonus + alms.healing, maxHp: hero.stats.maxHp + gilded + alms.maxHp + (perks.hpBack ?? 0), maxMana: hero.stats.maxMana + (perks.manaBack ?? 0), defense: hero.stats.defense + (perks.defenseUp ?? 0), damageTaken: hero.stats.damageTaken + (perks.taken ?? 0) },
    // Outside a run (practice) coins need something to spend.
    ...(hero.gold !== undefined ? { gold: hero.gold } : added.some((a) => a.id === 'coin toss') && { gold: 100 }),
    ...(perks.evadeMax && { evade: 1 }),
    ...(perks.rock && { loot: [{ nature: 'blunt' as const, kind: 'club' as const, from: '' }] }),
    perks,
    momentum: hero.momentum ?? 4,
    skills,
    triggers: [...INNATE, ...builds.flatMap((b) => b.triggers ?? [])],
  };
  const enemies = (Object.keys(fight.enemies) as Kind[]).flatMap((kind) => fight.enemies[kind]!.map((at, i) => foe(kind, hex(...at), `${kind} ${i + 1}`)));
  const obstacles = [...fight.rocks.map((at) => ({ ...ROCK, pos: hex(...at) })), ...fight.kegs.map((at) => ({ ...KEG, pos: hex(...at) })), ...(fight.cracked ?? []).map((at) => ({ ...CRACKED, pos: hex(...at) }))];
  const own = enemies.map((e) => e.pos);
  for (const r of foes) {
    const at = r.add && freeTile(you.pos, [you.pos, ...enemies.map((e) => e.pos), ...obstacles.map((o) => o.pos)], own, r.near ?? 3);
    if (at) enemies.push(foe(r.add as Kind, at, addedId(r.add!)));
  }
  return createBattle(BOARD, [you, ...(foes.length ? enemies.map((e) => hardened(e, foes)) : enemies)], obstacles);
}
