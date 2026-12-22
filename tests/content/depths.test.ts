import test from 'node:test';
import assert from 'node:assert/strict';
import { ACT_1 } from '../../src/content/acts.ts';
import { DEPTHS, depthAct, depthRules } from '../../src/content/depths.ts';
import { GROWTH } from '../../src/content/growth.ts';
import { createRng } from '../../src/logic/random.ts';
import { type FightTier, type FoeRule, type Run, enterRoom, finishFight, generateMap, newRun, roomFoes } from '../../src/logic/run.ts';
import { FIGHTS, type Fight, HERO_ID, HERO_STATS, type Kind, createBrawl, foeFits } from '../../src/content/brawl.ts';
import { type Battle, type Unit, canStep, getUnit } from '../../src/logic/battle.ts';
import { enemiesDecide, legalChoices, resolveTurn } from '../../src/logic/turn.ts';
import { hexDistance, hexEquals } from '../../src/logic/hex.ts';
import type { Trigger } from '../../src/logic/triggers.ts';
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
  const won = (depth: number, state: 'won' | 'lost' = 'won') => clearDepth(c, { ...newRun(ACT_1, GROWTH, 1, { ...BASE_STATS, maxHp: 100 }, [], {}, [], depth), state }, 4);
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
  const pays = (run: ReturnType<typeof at>, abandoned = false) => runPay(run, DEPTHS[run.depth - 1]!.points, clearDepth(c, run, DEPTHS.length), abandoned);
  assert.deepEqual(pays(at(1, 'lost', 4)), { rooms: 4, win: 0, first: 0 }, 'a loss pays rooms only');
  assert.deepEqual(pays(at(1, 'won', 10)), { rooms: 10, win: 5, first: 10 }, 'a first depth-1 win: 25');
  assert.deepEqual(pays(at(1, 'won', 10)), { rooms: 10, win: 5, first: 0 }, 'a second clear: no first-clear bonus');
  assert.deepEqual(pays(at(2, 'lost', 3)), { rooms: 6, win: 0, first: 0 }, '2 a room at depth 2');
  assert.deepEqual(pays(at(2, 'fight', 3), true), { rooms: 4, win: 0, first: 0 }, 'abandoned mid-fight: the rooms got through');
  assert.deepEqual(pays(at(2, 'won', 10)), { rooms: 20, win: 10, first: 20 });
  for (const d of DEPTHS) assert.ok(d.points.room > 0 && d.points.win > 0 && d.points.first > 0);
});

test('a first clear picks the newly opened depth in the lobby; a repeat, a lower win or the last depth leave the pick alone', () => {
  const c = newCharacter('c');
  const won = (depth: number) => {
    c.depth = depth; // the lobby's pick is the depth played
    return clearDepth(c, { ...newRun(ACT_1, GROWTH, 1, { ...BASE_STATS, maxHp: 100 }, [], {}, [], depth), state: 'won' }, 3);
  };
  assert.equal(won(1), true);
  assert.equal(c.depth, 2, 'first clear of 1: depth 2 picked');
  assert.equal(won(1), false);
  assert.equal(c.depth, 1, 'a repeat clear keeps the depth played');
  assert.equal(won(2), true);
  assert.equal(c.depth, 3);
  assert.equal(won(1), false);
  assert.equal(c.depth, 1, 'a lower-depth win keeps the depth played');
  assert.equal(won(3), true);
  assert.equal(c.depth, 3, 'the last depth: nothing new to pick');
  c.depth = 2;
  clearDepth(c, { ...newRun(ACT_1, GROWTH, 1, { ...BASE_STATS, maxHp: 100 }, [], {}, [], 2), state: 'lost' }, 3);
  assert.equal(c.depth, 2, 'a loss changes nothing');
});

// --- Enemy rules (depths 5-10) ------------------------------------------------------------------

