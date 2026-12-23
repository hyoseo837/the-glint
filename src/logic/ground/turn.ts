// A whole fight: setting it up, what can be done now, and doing it.

import { type Hex, hexDistance, hexEquals, hexNeighbors } from '../hex.ts';
import { createRng, shuffled, randInt } from '../random.ts';
import { FOES } from '../../content/ground/foes.ts';
import type { GroundFight } from '../../content/ground/fights.ts';
import { TILES, flood, onBoard, useBoard } from './board.ts';
import { enemyTurn, show } from './enemies.ts';
import { type Chain, chain } from './push.ts';
import { type SkillUse, type Slot, SLOTS, skillIn } from './skills.ts';
import { type Foe, type State, type Walked, MAX_MOMENTUM, anyHidden, gainMomentum, foeAt, foeById, has, isHidden, knivesIn, rockAt } from './state.ts';
import { settleBet } from './bet.ts';
import { gather, maxKnives, nearest, pulled, weaponHit } from './knives.ts';
import { comeBack } from './moon.ts';
import { cutThread } from './needle.ts';
import { MOBILITY, isStraight, through, walk, walkOptions } from './walk.ts';

export type Action = { k: 'walk'; path: Hex[] } | { k: 'attack'; foe?: number; at?: Hex } | SkillUse | { k: 'bet' } | { k: 'end' };

export const BASIC = 14;
const START: Hex = { q: 4, r: 6 };
const FAST_START: Hex = { q: 2, r: 4 };
const STOOD: Walked = { walked: false, straight: false, full: false };

export function newFight(fight: GroundFight, nodes: string[], strength: number, seed: number, main = 'push', fast = false): State {
  useBoard(fast);
  // A fight with its own HP keeps its own numbers at any strength.
  if (fight.hp) strength = 1;
  const start = fast ? FAST_START : START;
  const rng = createRng(seed);
  const spots = shuffled(rng, TILES);
  const foeTiles = spots.filter((t) => hexDistance(t, start) >= (fast ? 4 : 6) && hexDistance(t, start) <= 9).slice(0, fight.foes.length);
  const open = (t: Hex) => hexDistance(t, start) > 1 && !foeTiles.some((f) => hexEquals(f, t));
  let rocks: Hex[] = [];
  const count = fast ? 3 + randInt(rng, 2) : 4 + randInt(rng, 3);
  for (const t of shuffled(rng, TILES).filter(open)) {
    if (rocks.length === count) break;
    // Never wall anything in: every other tile stays reachable from the start.
    const tried = [...rocks, t];
    if (flood([start], (h) => !tried.some((r) => hexEquals(r, h))).size === TILES.length - tried.length) rocks = tried;
  }
  const s: State = {
    turn: 1,
    fast,
    momentum: 4,
    strength,
    rocks,
    hero: { main, pos: start, hp: 100, maxHp: 100, block: 0, nodes },
    foes: fight.foes.map((kind, i) => {
      const hp = Math.round((fight.hp ?? FOES[kind].hp) * strength);
      return { id: i + 1, kind, pos: foeTiles[i]!, hp, maxHp: hp, facing: 3, beat: 0, intent: { t: 'none' }, vulnerable: false, weak: false, slow: null, pushedTurn: -9, rammed: false, dazed: false };
    }),
    stones: [],
    now: { ...STOOD },
    last: { ...STOOD },
    extra: null,
    ball: null,
    wait: {},
    used: {},
    knives: [],
    coins: [],
    gold: 100,
    moon: null,
    streak: 0,
    taffy: [],
    iron: [],
    rings: [],
    club: null,
    bet: null,
    bandClock: 0,
    over: null,
    log: [],
  };
  // Bulgasari's seven pieces of iron.
  if (fight.foes.includes('bulgasari')) s.iron = shuffled(rng, TILES).filter((t) => hexDistance(t, start) > 1 && !rockAt(s, t) && !foeAt(s, t)).slice(0, 7);
  // Only what can already reach shows anything.
  for (const f of s.foes) if ((f.kind === 'sling' && hexDistance(f.pos, start) <= 7) || f.kind === 'drummer') show(s, f);
  // Prepared: a knife already in the nearest one.
  if (has(s, 'prepared') && maxKnives(s) > 0) s.knives.push({ in: nearest(s, start)!.id });
  return s;
}

