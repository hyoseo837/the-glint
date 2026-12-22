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

test('Chain Blast: one sets off the next, and the skill sets off all', () => {
  const b = arena([[6, 4]], ['m-five-element-talisman', 'm-chain-blast']);
  play(b, 'talisman', 6);
  hero(b).used = {};
  play(b, 'talisman', 5);
  play(b, 'chain blast');
  assert.equal(b.talismans!.length, 0);
});

test('Fire Seal burns, and a second blast cashes the Burn in', () => {
  const b = arena([[6, 4]], ['m-five-element-talisman', 'm-chain-blast', 'm-fire-seal']);
  play(b, 'talisman', 6);
  play(b, 'chain blast');
  assert.ok(has(b, 'burn'));
});

test('Spreading Flame on a burning enemy lights those beside it', () => {
  const b = arena([[5, 4], [6, 4]], ['m-spreading-flame']);
  play(b, 'spreading flame', 5);
  assert.ok(!has(b, 'burn', 1));
  hero(b).cooldowns = {};
  hero(b).used = {};
  play(b, 'spreading flame', 5);
  assert.ok(has(b, 'burn', 1));
});

test('Frost Seal chills, then freezes', () => {
  const b = arena([[6, 4]], ['m-five-element-talisman', 'm-chain-blast', 'm-frost-seal']);
  play(b, 'talisman', 6);
  play(b, 'chain blast');
  assert.ok(has(b, 'chilled'));
  hero(b).cooldowns = {};
  hero(b).used = {};
  foe(b).statuses.push({ id: 'chilled', ticks: 3, potency: 0, appliedTick: b.tick });
  play(b, 'talisman', 6);
  play(b, 'chain blast');
  assert.ok(has(b, 'frozen'));
});

test('Ice Shatter on a Chilled enemy also hurts those beside it', () => {
  const b = arena([[6, 4], [7, 4]], ['m-shatter']);
  foe(b).statuses.push({ id: 'chilled', ticks: 3, potency: 0, appliedTick: 0 });
  play(b, 'ice shatter', 6);
  assert.ok(foe(b, 1).hp < 500);
});

test('Great Mana Drain costs one more, and its mastery takes it back', () => {
  const cost = (ids: string[]) => {
    const b = arena([[6, 4]], ['m-five-element-talisman', ...ids]);
    play(b, 'talisman', 6);
    return 20 - hero(b).mana;
  };
  assert.equal(cost(['m-great-mana-drain']), cost([]) + 1);
  assert.equal(cost(['m-great-mana-drain', 'm-great-mana-drain+mastered']), cost([]));
});

// --- Mirrors and Spell Blade -------------------------------------------------------------------

const arrow = { id: 'shot', windup: 0, active: 1, recovery: 0, tags: ['projectile' as const], effect: { type: 'hit' as const, powerPercent: 100, pattern: [{ q: 3, r: 0 }] } };

test('Water Mirror sends a ranged attack back at its caster', () => {
  const b = arena([[6, 4]], ['m-water-mirror']);
  foe(b).skills = [arrow];
  foe(b).stats.power = 10;
  enemiesDecide(b);
  play(b, 'water mirror');
  const hp = hero(b).hp;
  resolveTurn(b, [endTurn(hero(b))!]);
  assert.equal(hero(b).hp, hp);
  assert.ok(foe(b).hp < 500);
});

test('Phase Swap trades places, and Space Weaver can trade two others', () => {
  const b = arena([[5, 4]], ['m-phase-swap']);
  play(b, 'phase swap', 5);
  assert.deepEqual([hero(b).pos, foe(b).pos], [at(5, 4), at(3, 4)]);
  const c = arena([[5, 4], [4, 4]], ['m-phase-swap', 'm-space-weaver']);
  assert.ok(legalChoices(c, hero(c)).some((x) => x.action.id === 'phase swap' && x.from!.q === 5 && x.target!.q === 4));
});

test('Flying Slash spends all the Mana and cuts harder for it', () => {
  const b = arena([[5, 4]], ['m-flying-slash']);
  const dealt = (mana: number) => {
    const c = structuredClone(b);
    hero(c).mana = mana;
    resolveTurn(c, [legalChoices(c, hero(c)).find((x) => x.action.id === 'flying slash' && x.dir === 0)!]);
    assert.equal(hero(c).mana, Math.min(c.units[0]!.stats.maxMana, 1));
    return 500 - foe(c).hp;
  };
  assert.ok(dealt(5) > dealt(1));
});

// --- Time and the Forbidden --------------------------------------------------------------------

const slam = { id: 'slam it', windup: 0, active: 1, recovery: 0, tags: ['melee' as const], effect: { type: 'hit' as const, powerPercent: 100, pattern: [{ q: 1, r: 0 }] } };

test('Fleeting Moment: an enemy attack comes a turn later', () => {
  const b = arena([[4, 4]], ['m-fleeting-moment']);
  foe(b).skills = [slam];
  enemiesDecide(b);
  const hp = hero(b).hp;
  play(b, 'fleeting moment', 4);
  resolveTurn(b, [endTurn(hero(b))!]);
  assert.equal(hero(b).hp, hp, 'not yet');
  resolveTurn(b, [endTurn(hero(b))!]);
  assert.ok(hero(b).hp < hp);
});

test('Borrowed Time lends what the next turn would have brought', () => {
  const b = arena([[6, 4]], ['m-five-element-talisman', 'm-borrowed-time']);
  hero(b).mana = 1;
  play(b, 'talisman', 6);
  assert.equal(hero(b).mana, 0);
  resolveTurn(b, [endTurn(hero(b))!]);
  assert.equal(hero(b).mana, 0, 'the debt eats the refill');
});

test('Blood Chant pays in HP when Mana runs out; Blood Spear always does', () => {
  const b = arena([[6, 4]], ['m-five-element-talisman', 'm-blood-chant', 'm-blood-spear']);
  hero(b).mana = 0;
  const hp = hero(b).hp;
  play(b, 'talisman', 6);
  assert.equal(hero(b).hp, hp - 8);
  play(b, 'blood spear');
  assert.equal(hero(b).hp, hp - 18);
});

test('Echo casts the last spell again for nothing', () => {
  const b = arena([[6, 4]], ['m-shatter', 'm-echo']);
  assert.ok(!choose(b, 'echo'));
  play(b, 'ice shatter', 6);
  const [hp, mana] = [foe(b).hp, hero(b).mana];
  play(b, 'echo', 6);
  assert.ok(foe(b).hp < hp);
  assert.equal(hero(b).mana, mana);
});

test('Mana Backlash: reaching 0 after spending 3 blows up every enemy', () => {
  const b = arena([[6, 4], [2, 3]], ['m-forbidden-chant', 'm-mana-backlash']);
  hero(b).mana = 3;
  play(b, 'forbidden chant', 6);
  assert.ok(foe(b, 1).hp < 500);
});
