import test from 'node:test';
import assert from 'node:assert/strict';
import { ACT_1 } from '../../src/content/acts.ts';
import { BUILDS, FIGHTS, HERO_ID, HERO_STATS, MASTERY_BUILDS, PUNCH_BUILD, SLOTS, attackLines, brought, createBrawl, defaultLoadout, placeCard } from '../../src/content/brawl.ts';
import { RETIRED_BUILDS } from './retired.ts';
/** The skills the tree can give, for fights that test them all. */
const BASICS = ['kick', 'dash', 'brace', 'unleash'];
import { KEG, ROCK } from '../../src/content/obstacles.ts';
import { type ActionDef, type Battle, type Obstacle, battleResult, createBattle, getUnit, phaseOf, startAction, tick } from '../../src/logic/battle.ts';
import { hexBoard, hexToward } from '../../src/logic/hex.ts';
import { hexKey, walkDistances } from '../../src/logic/path.ts';
import { createRng, pick } from '../../src/logic/random.ts';
import { type Choice, endTurn, enemiesDecide, legalChoices, preview, resolveTurn } from '../../src/logic/turn.ts';
import { MAX_MS, plan } from '../../src/ui/playback.ts';

const at = (q: number, r: number) => ({ q, r });
const club: ActionDef = { id: 'club', windup: 0, active: 1, recovery: 1, effect: { type: 'hit', powerPercent: 100, pattern: [at(1, 0), at(2, 0)] } };

/** Every build, the retired powers too: their engine features stay tested. */
const ALL = [PUNCH_BUILD, ...BUILDS, ...MASTERY_BUILDS, ...RETIRED_BUILDS];
const builds = (ids: string[]) => ALL.filter((b) => ids.includes(b.id));

/** The hero (with the trunk's basics) at (5,4) with dummies; no enemy acts unless it's given a skill. */
function arena(dummies: [q: number, r: number, hp?: number][], picked: string[] = [], skills: ActionDef[] = [], obstacles: Obstacle[] = [], heroAt = at(5, 4)): Battle {
  const { stats, skills: own, triggers } = getUnit(createBrawl(FIGHTS.find((f) => f.name === 'Horde')!, builds([...BASICS, ...picked])), HERO_ID);
  return createBattle(
    hexBoard(8, 5, 5),
    [
      { id: HERO_ID, team: 'player', pos: heroAt, hp: 100, stats, momentum: 4, skills: own, triggers },
      ...dummies.map(([q, r, hp], i) => ({ id: `d${i}`, team: 'enemy' as const, pos: at(q, r), hp: hp ?? 100, facing: 3 as const, stats: { critDamage: 100 }, skills })),
    ],
    obstacles,
  );
}
const rock = (q: number, r: number): Obstacle => ({ ...ROCK, pos: at(q, r) });
const keg = (q: number, r: number): Obstacle => ({ ...KEG, pos: at(q, r) });
const hps = (b: Battle) => b.units.filter((u) => u.team === 'enemy').map((u) => u.hp);
const hero = (b: Battle) => getUnit(b, HERO_ID);
const pickChoice = (b: Battle, id: string, dir?: number, distance?: number): Choice => {
  const c = legalChoices(b, hero(b)).find((x) => x.action.id === id && (dir === undefined || x.dir === dir) && x.distance === distance);
  assert.ok(c, `${id} ${dir} ${distance} isn't legal`);
  return c;
};

test('every fight can be set up and started, and every run tier has fights', () => {
  for (const fight of FIGHTS) enemiesDecide(createBrawl(fight, []));
  for (const tier of ['fight', 'elite', 'boss'] as const) {
    assert.ok(ACT_1.encounters[tier].length > 0, tier);
    for (const name of ACT_1.encounters[tier]) assert.ok(FIGHTS.some((f) => f.name === name), name);
  }
});

test('in a run, the hero comes in with its HP and stats', () => {
  const b = createBrawl(FIGHTS[0]!, [], { hp: 40, stats: { ...HERO_STATS, maxHp: 115, power: 14 } });
  assert.deepEqual([hero(b).hp, hero(b).stats.maxHp, hero(b).stats.power, hero(b).stats.critDamage], [40, 115, 14, 150]);
});

test('Punch: one adjacent enemy, free, earns Momentum; every other tap next to you is a step', () => {
  const b = arena([[6, 4], [7, 4]]);
  assert.equal(legalChoices(b, hero(b)).filter((c) => c.action.id === 'punch').length, 1);
  assert.equal(legalChoices(b, hero(b)).filter((c) => c.action.id === 'step').length, 5);
  resolveTurn(b, [pickChoice(b, 'punch', 0)]);
  assert.deepEqual(hps(b), [80, 100]);
  assert.equal(hero(b).momentum, 5);
});

const attackIds = (b: Battle) => hero(b).skills.filter((a) => a.effect?.type === 'line').map((a) => a.id);

test('a weapon replaces Punch with its own attack; a second one adds another', () => {
  assert.deepEqual(attackIds(arena([])), ['punch']);
  assert.deepEqual(attackIds(arena([], ['bow'])), ['arrow shot']);
  assert.deepEqual(attackIds(arena([], ['sword', 'staff'])), ['sword slash', 'fire blast']);
  assert.deepEqual(attackIds(arena([], ['mines'])), ['punch'], 'nothing takes an attack away');
  const attack = (builds: string[], id: string, foes: [number, number][]) => {
    const b = arena(foes, builds, [], [], at(3, 4));
    resolveTurn(b, [pickChoice(b, id, 0)]);
    return hps(b);
  };
  assert.deepEqual(attack(['sword', 'bow'], 'sword slash', [[4, 4], [5, 4]]), [60, 100]);
  assert.deepEqual(attack(['sword', 'bow'], 'arrow shot', [[5, 4]]), [80]);
  assert.deepEqual(attack(['staff'], 'fire blast', [[4, 4], [5, 4], [5, 3]]), [80, 90, 90]);
});

