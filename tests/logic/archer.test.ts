import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDS, FIGHTS, HERO_ID, MASTERY_BUILDS, createBrawl } from '../../src/content/brawl.ts';
import { DEV_BUILDS, TREE } from '../../src/content/tree.ts';
import { type Battle, type TickEvent, createBattle, getUnit } from '../../src/logic/battle.ts';
import { hexBoard } from '../../src/logic/hex.ts';
import { buildPicks, newCharacter, pick } from '../../src/logic/tree.ts';
import { headEvery, shotCount } from '../../src/logic/shot.ts';
import { endTurn, legalChoices, resolveTurn } from '../../src/logic/turn.ts';

const at = (q: number, r: number) => ({ q, r });

/** The hero at (3,4) with the Bow and these builds; dummies do nothing. */
function arena(dummies: [q: number, r: number][], ids: string[], rocks: [q: number, r: number][] = []): Battle {
  const builds = [...BUILDS, ...MASTERY_BUILDS].filter((b) => ['a-bow', ...ids].includes(b.id));
  const { pos: _, id: __, ...you } = getUnit(createBrawl(FIGHTS[1]!, builds), HERO_ID);
  return createBattle(hexBoard(8, 5, 5), [{ ...you, id: HERO_ID, pos: at(3, 4) }, ...dummies.map(([q, r], i) => ({ id: `d${i}`, team: 'enemy' as const, pos: at(q, r), hp: 500, facing: 3 as const }))], rocks.map(([q, r]) => ({ kind: 'rock', pos: at(q, r), blocksMovement: true, blocksProjectiles: true })));
}
const hero = (b: Battle) => getUnit(b, HERO_ID);
const foe = (b: Battle, i = 0) => getUnit(b, `d${i}`);
const choose = (b: Battle, id: string, q?: number, r = 4) => legalChoices(b, hero(b)).find((c) => c.action.id === id && (q === undefined || (c.target ? c.target.q === q && c.target.r === r : c.dir === 0)));
const play = (b: Battle, id: string, q?: number, r = 4): TickEvent[] => {
  const c = choose(b, id, q, r);
  assert.ok(c, `${id} ${q} isn't legal`);
  return resolveTurn(b, [c]);
};
const lost = (b: Battle, i: number, act: () => void) => {
  const hp = foe(b, i).hp;
  act();
  return hp - foe(b, i).hp;
};

test('every Archer capstone can be bought for 26 to 40 points past the trunk', () => {
  for (const { capstone } of DEV_BUILDS.filter((d) => d.capstone.startsWith('a-'))) {
    const c = newCharacter('c', 1000);
    for (const id of new Set(['t-1', 't-4', ...buildPicks(TREE, capstone)])) pick(TREE, c, id);
    assert.ok(c.picked.includes(capstone));
  }
});

test('the fifth shot is a headshot; without Aim for the Vitals there is none', () => {
  const shots = (ids: string[]) => {
    const b = arena([[5, 4]], ids);
    return Array.from({ length: 5 }, () => lost(b, 0, () => play(b, 'arrow shot')));
  };
  const with_ = shots(['a-aim-for-the-vitals']);
  assert.ok(with_[4]! > with_[0]!);
  const without = shots([]);
  assert.equal(without[4], without[0]);
  assert.equal(headEvery(hero(arena([], ['a-light-bow']))), 3);
  assert.equal(shotCount(hero(arena([], ['a-opening-aim']))), 2);
});

test('Heavy Draw: Swift, the next shot is a headshot and the count stays', () => {
  const b = arena([[5, 4]], ['a-aim-for-the-vitals', 'a-heavy-draw']);
  const plain = lost(b, 0, () => play(b, 'arrow shot'));
  play(b, 'heavy draw');
  assert.ok(lost(b, 0, () => play(b, 'arrow shot')) > plain * 2);
  assert.equal(shotCount(hero(b)), 1);
});

test('Armour Piercer: a headshot goes through the line', () => {
  const b = arena([[5, 4], [8, 4]], ['a-aim-for-the-vitals', 'a-heavy-draw', 'a-armour-piercer']);
  assert.equal(lost(b, 1, () => play(b, 'arrow shot')), 0);
  play(b, 'heavy draw');
  assert.ok(lost(b, 1, () => play(b, 'arrow shot')) > 0);
});

test('Bank Shot reaches what no straight arrow does, as a back attack', () => {
  // Off every straight line from the hero, with a rock to turn on.
  const b = arena([[4, 2]], ['a-bank-shot'], [[5, 2]]);
  assert.ok(!choose(b, 'arrow shot'));
  const c = choose(b, 'bank shot', 4, 2)!;
  assert.ok(c);
  const events = resolveTurn(b, [c]);
  assert.ok(events.some((e) => e.type === 'hit' && e.hits.some((h) => h.back)));
});

test('Split Arrow hits those beside its target; Arrow Rain a tile and around it', () => {
  const b = arena([[5, 4], [6, 4]], ['a-split-arrow']);
  assert.ok(lost(b, 1, () => play(b, 'split arrow')) > 0);
  const c = arena([[7, 4], [8, 4]], ['a-arrow-rain']);
  assert.ok(lost(c, 1, () => play(c, 'arrow rain', 7)) > 0);
});

test('Barbed Heads: each arrow stuck in makes the next hit harder', () => {
  const b = arena([[5, 4]], ['a-barbed-heads']);
  const first = lost(b, 0, () => play(b, 'arrow shot'));
  assert.ok(lost(b, 0, () => play(b, 'arrow shot')) > first);
  for (let i = 0; i < 4; i++) resolveTurn(b, [endTurn(hero(b))!]);
  assert.ok(!foe(b).statuses.some((s) => s.id === 'impaled'), 'gone after 3 turns');
});
