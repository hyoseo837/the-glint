import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseAction } from '../../src/logic/ai.ts';
import { type ActionDef, type Obstacle, canStep, createBattle, getUnit, hitTiles, startAction, tick } from '../../src/logic/battle.ts';
import { type Hex, hexBoard, hexDistance } from '../../src/logic/hex.ts';
import { walkDistances } from '../../src/logic/path.ts';

// Regular board: q, r in 0..6 with 3 <= q + r <= 9; (3, 3) is the center.
const board = hexBoard(4, 4, 4);
const rock = (pos: Hex): Obstacle => ({ pos, kind: 'rock', blocksMovement: true, blocksProjectiles: true });
const pond = (pos: Hex): Obstacle => ({ pos, kind: 'pond', blocksMovement: true, blocksProjectiles: false });
const step: ActionDef = { id: 'step', windup: 0, active: 1, recovery: 0, effect: { type: 'move' } };
const line = (projectile: boolean): ActionDef => ({
  id: 'line',
  windup: 0,
  active: 1,
  recovery: 0,
  effect: { type: 'hit', powerPercent: 10, pattern: [{ q: 1, r: 0 }, { q: 2, r: 0 }, { q: 3, r: 0 }], projectile },
});

test('obstacles must be on the board, one per tile, and units cannot start on blocking ones', () => {
  const hero = { id: 'hero', team: 'player' as const, pos: { q: 3, r: 3 }, hp: 1 };
  assert.throws(() => createBattle(board, [hero], [rock({ q: 9, r: 9 })]), /outside/);
  assert.throws(() => createBattle(board, [hero], [rock({ q: 1, r: 3 }), pond({ q: 1, r: 3 })]), /Two obstacles/);
  assert.throws(() => createBattle(board, [hero], [rock({ q: 3, r: 3 })]), /occupied/);
});

test('rocks and ponds block steps', () => {
  const b = createBattle(board, [{ id: 'hero', team: 'player', pos: { q: 3, r: 3 }, hp: 1 }], [
    rock({ q: 4, r: 3 }),
    pond({ q: 2, r: 3 }),
  ]);
  assert.equal(([0, 1, 2, 3, 4, 5] as const).filter((d) => canStep(b, getUnit(b, 'hero'), d)).length, 4);
  assert.throws(() => startAction(b, 'hero', step, 0), /move target/);
});

test('projectiles stop at rocks but fly over ponds; other hits ignore both', () => {
  const at = { q: 0, r: 3 };
  const withRock = createBattle(board, [], [rock({ q: 2, r: 3 })]);
  assert.deepEqual(hitTiles(withRock, at, line(true), 0), [{ q: 1, r: 3 }]);
  assert.equal(hitTiles(withRock, at, line(false), 0).length, 3); // e.g. a mortar
  const withPond = createBattle(board, [], [pond({ q: 2, r: 3 })]);
  assert.equal(hitTiles(withPond, at, line(true), 0).length, 3);
});

test('knockback stops at a rock', () => {
  const b = createBattle(
    board,
    [
      { id: 'hero', team: 'player', pos: { q: 1, r: 3 }, hp: 10 },
      { id: 'goblin', team: 'enemy', pos: { q: 2, r: 3 }, hp: 10 },
    ],
    [rock({ q: 4, r: 3 })],
  );
  startAction(b, 'hero', { ...step, id: 'shove', effect: { type: 'hit', powerPercent: 10, pattern: [{ q: 1, r: 0 }], knockback: 3 } });
  tick(b);
  assert.deepEqual(getUnit(b, 'goblin').pos, { q: 3, r: 3 });
});

test('walking distances go around obstacles and ignore units', () => {
  const b = createBattle(board, [{ id: 'x', team: 'enemy', pos: { q: 3, r: 2 }, hp: 1 }], [rock({ q: 3, r: 4 })]);
  const dist = walkDistances(b, { q: 3, r: 5 });
  assert.equal(dist.get('3,4'), undefined); // the rock itself
  assert.equal(dist.get('3,3'), 3); // straight line would be 2, but the rock is in the way
  assert.equal(dist.get('3,2'), 4); // a unit's tile still counts
});

test('enemies walk around a rock that a straight-line approach would get stuck on', () => {
  // From (3,2), the only tile closer in straight-line distance to the hero is (3,3): the rock.
  const b = createBattle(
    board,
    [
      { id: 'hero', team: 'player', pos: { q: 3, r: 5 }, hp: 10 },
      { id: 'goblin', team: 'enemy', pos: { q: 3, r: 2 }, hp: 10, skills: [step] },
    ],
    [rock({ q: 3, r: 3 })],
  );
  const goblin = getUnit(b, 'goblin');
  for (let i = 0; i < 6 && hexDistance(goblin.pos, { q: 3, r: 5 }) > 1; i++) {
    const choice = chooseAction(b, goblin);
    assert.ok(choice, `stuck at ${goblin.pos.q},${goblin.pos.r}`);
    startAction(b, 'goblin', choice.action, choice.dir);
    tick(b);
  }
  assert.equal(hexDistance(goblin.pos, { q: 3, r: 5 }), 1);
});
