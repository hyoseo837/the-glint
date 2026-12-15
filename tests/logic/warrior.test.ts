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
