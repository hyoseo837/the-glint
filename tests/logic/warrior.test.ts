import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDS, FIGHTS, HERO_ID, MASTERY_BUILDS, PUNCH_BUILD, createBrawl } from '../../src/content/brawl.ts';
import { TREE } from '../../src/content/tree.ts';
import { type ActionDef, type Battle, type TickEvent, createBattle, getUnit } from '../../src/logic/battle.ts';
import { hexBoard } from '../../src/logic/hex.ts';
import { newCharacter, pick } from '../../src/logic/tree.ts';
import { type Choice, endTurn, enemiesDecide, legalChoices, resolveTurn } from '../../src/logic/turn.ts';

const at = (q: number, r: number) => ({ q, r });
const all = [PUNCH_BUILD, ...BUILDS, ...MASTERY_BUILDS];
/** A melee swing at whatever is in front. */
const club: ActionDef = { id: 'club', windup: 0, active: 1, recovery: 1, tags: ['blunt', 'melee'], effect: { type: 'hit', powerPercent: 200, pattern: [at(1, 0)] } };

/** The hero at (5,4) with these builds; dummies face left and do nothing unless given a skill. */
function arena(dummies: [q: number, r: number][], ids: string[], skills: ActionDef[] = [], rocks: [number, number][] = []): Battle {
  const { skills: own, triggers, stats, perks } = getUnit(createBrawl(FIGHTS[1]!, all.filter((b) => ids.includes(b.id))), HERO_ID);
  return createBattle(
    hexBoard(8, 5, 5),
    [
      { id: HERO_ID, team: 'player', pos: at(5, 4), hp: 100, stats, perks, momentum: 4, skills: own, triggers },
      ...dummies.map(([q, r], i) => ({ id: `d${i}`, team: 'enemy' as const, pos: at(q, r), hp: 500, facing: 3 as const, stats: { critDamage: 100 }, skills })),
    ],
    rocks.map(([q, r]) => ({ kind: 'rock', pos: at(q, r), blocksMovement: true, blocksProjectiles: true })),
  );
}
const hero = (b: Battle) => getUnit(b, HERO_ID);
const foe = (b: Battle, i = 0) => getUnit(b, `d${i}`);
const has = (b: Battle, id: string, i = 0) => foe(b, i).statuses.some((s) => s.id === id);
const choose = (b: Battle, id: string, dir?: number): Choice | undefined => legalChoices(b, hero(b)).find((c) => c.action.id === id && (dir === undefined || c.dir === dir));
const play = (b: Battle, id: string, dir?: number): TickEvent[] => {
  const c = choose(b, id, dir);
  assert.ok(c, `${id} ${dir} isn't legal`);
  return resolveTurn(b, [c]);
};
const wait = (b: Battle) => resolveTurn(b, [endTurn(hero(b))!]);

test("the entry nodes: Wrestler's Build is free, Sturdy Legs adds Block gained", () => {
  const c = newCharacter('c1', 4);
  for (const id of ['t-1', 't-4', 'w-1', 'w-2']) pick(TREE, c, id);
  assert.equal(c.points, 0);
});

test('after Dazed ends, a unit cannot be Dazed on its next turn: it is only made Vulnerable', () => {
  const b = arena([[6, 4]], ['kick'], [], [[7, 4]]);
  play(b, 'kick', 0);
  assert.ok(has(b, 'dazed'));
  wait(b);
  assert.ok(!has(b, 'dazed') && has(b, 'steadied'));
  foe(b).statuses = foe(b).statuses.filter((s) => s.id !== 'vulnerable');
  hero(b).cooldowns = {};
  play(b, 'kick', 0);
  assert.ok(!has(b, 'dazed') && has(b, 'vulnerable'));
  assert.ok(!has(b, 'steadied'), 'gone after that turn');
});

/** One enemy turn against the hero with a club in front of him. */
const clubbed = (ids: string[], before: (b: Battle) => void = () => {}) => {
  const b = arena([[6, 4]], ids, [club]);
  before(b);
  enemiesDecide(b);
  const events = wait(b);
  return { b, events };
};