test('modifiers go by tag: they change matching attacks and nothing else', () => {
  const b = arena([[6, 4], [7, 4]], ['sword', 'bow', 'stun', 'pierce']);
  resolveTurn(b, [pickChoice(b, 'arrow shot', 0)]);
  assert.deepEqual(hps(b), [80, 80]);
  assert.ok(b.units.every((u) => u.statuses.length === 0));
  assert.equal(preview(b, pickChoice(b, 'sword slash', 0)).dazed, 1);
  resolveTurn(b, [pickChoice(b, 'sword slash', 0)]);
  assert.deepEqual(hps(b), [40, 80]);
  const skills = hero(b).skills;
  assert.deepEqual(attackLines(skills.find((a) => a.id === 'arrow shot')!, builds(['stun', 'pierce'])).map((l) => l.split(':')[0]), ['Tap an enemy', '+ Piercing']);
});

test('Bow: 2 tiles on the straight lines; Long Shot reaches 3; Free Aim hits off the lines, never piercing', () => {
  const shots = (b: Battle) => legalChoices(b, hero(b)).filter((c) => c.action.id === 'arrow shot');
  // 3 tiles away on a line, and 2 tiles away off the lines.
  const foes: [number, number][] = [[8, 4], [7, 3]];
  assert.equal(shots(arena(foes, ['bow'])).length, 0, 'out of reach, and off the lines');
  assert.equal(shots(arena(foes, ['bow', 'bow-range'])).length, 1, 'Long Shot reaches the one on the line');
  const free = arena(foes, ['bow', 'bow-aim']);
  const aimed = shots(free).find((c) => c.target);
  assert.ok(aimed && aimed.target!.q === 7 && aimed.target!.r === 3);
  resolveTurn(free, [aimed]);
  assert.deepEqual(hps(free), [100, 80]);
  // Off a line, Piercing does nothing: only the first enemy on the way.
  const b = arena([[7, 3], [9, 2]], ['bow', 'bow-range', 'bow-aim', 'pierce'], [], [], at(5, 4));
  const far = shots(b).find((c) => c.target && c.target.q === 7 && c.target.r === 3)!;
  resolveTurn(b, [far]);
  assert.deepEqual(hps(b), [80, 100]);
  // A rock on the way: no shot.
  const c = arena([[7, 3]], ['bow', 'bow-aim'], [], [rock(6, 3), rock(6, 4)], at(5, 4));
  assert.equal(shots(c).length, 0);
});

test('anything that hits a keg sets it off: arrows too, both sides', () => {
  const b = arena([[8, 4]], ['bow'], [], [keg(7, 4)]);
  resolveTurn(b, [pickChoice(b, 'arrow shot', 0)]);
  assert.equal(b.obstacles.length, 0, 'the player\'s arrow set it off');
  assert.ok(hps(b)[0]! < 100);
  // An enemy archer shoots the keg next to you, even with you out of its line.
  const shot: ActionDef = { id: 'shot', windup: 0, active: 1, recovery: 1, keywords: [], effect: { type: 'hit', powerPercent: 100, pattern: [2, 3, 4, 5].map((n) => ({ q: n, r: 0 })), projectile: true } };
  const c = arena([[9, 4]], [], [shot], [keg(6, 4)], at(6, 3));
  enemiesDecide(c);
  assert.equal(getUnit(c, 'd0').current?.action.id, 'shot');
  tick(c);
  assert.equal(c.obstacles.length, 0);
  assert.ok(hero(c).hp < 100);
});

test('Arcane Mark: Fire Blast never sets off its own mark, a Sword Slash does', () => {
  const b = arena([[6, 4], [7, 4]], ['sword', 'staff', 'mark']);
  resolveTurn(b, [pickChoice(b, 'fire blast', 0)]);
  assert.deepEqual(hps(b), [80, 90]);
  resolveTurn(b, [pickChoice(b, 'sword slash', 0)]);
  assert.deepEqual(hps(b), [20, 70]);
});

test('Stunning Blow cancels the attack and the next one', () => {
  const b = arena([[6, 4]], ['stun'], [club]);
  enemiesDecide(b);
  resolveTurn(b, [pickChoice(b, 'punch', 0)]);
  assert.equal(hero(b).hp, 100);
  assert.equal(getUnit(b, 'd0').current, null);
  resolveTurn(b, [pickChoice(b, 'brace')]);
  assert.equal(hero(b).hp, 100);
  assert.notEqual(getUnit(b, 'd0').current, null);
});

test('kicked into a rock: hurt, dazed, and hit half again as hard', () => {
  const b = arena([[6, 4]], [], [], [rock(7, 4)]);
  assert.equal(preview(b, pickChoice(b, 'kick', 0)).dazed, 1);
  resolveTurn(b, [pickChoice(b, 'kick', 0)]);
  assert.deepEqual(hps(b), [70]); // 10 + 20
  resolveTurn(b, [pickChoice(b, 'punch', 0)]);
  assert.deepEqual(hps(b), [40]);
});

