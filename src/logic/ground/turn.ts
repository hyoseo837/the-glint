// A whole fight: setting it up, what can be done now, and doing it.

import { type Hex, hexDistance, hexEquals, hexNeighbors } from '../hex.ts';
import { createRng, shuffled, randInt } from '../random.ts';
import { FOES } from '../../content/ground/foes.ts';
import type { GroundFight } from '../../content/ground/fights.ts';
import { TILES, flood, pathTo } from './board.ts';
import { enemyTurn, show } from './enemies.ts';
import { chain } from './push.ts';
import { type SkillUse, SLOTS, skillIn } from './skills.ts';
import { type State, foeById, hurtFoe, isFree } from './state.ts';

export type Action = { k: 'walk'; to: Hex } | { k: 'attack'; foe: number } | SkillUse | { k: 'end' };

export const MOBILITY = 3;
export const BASIC = 14;
const START: Hex = { q: 4, r: 6 };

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
      return { id: i + 1, kind, pos: foeTiles[i]!, hp, maxHp: hp, facing: 3, beat: 0, intent: { t: 'none' }, vulnerable: false, weak: false, slow: null, pushedTurn: -9 };
    }),
    stones: [],
    wait: {},
    used: {},
    over: null,
    log: [],
  };
  // Only what can already reach shows anything.
  for (const f of s.foes) if (f.kind === 'sling' && hexDistance(f.pos, START) <= 7) show(s, f);
  return s;
}

/** Where the hero can walk to now, and how. */
export const walks = (s: State) => flood([s.hero.pos], (t) => isFree(s, t), MOBILITY);
export const walkPath = (s: State, to: Hex): Hex[] => pathTo(walks(s), to);

/** Why a slot can't be used now, or null. */
export function blocked(s: State, slot: (typeof SLOTS)[number]): string | null {
  const skill = skillIn(s, slot);
  if (!skill) return 'not learnt';
  if ((s.wait[slot] ?? 0) > 0) return `ready in ${s.wait[slot]}`;
  if (s.used[slot]) return 'used';
  return skill.options(s).length ? null : 'no target';
}

/** Everything that can be done now. Ending the turn always can, until the fight is over. */
export function legal(s: State): Action[] {
  if (s.over) return [];
  const out: Action[] = [{ k: 'end' }];
  for (const { tile, steps } of walks(s).values()) if (steps > 0) out.push({ k: 'walk', to: tile });
  for (const f of s.foes) if (hexNeighbors(s.hero.pos).some((h) => hexEquals(h, f.pos))) out.push({ k: 'attack', foe: f.id });
  for (const slot of SLOTS) if (!blocked(s, slot)) out.push(...skillIn(s, slot)!.options(s));
  return out;
}

/** Whether the turn goes on after it. */
export const isSwift = (s: State, a: Action) => a.k === 'skill' && skillIn(s, a.slot)!.swift;

function finish(s: State): void {
  if (s.hero.hp <= 0) s.over = 'lost';
  else if (s.foes.length === 0) s.over = 'won';
}

function endTurn(s: State): void {
  enemyTurn(s);
  finish(s);
  s.turn++;
  s.hero.block = 0;
  for (const slot of Object.keys(s.wait)) s.wait[slot] = Math.max(0, s.wait[slot]! - 1);
  s.used = {};
}

/** The state after `a`; `log` says what happened on the way. `a` must be legal. */
export function act(before: State, a: Action): State {
  const s: State = structuredClone({ ...before, log: [] as State['log'] });
  if (a.k === 'walk') {
    const path = walkPath(s, a.to);
    s.log.push({ t: 'move', id: 0, path: [s.hero.pos, ...path] });
    s.hero.pos = a.to;
  } else if (a.k === 'attack') {
    hurtFoe(s, foeById(s, a.foe)!, BASIC, s.hero.pos);
  } else if (a.k === 'skill') {
    const skill = skillIn(s, a.slot)!;
    if (skill.wait) s.wait[a.slot] = skill.wait;
    if (skill.swift) s.used[a.slot] = true;
    skill.run(s, a, chain());
  }
  finish(s);
  if (!s.over && !isSwift(before, a)) endTurn(s);
  return s;
}

/**
 * What `a` would do: the state after it, and the HP the hero would lose this turn
 * (for an action that doesn't end the turn: if the turn ended right after it).
 */
export function preview(s: State, a: Action): { after: State; lost: number } {
  const after = act(s, a);
  const end = isSwift(s, a) && !after.over ? act(after, { k: 'end' }) : after;
  return { after, lost: s.hero.hp - end.hero.hp };
}

