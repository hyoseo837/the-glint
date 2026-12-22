import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDS, FIGHTS, HERO_ID, MASTERY_BUILDS, createBrawl, slotsOf } from '../../src/content/brawl.ts';
import { battleResult, type Battle, type TickEvent, createBattle, getUnit } from '../../src/logic/battle.ts';
import { hexBoard } from '../../src/logic/hex.ts';
import { endTurn, legalChoices, resolveTurn } from '../../src/logic/turn.ts';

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

test('a fight starts with Scrap, and a module costs one: the Saw turns Punch Sharp', () => {
  const b = arena([[4, 4]], ['e-1', 'e-field-tempering']);
  assert.equal(hero(b).scrap, 2);
  play(b, 'saw module');
  assert.equal(b.tick, 0, 'Swift');
  assert.equal(hero(b).scrap, 1);
  const hit = punch(b).flatMap((e) => (e.type === 'hit' && e.unitId === HERO_ID ? e.hits : []))[0]!;
  assert.equal(hit.nature, 'sharp');
});

test('Vibration pushes', () => {
  const b = arena([[4, 4]], ['e-1', 'e-field-tempering']);
  play(b, 'vibration module');
  punch(b);
  assert.deepEqual(foe(b).pos, at(5, 4));
});

test('the nail gun hits three times at range 2 and pins what has something behind it', () => {
  const b = arena([[5, 4], [6, 4]], ['e-1', 'e-nail-driver']);
  play(b, 'nail gun');
  punch(b);
  assert.ok(foe(b).hp < 500);
  assert.ok(has(b, 'rooted'));
});

test('Vent spends all the Heat down a line', () => {
  const b = arena([[6, 4]], ['e-preheat', 'e-furnace-smith']);
  assert.ok(!choose(b, 'vent'));
  hero(b).tally = { heat: 3 };
  resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'vent' && c.dir === 0)!]);
  assert.ok(foe(b).hp < 500);
  assert.ok(!hero(b).tally?.heat);
});

test('Electromagnet: full Charge pulls the armoured in', () => {
  const b = arena([[6, 4]], ['e-magnetic-core', 'e-electromagnet']);
  foe(b).shield = 1;
  assert.ok(!choose(b, 'electromagnet'));
  hero(b).charge = 5;
  play(b, 'electromagnet');
  assert.deepEqual(foe(b).pos, at(4, 4));
  assert.equal(hero(b).charge, 0);
});

// --- Turrets and beacons -----------------------------------------------------------------------

const built = (b: Battle, kind: string) => b.units.filter((u) => u.construct === kind);
const hitAt = (b: Battle, dir: number) => resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'punch' && c.dir === dir)!]);

test('hitting your beacon makes the turret fire', () => {
  const b = arena([[6, 4]], ['e-1', 'e-deploy']);
  play(b, 'deploy beacon', 4);
  play(b, 'deploy turret', 4, 3);
  assert.equal(b.tick, 0, 'Swift');
  hitAt(b, 0);
  assert.ok(foe(b).hp < 500);
  assert.equal(built(b, 'beacon').length, 1);
});

test('Field Upgrade: Deploy on your construct upgrades it; Teardown gives the Scrap back', () => {
  const b = arena([[7, 4]], ['e-1', 'e-deploy', 'e-field-upgrade', 'e-teardown']);
  hero(b).scrap = 6;
  play(b, 'deploy turret', 4);
  play(b, 'deploy turret', 4);
  assert.equal(built(b, 'turret')[0]!.level, 2);
  play(b, 'teardown', 4);
  assert.equal(built(b, 'turret').length, 0);
  assert.equal(hero(b).scrap, 6);
});

test('Demolition Expert: a construct torn down explodes', () => {
  const b = arena([[5, 4]], ['e-1', 'e-deploy', 'e-teardown', 'e-demolition-expert']);
  play(b, 'deploy turret', 4);
  play(b, 'teardown', 4);
  assert.ok(foe(b).hp < 500);
});

test('Tool Belt and Mobile Fortress add skill slots', () => {
  assert.equal(slotsOf(BUILDS.filter((x) => ['e-tool-belt', 'e-mobile-fortress'].includes(x.id))), 6);
});

// --- Barricades and mines ----------------------------------------------------------------------

test('your own hit breaks a barricade and the Scrap comes back', () => {
  const b = arena([[7, 4]], ['e-1', 'e-barricade']);
  play(b, 'barricade', 4);
  assert.equal(hero(b).scrap, 1);
  hitAt(b, 0);
  assert.equal(built(b, 'barricade').length, 0);
  assert.equal(hero(b).scrap, 2);
});

test('Crushing Walls: a hit slides the barricade and pushes what is in the way', () => {
  const b = arena([[5, 4]], ['e-1', 'e-barricade', 'e-crushing-walls']);
  play(b, 'barricade', 4);
  hitAt(b, 0);
  assert.deepEqual(built(b, 'barricade')[0]!.pos, at(5, 4));
  assert.deepEqual(foe(b).pos, at(6, 4));
});

test('a mine goes off under an enemy and pushes those beside it', () => {
  const b = arena([[5, 4], [6, 4]], ['e-1', 'e-mine-layer']);
  b.mines = [{ pos: at(5, 4) }];
  resolveTurn(b, [endTurn(hero(b))!]);
  assert.equal(b.mines.length, 0);
  assert.ok(foe(b).hp < 500);
  assert.notDeepEqual(foe(b, 1).pos, at(6, 4));
});

test('a satchel charge goes off after the enemies act', () => {
  const b = arena([[4, 4]], ['e-1', 'e-satchel-charge']);
  play(b, 'satchel charge', 4);
  assert.equal(foe(b).hp, 500);
  resolveTurn(b, [endTurn(hero(b))!]);
  assert.ok(foe(b).hp < 500);
});

test('mixing: a Throwing Knife can wait in your own construct, unharmed', () => {
  const b = arena([[7, 4]], ['e-1', 'e-barricade', 'r-1', 'r-knife', 'r-blink']);
  play(b, 'barricade', 4);
  const wall = built(b, 'barricade')[0]!;
  resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'throwing knife' && c.target && c.target.q === wall.pos.q && c.target.r === wall.pos.r)!]);
  assert.equal(wall.hp, wall.stats.maxHp);
  assert.ok(legalChoices(b, hero(b)).some((c) => c.action.id === 'blink'));
});

test('dying to your own mine loses the fight', () => {
  const b = arena([[4, 4]], ['e-1', 'e-mine-layer', 'e-unstable-payload']);
  hero(b).hp = 1;
  b.mines = [{ pos: at(4, 4) }];
  hitAt(b, 0);
  assert.equal(battleResult(b), 'lost');
});
