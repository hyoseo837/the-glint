import test from 'node:test';
import assert from 'node:assert/strict';
import { ACT_1 } from '../../src/content/acts.ts';
import { DEPTHS, depthAct, depthRules } from '../../src/content/depths.ts';
import { GROWTH } from '../../src/content/growth.ts';
import { createRng } from '../../src/logic/random.ts';
import { enterRoom, generateMap, newRun } from '../../src/logic/run.ts';
import { BASE_STATS } from '../../src/logic/stats.ts';
import { clearDepth, newCharacter, openDepth, runPay } from '../../src/logic/tree.ts';

const SEEDS = Array.from({ length: 100 }, (_, i) => i + 1);

test('depth 1 is today\'s game: the same act, so the same seed gives the same map', () => {
  const before = structuredClone(ACT_1);
  assert.deepEqual(depthAct(1), ACT_1);
  for (let n = 1; n <= DEPTHS.length; n++) depthAct(n);
  assert.deepEqual(ACT_1, before, 'no depth changes ACT_1 itself');
  for (const seed of SEEDS.slice(0, 10)) assert.deepEqual(generateMap(createRng(seed), depthAct(1)), generateMap(createRng(seed), before));
});

test('each depth adds a rule: its act and its rule list differ from the one before', () => {
  for (let n = 2; n <= DEPTHS.length; n++) {
    assert.notDeepEqual(depthAct(n), depthAct(n - 1), `depth ${n}`);
    assert.equal(depthRules(n).length, n - 1);
    assert.deepEqual(depthRules(n).slice(0, -1), n > 2 ? depthRules(n - 1) : [], 'earlier rules included');
  }
});

test('every depth deals an encounter to every fight room', () => {
  for (let n = 1; n <= DEPTHS.length; n++)
    for (const seed of SEEDS) for (const room of generateMap(createRng(seed), depthAct(n))) if (room.type !== 'heal' && room.type !== 'shop') assert.ok(room.encounter, `depth ${n}, seed ${seed}, room ${room.id}`);
});

test('no depth puts two heals or two elites in a row on a route, and the floor rules hold (D-145)', () => {
  for (let n = 1; n <= DEPTHS.length; n++) {
    const act = depthAct(n);
    for (let seed = 1; seed <= 200; seed++) {
      const rooms = generateMap(createRng(seed), act);
      for (const r of rooms) {
        if (r.floor < act.specialFrom) assert.equal(r.type, 'fight');
        if (r.floor === act.floors - 1) assert.equal(r.type, 'heal');
        if (r.type !== 'heal' && r.type !== 'shop') assert.ok(r.encounter, `depth ${n}, seed ${seed}, room ${r.id}`);
        for (const next of r.next) {
          const t = rooms[next]!.type;
          assert.ok(!(t === r.type && (t === 'heal' || t === 'elite')), `depth ${n}, seed ${seed}: ${t} after ${t}, rooms ${r.id} -> ${next}`);
        }
      }
    }
  }
});

test('shops sell as many items as the act says, 2 if it says nothing', () => {
  const itemsSold = (depth: number) => {
    for (const seed of SEEDS) {
      const run = newRun(depthAct(depth), GROWTH, seed, { ...BASE_STATS, maxHp: 100 }, [], {}, [], depth);
      const shop = run.rooms.find((r) => r.type === 'shop');
      const before = shop && run.rooms.find((r) => r.next.includes(shop.id));
      if (!shop || !before) continue;
      run.path = [before.id];
      enterRoom(run, shop.id);
      return run.stock.filter((id) => GROWTH.items?.some((i) => i.id === id)).length;
    }
    throw new Error('no shop');
  };
  assert.equal(ACT_1.shopItems, undefined);
  assert.equal(itemsSold(1), 2);
  assert.equal(itemsSold(3), 1);
});

test('winning at the deepest open depth opens the next; a lower win or a loss never does', () => {
  const c = newCharacter('c');
  const won = (depth: number, state: 'won' | 'lost' = 'won') => clearDepth(c, { ...newRun(ACT_1, GROWTH, 1, { ...BASE_STATS, maxHp: 100 }, [], {}, [], depth), state });
  assert.equal(openDepth(c, 4), 1);
  assert.equal(won(1, 'lost'), false);
  assert.equal(openDepth(c, 4), 1);
  assert.equal(won(1), true);
  assert.equal(openDepth(c, 4), 2);
  assert.equal(won(2), true);
  assert.equal(won(1), false, 'a lower depth again');
  assert.equal(c.cleared, 2);
  assert.equal(openDepth(c, 4), 3);
  c.cleared = 4;
  assert.equal(openDepth(c, 4), 4, 'never past the last depth');
});

test('a run pays its rooms at its depth\'s value; a win adds the win bonus, a first clear its bonus too (D-144)', () => {
  const c = newCharacter('c');
  const at = (depth: number, state: 'won' | 'lost' | 'fight', rooms: number) => ({ ...newRun(depthAct(depth), GROWTH, 1, { ...BASE_STATS, maxHp: 100 }, [], {}, [], depth), state, path: Array.from({ length: rooms }, (_, i) => i) });
  const pays = (run: ReturnType<typeof at>, abandoned = false) => runPay(run, DEPTHS[run.depth - 1]!.points, clearDepth(c, run), abandoned);
  assert.deepEqual(pays(at(1, 'lost', 4)), { rooms: 4, win: 0, first: 0 }, 'a loss pays rooms only');
  assert.deepEqual(pays(at(1, 'won', 10)), { rooms: 10, win: 5, first: 10 }, 'a first depth-1 win: 25');
  assert.deepEqual(pays(at(1, 'won', 10)), { rooms: 10, win: 5, first: 0 }, 'a second clear: no first-clear bonus');
  assert.deepEqual(pays(at(2, 'lost', 3)), { rooms: 6, win: 0, first: 0 }, '2 a room at depth 2');
  assert.deepEqual(pays(at(2, 'fight', 3), true), { rooms: 4, win: 0, first: 0 }, 'abandoned mid-fight: the rooms got through');
  assert.deepEqual(pays(at(2, 'won', 10)), { rooms: 20, win: 10, first: 20 });
  for (const d of DEPTHS) assert.ok(d.points.room > 0 && d.points.win > 0 && d.points.first > 0);
});