/** The units of `name` fought at `depth` in a room of `tier` on `floor` (from 1). */
function fought(name: string, depth: number, tier: FightTier, floor: number) {
  const run = { act: depthAct(depth), path: [0], rooms: [{ id: 0, type: tier, floor: floor - 1 }] } as unknown as Run;
  const foes = roomFoes(run);
  return { foes, units: createBrawl(FIGHTS.find((f) => f.name === name)!, [], undefined, foes).units };
}
const kindOf = (units: Unit[], kind: string) => units.filter((u) => u.kind === kind);
const unflinching = (u: Unit) => u.skills.filter((a) => a.keywords?.includes('unflinching')).map((a) => a.id);
const skill = (u: Unit, id: string) => u.skills.find((a) => a.id === id)!;

/** A made-up fight at `depth`'s rules (a normal fight on floor 1): the hero at (5,4) unless said, and these enemies. */
function staged(depth: number, enemies: Fight['enemies'], rocks: Fight['rocks'] = [], kegs: Fight['kegs'] = [], hp = 100): Battle {
  const fight: Fight = { name: 'staged', note: '', hero: [5, 4], enemies, rocks, kegs };
  const run = { act: depthAct(depth), path: [0], rooms: [{ id: 0, type: 'fight', floor: 0 }] } as unknown as Run;
  return createBrawl(fight, [], { hp, stats: { ...HERO_STATS, maxHp: hp } }, roomFoes(run));
}
const hero = (b: Battle) => getUnit(b, HERO_ID);

test('ten depths; depth 10 has every rule: 9 lines, the enemy ones among them', () => {
  assert.equal(DEPTHS.length, 10);
  assert.equal(depthRules(10).length, 9, 'depth 1 adds none');
  assert.equal(depthRules(5).filter((r) => r.startsWith('Enemies come upgraded')).length, 1, 'the upgrades are one rule');
  assert.equal(depthAct(4).foes, undefined, 'depths 1-4 leave the enemies alone');
});

/** One of every kind. */
const EVERY: Fight['enemies'] = { goblin: [[7, 3]], flailer: [[8, 2]], archer: [[10, 2]], brute: [[9, 3]], chief: [[9, 5]], shieldbearer: [[7, 6]], snarer: [[10, 4]], duelist: [[8, 6]], glutton: [[8, 4]], sentry: [[10, 3]], summoner: [[9, 6]] };

test('depth 5: every kind gets its own upgrade, and only from depth 5', () => {
  const at = (depth: number) => staged(depth, EVERY).units;
  const [before, after] = [at(4), at(5)];
  const one = (units: Unit[], kind: Kind) => kindOf(units, kind)[0]!;
  const checks: Record<Kind, (u: Unit) => unknown> = {
    goblin: (u) => [u.hp, u.stats.maxHp],
    archer: (u) => (skill(u, 'shot').effect as { pattern: { q: number }[] }).pattern.map((h) => h.q),
    flailer: (u) => (skill(u, 'flail').effect as { knockback?: number }).knockback,
    brute: unflinching,
    chief: (u) => [u.hp, u.stats.maxHp],
    shieldbearer: (u) => u.shield,
    snarer: (u) => (skill(u, 'net').effect as { statuses?: unknown }).statuses,
    duelist: unflinching,
    glutton: unflinching,
    sentry: (u) => skill(u, 'guard').recovery,
    summoner: (u) => (skill(u, 'call').effect as { max?: number }).max,
  };
  const want: Record<Kind, [unknown, unknown]> = {
    goblin: [[60, 60], [80, 80]],
    archer: [[2, 3, 4, 5], [1, 2, 3, 4, 5]],
    flailer: [undefined, 1],
    brute: [[], ['stomp']],
    chief: [[200, 200], [250, 250]],
    shieldbearer: [2, 3],
    snarer: [[{ id: 'rooted', ticks: 1 }], [{ id: 'rooted', ticks: 2 }]],
    duelist: [[], ['lunge']],
    glutton: [[], ['bite']],
    sentry: [1, 0],
    summoner: [2, 3],
  };
  for (const kind of Object.keys(want) as Kind[]) {
    assert.deepEqual([checks[kind](one(before, kind)), checks[kind](one(after, kind))], want[kind], kind);
  }
  // Each upgrade names one kind, so it can't touch another.
  for (const r of depthAct(5).foes!) assert.equal(r.kinds?.length, 1, r.text);
  assert.equal(new Set(depthAct(5).foes!.map((r) => r.kinds![0])).size, depthAct(5).foes!.length, 'one upgrade per kind');
  // The chief's stomp was unflinching already: still once.
  assert.deepEqual(unflinching(one(after, 'chief')), ['stomp']);
});

