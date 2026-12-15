import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDS, FIGHTS, HERO_ID, MASTERY_BUILDS, PUNCH_BUILD, applyBuild, brought, createBrawl } from '../../src/content/brawl.ts';
import { REWORKED_COSTS, TREE } from '../../src/content/tree.ts';
import { type ActionDef, type Battle, type TickEvent, battleResult, createBattle, getUnit } from '../../src/logic/battle.ts';
import { hexBoard, hexDistance } from '../../src/logic/hex.ts';
import { heroFrom, newCharacter, pick, refundGone } from '../../src/logic/tree.ts';
import { type Choice, endTurn, enemiesDecide, legalChoices, resolveTurn } from '../../src/logic/turn.ts';

const at = (q: number, r: number) => ({ q, r });
const all = [PUNCH_BUILD, ...BUILDS, ...MASTERY_BUILDS];
/** A melee swing at whatever is in front. */
const club: ActionDef = { id: 'club', windup: 0, active: 1, recovery: 1, tags: ['blunt', 'melee'], effect: { type: 'hit', powerPercent: 100, pattern: [at(1, 0)] } };
const tap: ActionDef = { ...club, id: 'tap', effect: { type: 'hit', powerPercent: 30, pattern: [at(1, 0)] } };

/** The hero at (5,4) with these builds; dummies face left and do nothing unless given a skill. */
function arena(dummies: [q: number, r: number][], ids: string[], skills: ActionDef[] = []): Battle {
  const { pos: _, id: __, ...you } = getUnit(createBrawl(FIGHTS[1]!, all.filter((b) => ids.includes(b.id))), HERO_ID);
  const b = createBattle(hexBoard(8, 5, 5), [
    { ...you, id: HERO_ID, pos: at(5, 4) },
    ...dummies.map(([q, r], i) => ({ id: `d${i}`, team: 'enemy' as const, pos: at(q, r), hp: 500, facing: 3 as const, stats: { critDamage: 100 }, skills })),
  ]);
  return b;
}
const hero = (b: Battle) => getUnit(b, HERO_ID);
const foe = (b: Battle, i = 0) => getUnit(b, `d${i}`);
const choose = (b: Battle, id: string, dir?: number, distance?: number): Choice | undefined => legalChoices(b, hero(b)).find((c) => c.action.id === id && (dir === undefined || c.dir === dir) && c.distance === distance);
const play = (b: Battle, id: string, dir?: number, distance?: number): TickEvent[] => {
  const c = choose(b, id, dir, distance);
  assert.ok(c, `${id} ${dir} ${distance} isn't legal`);
  return resolveTurn(b, [c]);
};
const pass = (b: Battle) => resolveTurn(b, [endTurn(hero(b))!]);
const has = (b: Battle, status: string, i = 0) => foe(b, i).statuses.some((s) => s.id === status);
const stacks = (b: Battle, i = 0) => foe(b, i).statuses.find((s) => s.id === 'bleed')?.potency ?? 0;
const vulnerable = (b: Battle, i = 0) => foe(b, i).statuses.push({ id: 'vulnerable', ticks: 999, potency: 1, appliedTick: 0 });
const hitsOf = (events: TickEvent[]) => events.flatMap((e) => (e.type === 'hit' && e.unitId === HERO_ID ? e.hits : []));
const strikes = (events: TickEvent[], kind: string) => events.filter((e) => e.type === 'strike' && e.kind === kind);

