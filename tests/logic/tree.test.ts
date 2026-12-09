import test from 'node:test';
import assert from 'node:assert/strict';
import { ACT_1 } from '../../src/content/acts.ts';
import { BUILDS, FIGHTS, HERO_ID, HERO_STATS, createBrawl } from '../../src/content/brawl.ts';
import { GROWTH } from '../../src/content/growth.ts';
import { NODES, TREE, TRUNK } from '../../src/content/tree.ts';
import { LAYOUT } from '../../src/content/treeLayout.ts';
import { stressTree } from '../../src/content/treeStress.ts';
import { getUnit } from '../../src/../src/logic/battle.ts';
import { enterRoom, finishFight, newRun, nextRooms } from '../../src/../src/logic/run.ts';
import { type TreeNode, canPick, canRefund, heroFrom, lockPicks, makeTree, newCharacter, pick, refund, runPoints, treeProblems } from '../../src/../src/logic/tree.ts';

const buildIds = new Set(BUILDS.map((b) => b.id));

test('the tree is sound: one root, real links, no links between directions, everything reachable and placed', () => {
  assert.deepEqual(treeProblems(NODES, buildIds, LAYOUT), []);
});

test('a thousand nodes pass the same checks', () => {
  const { nodes, layout } = stressTree();
  assert.ok(nodes.length >= 1000, `${nodes.length}`);
  assert.deepEqual(treeProblems(nodes, buildIds, layout), []);
});

test('the checks catch a broken tree', () => {
  const n = (id: string, parents: string[], direction?: string): TreeNode => ({ id, kind: 'minor', parents, cost: 2, keywords: [], ...(direction ? { direction } : {}) });
  const bad = [{ id: 'r', kind: 'root', cost: 0, keywords: [] } as TreeNode, n('a', ['r'], 'Mage'), n('b', ['a', 'c'], 'Archer'), n('c', ['r'], 'Archer'), n('x', ['y']), n('y', ['x']), n('lost', ['nope'])];
  const problems = treeProblems(bad, buildIds, new Map([['r', 0]]));
  for (const p of ['b: linked to a in another direction', 'x: not reachable from the root, or in a loop', 'lost: no parent nope', 'a: no position']) assert.ok(problems.includes(p), p);
});

test('picking: only next to what you have, with enough points; the root is always yours', () => {
  const c = newCharacter('c1', 4);
  assert.ok(!canPick(TREE, c, 'dash'), 'not connected yet');
  assert.ok(canPick(TREE, c, 'kick'));
  pick(TREE, c, 'kick');
  pick(TREE, c, 'dash');
  assert.equal(c.points, 0);
  assert.ok(!canPick(TREE, c, 'brace'), 'no points left');
  assert.throws(() => pick(TREE, c, 'brace'));
});

test('a route that splits and rejoins: either side opens the node where they meet', () => {
  const c = newCharacter('c1', 100);
  for (const id of [...TRUNK, 'dash-cut', 'dash-reach']) pick(TREE, c, id);
  assert.ok(canPick(TREE, c, 'dash-flow'));
  pick(TREE, c, 'dash-flow');
  pick(TREE, c, 'dash-edge');
  // Dash Flow still hangs on Sharp Dash, so Long Dash can go; Cutting Dash can't.
  assert.ok(canRefund(TREE, c, 'dash-reach'));
  refund(TREE, c, 'dash-reach');
  assert.ok(!canRefund(TREE, c, 'dash-cut'));
});

test('refunds: free for picks since the last run, never after a run started with them', () => {
  const c = newCharacter('c1', 10);
  pick(TREE, c, 'kick');
  pick(TREE, c, 'dash');
  assert.ok(!canRefund(TREE, c, 'kick'), 'dash grows from it');
  refund(TREE, c, 'dash');
  assert.deepEqual([c.points, c.picked], [8, ['kick']]);
  lockPicks(c);
  assert.ok(!canRefund(TREE, c, 'kick'));
});

test('the hero a tree makes: minors add stats, every pick works in the fight, and small steps stack', () => {
  const c = newCharacter('c1', 100);
  for (const id of [...TRUNK, 'w-hp', 'dash-cut', 'dash-edge', 'dash-reach', 'a-power', 'bow']) pick(TREE, c, id);
  const { stats, builds } = heroFrom(TREE, c, HERO_STATS);
  assert.deepEqual([stats.maxHp, stats.power], [110, 12]);
  const hero = getUnit(createBrawl(FIGHTS[1]!, BUILDS.filter((b) => builds.includes(b.id)), { hp: stats.maxHp, stats }), HERO_ID);
  assert.deepEqual(hero.skills.map((s) => s.id), ['step', 'arrow shot', 'dash', 'kick', 'unleash', 'brace']);
  assert.deepEqual(hero.skills.find((s) => s.id === 'dash')!.effect, { type: 'dash', range: 3, powerPercent: 200 });
});

test('an empty tree: Step and Punch only', () => {
  const { builds } = heroFrom(TREE, newCharacter('c1'), HERO_STATS);
  const hero = getUnit(createBrawl(FIGHTS[1]!, BUILDS.filter((b) => builds.includes(b.id))), HERO_ID);
  assert.deepEqual(hero.skills.map((s) => s.id), ['step', 'punch']);
});

test('a run pays a point per room left alive: a win pays 10, a death pays the rooms before it', () => {
  const run = newRun(ACT_1, GROWTH, 1, HERO_STATS);
  assert.equal(runPoints(run), 0);
  enterRoom(run, nextRooms(run)[0]!.id);
  finishFight(run, 50);
  enterRoom(run, nextRooms(run)[0]!.id);
  assert.equal(runPoints(run), 1, 'in the second fight');
  finishFight(run, 0);
  assert.equal(runPoints(run), 1, 'died in it');
  const won = { ...run, state: 'won' as const, path: Array.from({ length: 10 }, (_, i) => i) };
  assert.equal(runPoints(won), 10);
});

test('an easier fight keeps a share of each kind of enemy, with less HP, rounded up', () => {
  const warband = FIGHTS.find((f) => f.name === 'Warband')!;
  const enemies = (share: number, hp: number) => createBrawl(warband, [], undefined, { share, hp }).units.filter((u) => u.team === 'enemy');
  assert.equal(enemies(100, 100).length, 9);
  assert.deepEqual(enemies(50, 50).map((u) => [u.kind, u.hp]), [['chief', 100], ['goblin', 20], ['goblin', 20], ['flailer', 15], ['archer', 10]]);
});

test('a tree made from plain data works the same', () => {
  const tiny = makeTree([{ id: 'r', kind: 'root', cost: 0, keywords: [] }, { id: 'a', kind: 'minor', parents: ['r'], cost: 1, modifiers: [{ stat: 'defense', add: 5 }], keywords: [] }]);
  const c = newCharacter('c', 1);
  pick(tiny, c, 'a');
  assert.equal(heroFrom(tiny, c, HERO_STATS).stats.defense, 5);
});