test('depth 5: summoned goblins are goblins: 80 HP and the goblin line on their card', () => {
  const b = staged(5, { summoner: [[9, 4]] }, [], [], 10000);
  const s = kindOf(b.units, 'summoner')[0]!;
  const call = skill(s, 'call').effect;
  assert.ok(call?.type === 'summon' && call.unit.hp === 80);
  let most = 0;
  for (let t = 0; t < 40; t++) {
    resolveTurn(b, []);
    most = Math.max(most, b.units.filter((u) => u.summonedBy === s.id).length);
  }
  assert.equal(most, 3, 'keeps up to 3');
  const called = b.units.filter((u) => u.summonedBy === s.id);
  assert.ok(called.every((u) => u.stats.maxHp === 80));
  assert.deepEqual(depthAct(5).foes!.filter((r) => foeFits(r, called[0]!)).map((r) => r.text), ['Depth 5: 80 HP instead of 60.']);
  const plain = staged(4, { summoner: [[9, 4]] }, [], [], 10000);
  let fewer = 0;
  for (let t = 0; t < 40; t++) {
    resolveTurn(plain, []);
    fewer = Math.max(fewer, plain.units.filter((u) => u.summonedBy !== undefined).length);
  }
  assert.equal(fewer, 2, 'at depth 4, 2 as ever');
});

test('depth 5: the flail pushes the hero 1 tile away from the flailer; into a rock it hurts 20 more, never dazes', () => {
  const swing = (rocks: Fight['rocks'], depth = 5) => {
    const b = staged(depth, { flailer: [[6, 4]] }, rocks);
    enemiesDecide(b);
    assert.equal(kindOf(b.units, 'flailer')[0]!.current?.action.id, 'flail');
    resolveTurn(b, []);
    return { pos: hero(b).pos, hp: hero(b).hp, statuses: hero(b).statuses.map((s) => s.id) };
  };
  assert.deepEqual(swing([], 4), { pos: { q: 5, r: 4 }, hp: 85, statuses: [] }, 'depth 4: no push');
  assert.deepEqual(swing([]), { pos: { q: 4, r: 4 }, hp: 85, statuses: [] });
  assert.deepEqual(swing([[4, 4]]), { pos: { q: 5, r: 4 }, hp: 65, statuses: [] }, 'into a rock: 15 + 20, not dazed');
  // Pushed from 2 tiles away, still straight away from it.
  const b = staged(5, { flailer: [[7, 3]] }, [[6, 4]]);
  getUnit(b, kindOf(b.units, 'flailer')[0]!.id).closesIn = false;
  enemiesDecide(b);
  resolveTurn(b, []);
  assert.equal(hexDistance(hero(b).pos, { q: 7, r: 3 }), 3);
  // A keg in its reach still goes off, as before: the push is for units.
  const k = staged(5, { flailer: [[6, 4]] }, [], [[7, 4]]);
  enemiesDecide(k);
  resolveTurn(k, []);
  assert.equal(k.obstacles.length, 0);
});