test('a Rogue buys its way in; an oath and what hangs on it need their skill brought', () => {
  const c = newCharacter('c1', 100);
  for (const id of ['t-1', 't-4', 'r-1', 'r-dash', 'r-flurry', 'r-selfharm', 'r-vital', 'r-knife', 'r-pierce', 'r-sprint', 'r-pact']) pick(TREE, c, id);
  const owned = BUILDS.filter((b) => heroFrom(TREE, c, hero(arena([], [])).stats).builds.includes(b.id));
  const home = brought(owned, null, []);
  for (const id of ['r-selfharm', 'r-vital', 'r-pact']) assert.ok(!home.includes(id), id);
  const ids = brought(owned, 'r-flurry', ['r-dash', 'r-knife']);
  for (const id of ['r-selfharm', 'r-vital', 'r-pact']) assert.ok(ids.includes(id), id);
  const skills = getUnit(createBrawl(FIGHTS[1]!, all.filter((b) => ids.includes(b.id))), HERO_ID).skills.map((s) => s.id);
  assert.deepEqual(skills.sort(), ['flurry', 'shadow leap', 'step', 'throwing knife']);
});

test('6 points buy a first major', () => {
  const c = newCharacter('c1', 6);
  for (const id of ['t-1', 't-4', 'r-1', 'r-dash']) pick(TREE, c, id);
  assert.ok(c.points >= 0);
});

test('the rework pays back changed nodes and whatever no longer connects, and keeps the rest', () => {
  const c = { ...newCharacter('c1', 0), picked: ['t-1', 't-4', 'r-1', 'r-dash', 'r-afterimage', 'r-phantom-counter', 'r-flurry', 'r-bleed-edge', 'r-dart'], loadout: ['r-dart', 'r-dash'], attack: 'r-flurry', mastery: { 'r-dash': 3, 'r-dart': 2 } };
  refundGone(TREE, c, Object.keys(REWORKED_COSTS), (id) => REWORKED_COSTS[id]!);
  assert.deepEqual(c.picked, ['t-1', 't-4', 'r-1', 'r-dash', 'r-flurry']);
  assert.equal(c.points, 4 + 10 + 4 + 4);
  assert.deepEqual([c.loadout, c.attack, c.mastery], [[null, 'r-dash'], 'r-flurry', { 'r-dash': 3 }]);
});

test('Shadow Cloak: Block when the turn goes to the enemies, only if you moved', () => {
  const b = arena([[9, 4]], ['r-3']);
  assert.ok(!pass(b).some((e) => e.type === 'block'));
  assert.ok(play(b, 'step', 3).some((e) => e.type === 'block'));
});

test('Flurry hits twice, earns Momentum once, and only its first hit uses Vulnerable', () => {
  const b = arena([[6, 4]], ['r-flurry']);
  vulnerable(b);
  assert.deepEqual(hitsOf(play(b, 'flurry', 0)).map((h) => h.crit), [true, false]);
  assert.equal(hero(b).momentum, 4 + 1 + 1);
});

test('Bleed: a Sharp crit adds it, it ticks past Block when the enemies are done, and wears off', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-serrated']);
  vulnerable(b);
  foe(b).block = 100;
  foe(b).block = 0;
  const events = play(b, 'flurry', 0);
  assert.equal(stacks(b), 1);
  assert.equal(strikes(events, 'bleed').length, 1);
  foe(b).block = 100;
  const hp = foe(b).hp;
  pass(b);
  assert.ok(foe(b).hp < hp);
  pass(b);
  assert.equal(stacks(b), 0, '3 ticks');
});

test('Saw Blade: every further hit on the same enemy deals more', () => {
  const hits = hitsOf(play(arena([[6, 4]], ['r-flurry', 'r-bleed-edge']), 'flurry', 0));
  assert.ok(hits[0]!.damage < hits[1]!.damage);
});

test('Killing Flow: the third hit on one enemy in a turn gives Momentum', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-flow', 'r-gale']);
  hero(b).momentum = 0;
  play(b, 'flurry', 0);
  assert.equal(hero(b).momentum, 1 + 1);
});

test('Blood Storm: one more strike for every hit landed, setting off Bleed', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-storm']);
  foe(b).statuses.push({ id: 'bleed', ticks: 3, potency: 2, appliedTick: -1, by: HERO_ID });
  const events = play(b, 'flurry', 0);
  assert.equal(hitsOf(events).length, 4);
  assert.equal(strikes(events, 'bleed').length, 1 + 1, 'one from the storm, one at turn end');
});

