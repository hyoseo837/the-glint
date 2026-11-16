import test from 'node:test';
import assert from 'node:assert/strict';
import { hexBoard } from './hex.ts';
import { createBattle, getUnit, idleUnits, moveTargets, phaseOf, startAction, tick, ticksLeft } from './battle.ts';

const strike = { id: 'strike', windup: 2, active: 1, recovery: 1 };

function duel() {
  return createBattle(hexBoard(4, 4, 4), [
    { id: 'hero', team: 'player', pos: { q: 3, r: 5 } },
    { id: 'goblin', team: 'enemy', pos: { q: 3, r: 1 } },
  ]);
}

test('an action runs windup -> active -> recovery, then the unit is idle', () => {
  const b = duel();
  const hero = getUnit(b, 'hero');
  startAction(b, 'hero', strike);
  const phases = [];
  for (let i = 0; i < 5; i++) {
    phases.push(phaseOf(hero));
    tick(b);
  }
  assert.deepEqual(phases, ['windup', 'windup', 'active', 'recovery', null]);
  assert.equal(b.tick, 5);
});

test('zero-length phases are skipped', () => {
  const b = duel();
  const hero = getUnit(b, 'hero');
  startAction(b, 'hero', { id: 'jab', windup: 0, active: 1, recovery: 0 });
  assert.equal(phaseOf(hero), 'active');
  tick(b);
  assert.equal(phaseOf(hero), null);
});

test('units share one clock; idle units wait', () => {
  const b = duel();
  startAction(b, 'hero', strike);
  startAction(b, 'goblin', { id: 'heavy', windup: 3, active: 1, recovery: 2 });
  tick(b);
  tick(b);
  assert.equal(phaseOf(getUnit(b, 'hero')), 'active');
  assert.equal(phaseOf(getUnit(b, 'goblin')), 'windup');
  assert.equal(ticksLeft(getUnit(b, 'goblin')), 4);
  tick(b);
  tick(b);
  assert.deepEqual(idleUnits(b).map((u) => u.id), ['hero']);
});

test('startAction rejects busy units and invalid timings', () => {
  const b = duel();
  startAction(b, 'hero', strike);
  assert.throws(() => startAction(b, 'hero', strike), /busy/);
  assert.throws(() => startAction(b, 'goblin', { id: 'x', windup: 1, active: 0, recovery: 1 }), /Invalid/);
  assert.throws(() => startAction(b, 'goblin', { id: 'x', windup: 1.5, active: 1, recovery: 1 }), /Invalid/);
});

test('createBattle validates placement', () => {
  assert.throws(() => createBattle(hexBoard(1, 1, 1), [{ id: 'a', team: 'player', pos: { q: 2, r: 0 } }]), /outside/);
  assert.throws(
    () =>
      createBattle(hexBoard(1, 1, 1), [
        { id: 'a', team: 'player', pos: { q: 0, r: 0 } },
        { id: 'b', team: 'enemy', pos: { q: 0, r: 0 } },
      ]),
    /occupied/,
  );
});

const step = { id: 'step', windup: 0, active: 1, recovery: 0, effect: 'move' as const };

test('moveTargets are free adjacent board tiles', () => {
  // hexBoard(4, 4, 4) corner (3, 0): 3 neighbors on the board; put a unit on one.
  const b = createBattle(hexBoard(4, 4, 4), [
    { id: 'hero', team: 'player', pos: { q: 3, r: 0 } },
    { id: 'goblin', team: 'enemy', pos: { q: 4, r: 0 } },
  ]);
  assert.deepEqual(moveTargets(b, 'hero'), [{ q: 2, r: 1 }, { q: 3, r: 1 }]);
});

test('a step with no windup moves at once; with windup it moves when active starts', () => {
  const b = duel();
  const hero = getUnit(b, 'hero');
  startAction(b, 'hero', step, { q: 3, r: 4 });
  assert.deepEqual(hero.pos, { q: 3, r: 4 });
  tick(b);
  assert.equal(phaseOf(hero), null);

  startAction(b, 'hero', { ...step, windup: 1 }, { q: 3, r: 3 });
  assert.deepEqual(hero.pos, { q: 3, r: 4 });
  tick(b);
  assert.deepEqual(hero.pos, { q: 3, r: 3 });
});

test('startAction rejects bad move targets', () => {
  const b = duel();
  assert.throws(() => startAction(b, 'hero', step), /move target/);
  assert.throws(() => startAction(b, 'hero', step, { q: 3, r: 3 }), /move target/); // not adjacent
  assert.throws(() => startAction(b, 'hero', step, { q: 3, r: 7 }), /move target/); // off the board
});

test('two units stepping into the same tile: first in unit order wins, the other stays', () => {
  const b = createBattle(hexBoard(4, 4, 4), [
    { id: 'hero', team: 'player', pos: { q: 3, r: 4 } },
    { id: 'goblin', team: 'enemy', pos: { q: 3, r: 2 } },
  ]);
  const slow = { ...step, windup: 1 };
  startAction(b, 'hero', slow, { q: 3, r: 3 });
  startAction(b, 'goblin', slow, { q: 3, r: 3 });
  tick(b);
  assert.deepEqual(getUnit(b, 'hero').pos, { q: 3, r: 3 });
  assert.deepEqual(getUnit(b, 'goblin').pos, { q: 3, r: 2 });
});