test('the hero pushed into something takes the collision damage but is never dazed, whatever pushes it', () => {
  const b = staged(5, { brute: [[6, 4]] }, [[4, 4]]);
  const brute = kindOf(b.units, 'brute')[0]!;
  brute.skills = [{ id: 'shove', windup: 0, active: 1, recovery: 1, effect: { type: 'hit', powerPercent: 100, pattern: [{ q: 1, r: 0 }], knockback: 2, collide: 200, wallStatuses: [{ id: 'dazed', ticks: 1 }] } }];
  enemiesDecide(b);
  assert.equal(brute.current?.action.id, 'shove');
  resolveTurn(b, []);
  assert.deepEqual([hero(b).pos, hero(b).hp, hero(b).statuses], [{ q: 5, r: 4 }, 70, []], '10 + 20, not dazed');
});

test('depth 5: an archer shoots a hero standing next to it', () => {
  const shot = (depth: number) => {
    const b = staged(depth, { archer: [[6, 4]] });
    enemiesDecide(b);
    return resolveTurn(b, []).some((e) => e.type === 'hit' && e.actionId === 'shot' && e.hits.some((h) => h.unitId === HERO_ID && h.damage > 0));
  };
  assert.equal(shot(4), false, 'safe up close before depth 5');
  assert.equal(shot(5), true);
});

test('depth 5: nets hold 2 turns', () => {
  const netted = (depth: number) => {
    const b = staged(depth, { snarer: [[8, 4]] });
    enemiesDecide(b);
    resolveTurn(b, []);
    b.units = b.units.filter((u) => u.team === 'player'); // no second net
    const stuck: boolean[] = [];
    for (let t = 0; t < 3; t++) {
      stuck.push(!canStep(b, hero(b), 0));
      resolveTurn(b, []);
    }
    return stuck;
  };
  assert.deepEqual(netted(4), [true, false, false]);
  assert.deepEqual(netted(5), [true, true, false]);
});

test('depth 5: a sentry guards every turn, with no rest', () => {
  const twice = (depth: number) => {
    const b = staged(depth, { sentry: [[7, 4]] });
    enemiesDecide(b);
    resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'step' && c.dir === 0)!]);
    const first = hero(b).hp;
    resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'punch')!]);
    return [first, hero(b).hp];
  };
  assert.deepEqual(twice(4), [80, 80], 'depth 4: it rests, the punch is free');
  assert.deepEqual(twice(5), [80, 60], 'depth 5: no rest');
});

test('depth 6: harder fights come 2 floors sooner, never below floor 1, and every floor still has fights', () => {
  const act = depthAct(6);
  for (const [name, [from, to]] of Object.entries(ACT_1.encounterFloors!)) {
    assert.deepEqual(act.encounterFloors![name], [Math.max(1, from - 2), to >= ACT_1.floors ? to : Math.max(1, to - 2)], name);
  }
  assert.deepEqual(depthAct(5).encounterFloors, ACT_1.encounterFloors, 'not before depth 6');
  for (let floor = 1; floor <= act.floors; floor++)
    for (const tier of ['fight', 'elite'] as const) {
      const pool = act.encounters[tier].filter((n) => {
        const [from, to] = act.encounterFloors![n] ?? [1, Infinity];
        return floor >= from && floor <= to;
      });
      assert.ok(pool.length > 0, `${tier} on floor ${floor}`);
    }
  for (let seed = 1; seed <= 500; seed++) for (const r of generateMap(createRng(seed), act)) if (r.type !== 'heal' && r.type !== 'shop') assert.ok(r.encounter, `seed ${seed}`);
});

test('depth 7: a Sentry joins normal fights from floor 4, not before, not elites', () => {
  const added = (units: Unit[]) => units.filter((u) => u.id === 'sentry (depth)');
  assert.equal(added(fought('Scouts', 7, 'fight', 3).units).length, 0);
  assert.equal(added(fought('Patrol', 7, 'fight', 4).units).length, 1);
  assert.equal(added(fought('Brutes', 7, 'elite', 5).units).length, 0);
  assert.equal(added(fought('Patrol', 6, 'fight', 5).units).length, 0);
  assert.equal(skill(added(fought('Patrol', 7, 'fight', 4).units)[0]!, 'guard').recovery, 0, 'upgraded too');
});