test('a kick into a keg plays as a chain: the kick and slide, then the impact and daze, then the explosion', () => {
  const b = arena([[6, 4]], [], [], [keg(8, 4)]);
  const beats = plan([resolveTurn(b, [pickChoice(b, 'kick', 0)]).filter((e) => e.type !== 'move' && e.type !== 'stagger')], MAX_MS.player)[0]!;
  const kinds = beats.map((beat) => beat.events.map((e) => (e.type === 'strike' ? e.kind : e.type)).join('+'));
  assert.deepEqual(kinds, ['hit', 'slam', 'blast']);
  const slam = beats[1]!.events[0]!;
  assert.ok(slam.type === 'strike' && slam.statuses?.includes('dazed'));
});

test('kegs explode when punched or kicked into, hurt everyone near, and set each other off', () => {
  const b = arena([[6, 4], [8, 4]], [], [], [keg(7, 4)]);
  assert.equal(preview(b, pickChoice(b, 'kick', 0)).booms, 1);
  resolveTurn(b, [pickChoice(b, 'kick', 0)]);
  assert.deepEqual(hps(b), [40, 70]); // 10 + 20 + the keg's 30
  const c = arena([[8, 4]], [], [], [keg(6, 4), keg(7, 4)]);
  resolveTurn(c, [pickChoice(c, 'punch', 0)]);
  assert.deepEqual(hps(c), [70]);
  assert.equal(hero(c).hp, 70, 'punching a keg next to you: you are in its blast');
  assert.equal(c.obstacles.length, 0);
});

test('a kicked keg slides and explodes where it hits something, or comes to rest', () => {
  const b = arena([[8, 4]], [], [], [keg(6, 4)]);
  const events = resolveTurn(b, [pickChoice(b, 'kick', 0)]);
  assert.ok(events.some((e) => e.type === 'shove'));
  assert.deepEqual(hps(b), [70], 'slid into the enemy at 8,4 and blew up next to it');
  assert.equal(hero(b).hp, 100, 'two tiles away from the blast');
  const c = arena([[3, 2]], [], [], [keg(6, 4)]);
  resolveTurn(c, [pickChoice(c, 'kick', 0)]);
  assert.deepEqual(c.obstacles.map((o) => [o.kind, o.pos.q, o.pos.r]), [['keg', 8, 4]], 'nothing in the way: it rests two tiles on');
});

test('an enemy attack sets off a keg, and the blast hurts the hero', () => {
  const swing: ActionDef = { id: 'swing', windup: 0, active: 1, recovery: 1, keywords: [], effect: { type: 'hit', powerPercent: 100, pattern: [{ q: 1, r: 0 }] } };
  const b = arena([[8, 4]], [], [swing], [keg(7, 4)], at(7, 3));
  startAction(b, 'd0', swing, 3);
  tick(b);
  assert.equal(b.obstacles.length, 0);
  assert.ok(hero(b).hp < 100);
  assert.ok(hps(b)[0]! < 100, 'the goblin that swung is in the blast too');
});

test('a keg that blows up opens the way for pathfinding', () => {
  const b = arena([], [], [], [keg(6, 4)]);
  assert.equal(walkDistances(b, at(7, 4)).get('6,4'), undefined);
  b.obstacles.length = 0;
  assert.equal(walkDistances(b, at(7, 4)).get('6,4'), 1);
});

test('Mines: leaving a tile drops a mine that goes off under an enemy', () => {
  const walk: ActionDef = { id: 'walk', windup: 0, active: 1, recovery: 0, effect: { type: 'move' } };
  const b = arena([[7, 4, 60]], ['mines'], [walk]);
  enemiesDecide(b);
  resolveTurn(b, [pickChoice(b, 'step', 3)]);
  assert.deepEqual(b.obstacles.map((o) => [o.kind, o.pos]), [['mine', at(5, 4)]]);
  resolveTurn(b, [pickChoice(b, 'brace')]);
  assert.deepEqual(hps(b), [45]);
  assert.equal(b.obstacles.length, 0);
});

test('goblins run up before swinging; archers have no answer up close', () => {
  const b = createBrawl({ name: '', note: '', hero: [5, 4], enemies: { goblin: [[7, 4]], archer: [[4, 4]] }, rocks: [], kegs: [] }, []);
  enemiesDecide(b);
  assert.equal(getUnit(b, 'goblin 1').current?.action.effect?.type, 'move');
  assert.notEqual(getUnit(b, 'archer 1').current?.action.effect?.type, 'hit');
});

test('Engine: 1 Momentum every turn', () => {
  const b = arena([[9, 4]], ['engine']);
  resolveTurn(b, [pickChoice(b, 'brace')]);
  assert.equal(hero(b).momentum, 5);
});

test('a dash costs 2 Momentum, goes 2 tiles through enemies, and is stopped by rocks and an empty bar', () => {
  const b = arena([[6, 4]]);
  assert.ok(!legalChoices(b, hero(b)).some((c) => c.action.id === 'dash' && c.distance === 3));
  resolveTurn(b, [pickChoice(b, 'dash', 0, 2)]);
  assert.deepEqual(hero(b).pos, at(7, 4));
  assert.equal(getUnit(b, 'd0').hp, 100, 'only Cutting Dash hurts');
  assert.equal(hero(b).momentum, 2);
  hero(b).momentum = 1;
  assert.ok(!legalChoices(b, hero(b)).some((c) => c.action.id === 'dash'));
  const rocky = arena([], [], [], [rock(4, 4)]);
  assert.ok(!legalChoices(rocky, hero(rocky)).some((c) => c.action.id === 'dash' && c.dir === 3));
});

