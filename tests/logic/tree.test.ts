import test from 'node:test';
import assert from 'node:assert/strict';
import { ACT_1 } from '../../src/content/acts.ts';
import { BUILDS, FIGHTS, HERO_ID, HERO_STATS, createBrawl } from '../../src/content/brawl.ts';
import { GROWTH } from '../../src/content/growth.ts';
import { NODES, TREE, TRUNK } from '../../src/content/tree.ts';
import { keywordsIn, misspelledKeywords, splitKeywords } from '../../src/content/keywords.ts';
import { LAYOUT } from '../../src/content/treeLayout.ts';
import { nodeText } from '../../src/ui/cards.ts';
import { stressTree } from '../../src/content/treeStress.ts';
import { getUnit } from '../../src/logic/battle.ts';
import { enterRoom, finishFight, newRun, nextRooms, pickAugment } from '../../src/logic/run.ts';
import { type TreeNode, canPick, canRefund, heroFrom, lockPicks, makeTree, newCharacter, pick, refund, runPoints, treeProblems } from '../../src/logic/tree.ts';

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

test('picking: only next to what you have, with enough points; the first trunk nodes are free and Kick costs 1', () => {
  const c = newCharacter('c1', 1);
  assert.ok(!canPick(TREE, c, 'kick'), 'not connected yet');
  pick(TREE, c, 't-hp');
  pick(TREE, c, 't-power');
  pick(TREE, c, 'kick');
  assert.equal(c.points, 0);
  assert.ok(!canPick(TREE, c, 't-hp2'), 'no points left');
  assert.throws(() => pick(TREE, c, 't-hp2'));
});

test('each direction gives its own skills, and nothing links two directions', () => {
  assert.deepEqual(['dash', 'brace', 'unleash'].map((id) => TREE.get(id)!.direction), ['Rogue', 'Warrior', 'Mage']);
  const c = newCharacter('c1', 100);
  for (const id of [...TRUNK, 'r-power', 'dash']) pick(TREE, c, id);
  assert.ok(!canPick(TREE, c, 'bow') && !canPick(TREE, c, 'unleash'), 'Rogue opens nothing in Archer or Mage');
});

test('a route that splits and rejoins: either side opens the node where they meet', () => {
  const c = newCharacter('c1', 100);
  for (const id of [...TRUNK, 'r-power', 'dash', 'dash-cut', 'dash-reach']) pick(TREE, c, id);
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
  pick(TREE, c, 't-hp');
  pick(TREE, c, 't-power');
  pick(TREE, c, 'kick');
  assert.ok(!canRefund(TREE, c, 't-power'), 'Kick grows from it');
  refund(TREE, c, 'kick');
  assert.deepEqual([c.points, c.picked], [10, ['t-hp', 't-power']]);
  lockPicks(c);
  assert.ok(!canRefund(TREE, c, 't-power'));
});

test('the hero a tree makes: minors add stats, every pick works in the fight, and small steps stack', () => {
  const c = newCharacter('c1', 100);
  for (const id of [...TRUNK, 'w-hp', 'brace', 'r-power', 'dash', 'm-power', 'unleash', 'dash-cut', 'dash-edge', 'dash-reach', 'a-power', 'bow']) pick(TREE, c, id);
  const { stats, builds } = heroFrom(TREE, c, HERO_STATS);
  assert.deepEqual([stats.maxHp, stats.power], [125, 19]);
  const hero = getUnit(createBrawl(FIGHTS[1]!, BUILDS.filter((b) => builds.includes(b.id)), { hp: stats.maxHp, stats }), HERO_ID);
  assert.deepEqual(hero.skills.map((s) => s.id), ['step', 'arrow shot', 'dash', 'kick', 'unleash', 'brace']);
  assert.deepEqual(hero.skills.find((s) => s.id === 'dash')!.effect, { type: 'dash', range: 3, powerPercent: 200 });
});

test('an empty tree: Step and Punch only', () => {
  const { builds } = heroFrom(TREE, newCharacter('c1'), HERO_STATS);
  const hero = getUnit(createBrawl(FIGHTS[1]!, BUILDS.filter((b) => builds.includes(b.id))), HERO_ID);
  assert.deepEqual(hero.skills.map((s) => s.id), ['step', 'punch']);
});

test('a run pays a point per room fought in, the one you fall in too; abandoning pays the rooms left alive', () => {
  const run = newRun(ACT_1, GROWTH, 1, HERO_STATS);
  pickAugment(run, 0);
  assert.equal(runPoints(run), 0);
  enterRoom(run, nextRooms(run)[0]!.id);
  assert.equal(runPoints(run, true), 0, 'abandoned in the first fight');
  finishFight(run, 0);
  assert.equal(runPoints(run), 1, 'fell in the first room: enough for Kick');
  const second = newRun(ACT_1, GROWTH, 1, HERO_STATS);
  pickAugment(second, 0);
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
  assert.ok(has('Dash').includes('dash-flow') && has('Dash').includes('dash'));
  assert.ok(has('Momentum').includes('dash-flow'));
});