test('depth 8: fights pay a third less gold; XP is untouched', () => {
  assert.deepEqual(depthAct(7).rewards, ACT_1.rewards);
  assert.deepEqual(depthAct(8).rewards, { fight: { xp: 10, gold: 10 }, elite: { xp: 40, gold: 23 }, boss: { xp: 40, gold: 23 } });
  const run = newRun(depthAct(8), GROWTH, 1, { ...BASE_STATS, maxHp: 100 }, [], {}, [], 8);
  enterRoom(run, run.rooms.find((r) => r.floor === 0)!.id);
  finishFight(run, 100);
  assert.equal(run.gold, 10);
});

test('depth 9: every enemy, summons too, starts each of your turns with 5 Block; you and earlier depths have none (D-163)', () => {
  const { units } = fought('Gathering', 9, 'fight', 7);
  const plain = fought('Gathering', 8, 'fight', 7).units;
  for (const u of units.filter((x) => x.team === 'enemy')) assert.equal(u.block, 5, u.id);
  assert.ok(plain.every((u) => u.block === undefined && u.triggers.every((t) => t.do.every((e) => e.type !== 'block'))));
  assert.equal(units.find((u) => u.id === HERO_ID)!.block, undefined);
  assert.equal(units.find((u) => u.id === HERO_ID)!.stats.power, plain.find((u) => u.id === HERO_ID)!.stats.power, 'no more Power for them, or you');
  const call = kindOf(units, 'summoner')[0]!.skills.find((a) => a.effect?.type === 'summon')!.effect;
  assert.ok(call?.type === 'summon' && call.unit.block === 5 && call.unit.hp === 80);
  // Each of your taps meets 5 Block, every turn: a Punch's 20 is 15.
  const b = staged(9, { goblin: [[6, 4]] });
  const goblin = kindOf(b.units, 'goblin')[0]!;
  const punch = () => legalChoices(b, hero(b)).find((c) => c.action.id === 'punch')!;
  enemiesDecide(b);
  resolveTurn(b, [punch()]);
  assert.equal(goblin.hp, 80 - 15, 'the first turn too');
  assert.equal(goblin.block, 5, 'a new 5 for the next turn, not 10');
  resolveTurn(b, [punch()]);
  assert.equal(goblin.hp, 80 - 30, 'and the next');
  const before = staged(8, { goblin: [[6, 4]] });
  resolveTurn(before, [legalChoices(before, hero(before)).find((c) => c.action.id === 'punch')!]);
  assert.equal(kindOf(before.units, 'goblin')[0]!.hp, 80 - 20, 'depth 8: the whole 20');
});

test('a run saved with the old depth 9 (+20% enemy Power) keeps it', () => {
  const old: FoeRule[] = [{ text: 'Depth 9: hits 20% harder.', power: 20 }];
  const run = { act: { ...ACT_1, foes: old }, path: [0], rooms: [{ id: 0, type: 'fight', floor: 6 }] } as unknown as Run;
  const units = createBrawl(FIGHTS.find((f) => f.name === 'Gathering')!, [], undefined, roomFoes(run)).units.filter((u) => u.team === 'enemy');
  assert.ok(units.every((u) => u.stats.power === 12 && u.block === undefined));
});

test('depth 10: the boss brings a Summoner', () => {
  assert.equal(kindOf(fought('Warband', 10, 'boss', 10).units, 'summoner').length, 1);
  assert.equal(kindOf(fought('Warband', 9, 'boss', 10).units, 'summoner').length, 0);
});

