// Bots for the ground's tests: one picks at random, one takes what looks best for one turn.

import { createRng, pick } from '../../../src/logic/random.ts';
import { type Action, act, legal, preview } from '../../../src/logic/ground/turn.ts';
import type { State } from '../../../src/logic/ground/state.ts';
import assert from 'node:assert/strict';
import { hexDistance } from '../../../src/logic/hex.ts';

export type Bot = 'random' | 'simple';

// Nearness counts a little, or it would never cross the board to anyone.
const worth = (s: State, lost: number) => s.foes.reduce((sum, f) => sum + f.hp + 10, 0) + lost * 2 + (s.foes.length ? Math.min(...s.foes.map((f) => hexDistance(f.pos, s.hero.pos))) : 0);

/** Plays to the end (or `turns`), checking on the way that previews come true and nothing gets stuck. */
export function play(start: State, bot: Bot, seed: number, turns = 60): { s: State; actions: number } {
  const rng = createRng(seed);
  let s = start;
  let actions = 0;
  let inTurn = 0;
  while (!s.over && s.turn <= turns) {
    const options = legal(s);
    assert.ok(options.length > 0, 'a turn with no legal move');
    let chosen: Action;
    if (bot === 'random') {
      // Mostly do something: ending or walking would otherwise drown the skills out.
      const skills = options.filter((a) => a.k === 'skill' || a.k === 'attack');
      chosen = skills.length && rng() < 0.7 ? pick(rng, skills) : pick(rng, options);
    } else {
      let best = Infinity;
      chosen = options[0]!;
      for (const a of options) {
        const p = preview(s, a);
        const score = worth(p.after, p.lost) + rng() * 4;
        if (score < best) [best, chosen] = [score, a];
      }
    }
    const shown = preview(s, chosen);
    const next = act(s, chosen);
    assert.deepEqual(next, shown.after, 'the preview came true');
    inTurn = next.turn === s.turn ? inTurn + 1 : 0;
    assert.ok(inTurn < 40, 'an endless turn');
    check(next);
    s = next;
    actions++;
  }
  return { s, actions };
}

/** Nobody shares a tile or stands in a rock or off the board. */
function check(s: State): void {
  const taken = new Set(s.rocks.map((r) => `${r.q},${r.r}`));
  for (const who of [s.hero, ...s.foes]) {
    const at = `${who.pos.q},${who.pos.r}`;
    assert.ok(!taken.has(at), `two things on ${at}`);
    taken.add(at);
    assert.ok(who.pos.q >= 0 && who.pos.q <= 16 && who.pos.r >= 0 && who.pos.r <= 12 && who.pos.q + who.pos.r >= 6 && who.pos.q + who.pos.r <= 22, `off the board: ${at}`);
  }
}
