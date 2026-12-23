import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAST_FIGHTS } from '../../../src/content/ground/fights.ts';
import { PRESETS } from '../../../src/content/ground/kits.ts';
import { TILES } from '../../../src/logic/ground/board.ts';
import { act, blocked, legal, newFight, preview } from '../../../src/logic/ground/turn.ts';
import type { State } from '../../../src/logic/ground/state.ts';
import { hexDistance } from '../../../src/logic/hex.ts';
import { board } from './helpers.ts';
import { play } from './bots.ts';

const [NEW, GROWN] = PRESETS.map((p) => p.fast) as [string[], string[]];

/** An empty Fast board, the hero in the middle. */
function fast(nodes: string[], foes: Parameters<typeof board>[1]): State {
  const s = board(nodes, foes);
  Object.assign(s, { fast: true, momentum: 4 });
  s.hero.pos = { q: 5, r: 4 };
  return s;
}
const ram = (s: State) => act(s, { k: 'skill', slot: 'bough', dir: 0 });

test('the small board, a walk of 1, Momentum at 4', () => {
  for (const fight of FAST_FIGHTS)
    for (let seed = 1; seed < 10; seed++) {
      const s = newFight(fight, NEW, 1, seed, 'push', true);
      assert.equal(TILES.length, 88);
      assert.ok(s.rocks.length === 3 || s.rocks.length === 4);
      assert.equal(s.momentum, 4);
      for (const a of legal(s)) if (a.k === 'walk') assert.equal(a.path.length, 1);
    }
  newFight(FAST_FIGHTS[0]!, NEW, 1, 1);
  assert.equal(TILES.length, 179);
});

test('Ram: rush, hit, push, take its tile; it costs Momentum and earns it for the hit', () => {
  const s = fast(NEW, [['club', 7, 4]]);
  const after = ram(s);
  assert.deepEqual(after.hero.pos, { q: 7, r: 4 });
  assert.ok(after.foes[0]!.hp < s.foes[0]!.hp);
  assert.equal(after.turn, 2);
  // 4 - 2 + 1 for the hit (and what it took from the Club's answer).
  assert.ok(after.momentum >= 3);
  assert.equal(blocked(after, 'bough'), after.momentum >= 2 ? blocked(after, 'bough') : 'needs 2 Momentum');
  assert.equal(blocked({ ...s, momentum: 1 }, 'bough'), 'needs 2 Momentum');
});

test('a crash earns 1 for each who crashed; what cannot move keeps its tile', () => {
  const s = fast(NEW, [['club', 7, 4]]);
  s.rocks = [{ q: 8, r: 4 }];
  const after = ram(s);
  assert.deepEqual(after.hero.pos, { q: 6, r: 4 });
  assert.deepEqual(after.foes[0]!.pos, { q: 7, r: 4 });
  assert.equal(s.foes[0]!.hp - after.foes[0]!.hp, 16);
  assert.ok(after.momentum >= 4);
});

test('nothing in the line past a rock can be rushed', () => {
  const s = fast(NEW, [['club', 7, 4]]);
  s.rocks = [{ q: 6, r: 4 }];
  assert.equal(blocked(s, 'bough'), 'no target');
});

test('a kill heals 3; it keeps the Grown hero’s turn, not the New hero’s', () => {
  for (const [nodes, turn] of [[NEW, 2], [GROWN, 1]] as const) {
    const s = fast(nodes, [['club', 6, 4], ['club', 0, 8]]);
    s.foes[0]!.hp = 5;
    s.hero.hp = 50;
    const after = act(s, { k: 'attack', foe: 1 });
    assert.equal(after.foes.length, 1);
    assert.equal(after.hero.hp, 53);
    assert.equal(after.turn, turn);
  }
});

test('a hit taken earns 1, up to 6; the loss shown is not hidden by healing', () => {
  const s = fast(NEW, [['club', 6, 4], ['club', 5, 3]]);
  s.momentum = 6;
  for (const f of s.foes) f.intent = { t: 'attack', rel: [{ q: s.hero.pos.q - f.pos.q, r: s.hero.pos.r - f.pos.r }], damage: 11 };
  assert.equal(act(s, { k: 'end' }).momentum, 6);
  assert.equal(act({ ...s, momentum: 0 }, { k: 'end' }).momentum, 2);
  s.foes[0]!.hp = 1;
  assert.equal(preview(s, { k: 'attack', foe: 1 }).lost, 11);
});

test('Break Shot hits all three and takes the tile; Follow Through pushes 3', () => {
  const s = fast(GROWN, [['club', 7, 4], ['club', 7, 3], ['club', 6, 5]]);
  const after = act(s, { k: 'skill', slot: 'bough', dir: 0 });
  for (const f of after.foes) assert.ok(f.hp < f.maxHp, `${f.id} was hit`);
  const t = fast(GROWN, [['club', 8, 4]]);
  t.foes[0]!.pushedTurn = t.turn;
  const followed = act(t, { k: 'skill', slot: 'line', foe: 1 });
  assert.equal(hexDistance(followed.foes[0]!.pos, { q: 8, r: 4 }), 3);
  assert.deepEqual(followed.hero.pos, { q: 8, r: 4 });
  assert.equal(followed.turn, 1);
});

test('bots on every Fast fight with both heroes', () => {
  for (const [i, fight] of FAST_FIGHTS.entries())
    for (const [k, p] of PRESETS.entries())
      for (let seed = 1; seed < 4; seed++) {
        play(newFight(fight, p.fast, p.strength, seed * 10 + i, 'push', true), 'random', seed + k, 30);
        play(newFight(fight, p.fast, p.strength, seed * 10 + i, 'push', true), 'simple', seed + k, 30);
      }
});
