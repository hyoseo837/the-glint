import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseAction } from '../../src/../src/logic/ai.ts';
import { type ActionDef, type UnitSpec, createBattle, getUnit } from '../../src/../src/logic/battle.ts';
import { hexBoard, hexDistance } from '../../src/../src/logic/hex.ts';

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