test('Brace gives 20 Block at Power 10, 40 at Power 20; Block soaks the hit, which still earns Momentum, and ends with the turn', () => {
  const b = arena([[6, 4]], [], [club]);
  enemiesDecide(b);
  const brace = resolveTurn(b, [pickChoice(b, 'brace')]);
  assert.deepEqual(brace.filter((e) => e.type === 'block').map((e) => e.type === 'block' && [e.unitId, e.amount]), [[HERO_ID, 20]]);
  assert.equal(hero(b).hp, 100, 'the 10 went into Block');
  assert.equal(hero(b).momentum, 5);
  assert.equal(hero(b).block, undefined, 'gone at the end of the turn');
  const strong = arena([[9, 4]]);
  hero(strong).stats.power = 20;
  const [gain] = resolveTurn(strong, [pickChoice(strong, 'brace')]);
  assert.equal(gain?.type === 'block' && gain.amount, 40);
});

test('Kick pushes one enemy; into another, both take 20', () => {
  const b = arena([[6, 4], [7, 4], [6, 3]]);
  resolveTurn(b, [pickChoice(b, 'kick', 0)]);
  assert.equal(getUnit(b, 'd0').hp, 70); // 10 + 20
  assert.equal(getUnit(b, 'd1').hp, 80);
  assert.equal(getUnit(b, 'd2').hp, 100, 'only the one in front');
  assert.ok(!legalChoices(b, hero(b)).some((c) => c.action.id === 'kick'), 'on cooldown');
});

test('Reaper: explosions chain and end; a kill heals nothing', () => {
  const b = arena([[6, 4, 20], [7, 4, 20], [8, 4, 20], [10, 4, 20]], ['reaper']);
  hero(b).hp = 50;
  resolveTurn(b, [pickChoice(b, 'punch', 0)]);
  assert.deepEqual(b.units.map((u) => u.id), [HERO_ID, 'd3']);
  assert.equal(hero(b).hp, 50, 'kills don\'t heal');
});

test('Thorns hurts whoever hits you', () => {
  const b = arena([[7, 4, 20]], ['thorns'], [club]);
  hero(b).hp = 90;
  enemiesDecide(b);
  resolveTurn(b, [pickChoice(b, 'brace')]);
  assert.equal(b.units.length, 1);
  assert.equal(hero(b).hp, 90); // the hit went into Block
});

test('the Dash chain: each small step adds to the last', () => {
  const dash = (picked: string[]) => {
    const b = arena([[6, 4], [7, 4]], picked);
    resolveTurn(b, [pickChoice(b, 'dash', 0, 3)]);
    return [...hps(b), hero(b).momentum];
  };
  assert.deepEqual(dash(['dash-reach']), [100, 100, 2]);
  assert.deepEqual(dash(['dash-reach', 'dash-cut']), [90, 90, 2]);
  assert.deepEqual(dash(['dash-reach', 'dash-cut', 'dash-edge']), [80, 80, 2]);
  assert.deepEqual(dash(['dash-reach', 'dash-cut', 'dash-edge', 'dash-flow']), [80, 80, 4]);
});

test('Wind: dashing through enemies hurts more and pays Momentum back', () => {
  const b = arena([[6, 4], [7, 4]], ['wind', 'dash-reach']);
  resolveTurn(b, [pickChoice(b, 'dash', 0, 3)]);
  assert.equal(getUnit(b, 'd0').hp, 80);
  assert.equal(hero(b).momentum, 4);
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
  const punch = (id: string, dir: number) => legalChoices(b, getUnit(b, id)).find((c) => c.action.id === 'punch' && c.dir === dir)!;
  resolveTurn(b, [punch(HERO_ID, 0), punch('p2', 3)]);
  assert.equal(getUnit(b, 'd0').hp, 50); // 20 in front, 30 in the back
});

test('random play: what a tap would do is what happens, and a saved fight plays on the same', () => {
  for (let seed = 0; seed < 40; seed++) {
    const rng = createRng(seed);
    // Half the time with Lifesteal and more Power, as a run can give.
    const stats = seed % 2 ? { ...HERO_STATS, lifesteal: 20, power: 14 } : HERO_STATS;
    const b = createBrawl(FIGHTS[seed % FIGHTS.length]!, ALL.filter(() => rng() < 0.35), { hp: 90, stats });
    enemiesDecide(b);
    while (!battleResult(b) && b.tick < 30) {
      const before = JSON.stringify(b);
      const saved = JSON.parse(before) as Battle;
      const c = pick(rng, legalChoices(b, hero(b)));
      const me = hero(b);
      const [hp, seen] = [me.hp, preview(b, c)];
      const enemyHp = new Map(b.units.filter((u) => u.team === 'enemy').map((u) => [u.id, u.hp]));
      assert.equal(JSON.stringify(b), before, 'looking ahead changed something');
      resolveTurn(b, [c]);
      resolveTurn(saved, [JSON.parse(JSON.stringify(c)) as Choice]);
      assert.deepEqual(JSON.parse(JSON.stringify(saved)), JSON.parse(JSON.stringify(b)));
      assert.equal(me.hp, hp - seen.hpLost + seen.healed);
      // The white part of each HP bar is what it really loses (more than it has: all of it).
      for (const [id, was] of enemyHp) assert.equal(was - (b.units.find((u) => u.id === id)?.hp ?? 0), Math.min(seen.dealt[id] ?? 0, was), id);
      assert.equal(new Set(b.units.map((u) => hexKey(u.pos))).size, b.units.length, 'two units on one tile');
      assert.ok(b.units.every((u) => u.hp > 0));
    }
  }
});