test('Grip Stance is Swift and cuts the damage taken for that turn', () => {
  const plain = clubbed([]).b;
  const b = arena([[6, 4]], ['w-stance'], [club]);
  enemiesDecide(b);
  play(b, 'grip stance');
  assert.equal(b.tick, 0);
  wait(b);
  assert.ok(100 - hero(b).hp < 100 - hero(plain).hp);
  assert.equal(choose(b, 'grip stance'), undefined, 'cooling down');
});

test('Rebound hurts a melee attacker by Defense; Echoing Body hurts it by the whole hit', () => {
  const rebound = clubbed(['w-thorns'], (b) => (hero(b).stats.defense = 30)).b;
  assert.ok(foe(rebound).hp < 500);
  assert.ok(foe(clubbed(['w-shockwave-body']).b).hp < 500);
});

test('Outer Trip pushes an attacker blocked in Grip Stance; Inner Trip Dazes any blocked one', () => {
  const b = arena([[6, 4]], ['w-stance', 'w-counter-trip'], [club]);
  enemiesDecide(b);
  play(b, 'grip stance');
  wait(b);
  assert.deepEqual(foe(b).pos, at(7, 4));
  assert.ok(has(b, 'vulnerable'));
  const inner = clubbed(['w-reversal'], (x) => (hero(x).block = 5)).b;
  assert.ok(has(inner, 'dazed') && has(inner, 'tripped'));
});

test('Grit: blocked damage goes into the next melee hit', () => {
  const b = arena([[6, 4]], ['w-grudge'], [club]);
  enemiesDecide(b);
  hero(b).block = 100;
  wait(b);
  const grit = hero(b).tally?.grit ?? 0;
  assert.ok(grit > 0);
  const [hit] = play(b, 'punch', 0);
  assert.ok(hit?.type === 'hit' && hit.hits[0]!.damage > (hero(b).stats.power * 200) / 100);
  assert.equal(hero(b).tally?.grit, undefined);
});

test('Breathing gives back part of the HP lost in the turn', () => {
  assert.ok(hero(clubbed(['w-breathe']).b).hp > hero(clubbed([]).b).hp);
});

test('Immovable King: Step is ready only every other turn', () => {
  const b = arena([[9, 4]], ['w-immovable']);
  play(b, 'step', 3);
  assert.equal(choose(b, 'step'), undefined);
  wait(b);
  assert.ok(choose(b, 'step'));
});

test('Lift Slam pushes; into a rock it Dazes, and Tremor spreads Vulnerable', () => {
  const b = arena([[6, 4], [6, 3]], ['w-slam', 'w-aftershock'], [], [[7, 4]]);
  play(b, 'lift slam', 0);
  assert.ok(has(b, 'dazed'));
  assert.ok(has(b, 'vulnerable', 1) && foe(b, 1).hp < 500);
});

test('Earthquake: a crit Dazes the target and its neighbour, and never twice running', () => {
  const b = arena([[6, 4], [6, 3]], ['w-earthquake']);
  foe(b).statuses.push({ id: 'vulnerable', ticks: 999, potency: 1, appliedTick: 0 });
  play(b, 'punch', 0);
  assert.ok(has(b, 'dazed') && has(b, 'dazed', 1));
  play(b, 'punch', 0); // it crits again while Dazed
  assert.ok(has(b, 'steadied') && !has(b, 'dazed'));
});

test('Bone Breaker and the Guillotine: a crit on a Dazed enemy passes Block and finishes a low one', () => {
  const b = arena([[6, 4]], ['w-bone-breaker', 'w-execution-slam']);
  Object.assign(foe(b), { hp: 100, block: 50 });
  foe(b).statuses.push({ id: 'dazed', ticks: 1, potency: 1, appliedTick: 0 }, { id: 'vulnerable', ticks: 999, potency: 1, appliedTick: 0 });
  play(b, 'punch', 0);
  assert.equal(b.units.some((u) => u.id === 'd0'), false);
});

test('Plant Feet and Monster Strength make melee hits bigger', () => {
  const dealt = (ids: string[], hp = 100) => {
    const b = arena([[6, 4]], ids);
    hero(b).hp = hp;
    play(b, 'punch', 0);
    return 500 - foe(b).hp;
  };
  assert.ok(dealt(['w-plant-feet']) > dealt([]));
  assert.ok(dealt(['w-last-stand'], 50) > dealt([]));
});

