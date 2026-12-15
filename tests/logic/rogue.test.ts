import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDS, FIGHTS, HERO_ID, MASTERY_BUILDS, PUNCH_BUILD, applyBuild, brought, createBrawl } from '../../src/content/brawl.ts';
import { TREE } from '../../src/content/tree.ts';
import { type ActionDef, type Battle, type TickEvent, createBattle, getUnit } from '../../src/logic/battle.ts';
import { hexBoard } from '../../src/logic/hex.ts';
import { heroFrom, newCharacter, pick } from '../../src/logic/tree.ts';
import { type Choice, endTurn, enemiesDecide, legalChoices, resolveTurn } from '../../src/logic/turn.ts';

const at = (q: number, r: number) => ({ q, r });
const all = [PUNCH_BUILD, ...BUILDS, ...MASTERY_BUILDS];
/** A melee swing at whatever is in front. */
const club: ActionDef = { id: 'club', windup: 0, active: 1, recovery: 1, tags: ['blunt', 'melee'], effect: { type: 'hit', powerPercent: 100, pattern: [at(1, 0)] } };

/** The hero at (5,4) with these builds; dummies face left and do nothing unless given a skill. */
function arena(dummies: [q: number, r: number][], ids: string[], skills: ActionDef[] = []): Battle {
  const { skills: own, triggers, stats, perks } = getUnit(createBrawl(FIGHTS[1]!, all.filter((b) => ids.includes(b.id))), HERO_ID);
  return createBattle(hexBoard(8, 5, 5), [
    { id: HERO_ID, team: 'player', pos: at(5, 4), hp: 100, stats, perks, momentum: 4, skills: own, triggers },
    ...dummies.map(([q, r], i) => ({ id: `d${i}`, team: 'enemy' as const, pos: at(q, r), hp: 500, facing: 3 as const, stats: { critDamage: 100 }, skills })),
  ]);
}
const hero = (b: Battle) => getUnit(b, HERO_ID);
const foe = (b: Battle, i = 0) => getUnit(b, `d${i}`);
const choose = (b: Battle, id: string, dir?: number, distance?: number): Choice | undefined => legalChoices(b, hero(b)).find((c) => c.action.id === id && (dir === undefined || c.dir === dir) && c.distance === distance);
const play = (b: Battle, id: string, dir?: number, distance?: number): TickEvent[] => {
  const c = choose(b, id, dir, distance);
  assert.ok(c, `${id} ${dir} ${distance} isn't legal`);
  return resolveTurn(b, [c]);
};
const isVulnerable = (b: Battle, i = 0) => foe(b, i).statuses.some((s) => s.id === 'vulnerable');
const vulnerable = (b: Battle, i = 0) => foe(b, i).statuses.push({ id: 'vulnerable', ticks: 999, potency: 1, appliedTick: 0 });
const hitsOf = (events: TickEvent[]) => events.flatMap((e) => (e.type === 'hit' && e.unitId === HERO_ID ? e.hits : []));

test('a Rogue buys its way in and brings Shadow Leap, Throwing Knife and Flurry together', () => {
  const c = newCharacter('c1', 100);
  for (const id of ['t-1', 't-4', 'r-1', 'r-dash', 'r-flurry', 'r-chi-strike', 'r-dart']) pick(TREE, c, id);
  const { builds } = heroFrom(TREE, c, hero(arena([], [])).stats);
  const owned = BUILDS.filter((b) => builds.includes(b.id));
  const ids = brought(owned, 'r-flurry', ['r-dash', 'r-dart']);
  const skills = getUnit(createBrawl(FIGHTS[1]!, all.filter((b) => ids.includes(b.id))), HERO_ID).skills.map((s) => s.id);
  assert.deepEqual(skills.sort(), ['flurry', 'shadow leap', 'step', 'throwing knife']);
});

test('6 points buy a first major', () => {
  const c = newCharacter('c1', 6);
  for (const id of ['t-1', 't-4', 'r-1', 'r-dash']) pick(TREE, c, id);
  assert.ok(c.points >= 0);
});

test('Shadow Leap ends the turn; with Instant Footwork it is Swift', () => {
  for (const [ids, ticks] of [[['r-dash'], 1], [['r-dash', 'r-swift-step'], 0]] as const) {
    const b = arena([[6, 4]], [...ids]);
    play(b, 'shadow leap', 0, 2);
    assert.equal(b.tick, ticks, ids.join());
    assert.ok(foe(b).hp < 500);
  }
});

test('Behind the Lines: stopping behind a passed enemy makes it Vulnerable', () => {
  const b = arena([[6, 4]], ['r-dash', 'r-backstab-flow']);
  play(b, 'shadow leap', 0, 2);
  assert.ok(isVulnerable(b));
});

test('Endless Shadow: a crit refunds the leap, once per enemy per turn', () => {
  const b = arena([[6, 4]], ['r-dash', 'r-swift-step', 'r-endless-shadow']);
  assert.equal(hero(b).stats.defense, 0);
  vulnerable(b);
  play(b, 'shadow leap', 0, 2);
  assert.deepEqual([hero(b).momentum, hero(b).turn?.['pp:shadow leap']], [5, 1], 'the cost back, and the crit\'s own point');
  vulnerable(b);
  play(b, 'shadow leap', 3, 2);
  assert.equal(hero(b).turn?.['pp:shadow leap'], 1, 'the same enemy pays once');
});