test('hexToward picks the nearest of the six directions', () => {
  assert.equal(hexToward(at(0, 0), at(2, 0)), 0);
  assert.equal(hexToward(at(0, 0), at(-2, 2)), 4);
  assert.equal(hexToward(at(0, 0), at(1, -3)), 2);
});

test('a kick into a rock dazes without critting; the next hit crits, gives 1 more Momentum and uses up Vulnerable', () => {
  const b = arena([[6, 4]], [], [], [rock(7, 4)]);
  const kick = pickChoice(b, 'kick', 0);
  assert.equal(preview(b, kick).crit, false);
  resolveTurn(b, [kick]);
  assert.ok(getUnit(b, 'd0').statuses.some((s) => s.id === 'vulnerable'));
  hero(b).momentum = 0; // below the cap
  const punch = pickChoice(b, 'punch', 0);
  const seen = preview(b, punch);
  assert.deepEqual([seen.crit, seen.momentum], [true, 2]);
  resolveTurn(b, [punch]);
  assert.ok(!getUnit(b, 'd0').statuses.some((s) => s.id === 'vulnerable'));
});

test('Swift: after a Dash time stands still, and you act again; anything else ends the turn', () => {
  const smash: ActionDef = { id: 'smash', windup: 1, active: 1, recovery: 0, effect: { type: 'hit', powerPercent: 100, pattern: [at(-1, 0)] } };
  const b = arena([[6, 4]], ['dash'], [smash]);
  enemiesDecide(b);
  const dash = legalChoices(b, hero(b)).find((c) => c.action.id === 'dash')!;
  const enemy = () => JSON.stringify([b.tick, getUnit(b, 'd0')]);
  const before = enemy();
  assert.deepEqual(preview(b, dash).dealt, {});
  resolveTurn(b, [dash]);
  assert.equal(enemy(), before, 'enemies did nothing');
  const after = legalChoices(b, hero(b)).map((c) => c.action.id);
  assert.ok(after.includes('step') && !after.includes('dash'), 'free to act, Dash out of PP');
  resolveTurn(b, [endTurn(hero(b))!]);
  assert.equal(b.tick, 1);
  assert.equal(hero(b).used, undefined, 'PP is back');
});

test('PP: a skill with 2 is used twice in its ready turn, then waits its cooldown', () => {
  const twice: ActionDef = { id: 'twice', windup: 0, active: 1, recovery: 0, pp: 2, cooldown: 2, tags: ['swift'], effect: { type: 'block', powerPercent: 100, pattern: [at(0, 0)] } };
  const b = arena([[9, 4]]);
  hero(b).skills = [...hero(b).skills, twice];
  const can = () => legalChoices(b, hero(b)).some((c) => c.action.id === 'twice');
  resolveTurn(b, [pickChoice(b, 'twice')]);
  resolveTurn(b, [pickChoice(b, 'twice')]);
  assert.ok(!can());
  resolveTurn(b, [endTurn(hero(b))!]);
  assert.ok(!can(), 'cooling down');
});

test('no movement skill (Step) is ever Swift', () => {
  const skills = [...getUnit(createBrawl(FIGHTS[0]!, ALL), HERO_ID).skills];
  assert.ok(skills.some((a) => a.effect?.type === 'move'));
  assert.ok(skills.every((a) => a.effect?.type !== 'move' || !a.tags?.includes('swift')));
});

test('Mana: starts full, a bolt spends 3, it refills 1 a turn; nothing on the way stops a bolt', () => {
  const b = arena([[7, 3], [2, 2]], ['arcane'], [], [rock(6, 3), rock(6, 4)]);
  const me = hero(b);
  me.stats.maxMana = 3;
  me.mana = 3;
  const bolts = () => legalChoices(b, me).filter((c) => c.action.id === 'arcane bolt');
  assert.deepEqual(bolts().map((c) => c.target), [at(7, 3)], 'the one within 3, behind rocks; not the far one');
  resolveTurn(b, [bolts()[0]!]);
  assert.ok(hps(b)[0]! < 100);
  assert.equal(me.mana, 1, 'spent 3, then refilled 1 at the end of the turn');
  assert.equal(bolts().length, 0);
  resolveTurn(b, [legalChoices(b, me).find((c) => c.action.id === 'step')!]);
  resolveTurn(b, [legalChoices(b, me).find((c) => c.action.id === 'step')!]);
  assert.equal(me.mana, 3);
  resolveTurn(b, [legalChoices(b, me).find((c) => c.action.id === 'step')!]);
  assert.equal(me.mana, 3, 'never past the max');
});

test('shields: each pip blocks one whole hit; a kick into a rock breaks two and dazes', () => {
  const b = arena([[6, 4]]);
  getUnit(b, 'd0').shield = 2;
  assert.equal(preview(b, pickChoice(b, 'punch', 0)).blocked, 1);
  resolveTurn(b, [pickChoice(b, 'punch', 0)]);
  assert.deepEqual([hps(b), getUnit(b, 'd0').shield], [[100], 1]);
  resolveTurn(b, [pickChoice(b, 'punch', 0)]);
  assert.deepEqual([hps(b), getUnit(b, 'd0').shield], [[100], 0]);
  resolveTurn(b, [pickChoice(b, 'punch', 0)]);
  assert.ok(hps(b)[0]! < 100, 'broken shields never come back');
  const c = arena([[6, 4]], [], [], [rock(8, 4)]);
  getUnit(c, 'd0').shield = 2;
  resolveTurn(c, [pickChoice(c, 'kick', 0)]);
  const d = getUnit(c, 'd0');
  assert.deepEqual([d.hp, d.shield, d.statuses.map((s) => s.id)], [100, 0, ['dazed', 'vulnerable', 'pushed']]);
});

