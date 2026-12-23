// The Avalanche line: enemies that stick together and roll.

import { type Direction, hexEquals } from '../hex.ts';
import { onBoard, step, turned } from './board.ts';
import { type Chain, crash, flyOn, push } from './push.ts';
import { type Foe, type State, foeAt, has, hurtFoe, isHeavy, rockAt } from './state.ts';

/** Rolls `ball` in direction `d`. It moves as one: whatever stops one of them stops them all. */
export function roll(s: State, c: Chain, ball: Foe[], d: Direction, distance: number): void {
  let left = distance;
  let turns = 0;
  /** Someone joined since the last turn. */
  let picked = false;
  /** Avalanche III: coming back, it goes on to the next wall. */
  let endless = false;
  const paths = new Map(ball.map((f) => [f, [f.pos]]));
  const flush = () => {
    for (const [f, path] of paths) {
      if (path.length > 1) s.log.push({ t: 'move', id: f.id, path });
      paths.set(f, [f.pos]);
    }
  };
  for (let guard = 0; guard < 200 && (left > 0 || endless) && ball.length; guard++) {
    const inBall = new Set(ball);
    const walled: Foe[] = [];
    const met: { mine: Foe; other: Foe }[] = [];
    for (const f of ball) {
      const next = step(f.pos, d);
      if (!onBoard(next) || rockAt(s, next) || hexEquals(next, s.hero.pos)) walled.push(f);
      else {
        const other = foeAt(s, next);
        if (other && !inBall.has(other) && !met.some((m) => m.other === other)) met.push({ mine: f, other });
      }
    }
    const joins = met.filter(({ other }) => !isHeavy(other) && (has(s, 'snowball') || ball.length === 1));
    if (joins.length) {
      for (const { other } of has(s, 'snowball') ? joins : joins.slice(0, 1)) {
        flush();
        ball.push(other);
        paths.set(other, [other.pos]);
        other.pushedTurn = s.turn;
        picked = true;
        // A ball of two or more goes 1 further for each one in it.
        if (has(s, 'gatheringSpeed')) left += ball.length === 2 ? 2 : 1;
      }
      continue;
    }
    if (met.length) {
      flush();
      for (const { mine, other } of met) {
        if (mine.hp <= 0 || other.hp <= 0) continue;
        crash(s, c, mine, other);
        if (other.hp > 0 && !isHeavy(other)) push(s, c, other, d, flyOn(s, left));
      }
      break;
    }
    if (walled.length) {
      flush();
      if (has(s, 'avalanche2') && (turns === 0 || (picked && has(s, 'avalanche3')))) {
        endless = turns > 0 || (picked && has(s, 'avalanche3'));
        turns++;
        picked = false;
        d = turned(d, 3);
        continue;
      }
      for (const f of walled) if (f.hp > 0 && !hexEquals(step(f.pos, d), s.hero.pos)) crash(s, c, f, null, !onBoard(step(f.pos, d)));
      break;
    }
    for (const f of ball) {
      f.pos = step(f.pos, d);
      paths.get(f)!.push(f.pos);
    }
    left--;
    if (has(s, 'steamroll')) steamroll(s, ball);
    ball = ball.filter((f) => f.hp > 0);
  }
  flush();
  const size = paths.size;
  const living = [...paths.keys()].filter((f) => f.hp > 0);
  if (has(s, 'avalanche')) for (const f of living) hurtFoe(s, f, (5 + (has(s, 'hardPacked') ? 4 : 0)) * size);
  if (has(s, 'wetSnow')) for (const f of living) f.slow = 0.5;
  s.ball = has(s, 'landslide') ? { ids: living.filter((f) => f.hp > 0).map((f) => f.id), turn: s.turn } : null;
}

/** Rolling over a knife sets it off on the whole ball; it stays in the one that found it. */
function steamroll(s: State, ball: Foe[]): void {
  for (const f of ball) {
    const i = s.knives.findIndex((k) => k.at && hexEquals(k.at, f.pos));
    if (i < 0) continue;
    s.knives[i] = { in: f.id };
    for (const x of ball) hurtFoe(s, x, 8);
    // A kill drops its knives where it died.
    if (f.hp <= 0) s.knives[i] = { at: f.pos };
  }
}