test('Single-Strike Seal: a single hit deals less', () => {
  const damage = (ids: string[]) => {
    const b = arena([[6, 4]], ids);
    return hitsOf(play(b, 'punch', 0))[0]!.damage;
  };
  assert.ok(damage(['r-seal']) < damage([]));
});

test('Vital Point and its price: the last hit passes Block; each turn start costs HP', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-selfharm', 'r-vital']);
  foe(b).block = 100;
  assert.deepEqual(hitsOf(play(b, 'flurry', 0)).map((h) => h.damage > 0), [false, true]);
  assert.ok(hero(b).hp < 100);
});

test('Blood Guard: Block on a turn that started with the price', () => {
  const b = arena([[9, 4]], ['r-selfharm', 'r-blood-guard']);
  assert.ok(!pass(b).some((e) => e.type === 'block'));
  assert.ok(pass(b).some((e) => e.type === 'block'));
});

test('Pressure Point goes by the enemy\'s HP; with Meridian Block it gains none', () => {
  const b = arena([[6, 4]], ['r-pressure', 'r-meridian']);
  play(b, 'punch', 0);
  assert.ok(!has(b, 'brittle'), 'a healthy enemy: still Blunt');
  foe(b).hp = 100;
  play(b, 'punch', 0);
  assert.ok(has(b, 'brittle') && has(b, 'sealed'));
});

test('Burst Vein: the third Internal hit bursts, and those next to it take some of it and Bleed', () => {
  const b = arena([[6, 4], [7, 4]], ['r-flurry', 'r-selfharm', 'r-vital', 'r-burst']);
  assert.equal(strikes(play(b, 'flurry', 0), 'burst').length, 0);
  assert.equal(strikes(play(b, 'flurry', 0), 'burst').length, 0);
  const hp = foe(b, 1).hp;
  const events = play(b, 'flurry', 0);
  assert.equal(strikes(events, 'burst').length, 2);
  assert.ok(foe(b, 1).hp < hp);
  assert.equal(stacks(b, 1), 2);
  assert.ok(events.some((e) => e.type === 'block' && e.unitId === HERO_ID));
});

const knife = (b: Battle, q: number) => {
  const c = legalChoices(b, hero(b)).find((x) => x.action.id === 'throwing knife' && x.target?.q === q && x.target.r === 4);
  assert.ok(c);
  return resolveTurn(b, [c]);
};

test('Throwing Knife is Swift, and bounces only with something behind its target', () => {
  const open = arena([[8, 4], [8, 3]], ['r-knife']);
  assert.equal(hitsOf(knife(open, 8)).length, 1);
  assert.equal(open.tick, 0);
  const backed = arena([[8, 4], [9, 4], [8, 3]], ['r-knife']);
  assert.equal(hitsOf(knife(backed, 8)).length, 2);
});

test('Shadow Needle: from behind it keeps its PP and splits onto every neighbour', () => {
  const b = arena([[8, 4], [9, 4], [8, 3]], ['r-knife', 'r-needle']);
  foe(b).facing = 0;
  assert.equal(hitsOf(knife(b, 8)).length, 3);
  assert.ok(has(b, 'vulnerable', 1) && has(b, 'vulnerable', 2));
  knife(b, 8);
  knife(b, 8);
  assert.ok(!legalChoices(b, hero(b)).some((c) => c.action.id === 'throwing knife'), 'one free throw from that enemy');
});

test('Shadow Leap ends the turn; with Instant Footwork it is Swift', () => {
  for (const [ids, ticks] of [[['r-dash'], 1], [['r-dash', 'r-swift-step'], 0]] as const) {
    const b = arena([[6, 4]], [...ids]);
    play(b, 'shadow leap', 0, 2);
    assert.equal(b.tick, ticks, ids.join());
    assert.ok(foe(b).hp < 500);
  }
});