test("netted: you can't step next turn, but can Dash; with nothing else to do, you can Wait", () => {
  const net: ActionDef = { id: 'net', windup: 0, active: 1, recovery: 1, keywords: [], effect: { type: 'hit', powerPercent: 50, pattern: [2, 3, 4].map((n) => ({ q: n, r: 0 })), projectile: true, statuses: [{ id: 'rooted', ticks: 1 }] } };
  const b = arena([[9, 4]], ['r-power', 'dash'], [net]);
  enemiesDecide(b);
  resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'step' && c.dir === 0)!]);
  const choices = legalChoices(b, hero(b)).map((c) => c.action.id);
  assert.ok(!choices.includes('step'));
  assert.ok(choices.includes('dash'));
  const c = arena([[9, 4]], [], [net]);
  hero(c).skills = hero(c).skills.filter((x) => x.id === 'step' || x.id === 'punch');
  enemiesDecide(c);
  resolveTurn(c, [legalChoices(c, hero(c)).find((x) => x.action.id === 'step' && x.dir === 0)!]);
  assert.deepEqual(legalChoices(c, hero(c)).map((x) => x.action.id), ['wait']);
  resolveTurn(c, legalChoices(c, hero(c)));
  assert.ok(legalChoices(c, hero(c)).some((x) => x.action.id === 'step'), 'free again the turn after');
});

test('End Turn passes: the enemies act and nothing else happens, netted or not', () => {
  // Nets every turn.
  const net: ActionDef = { id: 'net', windup: 0, active: 1, recovery: 0, keywords: [], effect: { type: 'hit', powerPercent: 50, pattern: [2, 3, 4].map((n) => ({ q: n, r: 0 })), projectile: true, statuses: [{ id: 'rooted', ticks: 1 }] } };
  const b = arena([[9, 4]], ['dash'], [net]);
  enemiesDecide(b);
  resolveTurn(b, [pickChoice(b, 'step', 0)]);
  assert.ok(hero(b).statuses.some((s) => s.id === 'rooted'), 'netted');
  assert.ok(legalChoices(b, hero(b)).some((c) => c.action.id === 'dash'), 'something else to do');
  const [hp, pos, momentum, tick] = [hero(b).hp, { ...hero(b).pos }, hero(b).momentum, b.tick];
  const foe = { ...getUnit(b, 'd0').pos };
  const events = resolveTurn(b, [endTurn(hero(b))!]);
  assert.equal(b.tick, tick + 1);
  assert.deepEqual(hero(b).pos, pos);
  assert.deepEqual(getUnit(b, 'd0').pos, foe);
  assert.ok(!events.some((e) => e.unitId === HERO_ID), 'the hero does nothing');
  assert.ok(hero(b).hp < hp, 'the net hit again');
  assert.equal(hero(b).momentum, momentum + 1, 'only what being hit gives');
});

test('every damaging attack has exactly one nature', () => {
  const NATURES = ['sharp', 'blunt', 'internal'];
  // Throw Loot takes the nature of whatever is thrown.
  const hurts = (a: ActionDef) => a.effect?.type === 'hit' || (a.effect?.type === 'line' && !a.effect.loot) || a.effect?.type === 'dash' || a.effect?.type === 'throw' || a.effect?.type === 'pushed' || a.effect?.type === 'trample' || a.effect?.type === 'toss' || a.effect?.type === 'stomp' || a.effect?.type === 'shatter' || a.effect?.type === 'reversal' || a.effect?.type === 'blink' || a.effect?.type === 'snap' || a.effect?.type === 'ignite' || a.effect?.type === 'assassinate' || a.effect?.type === 'rain' || a.effect?.type === 'recall' || a.effect?.type === 'watch' || a.effect?.type === 'area' || a.effect?.type === 'ripOut';
  const all = new Map<string, ActionDef>();
  const add = (a: ActionDef) => {
    all.set(`${a.id} ${a.tags}`, a);
    if (a.effect?.type === 'summon') a.effect.unit.skills?.forEach(add);
  };
  for (const fight of FIGHTS) for (const u of createBrawl(fight, [PUNCH_BUILD, ...BUILDS, ...RETIRED_BUILDS]).units) u.skills.forEach(add);
  const attacks = [...all.values()].filter(hurts);
  assert.ok(attacks.length > 15, `${attacks.length} attacks`);
  for (const a of attacks) assert.equal(a.tags?.filter((t) => NATURES.includes(t)).length, 1, a.id);
  for (const a of [...all.values()].filter((x) => !hurts(x))) assert.ok(!a.tags?.some((t) => NATURES.includes(t)), a.id);
});

test('a combo goes step by step; a kick sends it back to the first', () => {
  const step = (id: string, n: number, windup = 0): ActionDef => ({ id, windup, active: 1, recovery: n === 2 ? 1 : 0, keywords: [], combo: [n, 3], effect: { type: 'hit', powerPercent: 100, pattern: [{ q: 1, r: 0 }] } });
  const b = arena([[6, 4]], [], [step('jab', 0), step('sweep', 1), step('lunge', 2, 1)]);
  hero(b).skills = hero(b).skills.filter((a) => a.id !== 'dash' && a.id !== 'brace');
  const next = () => {
    enemiesDecide(b);
    return getUnit(b, 'd0').current?.action.id;
  };
  const stand = () => resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'punch')!]);
  assert.equal(next(), 'jab');
  stand();
  assert.equal(next(), 'sweep');
  stand();
  assert.equal(next(), 'lunge');
  resolveTurn(b, [pickChoice(b, 'kick', 0)]);
  assert.equal(getUnit(b, 'd0').combo, 0, 'kicked: starts over');
});

