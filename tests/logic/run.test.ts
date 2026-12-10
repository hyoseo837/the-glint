import test from 'node:test';
import assert from 'node:assert/strict';
import type { Augment, GrowthConfig } from '../../src/logic/growth.ts';
import { createRng } from '../../src/logic/random.ts';
import {
  type ActConfig,
  type FightTier,
  type Run,
  buyItem,
  buyPotion,
  enterRoom,
  finishFight,
  generateMap,
  heroStats,
  leaveShop,
  newRun,
  nextPick,
  nextRooms,
  pickAugment,
  priceOf,
  startMomentum,
  statsIfWorn,
  takeDrop,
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
const noLevels: GrowthConfig = { xpBase: 1e9, xpStep: 0, potions: [] };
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
  potions: [
    { id: 'strength', name: 'Strength', price: 40, fights: 3, modifiers: [{ stat: 'power', add: 3 }] },
    { id: 'iron skin', name: 'Iron skin', price: 40, fights: 2, modifiers: [{ stat: 'defense', add: 50 }] },
  ],
  augments: [
    { id: 'tough', name: 'Tough', text: '', modifiers: [{ stat: 'maxHp', add: 15 }] },
    { id: 'strong', name: 'Strong', text: '', modifiers: [{ stat: 'power', add: 2 }] },
    { id: 'guarded', name: 'Guarded', text: '', modifiers: [{ stat: 'defense', add: 15 }] },
    { id: 'quick', name: 'Quick', text: '', modifiers: [{ stat: 'cooldownReduction', add: 5 }] },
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

test('winning fights pays XP and gold; each level-up is an augment to pick (D-128)', () => {
  const run = runInto('elite', 50);
  finishFight(run, 50); // 25 XP here: level 1 (needs 20), 5 toward level 2
  assert.deepEqual([run.level, run.xp, run.gold, run.state], [1, 5, 35, 'augment']);
  assert.equal(run.augmentOffer.length, 3);
  assert.deepEqual(nextRooms(run), []); // no moving on before picking
  const tough = run.augmentOffer.findIndex((a) => a.id === 'tough');
  pickAugment(run, tough >= 0 ? tough : 0);
  assert.equal(run.state, 'map');
  if (tough >= 0) assert.deepEqual([heroStats(run).maxHp, run.hp], [115, 65]); // Max HP heals too
});

test('several level-ups at once are picked one by one', () => {
  const run = runInto('fight');
  run.xp = 45; // + 10 = 55: level 1 (20), level 2 (30), 5 left
  finishFight(run, 100);
  assert.deepEqual([run.level, run.pendingAugments, run.state], [2, 2, 'augment']);
  pickAugment(run, 0);
  assert.equal(run.state, 'augment');
  pickAugment(run, 0);
  assert.deepEqual([run.state, run.augments.length], ['map', 2]);
  assert.throws(() => pickAugment(run, 0), /No augment/);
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
    run.pendingAugments = 0;
    run.state = 'map';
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
  const few: GrowthConfig = { ...growth, xpBase: 5, xpStep: 0 };
  const run = newRun(act, few, 9, hero, ['sword']);
  enterRoom(run, nextRooms(run)[0]!.id);
  finishFight(run, 5);
  const saved = JSON.parse(JSON.stringify(run)) as Run;
  assert.deepEqual(saved, run);
  pickAugment(run, 0);
  pickAugment(saved, 0);
  assert.deepEqual(saved.augmentOffer, run.augmentOffer);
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

test('augments (D-138): none to start; offers mix general and your directions, only what this run can use, never reroll', () => {
  const pool: Augment[] = [
    { id: 'any', name: 'Any', text: '', goldPercent: 50 },
    { id: 'any2', name: 'Any 2', text: '', discount: 20 },
    { id: 'w', name: 'W', direction: 'Warrior', text: '', heal: { amount: 10, after: 'fight' } },
    { id: 'r', name: 'R', direction: 'Rogue', text: '' },
    { id: 'mana', name: 'M', direction: 'Warrior', text: '', needs: ['arcane'] },
    { id: 'slot', name: 'S', text: '+1 slot: {skill}', slot: true },
  ];
  const growth: GrowthConfig = { xpBase: 30, xpStep: 0, potions: [], augments: pool };
  const start = (seed: number, spare: Run['spare'] = []) => newRun(ACT_1, growth, seed, { ...BASE_STATS, maxHp: 100 }, [], { Warrior: 10 }, spare);
  assert.deepEqual([start(4).state, start(4).pendingAugments], ['map', 0], 'nothing at the start');
  const offer = (seed: number, spare: Run['spare'] = []) => {
    const run = start(seed, spare);
    run.pendingAugments = 1;
    nextPick(run);
    return run;
  };
  assert.deepEqual(offer(4).augmentOffer, offer(4).augmentOffer, 'same seed, same offer');
  for (let seed = 0; seed < 50; seed++) {
    const ids = offer(seed).augmentOffer.map((a) => a.id);
    assert.ok(!ids.includes('r'), 'never an untouched direction');
    assert.ok(!ids.includes('mana'), 'never one this run cannot use');
    assert.ok(!ids.includes('slot'), 'no extra slot with nothing left at home');
    assert.ok(ids.includes('w') && ids.some((id) => id.startsWith('any')), 'a mix');
  }
  // The extra slot names what it brings, and brings it.
  const withSlot = [...Array(30).keys()].map((seed) => offer(seed, [{ id: 'dash', name: 'Dash' }])).find((r) => r.augmentOffer.some((a) => a.slot))!;
  const i = withSlot.augmentOffer.findIndex((a) => a.slot);
  assert.equal(withSlot.augmentOffer[i]!.text, '+1 slot: Dash');
  pickAugment(withSlot, i);
  assert.ok(withSlot.powers.includes('dash'));
  assert.deepEqual(withSlot.spare, []);
});

test('augment effects (D-138): healing after fights, more gold, cheaper shops, more from rests', () => {
  const run = runInto('fight', 50);
  run.augments.push({ id: 'h', name: 'H', text: '', heal: { amount: 12, after: 'fight' } }, { id: 'g', name: 'G', text: '', goldPercent: 100 }, { id: 'd', name: 'D', text: '', discount: 50 });
  finishFight(run, 50);
  assert.deepEqual([run.hp, run.gold], [62, 30]); // fight pays 15 gold, doubled
  assert.equal(priceOf(run, 40), 20);
  run.augments.push({ id: 's', name: 'S', text: '', startMomentum: 6 });
  assert.equal(startMomentum(run), 6);
});

test('equipment (D-128): an elite drops an item to wear or not, shops sell 2, Max HP heals and clamps, reloads change nothing', () => {
  const items: GrowthConfig['items'] = [
    { id: 'cap', name: 'Cap', slot: 'head', price: 60, modifiers: [{ stat: 'maxHp', add: 20 }] },
    { id: 'helm', name: 'Helm', slot: 'head', price: 60, modifiers: [{ stat: 'defense', add: 10 }] },
    { id: 'ring', name: 'Ring', slot: 'trinket', price: 60, modifiers: [{ stat: 'power', add: 3 }] },
  ];
  const geared: GrowthConfig = { ...growth, xpBase: 1e9, items };
  const into = (type: Run['rooms'][number]['type']) => {
    const run = newRun(act, geared, 5, { ...BASE_STATS, maxHp: 100 });
    run.rooms.find((r) => r.floor === 0)!.type = type; // ponytail: test-only override of the map
    enterRoom(run, nextRooms(run).find((r) => r.type === type)!.id);
    return run;
  };
  const fought = into('fight');
  finishFight(fought, 100);
  assert.equal(fought.state, 'map', 'a normal fight drops nothing');

  const run = into('elite');
  finishFight(run, 60);
  assert.equal(run.state, 'loot');
  const saved = JSON.parse(JSON.stringify(run)) as Run;
  assert.deepEqual(saved.drop, run.drop, 'the same drop after a reload');
  const drop = run.drop!;
  takeDrop(run, true);
  assert.deepEqual([run.state, run.equipment[drop.slot]?.id], ['map', drop.id]);
  takeDrop(saved, false);
  assert.deepEqual(saved.equipment, {}, 'kept what was worn: nothing');

  // Max HP gear heals as much when put on, and taking it off clamps HP, never below 1.
  const shop = into('shop');
  assert.equal(shop.stock.filter((id) => items.some((i) => i.id === id)).length, 2);
  shop.gold = 500;
  shop.stock.push('cap', 'helm');
  shop.hp = 90;
  buyItem(shop, 'cap');
  assert.deepEqual([heroStats(shop).maxHp, shop.hp], [120, 110]);
  assert.equal(statsIfWorn(shop, items[1]!).maxHp, 100, 'the comparison');
  buyItem(shop, 'helm');
  assert.deepEqual([heroStats(shop).maxHp, shop.hp, heroStats(shop).defense, shop.equipment.head?.id], [100, 100, 10, 'helm']);
  assert.throws(() => buyItem(shop, 'helm'), /isn't for sale/);
});
