import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TILES, reflect, step } from '../../../src/logic/ground/board.ts';
import { attackTiles, show } from '../../../src/logic/ground/enemies.ts';
import { chain, push } from '../../../src/logic/ground/push.ts';
import type { Foe, State } from '../../../src/logic/ground/state.ts';
import { act, legal, newFight, preview } from '../../../src/logic/ground/turn.ts';
import { GROUND_FIGHTS } from '../../../src/content/ground/fights.ts';
import { FOES, type FoeKind } from '../../../src/content/ground/foes.ts';
import { hexEquals } from '../../../src/logic/hex.ts';
import { play } from './bots.ts';

/** An empty board with the hero in the middle and these enemies. */
function board(nodes: string[], foes: [FoeKind, number, number][]): State {
  const s = newFight(GROUND_FIGHTS[0]!, nodes, 1, 1);
  s.rocks = [];
  s.stones = [];
  s.hero.pos = { q: 8, r: 6 };
  s.foes = foes.map(([kind, q, r], i): Foe => ({ id: i + 1, kind, pos: { q, r }, hp: FOES[kind].hp, maxHp: FOES[kind].hp, facing: 3, beat: 0, intent: { t: 'none' }, vulnerable: false, weak: false, slow: null, pushedTurn: -9 }));
  return s;
}

test('the board has 179 tiles', () => assert.equal(TILES.length, 179));

test('a wall sends a flyer off at the mirrored angle', () => {
  // Up and to the right into the top wall comes off down and to the right.
  assert.equal(reflect({ q: 9, r: -1 }, 1), 5);
});

test('crashing into the edge or another enemy hurts whoever is in it', () => {
  const s = board([], [['club', 14, 6], ['club', 16, 6]]);
  const [a, b] = [s.foes[0]!, s.foes[1]!];
  push(s, chain(), a, 0, 5);
  assert.ok(a.hp < a.maxHp && b.hp < b.maxHp);
  assert.deepEqual([a.pos.q, b.pos.q], [15, 16]);
  push(s, chain(), b, 0, 3);
  assert.equal(b.pos.q, 16);
});

test('Billiards II sends the struck one on with what was left', () => {
  const s = board(['billiards2'], [['club', 9, 6], ['club', 11, 6]]);
  const b = s.foes[1]!;
  push(s, chain(), s.foes[0]!, 0, 5);
  assert.equal(b.pos.q, 15);
});

test('Break Shot bounces off the edge and goes on', () => {
  const s = board(['breakShot'], [['club', 15, 6]]);
  const f = s.foes[0]!;
  push(s, chain(), f, 0, 4, true);
  assert.ok(f.pos.q !== 16 && f.hp < f.maxHp);
});

test('Follow Through ends on the tile the enemy left', () => {
  const s = board(['cueBall'], [['club', 12, 6]]);
  s.foes[0]!.pushedTurn = s.turn;
  const after = act(s, { k: 'skill', slot: 'line', foe: 1, dir: 3 });
  // Pushed back through where the hero stood.
  assert.deepEqual(after.hero.pos, { q: 12, r: 6 });
  assert.equal(after.foes[0]!.pos.q, 8);
  assert.equal(after.turn, s.turn, 'Swift');
});

test('an attack moves with its owner; a thrown stone stays', () => {
  const s = board(['shove'], [['club', 9, 6], ['sling', 8, 3]]);
  for (const f of s.foes) show(s, f);
  const [club, stones] = [s.foes[0]!, structuredClone(s.stones)];
  const before = attackTiles(club);
  push(s, chain(), club, 0, 2);
  assert.deepEqual(attackTiles(club), before.map((t) => step(t, 0, 2)));
  assert.deepEqual(s.stones, stones);
});

test('an enemy attacks, then takes its breath', () => {
  let s = board([], [['club', 9, 6]]);
  const seen: string[] = [];
  for (let i = 0; i < 6; i++) {
    show(s, s.foes[0]!);
    seen.push(s.foes[0]!.intent.t);
  }
  assert.deepEqual(seen, ['attack', 'attack', 'breath', 'attack', 'attack', 'breath']);
});

test('the pot lid stops attacks from the front, but not crashes or its breath', () => {
  const s = board([], [['potLid', 9, 6]]);
  const lid = s.foes[0]!;
  assert.equal(act(s, { k: 'attack', foe: 1 }).foes[0]!.hp, lid.maxHp);
  lid.intent = { t: 'breath' };
  assert.ok(act(s, { k: 'attack', foe: 1 }).foes[0]!.hp < lid.maxHp);
  push(s, chain(), lid, 0, 20);
  assert.ok(lid.hp < lid.maxHp);
});

test('walking goes round things and no further than Mobility', () => {
  const s = board([], [['club', 9, 6]]);
  for (const a of legal(s)) if (a.k === 'walk') assert.ok(!hexEquals(a.to, { q: 9, r: 6 }) && Math.abs(a.to.q - 8) <= 3);
});

test('bots finish every fight, previews come true', () => {
  const kits = [['shove'], ['breakShot', 'cueBall', 'billiards2']];
  for (const fight of GROUND_FIGHTS)
    for (const nodes of kits)
      for (let seed = 1; seed <= 3; seed++) {
        const s = newFight(fight, nodes, 1, seed);
        play(s, 'random', seed, 30);
        play(s, 'simple', seed, 15);
        assert.ok(preview(s, { k: 'end' }).lost >= 0);
      }
});