test('growth: +5 damage every turn it lives, up to 40', () => {
  const bite: ActionDef = { id: 'bite', windup: 0, active: 1, recovery: 1, keywords: [], effect: { type: 'hit', powerPercent: 100, pattern: [{ q: 1, r: 0 }] } };
  const b = arena([[9, 4]], [], [bite]);
  const g = getUnit(b, 'd0');
  g.triggers = [{ on: 'turn', do: [{ type: 'grow', percent: 50, max: 300 }] }];
  for (let i = 0; i < 3; i++) resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'step')!]);
  assert.equal(g.statuses.find((s) => s.id === 'rage')?.potency, 150);
  for (let i = 0; i < 6; i++) resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'step')!]);
  assert.equal(g.statuses.find((s) => s.id === 'rage')?.potency, 300, 'capped: 10 + 30 = 40');
});

test('a ready sentry hits whatever comes next to it, allies too, then rests', () => {
  const guard: ActionDef = { id: 'guard', windup: 0, active: 1, recovery: 1, keywords: [], effect: { type: 'hit', powerPercent: 200, pattern: [{ q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 }, { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 }], radial: true } };
  const b = arena([[7, 4]], [], [guard]);
  const s = getUnit(b, 'd0');
  s.guards = true;
  s.skills = [guard];
  const step = legalChoices(b, hero(b)).find((c) => c.action.id === 'step' && c.dir === 0)!;
  assert.equal(preview(b, step).guarded, 1, 'the preview says so');
  resolveTurn(b, [step]);
  assert.equal(hero(b).hp, 80);
  assert.equal(phaseOf(s), 'recovery', 'resting');
  // Resting through the next turn: punching it costs nothing.
  resolveTurn(b, [pickChoice(b, 'punch', 0)]);
  assert.equal(hero(b).hp, 80);
  assert.deepEqual(s.pos, at(7, 4), 'never moves');
  // An enemy kicked next to a ready sentry gets hit by it.
  const c = arena([[6, 4], [9, 4]], [], [guard]);
  const t = getUnit(c, 'd1');
  t.guards = true;
  t.skills = [guard];
  getUnit(c, 'd0').skills = [];
  const kick = pickChoice(c, 'kick', 0);
  assert.equal(preview(c, kick).guarded, 1);
  resolveTurn(c, [kick]);
  assert.equal(getUnit(c, 'd0').hp, 100 - 10 - 20, 'the kick and the guard: 10 + 20');
});

test('a summoner calls a goblin onto its outlined tile, 2 at most; a kick while it calls loses the call', () => {
  const b = createBrawl({ name: 't', note: '', hero: [3, 4], rocks: [], kegs: [], enemies: { summoner: [[8, 4]] } }, builds(BASICS));
  const s = b.units.find((u) => u.kind === 'summoner')!;
  enemiesDecide(b);
  assert.equal(s.current?.action.id, 'call');
  const spot = s.current!.tiles[0]!;
  const wait = () => resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'step' && c.dir === 3) ?? legalChoices(b, hero(b))[0]!]);
  wait();
  wait();
  const called = b.units.filter((u) => u.summonedBy === s.id);
  assert.equal(called.length, 1);
  assert.deepEqual(called[0]!.pos, spot, 'where the outline was');
  for (let i = 0; i < 12; i++) wait();
  assert.ok(b.units.filter((u) => u.summonedBy === s.id).length <= 2, 'never more than 2 of its own');
  // Kicked mid-call: nothing comes.
  const c = createBrawl({ name: 't', note: '', hero: [5, 4], rocks: [], kegs: [], enemies: { summoner: [[6, 4]] } }, builds(BASICS));
  enemiesDecide(c);
  resolveTurn(c, [legalChoices(c, hero(c)).find((x) => x.action.id === 'kick')!]);
  resolveTurn(c, [legalChoices(c, hero(c)).find((x) => x.action.id === 'step')!]);
  assert.equal(c.units.filter((u) => u.summonedBy).length, 0);
});

test('the loadout (D-124): skills left at home are gone, their upgrades idle; Punch stays free next to a weapon in a slot', () => {
  const own = builds(['kick', 'dash', 'dash-cut', 'brace', 'unleash', 'arcane', 'bow', 'bow-aim']);
  const ids = (attack: string | null, loadout: string[]) => brought(own, attack, loadout);
  const skills = (attack: string | null, loadout: string[]) => hero(createBrawl(FIGHTS[0]!, builds(ids(attack, loadout)))).skills;
  // Dash at home: no Dash, Cutting Dash does nothing, nothing breaks.
  const noDash = skills(null, ['kick']);
  assert.ok(!noDash.some((s) => s.id === 'dash'));
  assert.ok(noDash.some((s) => s.id === 'kick'));
  // Punch as the attack: Free Aim finds no projectile; Punch is unchanged.
  const punch = noDash.find((s) => s.id === 'punch')!;
  assert.ok(punch.effect?.type === 'line' && !punch.effect.anywhere && punch.effect.range === 1);
  assert.ok(!noDash.some((s) => s.id === 'arrow shot'));
  // Bow brought in a slot as a second attack: Punch stays too.
  const both = skills(null, ['bow']).map((s) => s.id);
  assert.ok(both.includes('punch') && both.includes('arrow shot'));
  // Bow as the attack: Punch is gone, and the Bow never takes a slot as well.
  assert.deepEqual(ids('bow', ['bow', 'kick']).filter((id) => id === 'bow' || id === 'punch'), ['bow']);
  // Without choosing: the first weapon is the attack, then skills in the order bought, up to the slots.
  assert.deepEqual(defaultLoadout(own), { attack: 'bow', loadout: ['kick', 'dash', 'brace', 'unleash'].slice(0, SLOTS) });
});

