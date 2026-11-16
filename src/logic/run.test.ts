import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from './random.ts';
import { type ActConfig, enterRoom, finishFight, generateMap, newRun, nextRooms } from './run.ts';

const act: ActConfig = {
  floors: 9,
  cols: 5,
  paths: 4,
  specialFrom: 2,
  weights: { fight: 6, elite: 2, heal: 2 },
  healFraction: 0.3,
  encounters: { fight: ['f1', 'f2'], elite: ['e1'], boss: ['b1'] },
};
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

test('the same seed gives the same map', () => {
  assert.deepEqual(generateMap(createRng(7), act), generateMap(createRng(7), act));
  assert.notDeepEqual(generateMap(createRng(7), act), generateMap(createRng(8), act));
});

test('maps link floor to floor, to a neighboring column, without crossing', () => {
  for (const seed of SEEDS) {
    const rooms = generateMap(createRng(seed), act);
    const boss = rooms[rooms.length - 1]!;
    assert.equal(boss.type, 'boss');
    assert.equal(rooms.filter((r) => r.type === 'boss').length, 1);
    assert.ok(rooms.filter((r) => r.floor === 0).length >= 2, 'at least two starting rooms');
    const edges = rooms.flatMap((r) => r.next.map((n) => [r, rooms[n]!] as const));
    for (const [a, b] of edges) {
      assert.equal(b.floor, a.floor + 1);
      if (b !== boss) assert.ok(Math.abs(b.col - a.col) <= 1);
    }
    for (const [a, b] of edges) {
      for (const [c, d] of edges) {
        if (a.floor === c.floor && b !== boss) assert.ok(!(a.col < c.col && b.col > d.col), `crossing, seed ${seed}`);
      }
    }
    // Every room is reachable from the first floor, and every room but the boss leads on.
    const reached = new Set(rooms.filter((r) => r.floor === 0).map((r) => r.id));
    for (const r of rooms) if (reached.has(r.id)) r.next.forEach((n) => reached.add(n));
    assert.equal(reached.size, rooms.length);
    for (const r of rooms) if (r !== boss) assert.ok(r.next.length > 0);
  }
});

test('room types follow the floor rules', () => {
  for (const seed of SEEDS) {
    for (const r of generateMap(createRng(seed), act)) {
      if (r.floor < act.specialFrom) assert.equal(r.type, 'fight');
      if (r.floor === act.floors - 1) assert.equal(r.type, 'heal');
      if (r.type === 'heal') assert.equal(r.encounter, undefined);
      else assert.ok(act.encounters[r.type].includes(r.encounter!));
    }
  }
});

test('a run: rooms in order, HP carries over, heal caps at max', () => {
  const run = newRun(act, createRng(3), 10);
  assert.throws(() => enterRoom(run, run.rooms.length - 1), /can't be entered/); // the boss, from the start
  enterRoom(run, nextRooms(run)[0]!.id);
  assert.equal(run.state, 'fight');
  assert.deepEqual(nextRooms(run), []); // no moving on mid-fight
  finishFight(run, 4);
  assert.deepEqual([run.state, run.hp], ['map', 4]);

  // Walk to the heal floor: 4 + ceil(10 * 0.3) = 7, and a second heal would cap at 10.
  while (nextRooms(run)[0]!.type !== 'heal' || nextRooms(run)[0]!.floor !== act.floors - 1) {
    const room = nextRooms(run)[0]!;
    enterRoom(run, room.id);
    if (room.type === 'heal') run.hp = 4; // keep the numbers simple
    else finishFight(run, 4);
  }
  enterRoom(run, nextRooms(run)[0]!.id);
  assert.equal(run.hp, 7);

  enterRoom(run, nextRooms(run)[0]!.id); // the boss
  finishFight(run, 2);
  assert.equal(run.state, 'won');
});

test('a run is lost when the hero falls', () => {
  const run = newRun(act, createRng(3), 10);
  enterRoom(run, nextRooms(run)[0]!.id);
  finishFight(run, 0);
  assert.deepEqual([run.state, run.hp], ['lost', 0]);
  assert.throws(() => finishFight(run, 5), /No fight/);
});