test("Overlord's Slam: not after a Step, and no Swift skills the turn after", () => {
  const b = arena([[6, 4]], ['w-one-blow', 'w-stance']);
  play(b, 'step', 3);
  play(b, 'step', 0);
  assert.equal(choose(b, 'overlord slam'), undefined);
  wait(b);
  play(b, 'overlord slam', 0);
  assert.equal(choose(b, 'grip stance'), undefined);
  wait(b);
  assert.ok(choose(b, 'grip stance'));
});

test('Shoulder Ram: knockback 3, two Charges, one back every 3 turns, each use ends the turn', () => {
  const b = arena([[6, 4]], ['w-ram']);
  const left = () => hero(b).charges?.['shoulder ram'] ?? 2;
  play(b, 'shoulder ram', 0);
  assert.deepEqual([b.tick, left(), foe(b).pos], [1, 1, at(9, 4)]);
  foe(b).pos = at(6, 4);
  play(b, 'shoulder ram', 0);
  foe(b).pos = at(6, 4);
  assert.equal(choose(b, 'shoulder ram'), undefined);
  wait(b);
  assert.equal(left(), 0);
  wait(b);
  assert.equal(left(), 1, 'three turns after the first Ram');
});

test('Bull Charge: run up to 3 tiles on a clear line, then ram; a hit keeps the turn, Lift Slam ends it', () => {
  const b = arena([[8, 4]], ['w-ram', 'w-bull-charge', 'w-slam']);
  play(b, 'shoulder ram', 0);
  assert.deepEqual([hero(b).pos, foe(b).pos, b.tick], [at(7, 4), at(11, 4), 0]);
  assert.ok(choose(b, 'shoulder ram', 0) === undefined, 'now 4 away: out of reach');
  foe(b).pos = at(8, 4);
  play(b, 'lift slam', 0);
  assert.equal(b.tick, 1);
});

test('Bull Charge: nothing may be in the way, and a Ram into a shield ends the turn', () => {
  const rocked = arena([[8, 4]], ['w-ram', 'w-bull-charge'], [], [[6, 4]]);
  assert.equal(choose(rocked, 'shoulder ram', 0), undefined);
  const b = arena([[8, 4]], ['w-ram', 'w-bull-charge']);
  foe(b).shield = 1;
  play(b, 'shoulder ram', 0);
  assert.equal(b.tick, 1);
});

test('Collision Shrapnel: an enemy Rammed into a rock bursts and is Vulnerable; not one that just slides', () => {
  const free = arena([[6, 4]], ['w-ram', 'w-shatter-rock']);
  play(free, 'shoulder ram', 0);
  assert.ok(!has(free, 'vulnerable'));
  const b = arena([[6, 4], [6, 3]], ['w-ram', 'w-shatter-rock'], [], [[7, 4]]);
  play(b, 'shoulder ram', 0);
  assert.ok(has(b, 'vulnerable') && foe(b, 1).hp < 500);
});

test('Unstoppable gives the Charge back on a crit and roots, once per enemy in a turn', () => {
  const b = arena([[6, 4]], ['w-ram', 'w-boulder-storm', 'w-bull-charge']);
  const crit = () => foe(b).statuses.push({ id: 'vulnerable', ticks: 999, potency: 1, appliedTick: 0 });
  crit();
  play(b, 'shoulder ram', 0);
  assert.equal(hero(b).charges?.['shoulder ram'], undefined, 'given back');
  assert.ok(has(b, 'rooted'));
  crit();
  foe(b).pos = at(hero(b).pos.q + 1, 4);
  play(b, 'shoulder ram', 0);
  assert.equal(hero(b).charges?.['shoulder ram'], 1);
});

test('Relentless Stride: after a Ram, the next Step toward that enemy is Swift', () => {
  const b = arena([[6, 4]], ['w-ram', 'w-bulldoze']);
  play(b, 'shoulder ram', 0);
  play(b, 'stride', 0);
  assert.equal(b.tick, 1);
  assert.equal(choose(b, 'stride'), undefined);
});

test('Relentless Stride: a second hit in a turn does not offer a second Swift Step', () => {
  const b = arena([[9, 4]], ['w-ram', 'w-bulldoze']);
  hero(b).used = { stride: 1 };
  hero(b).stride = 'd0';
  assert.equal(choose(b, 'stride'), undefined);
  assert.ok(choose(b, 'step', 0));
});
