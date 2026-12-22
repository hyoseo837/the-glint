import test from 'node:test';
import assert from 'node:assert/strict';
import { ACT_1 } from '../../src/content/acts.ts';
import { BUILDS, FIGHTS, HERO_ID, HERO_STATS, createBrawl } from '../../src/content/brawl.ts';
import { GROWTH } from '../../src/content/growth.ts';
import { NODES, TREE, TRUNK, TUTORIAL_POINTS, oldCost } from '../../src/content/tree.ts';
import { keywordsIn, misspelledKeywords, splitKeywords } from '../../src/content/keywords.ts';
import { ANGLE, LAYOUT, type Spot } from '../../src/content/treeLayout.ts';
import { nodeText } from '../../src/ui/cards.ts';
import { stressTree } from '../../src/content/treeStress.ts';
import { type ActionDef, getUnit } from '../../src/logic/battle.ts';
import { endTurn, legalChoices, resolveTurn } from '../../src/logic/turn.ts';
import { enterRoom, finishFight, newRun, nextRooms } from '../../src/logic/run.ts';
import { type TreeNode, canPick, canRefund, grantTutorial, heroFrom, lockPicks, makeTree, newCharacter, pick, refund, refundAll, runPoints, treeProblems } from '../../src/logic/tree.ts';

const buildIds = new Set(BUILDS.map((b) => b.id));
const masteries = new Set(BUILDS.filter((b) => b.mastery).map((b) => b.id));

test('the tree is sound: one root, real links, no links between directions, everything reachable and placed', () => {
  assert.deepEqual(treeProblems(NODES, buildIds, LAYOUT, masteries), []);
});

test('a thousand nodes pass the same checks', () => {
  const { nodes, layout } = stressTree();
  assert.ok(nodes.length >= 1000, `${nodes.length}`);
  assert.deepEqual(treeProblems(nodes, buildIds, layout, masteries), []);
});

test('the checks catch a broken tree', () => {
  const n = (id: string, parents: string[], direction?: string): TreeNode => ({ id, kind: 'minor', parents, cost: 2, ...(direction ? { direction } : {}) });
  const bad = [{ id: 'r', kind: 'root', cost: 0 } as TreeNode, n('a', ['r'], 'Mage'), n('b', ['a', 'c'], 'Archer'), n('c', ['r'], 'Archer'), n('x', ['y']), n('y', ['x']), n('lost', ['nope'])];
  const problems = treeProblems(bad, buildIds, new Map([['r', 0]]), masteries);
  for (const p of ['b: linked to a in another direction', 'x: not reachable from the root, or in a loop', 'lost: no parent nope', 'a: no position']) assert.ok(problems.includes(p), p);
});

test('picking: only next to what you have, with enough points; the tutorial pays for Kick and Catch Your Breath, once', () => {
  const c = newCharacter('c1');
  assert.ok(grantTutorial(c, TUTORIAL_POINTS));
  assert.ok(!grantTutorial(c, TUTORIAL_POINTS), 'once');
  assert.ok(!canPick(TREE, c, 't-kick'), 'not connected yet');
  for (const id of ['t-1', 't-kick', 't-3', 't-4']) pick(TREE, c, id);
  assert.ok(c.points >= 0);
  assert.ok(!canPick(TREE, c, 't-kick'), 'picked already');
});

test('refunds: free for picks since the last run, never after a run started with them', () => {
  const c = newCharacter('c1', 10);
  pick(TREE, c, 't-1');
  pick(TREE, c, 't-kick');
  assert.ok(!canRefund(TREE, c, 't-1'), 'Kick grows from it');
  refund(TREE, c, 't-kick');
  assert.deepEqual([c.points, c.picked], [10, ['t-1']]);
  lockPicks(c);
  assert.ok(!canRefund(TREE, c, 't-1'));
});

test('a route that splits and rejoins: either side opens the node where they meet', () => {
  const n = (id: string, parents: string[]): TreeNode => ({ id, kind: 'minor', parents, cost: 1 });
  const tree = makeTree([{ id: 'r', kind: 'root', cost: 0 }, n('a', ['r']), n('b', ['a']), n('c', ['a']), n('d', ['b', 'c'])]);
  const c = newCharacter('c1', 10);
  for (const id of ['a', 'b', 'd', 'c']) pick(tree, c, id);
  assert.ok(canRefund(tree, c, 'b'));
  refund(tree, c, 'b');
  assert.ok(!canRefund(tree, c, 'c'));
});

test('an old character gets every point back and an empty tree', () => {
  const c = { ...newCharacter('c1', 3), picked: ['t-hp', 't-power', 'kick', 't-hp2', 'dash'], loadout: ['dash', 'kick'], attack: 'bow' };
  refundAll(c, oldCost);
  assert.deepEqual([c.points, c.picked, c.loadout, c.attack, c.taught], [3 + 0 + 0 + 1 + 4 + 6, [], [], null, true]);
});