test('Piercing Slash: the second pass through a marked enemy crits; later ones take more', () => {
  const b = arena([[6, 4]], ['r-dash', 'r-swift-step', 'r-pierce']);
  assert.ok(!hitsOf(play(b, 'shadow leap', 0, 2))[0]!.crit);
  assert.ok(hitsOf(play(b, 'shadow leap', 3, 2))[0]!.crit);
  const two = arena([[6, 4], [7, 4]], ['r-dash', 'r-pierce']);
  const [first, second] = hitsOf(play(two, 'shadow leap', 0, 3));
  assert.ok(second!.damage > first!.damage);
});

test('Sprint: two tiles moved arm it, and the next melee hit crits and pushes', () => {
  const b = arena([[8, 4]], ['r-dash', 'r-swift-step', 'r-sprint']);
  play(b, 'shadow leap', 1, 2); // up and right, two tiles
  assert.equal(hero(b).tally?.sprint, 1);
  foe(b).pos = at(hero(b).pos.q + 1, hero(b).pos.r);
  const before = foe(b).pos.q;
  assert.ok(hitsOf(play(b, 'punch', 0))[0]!.crit);
  assert.equal(foe(b).pos.q, before + 1);
});

test('Feint: a passed enemy turns its swing away from where you land', () => {
  const b = arena([[6, 4]], ['r-dash', 'r-swift-step', 'r-feint'], [club]);
  enemiesDecide(b);
  // Aimed where you're about to land.
  Object.assign(foe(b).current!, { dir: 0, tiles: [at(7, 4)] });
  play(b, 'shadow leap', 0, 2);
  assert.equal(foe(b).facing, 3);
  assert.deepEqual(foe(b).current!.tiles, [at(5, 4)]);
});

test('Shadow Pact: hits hurt more', () => {
  const lost = (ids: string[]) => {
    const b = arena([[6, 4]], ids, [club]);
    enemiesDecide(b);
    pass(b);
    return 100 - hero(b).hp;
  };
  assert.ok(lost(['r-pact']) > lost([]));
});

test('Endless Shadow: a crit refunds the leap once per enemy, and passing takes Defense, up to 4', () => {
  const b = arena([[6, 4]], ['r-dash', 'r-swift-step', 'r-endless']);
  foe(b).stats.defense = 10;
  vulnerable(b);
  play(b, 'shadow leap', 0, 2);
  assert.deepEqual([hero(b).momentum, hero(b).turn?.['pp:shadow leap'], foe(b).stats.defense], [5, 1, 9]);
  vulnerable(b);
  play(b, 'shadow leap', 3, 2);
  assert.equal(hero(b).turn?.['pp:shadow leap'], 1, 'the same enemy pays once');
});

test('Mirage: a big hit spends a charge and you slip behind; a small one lands; it comes back', () => {
  const b = arena([[6, 4]], ['r-mirage'], [club]);
  assert.equal(hero(b).evade, 1);
  enemiesDecide(b);
  pass(b);
  assert.deepEqual([hero(b).hp, hero(b).evade, hero(b).pos], [100, 0, at(7, 4)]);
  for (let i = 0; i < 3; i++) pass(b);
  assert.ok(hero(b).evade || hero(b).hp < 100, 'back within 3 turns');
  const small = arena([[6, 4]], ['r-mirage'], [tap]);
  enemiesDecide(small);
  pass(small);
  assert.equal(hero(small).evade, 1);
});

test('Phantom Decoy: it stays where you stood, joins melee, draws enemies and is no hero', () => {
  const b = arena([[6, 3]], ['r-decoy'], [club]);
  play(b, 'phantom decoy', 0);
  const decoy = b.units.find((u) => u.decoy)!;
  assert.deepEqual([decoy.pos, hero(b).pos], [at(5, 4), at(6, 4)]);
  const events = play(b, 'punch', hero(b).pos.q === 6 ? 2 : 0);
  assert.ok(events.some((e) => e.type === 'hit' && e.unitId === 'decoy'));
  b.units = [decoy];
  assert.equal(battleResult(b), 'lost');
});