test('added enemies stand on free tiles of the arena in every run fight at depth 10, the Sentry 3 tiles from the hero', () => {
  for (const f of FIGHTS.filter((x) => x.tier)) {
    const { units } = fought(f.name, 10, f.tier!, f.tier === 'boss' ? 10 : 9);
    const battle = createBrawl(f, []);
    const extra = units.filter((u) => u.id.endsWith('(depth)'));
    assert.equal(extra.length, f.tier === 'elite' ? 0 : 1, f.name);
    const hero = units.find((u) => u.id === HERO_ID)!;
    for (const u of extra) {
      assert.ok(battle.tiles.some((t) => hexEquals(t, u.pos)), `${f.name}: in the arena`);
      assert.ok(!battle.obstacles.some((o) => hexEquals(o.pos, u.pos)), `${f.name}: not on a rock or keg`);
      assert.equal(units.filter((x) => hexEquals(x.pos, u.pos)).length, 1, `${f.name}: alone on its tile`);
      if (u.kind === 'sentry') assert.equal(hexDistance(u.pos, hero.pos), 3, f.name);
    }
  }
});

test('a fight with no rules is the fight as it was: practice, and depth 1 in a run', () => {
  for (const f of FIGHTS) {
    assert.deepEqual(fought(f.name, 1, f.tier ?? 'fight', 9).foes, []);
    assert.deepEqual(createBrawl(f, [], undefined, []), createBrawl(f, []));
  }
});

test('an enemy\'s card names the rules that touch it: its own upgrade, the added Sentry\'s, not another kind\'s', () => {
  const { foes, units } = fought('Watchpost', 10, 'fight', 5);
  const lines = (id: string) => foes.filter((r) => foeFits(r, units.find((u) => u.id === id)!)).map((r) => r.text.slice(0, 8));
  assert.deepEqual(lines('sentry (depth)'), ['Depth 5:', 'Depth 7:', 'Depth 9:']);
  assert.deepEqual(lines('sentry 1'), ['Depth 5:', 'Depth 9:']);
  assert.deepEqual(lines('goblin 1'), ['Depth 5:', 'Depth 9:']);
  assert.deepEqual(lines('archer 1'), ['Depth 5:', 'Depth 9:']);
  const elite = fought('Brutes', 10, 'elite', 5);
  const brute = elite.foes.filter((r) => foeFits(r, elite.units.find((u) => u.id === 'brute 1')!)).map((r) => r.text);
  assert.deepEqual(brute, ["Depth 5: its stomp can't be interrupted; only a push into a rock, a keg or the edge stops it.", 'Depth 9: starts each of your turns with 5 Block.']);
});

test('a run saved with the first depth rules keeps them: shields, unflinching elite hits, growing goblins', () => {
  const old: FoeRule[] = [
    { text: 'Depth 5: carries 3 shields.', kinds: ['shieldbearer'], shield: 3 },
    { text: "Depth 6: its big hit can't be interrupted; only a push into a rock, a keg or the edge stops it.", tiers: ['elite'], unflinching: true },
    { text: 'Depth 8: hits 10% harder every turn it lives, up to +50%.', kinds: ['goblin'], triggers: [{ on: 'turn', do: [{ type: 'grow', percent: 10, max: 50 }] }] },
  ];
  const run = { act: { ...ACT_1, foes: old }, path: [0], rooms: [{ id: 0, type: 'elite', floor: 6 }] } as unknown as Run;
  const units = createBrawl(FIGHTS.find((f) => f.name === 'Feast')!, [], undefined, roomFoes(run)).units;
  const grows = (u: { triggers?: Trigger[] }) => (u.triggers ?? []).some((t) => t.do.some((e) => e.type === 'grow' && e.percent === 10));
  assert.deepEqual(kindOf(units, 'glutton').map(unflinching), [['bite']]);
  assert.ok(kindOf(units, 'goblin').every(grows));
  assert.deepEqual(kindOf(units, 'goblin').map((u) => u.hp), [60, 60, 60], 'no new upgrades for an old run');
});