/** How far the hero may walk now; 0: not at all. */
const reach = (s: State) => (s.extra ? (s.extra.walk ?? 0) : s.fast ? 1 : MOBILITY);

/** Why a slot can't be used now, or null. */
export function blocked(s: State, slot: Slot): string | null {
  useBoard(s.fast);
  const skill = skillIn(s, slot);
  if (!skill) return 'not learnt';
  if (s.fast && s.momentum < (skill.cost ?? 0)) return `needs ${skill.cost} Momentum`;
  // After the turn's own action only Swift skills are left.
  if (s.extra && !skill.swift) return 'used your turn';
  if (slot !== 'extra' && (s.wait[slot] ?? 0) > 0) return `ready in ${s.wait[slot]}`;
  if ((s.used[slot] ?? 0) >= (skill.perTurn?.(s) ?? 1)) return 'used';
  return skill.options(s).length ? null : 'no target';
}

/** The walk as made on a copy, if it can be made. */
function walked(s: State, path: Hex[]): State | null {
  const copy = structuredClone(s);
  return walk(copy, chain(), path, reach(s)) ? copy : null;
}

/** Everything that can be done now. Ending the turn always can, until the fight is over. */
export function legal(s: State): Action[] {
  useBoard(s.fast);
  if (s.over) return [];
  const out: Action[] = [{ k: 'end' }];
  // Walking through shoves things about, so each such way is tried out.
  if (reach(s) > 0) for (const path of walkOptions(s, reach(s))) if (!through(s) || walked(s, path)) out.push({ k: 'walk', path });
  if (!s.extra || s.extra.attack)
    for (const h of hexNeighbors(s.hero.pos)) {
      const f = foeAt(s, h);
      // Against someone unseen you can swing at bare floor.
      if (f && !isHidden(s, f)) out.push({ k: 'attack', foe: f.id });
      else if (anyHidden(s) && onBoard(h) && !rockAt(s, h)) out.push({ k: 'attack', at: h });
    }
  if (s.bet && !s.bet.taken) out.push({ k: 'bet' });
  for (const slot of SLOTS) if (!blocked(s, slot)) out.push(...skillIn(s, slot)!.options(s));
  return out;
}

/** Whether this is a way of walking the hero could take (the screen lets you draw your own). */
export const canWalk = (s: State, path: Hex[]) => {
  useBoard(s.fast);
  return !s.over && reach(s) > 0 && walked(s, path) !== null;
};

/** Whether the turn surely goes on after it. */
export const isSwift = (s: State, a: Action) => a.k === 'bet' || (a.k === 'skill' && skillIn(s, a.slot)!.swift);

function finish(s: State): void {
  if (s.hero.hp <= 0) s.over = 'lost';
  else if (s.foes.length === 0) s.over = 'won';
}

function endTurn(s: State): void {
  // Recall, the blade's way back and unhit coins all come before the enemies.
  if (has(s, 'recall') && !s.now.attacked) {
    s.knives = s.knives.filter((k) => !k.at);
  }
  if (s.moon && s.moon.turn < s.turn) comeBack(s);
  if (has(s, 'tip'))
    for (const c of s.coins) {
      s.gold += c.gold;
      c.gold = 0;
    }
  // Shadow Needle: a kill on the turn you blinked brings Blink back sooner.
  if (has(s, 'needle') && s.now.blinked && s.now.killed && (s.wait['line'] ?? 0) > 0) s.wait['line']!--;
  finish(s);
  if (s.over) return;
  const hp = s.hero.hp;
  // A bet about where you stand or how you hit is settled before they move.
  if (s.bet && s.bet.kind !== 'unhit') settleBet(s, false);
  finish(s);
  if (s.over) return;
  enemyTurn(s);
  if (s.bet?.kind === 'unhit') settleBet(s, s.hero.hp < hp);
  finish(s);
  if (s.over) return;
  if (s.ball && s.ball.turn < s.turn) s.ball = null;
  s.turn++;
  s.hero.block = 0;
  for (const slot of Object.keys(s.wait)) s.wait[slot] = Math.max(0, s.wait[slot]! - 1);
  s.used = {};
  s.extra = null;
  s.last = s.now;
  s.now = { ...STOOD };
}