test('Mirage: moving gives a shield, every other turn', () => {
  const b = arena([[9, 4]], ['r-afterimage']);
  play(b, 'step', 3);
  assert.equal(hero(b).shield, 1);
  hero(b).shield = 0;
  play(b, 'step', 0);
  assert.equal(hero(b).shield, 0, 'resting');
  play(b, 'step', 3);
  assert.equal(hero(b).shield, 1);
});

test('Phantom Counter: a melee hit on a shield puts the hero behind the attacker, which takes a crit', () => {
  const b = arena([[6, 4]], ['r-phantom-counter'], [{ ...club }]);
  hero(b).shield = 1;
  enemiesDecide(b);
  const events = resolveTurn(b, [endTurn(hero(b))!]);
  assert.deepEqual([hero(b).pos, hero(b).hp], [at(7, 4), 100]);
  assert.ok(hitsOf(events)[0]?.crit && hitsOf(events)[0]?.back);
});

test('Flurry hits 3 times, earns Momentum once, and only its first hit uses Vulnerable', () => {
  const b = arena([[6, 4]], ['r-flurry']);
  vulnerable(b);
  const hits = hitsOf(play(b, 'flurry', 0));
  assert.deepEqual(hits.map((h) => h.crit), [true, false, false]);
  assert.equal(hero(b).momentum, 4 + 1 + 1, 'the attack and the crit');
});

test('Saw Blade: every further hit on the same enemy deals more', () => {
  const hits = hitsOf(play(arena([[6, 4]], ['r-flurry', 'r-bleed-edge']), 'flurry', 0));
  assert.ok(hits[0]!.damage < hits[1]!.damage && hits[1]!.damage < hits[2]!.damage);
});

test('Killing Flow: every second crit gives Momentum', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-crit-momentum', 'r-2']);
  foe(b).facing = 0; // its back is to the hero, so Weak Spot puts Vulnerable back after each hit
  vulnerable(b);
  hero(b).momentum = 0;
  play(b, 'flurry', 0);
  assert.equal(hero(b).momentum, 1 + 3 + 1, 'the attack, three crits, and one for the pair');
});

test('Blood Storm: one more strike for every hit landed this turn', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-blood-storm']);
  assert.equal(hitsOf(play(b, 'flurry', 0)).length, 6);
});

test('Vital Point: the last hit is Internal and passes Block; each turn start costs HP', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-chi-strike']);
  foe(b).block = 100;
  const events = play(b, 'flurry', 0);
  assert.deepEqual(hitsOf(events).map((h) => h.damage > 0), [false, false, true]);
  assert.ok(hero(b).hp < 100);
});

test('Burst Vein: every third Internal hit bursts, dazes and gives Block', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-chi-strike', 'r-heart-piercer']);
  const bursts = () => play(b, 'flurry', 0).filter((e) => e.type === 'strike' && e.kind === 'burst');
  assert.equal(bursts().length, 0);
  assert.equal(bursts().length, 0);
  const events = play(b, 'flurry', 0);
  assert.ok(events.some((e) => e.type === 'strike' && e.kind === 'burst'));
  assert.ok(events.some((e) => e.type === 'block' && e.unitId === HERO_ID));
});

test('Pressure Point: an Internal hit halves the Block it gains', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-chi-strike', 'r-rupture']);
  play(b, 'flurry', 0);
  assert.ok(foe(b).statuses.some((s) => s.id === 'brittle'));
});

test('Throwing Knife is Swift with 2 PP', () => {
  const b = arena([[8, 4]], ['r-dart']);
  play(b, 'throwing knife');
  play(b, 'throwing knife');
  assert.equal(b.tick, 0);
  assert.equal(choose(b, 'throwing knife'), undefined);
});

test('Shadow Needle: free once per enemy per turn, and it bounces, leaving the next Vulnerable', () => {
  const b = arena([[8, 4], [9, 4]], ['r-dart', 'r-shadow-needle']);
  foe(b).facing = 0; // back turned
  const knife = () => {
    const c = legalChoices(b, hero(b)).find((x) => x.action.id === 'throwing knife' && x.target?.q === 8);
    assert.ok(c);
    return resolveTurn(b, [c]);
  };
  assert.equal(hitsOf(knife()).length, 2);
  assert.ok(isVulnerable(b, 1));
  knife();
  knife();
  assert.ok(!legalChoices(b, hero(b)).some((c) => c.action.id === 'throwing knife'), 'one free throw from that enemy, no more');
});

test('mastery: three leaps in one turn count, and a mastery mid-fight adds its effect', () => {
  const b = arena([[6, 4]], ['r-dash', 'r-swift-step', 'r-endless-shadow', 'r-endless-shadow?mastery']);
  hero(b).turn = { 'pp:shadow leap': 1 };
  for (const [dir, n] of [[0, undefined], [3, undefined], [0, 1]] as const) {
    play(b, 'shadow leap', dir, 2);
    assert.equal(b.progress?.['r-endless-shadow'], n);
  }
  applyBuild(hero(b), MASTERY_BUILDS.find((x) => x.id === 'r-heart-piercer+mastered')!);
  assert.equal(hero(b).perks?.burstEvery, -1);
});
