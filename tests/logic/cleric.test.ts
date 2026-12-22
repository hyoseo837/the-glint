import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDS, FIGHTS, HERO_ID, MASTERY_BUILDS, createBrawl } from '../../src/content/brawl.ts';
import { type Battle, type TickEvent, createBattle, getUnit } from '../../src/logic/battle.ts';
import { hexBoard } from '../../src/logic/hex.ts';
import { endTurn, enemiesDecide, legalChoices, resolveTurn } from '../../src/logic/turn.ts';

const at = (q: number, r: number) => ({ q, r });

/** The hero at (3,4) with these builds and plenty of Mana; dummies do nothing. */
function arena(dummies: [q: number, r: number][], ids: string[]): Battle {
  const builds = [...BUILDS, ...MASTERY_BUILDS].filter((b) => ids.includes(b.id));
  const { pos: _, id: __, ...you } = getUnit(createBrawl(FIGHTS[1]!, builds), HERO_ID);
  const b = createBattle(hexBoard(8, 5, 5), [{ ...you, id: HERO_ID, pos: at(3, 4) }, ...dummies.map(([q, r], i) => ({ id: `d${i}`, team: 'enemy' as const, pos: at(q, r), hp: 500, facing: 3 as const }))]);
  hero(b).stats.maxMana = hero(b).mana = 20;
  return b;
}
const hero = (b: Battle) => getUnit(b, HERO_ID);
const foe = (b: Battle, i = 0) => getUnit(b, `d${i}`);
const has = (b: Battle, id: string, i = 0) => foe(b, i).statuses.some((s) => s.id === id);
const choose = (b: Battle, id: string, q?: number, r = 4) => legalChoices(b, hero(b)).find((c) => c.action.id === id && (q === undefined || (c.target?.q === q && c.target.r === r)));
const play = (b: Battle, id: string, q?: number, r = 4): TickEvent[] => {
  const c = choose(b, id, q, r);
  assert.ok(c, `${id} ${q} isn't legal`);
  return resolveTurn(b, [c]);
};
const punch = (b: Battle) => resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'punch' && c.dir === 0)!]);

test('a talisman waits under an enemy, and your hit on it sets it off on everyone around', () => {
  const b = arena([[4, 4], [5, 4]], ['m-five-element-talisman']);
  play(b, 'talisman', 4);
  assert.equal(b.tick, 0, 'Swift');
  assert.equal(foe(b, 1).hp, 500);
  punch(b);
  assert.equal(b.talismans!.length, 0);
  assert.ok(foe(b, 1).hp < 500);
});

const slam = { id: 'slam it', windup: 0, active: 1, recovery: 0, tags: ['melee' as const], effect: { type: 'hit' as const, powerPercent: 100, pattern: [{ q: 1, r: 0 }] } };
const attacked = (b: Battle) => {
  foe(b).skills = [slam];
  foe(b).stats.power = 20;
  enemiesDecide(b);
};

test('Battle Heal heals, and Healing Wave turns it on the enemies beside', () => {
  const b = arena([[4, 4]], ['c-battle-heal', 'c-healing-wave']);
  hero(b).hp = 50;
  play(b, 'battle heal');
  assert.ok(hero(b).hp > 50);
  assert.ok(foe(b).hp < 500);
});

test('Overheal becomes Grace, and the next hit spends it', () => {
  const b = arena([[4, 4]], ['c-battle-heal', 'c-overflowing-life']);
  play(b, 'battle heal');
  const grace = hero(b).grace!;
  assert.ok(grace > 0);
  const plain = structuredClone(b);
  delete hero(plain).grace;
  punch(plain);
  punch(b);
  assert.equal(foe(plain).hp - foe(b).hp, grace);
  assert.ok(!hero(b).grace);
});

test('Holy Burst spends all the Grace on everyone near', () => {
  const b = arena([[5, 4]], ['c-holy-burst']);
  assert.ok(!choose(b, 'holy burst'));
  hero(b).grace = 30;
  play(b, 'holy burst');
  assert.equal(foe(b).hp, 470);
  assert.ok(!hero(b).grace);
});

test('Pain Deferred: part of a hit lands on later turns', () => {
  const b = arena([[4, 4]], ['c-pain-deferred']);
  foe(b).facing = 3;
  attacked(b);
  const whole = structuredClone(b);
  delete hero(whole).perks!.defer;
  resolveTurn(whole, [endTurn(hero(whole))!]);
  const hp = hero(b).hp;
  resolveTurn(b, [endTurn(hero(b))!]);
  assert.ok(hp - hero(b).hp < hp - hero(whole).hp + 1);
  assert.ok(hero(b).deferred);
});