test('every elite says what it holds, for its name on the run map (D-124)', () => {
  for (const f of FIGHTS.filter((x) => x.tier === 'elite')) assert.ok(f.note.length > 10, f.name);
});

test('moving loadout cards (D-127): attacks only in the attack slot, Punch nowhere else, full slots swap', () => {
  const weapon = (id: string) => id === 'bow' || id === 'sword';
  const s = { attack: null, loadout: ['kick', 'dash'] };
  assert.equal(placeCard(s, 'kick', 'attack', weapon), null, 'a skill is no attack');
  assert.equal(placeCard(s, 'punch', 0, weapon), null, 'Punch takes no skill slot');
  assert.deepEqual(placeCard(s, 'bow', 'attack', weapon), { attack: 'bow', loadout: ['kick', 'dash'] });
  assert.deepEqual(placeCard(s, 'bow', 2, weapon), { attack: null, loadout: ['kick', 'dash', 'bow'] }, 'a second attack in a slot');
  assert.deepEqual(placeCard(s, 'brace', 0, weapon), { attack: null, loadout: ['brace', 'dash'] }, 'onto a full slot: Kick goes home');
  assert.deepEqual(placeCard(s, 'dash', 0, weapon), { attack: null, loadout: ['dash', 'kick'] }, 'slot to slot swaps');
  assert.deepEqual(placeCard(s, 'kick', 'home', weapon), { attack: null, loadout: [null, 'dash'] });
  const armed = { attack: 'bow', loadout: ['kick', 'sword'] };
  assert.deepEqual(placeCard(armed, 'bow', 'home', weapon), { attack: null, loadout: ['kick', 'sword'] }, 'Punch comes back');
  assert.deepEqual(placeCard(armed, 'sword', 'attack', weapon), { attack: 'sword', loadout: ['kick'] });
  assert.deepEqual(placeCard(armed, 'bow', 1, weapon), { attack: 'sword', loadout: ['kick', 'bow'] }, 'attack and slot weapons swap');
  assert.equal(placeCard({ attack: null, loadout: ['kick', 'dash', 'brace', 'unleash'] }, 'arcane', 4, weapon), null, 'only 4 slots');
  // Exactly the slot it's dropped on, gaps and all.
  assert.deepEqual(placeCard({ attack: null, loadout: [] }, 'kick', 2, weapon), { attack: null, loadout: [null, null, 'kick'] });
  assert.deepEqual(placeCard({ attack: null, loadout: [null, null, 'kick'] }, 'kick', 3, weapon), { attack: null, loadout: [null, null, null, 'kick'] });
  assert.deepEqual(placeCard({ attack: null, loadout: ['kick', 'dash'] }, 'kick', 'home', weapon), { attack: null, loadout: [null, 'dash'] }, 'leaving a gap');
});

test('mastery conditions count on the battle (D-125): a slam, a bolt over a rock, and a mastered Kick hits harder', () => {
  // Kick: only kicks into something count.
  const kicks = arena([[6, 4], [5, 2]], ['kick?mastery'], [], [rock(7, 4)]);
  resolveTurn(kicks, [pickChoice(kicks, 'kick', 0)]);
  assert.deepEqual(kicks.progress, { kick: 1 }, 'into the rock');
  const free = arena([[6, 4]], ['kick?mastery']);
  resolveTurn(free, [pickChoice(free, 'kick', 0)]);
  assert.equal(free.progress?.kick, undefined, 'into nothing: no count');

  // Arcane Bolt: only over a rock.
  const bolt = (rocks: Obstacle[]) => {
    const b = arena([[8, 4]], ['arcane'], [], rocks);
    hero(b).triggers.push({ on: 'hit', skills: ['arcane bolt'], when: 'pastCover', do: [{ type: 'progress', node: 'arcane' }] });
    hero(b).stats = { ...hero(b).stats, maxMana: 3 };
    hero(b).mana = 3;
    resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'arcane bolt')!]);
    return b.progress?.arcane ?? 0;
  };
  assert.equal(bolt([rock(6, 4)]), 1);
  assert.equal(bolt([]), 0);

  // Mastered: the patch improves the numbers.
  const kick = (b: Battle) => hero(b).skills.find((s) => s.id === 'kick')!.effect;
  const plain = kick(arena([]));
  const mastered = kick(arena([], ['kick+mastered']));
  assert.ok(plain?.type === 'hit' && mastered?.type === 'hit' && mastered.collide === plain.collide! + 100);
});

test('a keg kicked into a unit explodes on that unit: its far side is in the blast', () => {
  const b = arena([[7, 4], [8, 4]], [], [], [keg(6, 4)]);
  resolveTurn(b, [pickChoice(b, 'kick', 0)]);
  assert.ok(hps(b).every((hp) => hp < 100), 'both the unit hit and the one behind it');
});
