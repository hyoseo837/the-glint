import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDS, FIGHTS, HERO_ID, createBrawl } from '../content/brawl.ts';
import { type ActionDef, type Battle, createBattle, getUnit } from './battle.ts';
import { hexBoard, hexToward } from './hex.ts';
import { type Choice, enemiesDecide, legalChoices, preview, resolveTurn } from './turn.ts';

const at = (q: number, r: number) => ({ q, r });
const club: ActionDef = { id: 'club', windup: 0, active: 1, recovery: 1, effect: { type: 'hit', powerPercent: 100, pattern: [at(1, 0), at(2, 0)] } };

/** The prototype's hero at (5,4) with dummies in front; no enemy acts unless it's given a skill. */
function arena(dummies: [q: number, r: number, hp?: number][], mode: 'fight' | 'walk' = 'fight', build?: string, skills: ActionDef[] = []): Battle {
  const base = createBrawl(FIGHTS[1]!, mode, BUILDS.filter((b) => b.id === build));
  const hero = getUnit(base, HERO_ID);
  return createBattle(hexBoard(8, 5, 5), [
    { id: HERO_ID, team: 'player', pos: at(5, 4), hp: 100, stats: hero.stats, momentum: 4, skills: hero.skills, triggers: hero.triggers },
    ...dummies.map(([q, r, hp], i) => ({ id: `d${i}`, team: 'enemy' as const, pos: at(q, r), hp: hp ?? 100, facing: 3 as const, stats: { critDamage: 100 }, skills })),
  ]);
}
const hero = (b: Battle) => getUnit(b, HERO_ID);
const pickChoice = (b: Battle, id: string, dir?: number, distance?: number): Choice => {
  const c = legalChoices(b, hero(b)).find((x) => x.action.id === id && (dir === undefined || x.dir === dir) && x.distance === distance);
  assert.ok(c, `${id} ${dir} ${distance} isn't legal`);
  return c;
};

test('every brawl fight can be set up and started, in both modes with every pair of builds', () => {
  for (const fight of FIGHTS) for (const mode of ['fight', 'walk'] as const) for (const x of BUILDS) for (const y of BUILDS) enemiesDecide(createBrawl(fight, mode, x === y ? [x] : [x, y]));
});

test('swinging costs nothing and earns Momentum per enemy; lunging is legal only if it hits, for half', () => {
  const b = arena([[6, 4], [8, 4]]);
  resolveTurn(b, [pickChoice(b, 'swing', 0)]);
  assert.equal(getUnit(b, 'd0').hp, 80);
  assert.equal(hero(b).momentum, 5);
  const far = arena([[7, 4]]);
  assert.deepEqual(legalChoices(far, hero(far)).filter((c) => c.action.id === 'swing').map((c) => c.dir).sort(), [0]);
  resolveTurn(far, [pickChoice(far, 'swing', 0)]);
  assert.deepEqual(hero(far).pos, at(6, 4));
  assert.equal(getUnit(far, 'd0').hp, 90);
});

test('walking: plain steps anywhere, no lunge', () => {
  const b = arena([[7, 4]], 'walk');
  assert.equal(legalChoices(b, hero(b)).filter((c) => c.action.id === 'step').length, 6);
  assert.equal(legalChoices(b, hero(b)).filter((c) => c.action.id === 'swing').length, 0);
});

test('a dash costs 2 Momentum, hits who it passes, and is stopped by rocks and an empty bar', () => {
  const b = arena([[6, 4]]);
  resolveTurn(b, [pickChoice(b, 'dash', 0, 2)]);
  assert.deepEqual(hero(b).pos, at(7, 4));
  assert.equal(getUnit(b, 'd0').hp, 90);
  assert.equal(hero(b).momentum, 2);
  hero(b).momentum = 1;
  assert.ok(!legalChoices(b, hero(b)).some((c) => c.action.id === 'dash'));
  const rocky = createBrawl(FIGHTS[1]!, 'fight', []);
  hero(rocky).pos = at(5, 3); // right of the rock at (4,3)
  assert.ok(!legalChoices(rocky, hero(rocky)).some((c) => c.action.id === 'dash' && c.dir === 3));
});

test('bracing halves damage; being hit earns Momentum', () => {
  const b = arena([[6, 4]], 'fight', undefined, [club]);
  enemiesDecide(b);
  resolveTurn(b, [pickChoice(b, 'brace')]);
  assert.equal(hero(b).hp, 95);
  assert.equal(hero(b).momentum, 5);
});

