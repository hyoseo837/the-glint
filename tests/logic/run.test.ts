import test from 'node:test';
import assert from 'node:assert/strict';
import type { Augment, GrowthConfig } from '../../src/logic/growth.ts';
import { createRng } from '../../src/logic/random.ts';
import {
  type ActConfig,
  type FightTier,
  type Run,
  buyPotion,
  enterRoom,
  finishFight,
  generateMap,
  heroStats,
  leaveShop,
  newRun,
  nextRooms,
  pickLevelUp,
  pickAugment,
} from '../../src/logic/run.ts';
import { BASE_STATS } from '../../src/logic/stats.ts';
import { ACT_1 } from '../../src/content/acts.ts';

const act: ActConfig = {
  floors: 9,
  cols: 5,
  paths: 4,
  specialFrom: 2,
  weights: { fight: 6, elite: 2, heal: 2 },
  healFraction: 0.3,
  encounters: { fight: ['f1', 'f2'], elite: ['e1'], boss: ['b1'] },
  rewards: { fight: { xp: 10, gold: 15 }, elite: { xp: 25, gold: 35 }, boss: { xp: 0, gold: 0 } },
};
/** Never levels up, so the map tests can walk straight through. */
const noLevels: GrowthConfig = { xpBase: 1e9, xpStep: 0, levelChoices: 3, levelPool: [], potions: [] };
const hero = { ...BASE_STATS, maxHp: 10 };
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
      if (r.type === 'heal' || r.type === 'shop') assert.equal(r.encounter, undefined);
      else assert.ok(act.encounters[r.type as FightTier].includes(r.encounter!));
    }
  }
});

test('a run: rooms in order, HP carries over, heal caps at max', () => {
  const run = newRun(act, noLevels, 3, hero);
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
  const run = newRun(act, noLevels, 3, hero);
  enterRoom(run, nextRooms(run)[0]!.id);
  finishFight(run, 0);
  assert.deepEqual([run.state, run.hp], ['lost', 0]);
  assert.throws(() => finishFight(run, 5), /No fight/);
});

// --- Growth: XP, levels, gold, shop, potions ---

const growth: GrowthConfig = {
  xpBase: 20,
  xpStep: 10,
  levelChoices: 3,
  levelPool: [
    { stat: 'maxHp', add: 15 },
    { stat: 'power', add: 2 },
    { stat: 'defense', add: 15 },
    { stat: 'haste', add: 5 },
  ],
  potions: [
    { id: 'strength', name: 'Strength', price: 40, fights: 3, modifiers: [{ stat: 'power', add: 3 }] },
    { id: 'iron skin', name: 'Iron skin', price: 40, fights: 2, modifiers: [{ stat: 'defense', add: 50 }] },
  ],
};

/** A run whose first room is `type`, entered (fights wait for finishFight). */
function runInto(type: Run['rooms'][number]['type'], hp = 100): Run {
  const run = newRun(act, growth, 5, { ...BASE_STATS, maxHp: 100 });
  run.hp = hp;
  run.rooms.find((r) => r.floor === 0)!.type = type; // ponytail: test-only override of the map
  enterRoom(run, nextRooms(run).find((r) => r.type === type)!.id);
  return run;
}

test('winning fights pays XP and gold; level-ups wait for a pick of distinct bonuses', () => {
  const run = runInto('elite', 50);
  finishFight(run, 50); // 25 XP: level 1 (needs 20), 5 toward level 2
  assert.deepEqual([run.level, run.xp, run.gold, run.state], [1, 5, 35, 'levelUp']);
  assert.equal(run.offer.length, 3);
  assert.equal(new Set(run.offer.map((m) => m.stat)).size, 3);
  assert.deepEqual(nextRooms(run), []); // no moving on before picking

  const hpBonus = run.offer.findIndex((m) => m.stat === 'maxHp');
  const pick = hpBonus >= 0 ? hpBonus : 0;
  const chosen = run.offer[pick]!;
  const before = heroStats(run)[chosen.stat];
  pickLevelUp(run, pick);
  assert.equal(run.state, 'map');
  assert.equal(heroStats(run)[chosen.stat], before + chosen.add);
  if (chosen.stat === 'maxHp') assert.equal(run.hp, 65); // Max HP bonuses heal too
});

