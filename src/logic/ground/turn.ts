// A whole fight: setting it up, what can be done now, and doing it.

import { type Hex, hexDistance, hexEquals, hexNeighbors } from '../hex.ts';
import { createRng, shuffled, randInt } from '../random.ts';
import { FOES } from '../../content/ground/foes.ts';
import type { GroundFight } from '../../content/ground/fights.ts';
import { TILES, flood } from './board.ts';
import { enemyTurn, show } from './enemies.ts';
import { chain } from './push.ts';
import { type SkillUse, type Slot, SLOTS, skillIn } from './skills.ts';
import { type State, type Walked, foeById, has, hurtFoe } from './state.ts';
import { MOBILITY, isStraight, through, walk, walkOptions } from './walk.ts';

export type Action = { k: 'walk'; path: Hex[] } | { k: 'attack'; foe: number } | SkillUse | { k: 'end' };

export const BASIC = 14;
const START: Hex = { q: 4, r: 6 };
const STOOD: Walked = { walked: false, straight: false, full: false };

export function newFight(fight: GroundFight, nodes: string[], strength: number, seed: number): State {
  const rng = createRng(seed);
  const spots = shuffled(rng, TILES);
  const foeTiles = spots.filter((t) => hexDistance(t, START) >= 6 && hexDistance(t, START) <= 9).slice(0, fight.foes.length);
  const open = (t: Hex) => hexDistance(t, START) > 1 && !foeTiles.some((f) => hexEquals(f, t));
  let rocks: Hex[] = [];
  const count = 4 + randInt(rng, 3);
  for (const t of shuffled(rng, TILES).filter(open)) {
    if (rocks.length === count) break;
    // Never wall anything in: every other tile stays reachable from the start.
    const tried = [...rocks, t];
    if (flood([START], (h) => !tried.some((r) => hexEquals(r, h))).size === TILES.length - tried.length) rocks = tried;
  }
  const s: State = {
    turn: 1,
    strength,
    rocks,
    hero: { pos: START, hp: 100, maxHp: 100, block: 0, nodes },
    foes: fight.foes.map((kind, i) => {
      const hp = Math.round(FOES[kind].hp * strength);
      return { id: i + 1, kind, pos: foeTiles[i]!, hp, maxHp: hp, facing: 3, beat: 0, intent: { t: 'none' }, vulnerable: false, weak: false, slow: null, pushedTurn: -9, rammed: false };
    }),
    stones: [],
    now: { ...STOOD },
    last: { ...STOOD },
    extra: null,
    ball: null,
    wait: {},
    used: {},
    over: null,
    log: [],
  };
  // Only what can already reach shows anything.
  for (const f of s.foes) if (f.kind === 'sling' && hexDistance(f.pos, START) <= 7) show(s, f);
  return s;
}

/** How far the hero may walk now; 0: not at all. */
const reach = (s: State) => (s.extra ? (s.extra.walk ?? 0) : MOBILITY);

/** Why a slot can't be used now, or null. */
export function blocked(s: State, slot: Slot): string | null {
  const skill = skillIn(s, slot);
  if (!skill) return 'not learnt';
  // After the turn's own action only Swift skills are left.
  if (s.extra && !skill.swift) return 'used your turn';
  if (slot !== 'ball' && (s.wait[slot] ?? 0) > 0) return `ready in ${s.wait[slot]}`;
  if (s.used[slot]) return 'used';
  return skill.options(s).length ? null : 'no target';
}

/** The walk as made on a copy, if it can be made. */
function walked(s: State, path: Hex[]): State | null {
  const copy = structuredClone(s);
  return walk(copy, chain(), path, reach(s)) ? copy : null;
}

/** Everything that can be done now. Ending the turn always can, until the fight is over. */
export function legal(s: State): Action[] {
  if (s.over) return [];
  const out: Action[] = [{ k: 'end' }];
  // Walking through shoves things about, so each such way is tried out.
  if (reach(s) > 0) for (const path of walkOptions(s, reach(s))) if (!through(s) || walked(s, path)) out.push({ k: 'walk', path });
  if (!s.extra || s.extra.attack) for (const f of s.foes) if (hexNeighbors(s.hero.pos).some((h) => hexEquals(h, f.pos))) out.push({ k: 'attack', foe: f.id });
  for (const slot of SLOTS) if (!blocked(s, slot)) out.push(...skillIn(s, slot)!.options(s));
  return out;
}

/** Whether this is a way of walking the hero could take (the screen lets you draw your own). */
export const canWalk = (s: State, path: Hex[]) => !s.over && reach(s) > 0 && walked(s, path) !== null;

/** Whether the turn surely goes on after it. */
export const isSwift = (s: State, a: Action) => a.k === 'skill' && skillIn(s, a.slot)!.swift;

function finish(s: State): void {
  if (s.hero.hp <= 0) s.over = 'lost';
  else if (s.foes.length === 0) s.over = 'won';
}

function endTurn(s: State): void {
  enemyTurn(s);
  finish(s);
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
  const { hits } = walk(s, chainFor(s), path, reach(s))!;
  s.now = { walked: true, straight: isStraight(s, from, path), full: path.length >= MOBILITY };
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
  const s: State = structuredClone({ ...before, log: [] as State['log'] });
  let ends = !isSwift(before, a);
  if (a.k === 'walk') {
    walkOn(s, a.path);
    ends = !s.extra;
  } else if (a.k === 'attack') {
    s.extra = null;
    hurtFoe(s, foeById(s, a.foe)!, BASIC, s.hero.pos);
  } else if (a.k === 'skill') {
    const skill = skillIn(s, a.slot)!;
    if (skill.wait) s.wait[a.slot] = skill.wait;
    if (skill.swift) s.used[a.slot] = true;
    skill.run(s, a, chainFor(s));
    // Follow the Dust: a free step is left.
    if (!skill.swift) ends = !s.extra;
  }
  finish(s);
  if (!s.over && ends) endTurn(s);
  return s;
}

/**
 * What `a` would do: the state after it, and the HP the hero would lose this turn
 * (if the turn goes on after it: if it ended right there).
 */
export function preview(s: State, a: Action): { after: State; lost: number } {
  const after = act(s, a);
  const end = after.turn === s.turn && !after.over ? act(after, { k: 'end' }) : after;
  return { after, lost: s.hero.hp - end.hero.hp };
}