test('shoving into something hurts both', () => {
  const b = arena([[6, 4], [7, 4]]);
  resolveTurn(b, [pickChoice(b, 'shove', 0)]);
  assert.equal(getUnit(b, 'd0').hp, 80); // 10 + 10
  assert.equal(getUnit(b, 'd1').hp, 90);
  assert.ok(!legalChoices(b, hero(b)).some((c) => c.action.id === 'shove'), 'on cooldown');
});

test('Reaper: explosions chain, end, and heal per kill', () => {
  const b = arena([[6, 4, 20], [7, 4, 20], [8, 4, 20], [10, 4, 20]], 'fight', 'reaper');
  hero(b).hp = 50;
  resolveTurn(b, [pickChoice(b, 'swing', 0)]);
  assert.deepEqual(b.units.map((u) => u.id), [HERO_ID, 'd3']);
  assert.equal(hero(b).hp, 59);
});

test('Thorns hurts whoever hits you, and such a kill heals', () => {
  const b = arena([[7, 4, 20]], 'fight', 'thorns', [club]);
  enemiesDecide(b);
  resolveTurn(b, [pickChoice(b, 'brace')]);
  assert.equal(b.units.length, 1);
  assert.equal(hero(b).hp, 98); // 5 lost, 3 healed
});

test('Wind: dashing through enemies hurts more and pays Momentum back', () => {
  const b = arena([[6, 4], [7, 4]], 'fight', 'wind');
  resolveTurn(b, [pickChoice(b, 'dash', 0, 3)]);
  assert.equal(getUnit(b, 'd0').hp, 80);
  assert.equal(hero(b).momentum, 4);
});

test('Breaker: a shoved enemy hits its allies too, for double', () => {
  const b = arena([[6, 4], [7, 4], [4, 4]], 'fight', 'breaker', [club]); // d0 is held in place by d1; d2 stands behind the hero
  enemiesDecide(b);
  resolveTurn(b, [pickChoice(b, 'shove', 0)]);
  assert.equal(getUnit(b, 'd2').hp, 80);
});

test('unleash: 6 Momentum, everything within 2, backs judged per victim', () => {
  const b = arena([[6, 4], [4, 4], [7, 4], [8, 4]]);
  hero(b).momentum = 6;
  resolveTurn(b, [pickChoice(b, 'unleash')]);
  // All face left: the one on the hero's left is hit in the back.
  assert.deepEqual(['d0', 'd1', 'd2', 'd3'].map((id) => getUnit(b, id).hp), [70, 55, 70, 100]);
  assert.equal(hero(b).momentum, 0);
});

test('two players choose, then everything resolves together', () => {
  const b = arena([[6, 4]]);
  const p1 = hero(b);
  b.units.push({ ...structuredClone(p1), id: 'p2', pos: at(7, 4) });
  const swing = (id: string, dir: number) => legalChoices(b, getUnit(b, id)).find((c) => c.action.id === 'swing' && c.dir === dir)!;
  resolveTurn(b, [swing(HERO_ID, 0), swing('p2', 3)]);
  assert.equal(getUnit(b, 'd0').hp, 50); // 20 in front, 30 in the back
});

test('a saved fight plays on exactly the same, and looking ahead changes nothing', () => {
  const b = createBrawl(FIGHTS[2]!, 'fight', [BUILDS[1]!, BUILDS[3]!]);
  enemiesDecide(b);
  for (let i = 0; i < 4; i++) {
    const saved = JSON.parse(JSON.stringify(b)) as Battle;
    const choices = legalChoices(b, hero(b));
    const c = choices[(i * 7) % choices.length]!;
    const before = JSON.stringify(b);
    const seen = preview(b, c);
    assert.equal(JSON.stringify(b), before);
    const hp = hero(b).hp;
    resolveTurn(b, [c]);
    resolveTurn(saved, [JSON.parse(JSON.stringify(c)) as Choice]);
    assert.deepEqual(JSON.parse(JSON.stringify(saved)), JSON.parse(JSON.stringify(b)));
    assert.equal(hero(b).hp, hp - seen.hpLost + seen.healed);
  }
});

test('hexToward picks the nearest of the six directions', () => {
  assert.equal(hexToward(at(0, 0), at(2, 0)), 0);
  assert.equal(hexToward(at(0, 0), at(-2, 2)), 4);
  assert.equal(hexToward(at(0, 0), at(1, -3)), 2);
});