test('several level-ups at once are picked one by one', () => {
  const run = runInto('fight');
  run.xp = 45; // + 10 = 55: level 1 (20), level 2 (30), 5 left
  finishFight(run, 100);
  assert.deepEqual([run.level, run.pendingLevels], [2, 2]);
  pickLevelUp(run, 0);
  assert.equal(run.state, 'levelUp');
  pickLevelUp(run, 0);
  assert.deepEqual([run.state, run.bonuses.length], ['map', 2]);
  assert.throws(() => pickLevelUp(run, 0), /No level-up/);
});

test('shop: potions cost gold, sell once per visit, and buff stats for their fights', () => {
  const run = runInto('shop');
  assert.equal(run.state, 'shop');
  assert.throws(() => buyPotion(run, 'strength'), /Not enough gold/);
  run.gold = 100;
  buyPotion(run, 'strength');
  assert.throws(() => buyPotion(run, 'strength'), /isn't for sale/);
  buyPotion(run, 'iron skin');
  assert.deepEqual([run.gold, heroStats(run).power, heroStats(run).defense], [20, 13, 50]);
  leaveShop(run);
  assert.equal(run.state, 'map');

  // Each fight counts potions down: iron skin lasts 2 fights, strength 3.
  run.rooms[run.path[0]!]!.type = 'fight'; // ponytail: test-only, fight again "here"
  const fight = () => {
    run.state = 'fight';
    finishFight(run, 100);
    run.pendingLevels = 0;
  };
  fight();
  fight();
  assert.deepEqual(run.potions.map((p) => [p.potion.id, p.fightsLeft]), [['strength', 1]]);
  assert.equal(heroStats(run).defense, 0);
  fight();
  assert.deepEqual(run.potions, []);
});

test('a lost fight pays nothing; the boss ends the run', () => {
  const lost = runInto('fight');
  finishFight(lost, 0);
  assert.deepEqual([lost.state, lost.gold, lost.xp], ['lost', 0, 0]);
  const boss = runInto('boss');
  finishFight(boss, 1);
  assert.equal(boss.state, 'won');
});

test('a run survives saving: the same offers after a reload', () => {
  const growth: GrowthConfig = { xpBase: 5, xpStep: 0, levelChoices: 2, levelPool: [{ stat: 'power', add: 4 }, { stat: 'maxHp', add: 15 }, { stat: 'defense', add: 15 }], potions: [] };
  const run = newRun(act, growth, 9, hero, ['sword']);
  enterRoom(run, nextRooms(run)[0]!.id);
  finishFight(run, 5);
  const saved = JSON.parse(JSON.stringify(run)) as Run;
  assert.deepEqual(saved, run);
  pickLevelUp(run, 0);
  pickLevelUp(saved, 0);
  assert.deepEqual(saved.offer, run.offer);
  assert.deepEqual(saved, run);
});

test('fights are dealt so that a room never leads to the same fight', () => {
  const many: ActConfig = { ...act, encounters: { fight: ['a', 'b', 'c', 'd', 'e', 'f', 'g'], elite: ['e1', 'e2'], boss: ['b1'] } };
  for (const seed of SEEDS) {
    const rooms = generateMap(createRng(seed), many);
    for (const r of rooms) for (const n of r.next) if (r.type === 'fight' && rooms[n]!.type === 'fight') assert.notEqual(rooms[n]!.encounter, r.encounter, `seed ${seed}`);
  }
});

test('normal fights are dealt by floor: easy ones low down, hard ones near the boss', () => {
  const ramp: ActConfig = { ...act, encounters: { ...act.encounters, fight: ['easy', 'mid', 'hard'] }, encounterFloors: { easy: [1, 3], mid: [3, 6], hard: [7, 9] } };
  for (const seed of SEEDS.slice(0, 50))
    for (const room of generateMap(createRng(seed), ramp).filter((r) => r.type === 'fight')) {
      const [from, to] = ramp.encounterFloors![room.encounter!]!;
      assert.ok(room.floor + 1 >= from && room.floor + 1 <= to, `${room.encounter} on floor ${room.floor + 1}`);
    }
});

test('the act has a normal fight for every floor, and an elite for every floor elites can come on', () => {
  for (let floor = 1; floor <= ACT_1.floors; floor++) {
    const fits = (name: string) => {
      const [from, to] = ACT_1.encounterFloors?.[name] ?? [1, Infinity];
      return floor >= from && floor <= to;
    };
    assert.ok(ACT_1.encounters.fight.some(fits), `no fight on floor ${floor}`);
    if (floor > ACT_1.specialFrom) assert.ok(ACT_1.encounters.elite.some(fits), `no elite on floor ${floor}`);
  }
});

test('augments: one to start, one after each elite; offers lean to your directions and never reroll', () => {
  const pool: Augment[] = [
    { id: 'any', name: 'Any', text: '', modifiers: [{ stat: 'maxHp', add: 5 }] },
    { id: 'w', name: 'W', direction: 'Warrior', text: '', modifiers: [{ stat: 'defense', add: 5 }] },
    { id: 'r', name: 'R', direction: 'Rogue', text: '' },
    { id: 'm', name: 'M', direction: 'Mage', text: '' },
    { id: 'dash', name: 'D', direction: 'Rogue', text: '', needs: 'dash' },
  ];
  const growth: GrowthConfig = { xpBase: 999, xpStep: 0, levelChoices: 3, levelPool: [], potions: [], augments: pool };
  const act = { ...ACT_1, augmentAfter: ['elite' as const] };
  const run = newRun(act, growth, 4, { ...BASE_STATS, maxHp: 100 }, [], { Warrior: 10 });
  assert.equal(run.state, 'augment');
  assert.deepEqual(newRun(act, growth, 4, { ...BASE_STATS, maxHp: 100 }, [], { Warrior: 10 }).augmentOffer, run.augmentOffer, 'same seed, same offer');
  assert.ok(run.augmentOffer.every((a) => a.id !== 'dash'), 'never for a skill you lack');
  const w = run.augmentOffer.findIndex((a) => a.id === 'w');
  if (w >= 0) {
    pickAugment(run, w);
    assert.deepEqual([heroStats(run).defense, run.state], [5, 'map']);
  } else pickAugment(run, 0);
  // Over many seeds, an untouched direction shows up only in the off slot: at most one per offer.
  for (let seed = 0; seed < 50; seed++) {
    const r = newRun(act, growth, seed, { ...BASE_STATS, maxHp: 100 }, ['dash'], { Warrior: 10 });
    assert.ok(r.augmentOffer.filter((a) => a.direction && a.direction !== 'Warrior').length <= 1);
    assert.equal(new Set(r.augmentOffer.map((a) => a.id)).size, r.augmentOffer.length, 'no duplicates');
  }
  // An elite win offers another; a normal fight doesn't.
  const fightRoom = (type: string) => {
    const room = run.rooms.find((x) => x.type === type)!;
    run.state = 'fight';
    run.path.push(room.id);
  };
  fightRoom('fight');
  finishFight(run, 50);
  assert.equal(run.state, 'map');
  fightRoom('elite');
  finishFight(run, 50);
  assert.equal(run.state, 'augment');
  assert.ok(run.augmentOffer.every((a) => !run.augments.some((b) => b.id === a.id)), 'nothing you already have');
});
