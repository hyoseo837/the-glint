import test from 'node:test';
import assert from 'node:assert/strict';
import { ACT_1, ACTS } from '../../src/content/acts.ts';
import { DEPTHS, depthAct, depthActs } from '../../src/content/depths.ts';
import { GROWTH } from '../../src/content/growth.ts';
import { createRng } from '../../src/logic/random.ts';
import { type Room, type Run, enterRoom, finishFight, generateMap, heroStats, nextAct, newRun, nextRooms, pickAugment, takeDrop } from '../../src/logic/run.ts';
import { BASE_STATS } from '../../src/logic/stats.ts';
import { runPoints } from '../../src/logic/tree.ts';

const SEED = 11;

function start(depth = 1, seed = SEED): Run {
  const [act, ...ahead] = depthActs(depth);
  return newRun(act!, GROWTH, seed, { ...BASE_STATS, maxHp: 100 }, [], {}, [], depth, ahead);
}

/** Enters a room of `type`, put where the hero can go next. */
function into(run: Run, type: Room['type']): void {
  const room = nextRooms(run)[0]!;
  room.type = type; // ponytail: test-only override of the map
  enterRoom(run, room.id);
}

/** Beats this act's boss from the floor below it, and takes whatever it gives, up to the act screen or the win. */
function beatBoss(run: Run): void {
  run.path.push(run.rooms.find((r) => r.floor === run.act.floors - 1)!.id);
  enterRoom(run, nextRooms(run)[0]!.id);
  finishFight(run, 30);
  if (run.state === 'loot') takeDrop(run, true);
  while (run.state === 'augment') pickAugment(run, 0);
}

test('three acts, named; act 1\'s map comes from the run\'s own seed, as before', () => {
  assert.deepEqual(ACTS.map((a) => a.name), ['Act 1', 'Act 2', 'Act 3']);
  assert.deepEqual(start().rooms, generateMap(createRng(SEED), ACT_1));
});

test('act 1\'s boss pays like an elite, drops an item, gives augment picks, then the act screen', () => {
  const run = start();
  assert.deepEqual(run.act.rewards.boss, run.act.rewards.elite);
  // Elite-only augments leave bosses alone.
  run.augments.push({ id: 'scars', name: '', text: '', heal: { amount: 35, after: 'elite' } }, { id: 'trophy', name: '', text: '', elitePercent: 100 });
  run.xp = 100; // enough for a level-up
  run.path.push(run.rooms.find((r) => r.floor === run.act.floors - 1)!.id);
  enterRoom(run, nextRooms(run)[0]!.id);
  finishFight(run, 30);
  assert.deepEqual([run.gold, run.hp], [run.act.rewards.elite.gold, 30]);
  assert.equal(run.state, 'loot');
  assert.ok(run.drop);
  takeDrop(run, false);
  assert.equal(run.state, 'augment');
  while ((run.state as Run['state']) === 'augment') pickAugment(run, 0);
  assert.equal(run.state, 'act');
  assert.deepEqual(nextRooms(run), []);
});

test('the act\'s reward multiplier scales XP and gold; a run saved without one counts as 1', () => {
  const paid = (rewardMult: number | undefined) => {
    const run = start();
    run.act = { ...run.act, rewardMult };
    into(run, 'fight');
    finishFight(run, 100);
    return [run.gold, run.xp + run.level * 1000];
  };
  const [gold, xp] = paid(1);
  assert.deepEqual(paid(undefined), [gold, xp]);
  assert.deepEqual(paid(2), [gold! * 2, xp! * 2]);
});

test('the next act: a new map, full HP, everything else kept', () => {
  const run = start();
  run.gold = 7;
  run.potions = [{ potion: GROWTH.potions[0]!, fightsLeft: 3 }];
  beatBoss(run);
  const before = structuredClone(run);
  nextAct(run);
  assert.deepEqual([run.state, run.actNo, run.act.name, run.path, run.hp], ['map', 2, 'Act 2', [], heroStats(run).maxHp]);
  assert.notDeepEqual(run.rooms, before.rooms, 'act 2 has its own map');
  for (const key of ['gold', 'level', 'xp', 'equipment', 'potions', 'augments', 'powers', 'seed', 'depth'] as const) assert.deepEqual(run[key], before[key], key);
  assert.throws(() => nextAct(run), /No next act/);
  const again = start();
  beatBoss(again);
  nextAct(again);
  assert.deepEqual(again.rooms, run.rooms, 'seeded');
});

test('act 2\'s shops don\'t repeat act 1\'s', () => {
  const stock = (run: Run) => {
    into(run, 'shop');
    return run.stock;
  };
  const second = () => {
    const run = start();
    beatBoss(run);
    run.equipment = {}; // the same items to draw from as act 1
    nextAct(run);
    return run;
  };
  assert.notDeepEqual(stock(second()), stock(start()));
  assert.deepEqual(stock(second()), stock(second()), 'seeded');
});

test('act 3\'s boss wins; points count every act\'s rooms, abandoned or not', () => {
  const run = start();
  into(run, 'fight');
  finishFight(run, 30);
  run.state = 'map';
  run.path = [];
  beatBoss(run); // path: the room below the boss, the boss
  assert.equal(runPoints(run, true), 2, 'abandoned on the act screen');
  nextAct(run);
  assert.equal(runPoints(run), 2);
  into(run, 'fight');
  assert.equal(runPoints(run, true), 2, 'abandoned in act 2, mid-fight');
  assert.equal(runPoints(run), 3);

  const saved = JSON.parse(JSON.stringify(run)) as Run;
  assert.deepEqual(saved, run, 'a save mid-act-2 round-trips');
  finishFight(saved, 30);
  if (saved.state === 'loot') takeDrop(saved, true);
  while (saved.state === 'augment') pickAugment(saved, 0);
  saved.path = [];
  beatBoss(saved);
  assert.equal(saved.state, 'act');
  nextAct(saved);
  beatBoss(saved);
  assert.deepEqual([saved.state, saved.actNo], ['won', 3]);
});

test('every act has the depth\'s rules', () => {
  for (let n = 1; n <= DEPTHS.length; n++) {
    const acts = depthActs(n);
    assert.equal(acts.length, ACTS.length);
    for (const act of acts) assert.deepEqual({ ...act, name: 'Act 1' }, depthAct(n), `depth ${n}, ${act.name}`);
  }
});