test('Shadow Swap trades places with the decoy', () => {
  const b = arena([[9, 4]], ['r-decoy', 'r-swap']);
  assert.ok(!choose(b, 'shadow swap'));
  play(b, 'phantom decoy', 0);
  play(b, 'shadow swap');
  assert.deepEqual([hero(b).pos, b.units.find((u) => u.decoy)!.pos], [at(5, 4), at(6, 4)]);
});

test('Phantom Counter: a stopped hit puts you behind the attacker, and you and a decoy both strike', () => {
  const b = arena([[6, 4]], ['r-counter'], [club]);
  hero(b).shield = 1;
  enemiesDecide(b);
  const events = pass(b);
  assert.deepEqual([hero(b).pos, hero(b).hp], [at(7, 4), 100]);
  assert.ok(hitsOf(events)[0]?.crit && hitsOf(events)[0]?.back);
  assert.ok(events.some((e) => e.type === 'hit' && e.unitId === 'decoy'));
});

test('Pickpocket: a leap takes the weapon and stops the swing; Throw Loot spends it', () => {
  const b = arena([[6, 4]], ['r-dash', 'r-swift-step', 'r-pickpocket'], [club]);
  enemiesDecide(b);
  assert.ok(!choose(b, 'throw loot'));
  play(b, 'shadow leap', 0, 2);
  assert.deepEqual(hero(b).loot, [{ nature: 'blunt', from: 'd0' }]);
  assert.equal(foe(b).current, null);
  const hp = foe(b).hp;
  const c = legalChoices(b, hero(b)).find((x) => x.action.id === 'throw loot')!;
  resolveTurn(b, [c]);
  assert.ok(foe(b).hp < hp);
  assert.deepEqual(hero(b).loot, []);
});

test('an unflinching wind-up loses no swing to a thief', () => {
  const b = arena([[6, 4]], ['r-dash', 'r-swift-step', 'r-pickpocket'], [{ ...club, windup: 1, keywords: ['unflinching'] }]);
  enemiesDecide(b);
  play(b, 'shadow leap', 0, 2);
  assert.equal(hero(b).loot?.length, 1);
  assert.ok(foe(b).current);
});

test('Master Thief: a weapon thrown back at its owner Dazes it', () => {
  const b = arena([[7, 4]], ['r-pickpocket', 'r-thief']);
  hero(b).loot = [{ nature: 'sharp', from: 'd0' }];
  resolveTurn(b, [legalChoices(b, hero(b)).find((x) => x.action.id === 'throw loot')!]);
  assert.ok(has(b, 'dazed'));
  assert.equal(stacks(b), 1);
  assert.equal(b.tick, 0, 'Swift');
});

test('Quick Step: the first Step of a turn is Swift', () => {
  const b = arena([[9, 4]], ['r-quick-step']);
  play(b, 'quick step', 3);
  assert.equal(b.tick, 0);
  play(b, 'step', 3);
  assert.equal(b.tick, 1);
  assert.equal(hexDistance(hero(b).pos, at(5, 4)), 2);
});

test('mastery: three leaps in one turn count, and a mastery mid-fight adds its effect', () => {
  const b = arena([[6, 4]], ['r-dash', 'r-swift-step', 'r-endless', 'r-endless?mastery']);
  hero(b).turn = { 'pp:shadow leap': 1 };
  for (const [dir, n] of [[0, undefined], [3, undefined], [0, 1]] as const) {
    play(b, 'shadow leap', dir, 2);
    assert.equal(b.progress?.['r-endless'], n);
  }
  applyBuild(hero(b), MASTERY_BUILDS.find((x) => x.id === 'r-pact+mastered')!);
  assert.equal(hero(b).stats.damageTaken, -10);
});