/** Planted: crashes deal more after a turn without walking. */
const chainFor = (s: State) => chain(has(s, 'planted') && s.turn > 1 && !s.last.walked ? 6 : 0);

/** What a walk brings the builds that walk. */
function walkOn(s: State, path: Hex[]): void {
  const from = s.hero.pos;
  const alive = s.foes.length;
  cutThread(s, from);
  const { hits } = walk(s, chainFor(s), path, reach(s))!;
  Object.assign(s.now, { walked: true, straight: isStraight(s, from, path), full: path.length >= MOBILITY });
  const extra: NonNullable<State['extra']> = {};
  if (hits >= 3 && has(s, 'siege')) {
    s.hero.block += 10;
    s.log.push({ t: 'text', at: s.hero.pos, text: '+10 Block' });
  }
  if (hits >= 3 && has(s, 'siege2')) extra.attack = true;
  if (s.foes.length < alive && has(s, 'siege3')) extra.walk = MOBILITY;
  s.extra = extra.attack || extra.walk ? extra : null;
}

/** The state after `a`; `log` says what happened on the way. `a` must be legal. */
export function act(before: State, a: Action): State {
  useBoard(before.fast);
  const c = chainFor(before);
  const s: State = structuredClone({ ...before, log: [] as State['log'] });
  let ends = !isSwift(before, a);
  if (a.k === 'walk') {
    walkOn(s, a.path);
    ends = !s.extra;
  } else if (a.k === 'attack') {
    s.extra = null;
    const f = a.foe === undefined ? foeAt(s, a.at!) : foeById(s, a.foe);
    if (f) basic(s, c, f);
    else s.log.push({ t: 'text', at: a.at!, text: 'nothing' });
  } else if (a.k === 'bet') {
    s.bet!.taken = true;
  } else if (a.k === 'skill') {
    const skill = skillIn(s, a.slot)!;
    const wait = typeof skill.wait === 'number' ? skill.wait : skill.wait(s);
    if (wait) s.wait[a.slot] = wait;
    if (skill.swift) s.used[a.slot] = (s.used[a.slot] ?? 0) + 1;
    s.now.attacked ||= a.slot === 'bough' || a.slot === 'second';
    s.momentum -= before.fast ? (skill.cost ?? 0) : 0;
    skill.run(s, a, c);
    // Follow the Dust: a free step is left.
    if (!skill.swift) ends = !s.extra;
  }
  gather(s);
  if (s.fast) {
    gainMomentum(s, Math.min(MAX_MOMENTUM, c.hit.size + c.crashed.size));
    const kills = before.foes.length - s.foes.length;
    const healed = s.hero.hp > 0 ? Math.min(3 * kills, s.hero.maxHp - s.hero.hp) : 0;
    s.hero.hp += healed;
    if (healed) s.log.push({ t: 'text', at: s.hero.pos, text: `+${healed} HP` });
    // Chain: a kill keeps the turn.
    if (kills > 0 && has(s, 'fastChain')) ends = false;
  }
  finish(s);
  if (!s.over && ends) endTurn(s);
  return s;
}

/** The basic attack. It yanks a knife back out of whoever has one in it. */
function basic(s: State, c: Chain, f: Foe): void {
  const at = s.knives.findIndex((k) => k.in === f.id);
  const amount = BASIC + (has(s, 'twist') ? 2 * knivesIn(s, f) : 0);
  if (at >= 0) {
    s.knives.splice(at, 1);
    pulled(s, f);
  }
  const hp = f.hp;
  weaponHit(s, f, amount, s.hero.pos);
  if (f.hp < hp) c.hit.add(f.id);
}

/**
 * What `a` would do: the state after it, and the HP the hero would lose this turn
 * (if the turn goes on after it: if it ended right there).
 */
export function preview(s: State, a: Action): { after: State; lost: number } {
  const after = act(s, a);
  const end = after.turn === s.turn && !after.over ? act(after, { k: 'end' }) : null;
  // Counted from the blows, so a kill's healing doesn't hide them.
  const lost = [...after.log, ...(end?.log ?? [])].reduce((n, e) => n + (e.t === 'hurt' && e.id === 0 ? e.amount : 0), 0);
  return { after, lost };
}