test('Soul Link: the branded enemy shares your pain', () => {
  const b = arena([[4, 4], [6, 4]], ['c-battle-heal', 'c-soul-link']);
  play(b, 'battle heal', 6);
  assert.equal(hero(b).brand, 'd1');
  attacked(b);
  resolveTurn(b, [endTurn(hero(b))!]);
  assert.ok(foe(b, 1).hp < 500);
});

test('Consecrated ground: you take less and enemies take more', () => {
  const b = arena([[4, 4]], ['c-consecrate']);
  const plain = structuredClone(b);
  punch(plain);
  play(b, 'consecrate');
  punch(b);
  assert.ok(foe(b).hp < foe(plain).hp);
});

// --- Karma and Penance -------------------------------------------------------------------------

test('Blessing and Brand guards the hero and makes the enemy Vulnerable', () => {
  const b = arena([[5, 4]], ['c-blessing-and-brand']);
  play(b, 'blessing and brand', 5);
  assert.ok(has(b, 'vulnerable'));
  assert.ok(hero(b).guard! > 0);
});

test('Penance Brand puts the first debuff you lack on you and pays for it', () => {
  const b = arena([[6, 4]], ['c-penance-brand']);
  hero(b).mana = 1;
  hero(b).momentum = 0;
  play(b, 'penance brand');
  assert.deepEqual(hero(b).statuses.map((s) => s.id), ['burn']);
  assert.equal(hero(b).mana, 2);
  assert.equal(hero(b).momentum, 1);
});

test('Resonance of Pain rings on a new debuff, and Cursed Touch hands it over', () => {
  const b = arena([[4, 4]], ['c-penance-brand', 'c-resonance-of-pain', 'c-cursed-touch']);
  play(b, 'penance brand');
  assert.ok(foe(b).hp < 500);
  resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'cursed touch' && c.dir === 0)!]);
  assert.ok(has(b, 'burn'));
});

test('Judgement of Karma: three debuffs go, as beams and as curses', () => {
  const b = arena([[5, 4]], ['c-blessing-and-brand', 'c-karma-release']);
  for (const id of ['burn', 'chilled', 'vulnerable'] as const) hero(b).statuses.push({ id, ticks: 3, potency: 3, appliedTick: 0 });
  play(b, 'blessing and brand', 5);
  assert.deepEqual(hero(b).statuses, []);
  assert.ok(foe(b).hp < 500);
  assert.ok(has(b, 'burn') && has(b, 'chilled'));
});

// --- Smite -------------------------------------------------------------------------------------

test('Shield Bash adds your Block, and the Block carries to your next turn', () => {
  const b = arena([[4, 4]], ['c-shield-bash']);
  const plain = structuredClone(b);
  hero(b).block = 10;
  const bash = (x: Battle) => resolveTurn(x, [legalChoices(x, hero(x)).find((c) => c.action.id === 'shield bash' && c.dir === 0)!]);
  bash(plain);
  bash(b);
  assert.equal(foe(plain).hp - foe(b).hp, 10);
  assert.equal(hero(b).block, 10);
});

test('Holy Leap jumps and pushes what it lands beside', () => {
  const b = arena([[6, 4]], ['c-holy-leap']);
  play(b, 'holy leap', 5);
  assert.deepEqual(hero(b).pos, at(5, 4));
  assert.ok(foe(b).hp < 500);
  assert.deepEqual(foe(b).pos, at(7, 4));
});

test('Unbreakable Judge: behind the wall, Smite each enemy beside you in one turn', () => {
  const b = arena([[4, 4], [2, 4]], ['c-smite', 'c-unbreakable-judge']);
  hero(b).block = 20;
  const mana = hero(b).mana;
  const smite = (dir: number) => legalChoices(b, hero(b)).find((c) => c.action.id === 'smite' && c.dir === dir)!;
  resolveTurn(b, [smite(0)]);
  assert.equal(b.tick, 0);
  resolveTurn(b, [smite(3)]);
  assert.equal(b.tick, 0);
  assert.ok(foe(b, 1).hp < 500);
  assert.equal(hero(b).mana, mana);
});

test('Mad Martyr: a melee attack costs HP and hits much harder', () => {
  const b = arena([[4, 4]], ['c-mad-martyr']);
  const plain = arena([[4, 4]], []);
  punch(plain);
  const hp = hero(b).hp;
  punch(b);
  assert.ok(hero(b).hp < hp);
  assert.ok(foe(b).hp < foe(plain).hp);
});