test('the trunk: its stats add up, and it brings Kick and Catch Your Breath', () => {
  const c = newCharacter('c1', 100);
  for (const id of TRUNK) pick(TREE, c, id);
  const { stats, builds } = heroFrom(TREE, c, HERO_STATS);
  assert.ok(stats.maxHp > HERO_STATS.maxHp && stats.power > HERO_STATS.power);
  assert.deepEqual(builds, ['kick', 't-3']);
});

test('Catch Your Breath: End Turn gives Block only if nothing was done this turn', () => {
  const swift: ActionDef = { id: 'twice', windup: 0, active: 1, recovery: 0, pp: 2, tags: ['swift'], effect: { type: 'block', powerPercent: 0, pattern: [{ q: 0, r: 0 }] } };
  const blockOnPass = (first: boolean) => {
    const b = createBrawl(FIGHTS[1]!, BUILDS.filter((x) => x.id === 't-3'));
    const hero = getUnit(b, HERO_ID);
    hero.skills.push(swift);
    if (first) resolveTurn(b, [legalChoices(b, hero).find((x) => x.action.id === 'twice')!]);
    return resolveTurn(b, [endTurn(hero)!]).some((e) => e.type === 'block' && e.unitId === HERO_ID && e.amount > 0);
  };
  assert.deepEqual([blockOnPass(false), blockOnPass(true)], [true, false]);
});

test('an empty tree: Step and Punch only', () => {
  const { builds } = heroFrom(TREE, newCharacter('c1'), HERO_STATS);
  const hero = getUnit(createBrawl(FIGHTS[1]!, BUILDS.filter((b) => builds.includes(b.id))), HERO_ID);
  assert.deepEqual(hero.skills.map((s) => s.id), ['step', 'punch']);
});

test('a run pays a point per room fought in, the one you fall in too; abandoning pays the rooms left alive', () => {
  const run = newRun(ACT_1, GROWTH, 1, HERO_STATS);
  assert.equal(runPoints(run), 0);
  enterRoom(run, nextRooms(run)[0]!.id);
  assert.equal(runPoints(run, true), 0, 'abandoned in the first fight');
  finishFight(run, 0);
  assert.equal(runPoints(run), 1, 'fell in the first room: enough for Kick');
  const second = newRun(ACT_1, GROWTH, 1, HERO_STATS);
  enterRoom(second, nextRooms(second)[0]!.id);
  finishFight(second, 50);
  enterRoom(second, nextRooms(second)[0]!.id);
  assert.equal(runPoints(second, true), 1, 'abandoned in the second fight');
  const won = { ...run, state: 'won' as const, path: Array.from({ length: 10 }, (_, i) => i) };
  assert.equal(runPoints(won), 10);
});

test('a tree made from plain data works the same', () => {
  const tiny = makeTree([{ id: 'r', kind: 'root', cost: 0 }, { id: 'a', kind: 'minor', parents: ['r'], cost: 1, modifiers: [{ stat: 'defense', add: 5 }] }]);
  const c = newCharacter('c', 1);
  pick(tiny, c, 'a');
  assert.equal(heroFrom(tiny, c, HERO_STATS).stats.defense, 5);
});

test('node keywords come from the description, written one way, and link nodes', () => {
  assert.deepEqual(keywordsIn('Spend 2 Momentum: Dash through. Max HP +10; Power +2.'), ['Momentum', 'Dash', 'Max HP', 'Power']);
  assert.deepEqual(splitKeywords('Into a Keg: boom').map((p) => p.keyword?.term ?? p.text), ['Into a ', 'Keg', ': boom']);
  // Every keyword in the tree is spelled exactly as listed, so it links.
  for (const n of NODES) assert.deepEqual(misspelledKeywords(nodeText(n)), [], n.id);
  const has = (term: string) => NODES.filter((n) => keywordsIn(nodeText(n)).includes(term)).map((n) => n.id);
  assert.ok(has('Block').includes('t-3'));
});

test('every direction stays in its own 60° slice, with no two nodes on each other and no links crossing', () => {
  const links = NODES.flatMap((n) => (n.parents ?? []).map((p) => [p, n.id] as const));
  const at = (id: string) => LAYOUT.get(id)!;
  const side = (a: Spot, b: Spot, c: Spot) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
  for (const n of NODES.filter((n) => n.direction)) {
    const off = ((((Math.atan2(at(n.id).x, -at(n.id).y) * 180) / Math.PI - ANGLE[n.direction as keyof typeof ANGLE] + 540) % 360) - 180);
    assert.ok(Math.abs(off) < 30, `${n.id} is ${Math.round(off)}° from the middle of ${n.direction}`);
  }
  const ids = NODES.map((n) => n.id);
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => assert.ok(Math.hypot(at(a).x - at(b).x, at(a).y - at(b).y) >= 33, `${a} on ${b}`)));
  links.forEach(([a, b], i) =>
    links.slice(i + 1).forEach(([c, d]) => {
      if (a === c || a === d || b === c || b === d) return;
      const [A, B, C, D] = [at(a), at(b), at(c), at(d)];
      assert.ok(side(A, B, C) * side(A, B, D) >= 0 || side(C, D, A) * side(C, D, B) >= 0, `${a}-${b} crosses ${c}-${d}`);
    }),
  );
});
