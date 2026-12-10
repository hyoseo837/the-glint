import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseAction } from '../../src/logic/ai.ts';
import { type ActionDef, type UnitSpec, createBattle, getUnit } from '../../src/logic/battle.ts';
import { HEX_DIRECTIONS, hexAdd, hexBoard, hexDistance, hexNeighbors } from '../../src/logic/hex.ts';

const step: ActionDef = { id: 'step', windup: 0, active: 1, recovery: 0, effect: { type: 'move' } };
const smash: ActionDef = { id: 'smash', windup: 2, active: 1, recovery: 1, effect: { type: 'hit', powerPercent: 30, pattern: [{ q: 1, r: 0 }] } };
const shot: ActionDef = {
  id: 'shot',
  windup: 2,
  active: 1,
  recovery: 1,
  effect: { type: 'hit', powerPercent: 10, pattern: [{ q: 1, r: 0 }, { q: 2, r: 0 }, { q: 3, r: 0 }] },
};

// Regular board: q, r in 0..6 with 3 <= q + r <= 9; (3, 3) is the center.
function setup(hero: UnitSpec['pos'], goblin: UnitSpec['pos'], skills = [step, smash], facing: UnitSpec['facing'] = 0) {
  return createBattle(hexBoard(4, 4, 4), [
    { id: 'hero', team: 'player', pos: hero, hp: 10 },
    { id: 'goblin', team: 'enemy', pos: goblin, hp: 10, skills, facing },
  ]);
}

test('attacks when a skill would land, turning to face the foe', () => {
  const b = setup({ q: 2, r: 3 }, { q: 3, r: 3 }); // hero is left of the goblin (direction 3)
  assert.deepEqual(chooseAction(b, getUnit(b, 'goblin')), { action: smash, dir: 3 });
});

test('ranged skills fire from a distance when lined up', () => {
  const b = setup({ q: 0, r: 3 }, { q: 3, r: 3 }, [step, shot], 3);
  assert.deepEqual(chooseAction(b, getUnit(b, 'goblin')), { action: shot, dir: 3 });
});

test('otherwise steps closer', () => {
  const b = setup({ q: 1, r: 5 }, { q: 4, r: 1 });
  const goblin = getUnit(b, 'goblin');
  const choice = chooseAction(b, goblin);
  assert.equal(choice?.action, step);
  const before = hexDistance(goblin.pos, { q: 1, r: 5 });
  const d = [{ q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 }, { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 }][choice!.dir]!;
  assert.equal(hexDistance({ q: goblin.pos.q + d.q, r: goblin.pos.r + d.r }, { q: 1, r: 5 }), before - 1);
});

test('waits when it has no way to reach or hit', () => {
  const b = setup({ q: 1, r: 5 }, { q: 4, r: 1 }, [smash]);
  assert.equal(chooseAction(b, getUnit(b, 'goblin')), null);
});

// An archer that can't shoot up close (2 to 3 tiles, straight lines).
const bow: ActionDef = { id: 'bow', windup: 0, active: 1, recovery: 1, effect: { type: 'hit', powerPercent: 10, pattern: [{ q: 2, r: 0 }, { q: 3, r: 0 }], projectile: true } };

test('an archer next to you steps back to a tile it can shoot from (D-132)', () => {
  const b = setup({ q: 2, r: 3 }, { q: 3, r: 3 }, [step, bow]);
  const archer = getUnit(b, 'goblin');
  const choice = chooseAction(b, archer)!;
  assert.equal(choice.action, step);
  const to = hexAdd(archer.pos, HEX_DIRECTIONS[choice.dir]!);
  assert.equal(hexDistance(to, { q: 2, r: 3 }), 2, 'one step opens the gap to its range, on a straight line');
});

test('a cornered archer holds still instead of shuffling against you', () => {
  const b = setup({ q: 2, r: 3 }, { q: 3, r: 3 }, [step, bow]);
  const archer = getUnit(b, 'goblin');
  // Walls of allies on every other side.
  hexNeighbors(archer.pos).forEach((h, i) => {
    if (h.q !== 2 || h.r !== 3) b.units.push({ ...getUnit(b, 'goblin'), id: `wall${i}`, pos: h, skills: [] });
  });
  assert.equal(chooseAction(b, archer), null);
});

test('a ranged enemy already in position waits for its attack instead of walking in', () => {
  const b = setup({ q: 1, r: 3 }, { q: 3, r: 3 }, [step, { ...bow, cooldown: 3 }]);
  const archer = getUnit(b, 'goblin');
  archer.cooldowns = { bow: b.tick + 3 };
  assert.equal(chooseAction(b, archer), null);
});
