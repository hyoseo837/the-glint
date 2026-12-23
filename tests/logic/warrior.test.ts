import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDS, FIGHTS, HERO_ID, MASTERY_BUILDS, PUNCH_BUILD, createBrawl, upgradeFight } from '../../src/content/brawl.ts';
import { DEV_BUILDS, NODES, TREE, rebuildWarrior, v9Cost } from '../../src/content/tree.ts';
import { LAYOUT } from '../../src/content/treeLayout.ts';
import { type ActionDef, type Battle, type TickEvent, createBattle, getUnit } from '../../src/logic/battle.ts';
import { hexAdd, hexBoard, hexEquals } from '../../src/logic/hex.ts';
import { buildPicks, newCharacter, pick } from '../../src/logic/tree.ts';
import { type Choice, endTurn, enemiesDecide, legalChoices, preview, resolveTurn } from '../../src/logic/turn.ts';

const at = (q: number, r: number) => ({ q, r });
const all = [PUNCH_BUILD, ...BUILDS, ...MASTERY_BUILDS];
/** A melee swing at whatever is in front. */
const club: ActionDef = { id: 'club', windup: 0, active: 1, recovery: 1, tags: ['blunt', 'melee'], effect: { type: 'hit', powerPercent: 200, pattern: [at(1, 0)] } };
const step: ActionDef = { id: 'step', windup: 0, active: 1, recovery: 0, effect: { type: 'move' } };

/** The hero at (5,4) with these builds; dummies face left and do nothing unless given a skill. */
function arena(dummies: [q: number, r: number][], ids: string[], skills: ActionDef[] = [], rocks: [number, number][] = [], cracked: [number, number][] = []): Battle {
  const { skills: own, triggers, stats, perks } = getUnit(createBrawl(FIGHTS[1]!, all.filter((b) => ids.includes(b.id))), HERO_ID);
  const rock = ([q, r]: [number, number], breakable: boolean) => ({ kind: breakable ? 'cracked' : 'rock', pos: at(q, r), blocksMovement: true, blocksProjectiles: true, ...(breakable && { breakable }) });
  return createBattle(
    hexBoard(8, 5, 5),
    [
      { id: HERO_ID, team: 'player', pos: at(5, 4), hp: 100, stats, perks, momentum: 4, skills: own, triggers },
      ...dummies.map(([q, r], i) => ({ id: `d${i}`, team: 'enemy' as const, pos: at(q, r), hp: 500, facing: 3 as const, stats: { critDamage: 100 }, skills })),
    ],
    [...rocks.map((r) => rock(r, false)), ...cracked.map((r) => rock(r, true))],
  );
}
const hero = (b: Battle) => getUnit(b, HERO_ID);
const foe = (b: Battle, i = 0) => getUnit(b, `d${i}`);
const has = (b: Battle, id: string, i = 0) => foe(b, i).statuses.some((s) => s.id === id);
const choose = (b: Battle, id: string, dir?: number, distance?: number): Choice | undefined =>
  legalChoices(b, hero(b)).find((c) => c.action.id === id && (dir === undefined || c.dir === dir) && c.distance === distance);
const play = (b: Battle, id: string, dir?: number, distance?: number): TickEvent[] => {
  const c = choose(b, id, dir, distance);
  assert.ok(c, `${id} ${dir} ${distance} isn't legal`);
  return resolveTurn(b, [c]);
};
const wait = (b: Battle) => resolveTurn(b, [endTurn(hero(b))!]);
const strikes = (events: TickEvent[], kind: string) => events.flatMap((e) => (e.type === 'strike' && e.kind === kind ? e.hits : []));

test('every Warrior node can be bought, and no two tree nodes overlap', () => {
  const warriors = NODES.filter((n) => n.direction === 'Warrior');
  const c = newCharacter('c1', 10000);
  for (const id of ['t-1', 't-4', ...warriors.map((n) => n.id)]) pick(TREE, c, id);
  const spots = [...LAYOUT];
  for (const [i, [a, p]] of spots.entries()) for (const [b, q] of spots.slice(i + 1)) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 30, `${a} and ${b} overlap`);
});

test('every Warrior build alone, and all together, starts and plays a turn', () => {
  const ids = BUILDS.filter((b) => b.id.startsWith('w-')).map((b) => b.id);
  for (const set of [...ids.map((id) => [id]), ids]) {
    const b = arena([[6, 4], [7, 4]], set, [club, step]);
    enemiesDecide(b);
    for (let i = 0; i < 6 && b.units.some((u) => u.team === 'enemy') && hero(b).hp > 0; i++) resolveTurn(b, [legalChoices(b, hero(b))[0]!]);
  }
});

test('the rebuild pays back every Warrior pick at its old price, keeps the trunk, and moves Follow Through\'s mastery', () => {
  const c = { ...newCharacter('c1', 1), picked: ['t-1', 't-4', 'w-1', 'w-stance', 'w-ram', 'w-shatter-rock'], loadout: ['w-ram', 'w-stance'], mastery: { 'w-ram': 3, 'w-follow-through': 2, 'w-breaker-lines': 9 } };
  rebuildWarrior(c, v9Cost);
  assert.deepEqual([c.points, c.picked, c.loadout], [1 + 0 + 6 + 6 + 6, ['t-1', 't-4'], []]);
  assert.deepEqual(c.mastery, { 'w-ram': 3, 'w-breaker-lines': 2 });
});

test('a ?dev build takes its path and the side branches off it, and no other big node', () => {
  for (const { capstone, loadout, also = [] } of DEV_BUILDS) {
    const picks = [...buildPicks(TREE, capstone), ...also];
    const c = newCharacter('c1', 10000);
    for (const id of ['t-1', 't-4']) pick(TREE, c, id);
    for (const id of picks.filter((id) => !c.picked.includes(id))) pick(TREE, c, id);
    for (const id of loadout) assert.ok(picks.includes(id), `${capstone} lacks ${id}`);
    assert.equal(picks.filter((id) => TREE.get(id)!.kind === 'capstone').length, 1);
  }
});

test('Grip Stance is Swift and cuts damage', () => {
  const b = arena([[6, 4]], ['w-stance'], [club]);
  play(b, 'grip stance');
  assert.equal(b.tick, 0);
  enemiesDecide(b);
  wait(b);
  assert.ok(100 - hero(b).hp < 20);
});

test('Grudge is stored from what was taken, hardens melee while held, and Grudge Blow spends it', () => {
  const b = arena([[6, 4]], ['w-grudge', 'w-grudge-blow'], [club]);
  enemiesDecide(b);
  wait(b);
  const held = hero(b).grudge!;
  assert.ok(held > 0);
  play(b, 'punch', 0);
  assert.equal(hero(b).grudge! >= held, true, 'a punch spends none');
  const stored = hero(b).grudge!;
  const hp = foe(b).hp;
  b.units[1]!.current = null;
  play(b, 'grudge blow', 0);
  assert.ok(hp - foe(b).hp >= 20 + stored);
  assert.equal(hero(b).grudge ?? 0, 0);
});

test('Gatekeeper stops and roots an enemy that Steps away', () => {
  const back: ActionDef = { ...step };
  const b = arena([[6, 4]], ['w-gatekeeper'], [back]);
  b.units[1]!.current = { action: back, elapsed: 0, dir: 0, tiles: [] };
  wait(b);
  assert.deepEqual(foe(b).pos, at(6, 4));
  assert.ok(has(b, 'rooted') && foe(b).hp < 500);
});

test('Gatekeeper stops a ranged attack made next to the hero', () => {
  const shot: ActionDef = { ...club, id: 'shot', tags: ['sharp'] };
  const b = arena([[6, 4]], ['w-gatekeeper'], [shot]);
  b.units[1]!.current = { action: shot, elapsed: 0, dir: 3, tiles: [at(5, 4)] };
  wait(b);
  assert.equal(hero(b).hp, 100);
  assert.ok(foe(b).hp < 500);
});

test('Echoing Body: Grudge Blow gives the Grudge to everyone else next to the hero, and heals a low hero', () => {
  const b = arena([[6, 4], [4, 4]], ['w-grudge', 'w-grudge-blow', 'w-shockwave-body']);
  hero(b).grudge = 200;
  hero(b).hp = 40;
  play(b, 'grudge blow', 0);
  assert.ok(foe(b, 1).hp <= 300);
  assert.ok(hero(b).hp > 40);
});

test('Provoke pulls enemies in, turns their attacks, and Raise Shields gives Block for each', () => {
  const b = arena([[7, 4], [6, 3]], ['w-provoke', 'w-raise-shields'], [club]);
  b.units[2]!.current = { action: club, elapsed: 0, dir: 0, tiles: [at(7, 3)] };
  play(b, 'provoke');
  assert.deepEqual(foe(b).pos, at(6, 4));
  assert.ok(hero(b).block! > 0);
  assert.deepEqual(foe(b, 1).current!.tiles, [hero(b).pos]);
});

test('Reversal: the chosen attack does nothing and its owner is thrown to the other side', () => {
  const b = arena([[6, 4]], ['w-counter-trip'], [club]);
  const c = legalChoices(b, hero(b)).find((c) => c.action.id === 'reversal')!;
  resolveTurn(b, [c]);
  b.units[1]!.current = { action: club, elapsed: 0, dir: 3, tiles: [at(5, 4)] };
  wait(b);
  assert.equal(hero(b).hp, 100);
  assert.deepEqual(foe(b).pos, at(3, 4));
  assert.ok(foe(b).hp < 500);
});

test('Read the Body: an unused Reversal is ready at once, with 1 Momentum', () => {
  const b = arena([[6, 4]], ['w-counter-trip', 'w-read']);
  const momentum = hero(b).momentum;
  resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'reversal')!]);
  wait(b);
  assert.ok(legalChoices(b, hero(b)).some((c) => c.action.id === 'reversal'));
  assert.equal(hero(b).momentum, momentum + 1);
});

test('Lift Slam into a unit leaves both Vulnerable; a cracked rock breaks', () => {
  const b = arena([[6, 4], [7, 4]], ['w-slam']);
  play(b, 'lift slam', 0);
  assert.ok(has(b, 'vulnerable') && has(b, 'vulnerable', 1) && !has(b, 'dazed'));
  const c = arena([[6, 4]], ['w-slam', 'w-heavy-slam'], [], [], [[7, 4]]);
  play(c, 'lift slam', 0);
  assert.equal(c.obstacles.length, 0);
  assert.ok(has(c, 'vulnerable'));
});

test('Clinch roots; Plant Feet holds its ground until a Step', () => {
  const b = arena([[6, 4]], ['w-clinch', 'w-plant-feet']);
  play(b, 'punch', 0);
  assert.ok(has(b, 'rooted'));
  assert.ok(500 - foe(b).hp > 20);
});

test('Collision Shrapnel: a Ram into something hurts more, and only those in the collision', () => {
  const lost = (ids: string[]) => {
    const b = arena([[6, 4], [8, 3]], ids, [], [[7, 4]]);
    play(b, 'shoulder ram', 0);
    return [500 - foe(b).hp, 500 - foe(b, 1).hp];
  };
  const [plain] = lost(['w-ram']);
  const [more, bystander] = lost(['w-ram', 'w-shatter-rock']);
  assert.ok(more! > plain!);
  assert.equal(bystander, 0);
});

test('Billiards: a pushed enemy sends the one it hits on for the tiles left', () => {
  const b = arena([[6, 4], [7, 4]], ['w-ram', 'w-billiards']);
  const events = play(b, 'shoulder ram', 0);
  assert.deepEqual([foe(b).pos, foe(b, 1).pos], [at(6, 4), at(9, 4)]);
  assert.equal(strikes(events, 'slam').length, 2);
});

test('Bank Off: pushed into the edge, it slides along it', () => {
  const b = arena([[6, 4]], ['w-ram', 'w-bank-off']);
  play(b, 'shoulder ram', 0);
  assert.ok(foe(b).pos.q >= 8);
});

test('Relentless Stride: after a Ram, a Swift run straight to the enemy, and it stays recently pushed', () => {
  const b = arena([[6, 4]], ['w-ram', 'w-bulldoze']);
  play(b, 'shoulder ram', 0);
  assert.deepEqual(foe(b).pos, at(8, 4));
  assert.ok(has(b, 'pushed'));
  play(b, 'stride', 0, 2);
  assert.deepEqual(hero(b).pos, at(7, 4));
  assert.equal(b.tick, 1, 'Swift');
  assert.ok(has(b, 'pushed'), 'still pushed on the next turn');
});

test('Shoulder Ram hits the 3 tiles in front and pushes them all the same way; 2 or more give Block', () => {
  const b = arena([[6, 4], [6, 3], [5, 5]], ['w-ram', 'w-rubble']);
  play(b, 'shoulder ram', 0);
  assert.deepEqual([0, 1, 2].map((i) => foe(b, i).pos), [at(8, 4), at(8, 3), at(7, 5)]);
  assert.ok((hero(b).block ?? 0) > 0 || b.tick > 0);
});

test('Billiards: the one hit flies the tiles left, at least 1', () => {
  const b = arena([[6, 4], [8, 4]], ['w-ram', 'w-billiards']);
  play(b, 'shoulder ram', 0);
  assert.deepEqual([foe(b).pos, foe(b, 1).pos], [at(7, 4), at(9, 4)]);
});

test('Siege Juggernaut: the run goes through cracked rocks and enemies, pushing them aside', () => {
  const b = arena([[7, 4]], ['w-siege'], [], [], [[6, 4]]);
  play(b, 'step', 0, 3);
  assert.deepEqual([hero(b).pos, b.obstacles.length], [at(8, 4), 0]);
  assert.ok(foe(b).hp < 500);
  assert.notEqual(foe(b).pos.r, 4);
});

test('Siege Juggernaut: with no room to push it, the run stops in front; a solid rock ends the line', () => {
  const around: [number, number][] = [[6, 3], [7, 3], [5, 5], [6, 5]];
  const b = arena([[6, 4]], ['w-siege'], [], [...around, [7, 4]]);
  play(b, 'step', 0);
  assert.deepEqual([hero(b).pos, foe(b).pos], [at(5, 4), at(6, 4)]);
  assert.ok(foe(b).hp < 500);
  assert.ok(!choose(arena([], ['w-siege'], [], [[7, 4]]), 'step', 0, 2));
});

test('A push never Staggers: however far, the enemy still attacks', () => {
  const b = arena([[6, 4]], ['w-ram'], [club]);
  enemiesDecide(b);
  const events = play(b, 'shoulder ram', 0);
  assert.ok(events.some((e) => e.type === 'move' && e.actionId === 'push'));
  assert.ok(!events.some((e) => e.type === 'stagger'));
  assert.ok(events.some((e) => e.type === 'hit' && e.unitId === 'd0'), 'it still swings');
});

test('Into another enemy: both hurt and Vulnerable, neither Staggered nor Dazed', () => {
  const b = arena([[6, 4], [7, 4]], ['w-ram'], [club]);
  enemiesDecide(b);
  const events = play(b, 'shoulder ram', 0);
  assert.ok([0, 1].every((i) => has(b, 'vulnerable', i) && !has(b, 'dazed', i)));
  assert.ok(!events.some((e) => e.type === 'stagger'));
  assert.ok(events.some((e) => e.type === 'hit' && e.unitId === 'd0'), 'the one in reach swings');
  const [one, two] = strikes(events, 'slam');
  assert.equal(one!.damage, two!.damage);
});

test('Into something solid: only a skill that says so Dazes, the rest only make Vulnerable; the preview says which', () => {
  for (const [ids, skill, dazes] of [[['w-ram'], 'shoulder ram', true], [['w-slam'], 'lift slam', false]] as const) {
    // A rock, a cracked rock, the board's edge.
    for (const [rocks, cracked, q] of [[[[7, 4]], [], 6], [[], [[7, 4]], 6], [[], [], 11]] as const) {
      const b = arena([[q, 4]], [...ids], [], rocks.map((r) => [...r]), cracked.map((r) => [...r]));
      hero(b).pos = at(q - 1, 4);
      const [shove] = preview(b, choose(b, skill, 0)!).shoves;
      assert.deepEqual([shove!.dazed, shove!.vulnerable, shove!.stagger], [dazes, true, false]);
      play(b, skill, 0);
      assert.deepEqual([has(b, 'dazed'), has(b, 'vulnerable')], [dazes, true]);
    }
  }
});

test('No immunity after a Daze: it can be Dazed again at once, and a Daze on a Dazed enemy only starts over', () => {
  const b = arena([[6, 4]], ['w-ram'], [], [[7, 4]]);
  const ram = () => {
    delete hero(b).cooldowns['shoulder ram'];
    assert.equal(preview(b, choose(b, 'shoulder ram', 0)!).shoves[0]!.dazed, true);
    play(b, 'shoulder ram', 0);
    return foe(b).statuses.filter((s) => s.id === 'dazed').map((s) => s.ticks);
  };
  const first = ram();
  assert.deepEqual(ram(), first);
  wait(b);
  wait(b);
  assert.ok(!has(b, 'dazed'));
  assert.deepEqual(ram(), first);
});

test('Stomp still Staggers', () => {
  const b = arena([[6, 4]], ['w-stomp'], [club]);
  enemiesDecide(b);
  assert.ok(play(b, 'stomp', 0).some((e) => e.type === 'stagger'));
});

test('Shoulder Ram is ready every fourth turn', () => {
  const b = arena([[6, 4]], ['w-ram']);
  const beside = () => (hero(b).pos = hexAdd(foe(b).pos, at(-1, 0)));
  play(b, 'shoulder ram', 0);
  for (let turn = 2; turn <= 4; turn++) {
    beside();
    assert.ok(!choose(b, 'shoulder ram', 0), `turn ${turn}`);
    wait(b);
  }
  beside();
  assert.ok(choose(b, 'shoulder ram', 0));
});

test('Against the Wall: 40% more from Shoulder Ram with something solid right behind', () => {
  const hurt = (ids: string[], rocks: [number, number][]) => {
    const b = arena([[6, 4]], ids, [], rocks);
    const shown = preview(b, choose(b, 'shoulder ram', 0)!).dealt.d0!;
    const hit = play(b, 'shoulder ram', 0).flatMap((e) => (e.type === 'hit' ? e.hits : []))[0]!;
    assert.equal(500 - foe(b).hp, shown);
    return hit.damage;
  };
  const plain = hurt(['w-ram'], [[7, 4]]);
  assert.equal(hurt(['w-ram', 'w-impact-stun'], [[7, 4]]), Math.floor(plain * 1.4));
  assert.equal(hurt(['w-ram', 'w-impact-stun'], []), hurt(['w-ram'], []));
});

test('Billiards: a chain that kills readies Shoulder Ram; mastered, a chain of 3 does too', () => {
  const chain = (ids: string[], hp: number) => {
    const b = arena([[6, 4], [7, 4], [8, 4]], ids);
    foe(b, 2).hp = hp;
    play(b, 'shoulder ram', 0);
    return !(hero(b).cooldowns['shoulder ram']! > b.tick);
  };
  const mastered = MASTERY_BUILDS.find((m) => m.id.startsWith('w-billiards+'))!.id;
  assert.equal(chain(['w-ram', 'w-billiards'], 500), false);
  assert.equal(chain(['w-ram', 'w-billiards'], 1), true);
  assert.equal(chain(['w-ram', 'w-billiards', mastered], 500), true);
});

test('A fight saved under the old rules loads with today’s skills and nothing left over', () => {
  const ids = ['w-ram', 'w-impact-stun', 'w-charge'];
  const b = arena([[6, 4]], ids);
  const me = hero(b) as any;
  const old = me.skills.find((a: ActionDef) => a.id === 'shoulder ram');
  me.skills = me.skills.map((a: ActionDef) => (a === old ? { ...old, cooldown: undefined, charges: 3, recharge: 3 } : { ...a, cooldown: 1, dazes: undefined }));
  me.perks = {};
  me.charges = { 'shoulder ram': 0 };
  foe(b).statuses.push({ id: 'steadied' as any, ticks: 1, potency: 1, appliedTick: 0 });
  const saved = JSON.parse(JSON.stringify(b)) as Battle;
  upgradeFight(saved, FIGHTS[1]!, all.filter((x) => ids.includes(x.id)));
  const skill = (id: string) => hero(saved).skills.find((a) => a.id === id)!;
  assert.deepEqual([skill('shoulder ram').cooldown, skill('charge').cooldown, skill('charge').dazes], [3, 4, true]);
  assert.deepEqual([hero(saved).perks!.againstWall, (hero(saved) as any).charges, foe(saved).statuses], [40, undefined, []]);
  assert.deepEqual(hero(saved).pos, hero(b).pos);
  play(saved, 'shoulder ram', 0);
  assert.ok(!choose(saved, 'shoulder ram', 0));
});

test('A push is reported in order for the preview: where each went, what it hit, who is Dazed', () => {
  const b = arena([[6, 4], [8, 4]], ['w-ram', 'w-billiards']);
  const [first, second] = preview(b, choose(b, 'shoulder ram', 0)!).shoves;
  assert.deepEqual([first!.path, first!.dazed, first!.vulnerable], [[{ from: at(6, 4), to: at(7, 4), bump: at(8, 4) }], false, true]);
  assert.deepEqual([second!.end, second!.stagger, second!.vulnerable], [at(9, 4), false, true]);
});

test('Follow Through rushes to one enemy this hero pushed lately, 2 or more tiles away, once a turn', () => {
  const b = arena([[6, 4], [5, 2], [3, 4]], ['w-ram', 'w-breaker-lines']);
  assert.ok(!choose(b, 'follow through'));
  // Another hero's push, or an old one, doesn't count.
  foe(b, 1).pushedBy = { other: b.tick, [HERO_ID]: b.tick - 2 };
  assert.ok(!choose(b, 'follow through'));
  foe(b).pos = at(10, 4);
  foe(b).pushedBy = { [HERO_ID]: b.tick };
  foe(b, 2).pushedBy = { [HERO_ID]: b.tick - 1, other: b.tick };
  const chosen = followAt(b, at(10, 4))!;
  const end = preview(b, chosen).end!;
  resolveTurn(b, [chosen]);
  assert.deepEqual([hero(b).pos, end], [at(10, 4), at(10, 4)]);
  assert.deepEqual([foe(b, 1).hp, foe(b, 2).hp], [500, 500]);
  assert.ok(!choose(b, 'follow through'), 'PP 1');
});

const followAt = (b: Battle, to: { q: number; r: number }) => legalChoices(b, hero(b)).find((c) => c.action.id === 'follow through' && hexEquals(c.target!, to));
/** Dummy 0 counts as just pushed; follows it, checking the preview against what happens. */
function follow(b: Battle) {
  foe(b).pushedBy = { [HERO_ID]: b.tick };
  const from = { ...foe(b).pos };
  const choice = followAt(b, from)!;
  const shown = preview(b, choice);
  const hp = new Map(b.units.map((u) => [u.id, u.hp]));
  const events = resolveTurn(b, [choice]);
  assert.deepEqual(hero(b).pos, shown.end);
  for (const u of b.units.filter((u) => u.team === 'enemy')) assert.equal(hp.get(u.id)! - u.hp, shown.dealt[u.id] ?? 0);
  const shove = shown.shoves.find((s) => s.unitId === 'd0')!;
  if (b.units.some((u) => u.id === 'd0')) assert.deepEqual(foe(b).pos, shove.end);
  return { events, shove, from };
}

test('Follow Through pushes it 1 tile on and takes its tile; a free push does not Stagger, and it can be followed again', () => {
  const b = arena([[8, 4]], ['w-breaker-lines']);
  const { shove } = follow(b);
  assert.deepEqual([foe(b).pos, hero(b).pos, foe(b).hp], [at(9, 4), at(8, 4), 496]);
  assert.deepEqual([shove.stagger, has(b, 'dazed'), has(b, 'vulnerable')], [false, false, false]);
  assert.ok(!choose(b, 'follow through'), 'PP 1');
  wait(b);
  assert.ok(!choose(b, 'follow through'), 'next to the hero');
  hero(b).pos = at(7, 4);
  assert.ok(followAt(b, at(9, 4)), 'its own push counts');
});

test('Follow Through into a wall: collision damage and Vulnerable, and the hero stops next to it', () => {
  const b = arena([[8, 4]], ['w-breaker-lines'], [], [[9, 4]]);
  const { shove } = follow(b);
  assert.deepEqual([foe(b).pos, hero(b).pos, shove.dazed, shove.vulnerable], [at(8, 4), at(7, 4), false, true]);
  assert.ok(foe(b).hp < 496);
});

test('Follow Through into another enemy: both hurt and Vulnerable; Billiards sends that one on', () => {
  for (const ids of [['w-breaker-lines'], ['w-breaker-lines', 'w-billiards']]) {
    const b = arena([[8, 4], [9, 4]], ids);
    const { shove } = follow(b);
    assert.deepEqual([shove.stagger, shove.vulnerable, has(b, 'vulnerable'), has(b, 'vulnerable', 1)], [false, true, true, true]);
    assert.ok(foe(b).hp < 496 && foe(b, 1).hp < 500);
    assert.deepEqual([foe(b, 1).pos, hero(b).pos], [at(ids.length > 1 ? 10 : 9, 4), at(7, 4)]);
  }
});

test('Follow Through that kills: the body flies 1 tile and the hero takes its place', () => {
  const b = arena([[8, 4]], ['w-breaker-lines']);
  foe(b).hp = 1;
  const { events, shove } = follow(b);
  assert.deepEqual([shove.killed, shove.end, hero(b).pos], [true, at(9, 4), at(8, 4)]);
  assert.ok(events.some((e) => e.type === 'gone'));
});

test('A body killed by a pushing hit still flies, collides, and is gone', () => {
  const b = arena([[6, 4], [8, 4]], ['w-ram']);
  foe(b).hp = 1;
  const [body] = preview(b, choose(b, 'shoulder ram', 0)!).shoves;
  assert.deepEqual([body!.killed, body!.path], [true, [{ from: at(6, 4), to: at(7, 4), bump: at(8, 4) }]]);
  const events = play(b, 'shoulder ram', 0);
  assert.ok(events.some((e) => e.type === 'gone' && e.unitId === 'd0'));
  assert.ok(foe(b, 1).hp < 500 && has(b, 'vulnerable', 1));
  assert.ok(!b.units.some((u) => u.id === 'd0'));
});

test('Domino and Hurl Down killing in one collision take nobody else off the board', () => {
  const b = arena([[6, 4], [7, 4], [5, 2]], ['w-ram', 'w-domino', 'w-heavy-slam']);
  for (const m of MASTERY_BUILDS.filter((x) => x.id.includes('w-heavy-slam'))) Object.assign((hero(b).perks ??= {}), m.perks);
  foe(b, 1).hp = 35;
  play(b, 'shoulder ram', 0);
  assert.ok(b.units.some((u) => u.id === 'd2'));
});

test('Charge: runs straight, and pushes the first enemy it meets for the tiles left', () => {
  const b = arena([[7, 4]], ['w-charge']);
  play(b, 'charge', 0, 4);
  // 1 tile to reach it, 3 left to push it.
  assert.deepEqual([hero(b).pos, foe(b).pos], [at(9, 4), at(10, 4)]);
  assert.equal(b.tick, 0, 'Swift');
  assert.ok(has(b, 'pushed') && !choose(b, 'charge', 3, 1), 'on cooldown');
  const clear = arena([], ['w-charge']);
  play(clear, 'charge', 0, 3);
  assert.deepEqual(hero(clear).pos, at(8, 4));
});

test('Charge into a wall: the enemy is Dazed, and Hot Pursuit gives Momentum', () => {
  const lost = (ids: string[]) => {
    const b = arena([[6, 4]], ids, [], [[8, 4]]);
    play(b, 'charge', 0, 4);
    assert.ok(has(b, 'dazed'));
    assert.deepEqual([hero(b).pos, foe(b).pos], [at(6, 4), at(7, 4)]);
    return hero(b).momentum;
  };
  assert.ok(lost(['w-charge', 'w-kick-follow']) > lost(['w-charge']));
});

test('Trample: through enemies, pushing them aside; Line Pressure Chills and Impact Armour gives Block', () => {
  const b = arena([[6, 4]], ['w-trample', 'w-line-pressure', 'w-impact-armour', 'w-vanguard']);
  foe(b).block = 40;
  play(b, 'trample', 0, 3);
  assert.deepEqual(hero(b).pos, at(8, 4));
  assert.notEqual(foe(b).pos.r, 4);
  assert.ok(has(b, 'chilled') && foe(b).block! < 20, 'half the Block, then the hit');
  assert.equal(b.tick, 0, 'Swift');
  assert.ok(choose(b, 'trample', 3, 1), 'PP 2');
  wait(b);
  assert.ok((hero(b).block ?? 0) === 0, 'the Block came with the action end and left with the turn');
});

test('Hard Stop hits everything next to the hero, harder for every tile run', () => {
  const lost = (run: boolean) => {
    const b = arena(run ? [[9, 4], [8, 3]] : [[6, 4], [5, 3]], ['w-trample', 'w-hard-stop']);
    if (run) play(b, 'trample', 0, 3);
    play(b, 'hard stop');
    assert.ok(b.units.filter((u) => u.team === 'enemy').every((u) => u.hp < 500));
    return 500 - foe(b).hp;
  };
  assert.ok(lost(true) > lost(false));
});

test('Siege Juggernaut: a kill by running gives Trample a use back', () => {
  const b = arena([[6, 4]], ['w-trample', 'w-siege']);
  foe(b).hp = 1;
  play(b, 'trample', 0, 2);
  assert.equal(hero(b).turn?.['pp:trample'], 1);
});

test('Relentless Stride: with two pushed enemies, a Swift run to either', () => {
  const b = arena([[8, 4], [2, 4]], ['w-bulldoze']);
  foe(b).pushedBy = { [HERO_ID]: b.tick };
  foe(b, 1).pushedBy = { [HERO_ID]: b.tick };
  assert.ok(choose(b, 'stride', 0, 2) && choose(b, 'stride', 3, 2));
});

test('War Cry: every enemy within 2 is Vulnerable, and 1 Momentum', () => {
  const b = arena([[7, 4], [9, 4]], ['w-frenzied']);
  const momentum = hero(b).momentum;
  play(b, 'war cry');
  assert.ok(has(b, 'vulnerable') && !has(b, 'vulnerable', 1));
  assert.equal(hero(b).momentum, momentum + 1);
  assert.equal(b.tick, 0, 'Swift');
});

test('Pile Driver: double and Dazed with something solid behind; a kill readies Charge for Bull Charge', () => {
  const lost = (rocks: [number, number][]) => {
    const b = arena([[6, 4]], ['w-pile-driver'], [], rocks);
    play(b, 'pile driver', 0);
    return [500 - foe(b).hp, has(b, 'dazed')] as const;
  };
  const [open, wall] = [lost([]), lost([[7, 4]])];
  assert.ok(wall[0] > open[0] * 1.5 && wall[1] && !open[1]);
  const b = arena([[6, 4], [2, 4]], ['w-charge', 'w-pile-driver', 'w-bull-charge']);
  play(b, 'charge', 3, 1);
  play(b, 'charge', 0, 1);
  assert.ok(!choose(b, 'charge', 3, 1), 'both uses gone');
  foe(b).hp = 1;
  play(b, 'pile driver', 0);
  assert.ok(legalChoices(b, hero(b)).some((c) => c.action.id === 'charge'), 'ready again');
});

test('Bull Charge: each further hit on the same enemy hits harder', () => {
  const b = arena([[6, 4]], ['w-pile-driver', 'w-bull-charge']);
  play(b, 'punch', 0);
  const punch = 500 - foe(b).hp;
  hero(b).turn = { [`hit:d0`]: 1 };
  play(b, 'punch', 0);
  assert.ok(500 - foe(b).hp - punch > punch);
});

test('Momentum of the Charge: the tiles run make the next attack harder, once', () => {
  const lost = (run: boolean) => {
    const b = arena([[8, 4]], ['w-charge', 'w-charge-momentum']);
    if (run) play(b, 'charge', 0, 2);
    else foe(b).pos = at(6, 4);
    play(b, 'punch', 0);
    assert.equal(hero(b).turn?.charge, undefined);
    return 500 - foe(b).hp;
  };
  assert.ok(lost(true) > lost(false));
});

test('Collision Shrapnel: a crit on one that collided leaves it Vulnerable', () => {
  const b = arena([[6, 4]], ['w-ram', 'w-shatter-rock'], [], [[7, 4]]);
  play(b, 'shoulder ram', 0);
  play(b, 'punch', 0);
  assert.ok(has(b, 'vulnerable'));
});

test('The tree keeps its shape rules: 1 to 2 nodes onward, side branches of 1 or 2 ending in a notable, links that never cross', () => {
  const nodes = NODES.filter((n) => n.direction === 'Warrior');
  const rebuilt = new Set(DEV_BUILDS.flatMap((b) => buildPicks(TREE, b.capstone)).filter((id) => id.startsWith('w-')));
  const children = (id: string) => nodes.filter((n) => n.parents![0] === id && rebuilt.has(n.id));
  for (const id of rebuilt) assert.ok(children(id).length <= 2, `${id} leads to more than 2`);
  for (const n of nodes.filter((n) => rebuilt.has(n.id) && n.kind === 'notable')) {
    assert.equal(children(n.id).length, 0, `${n.id} isn't an end`);
  }
  for (const n of nodes.filter((n) => rebuilt.has(n.id) && n.kind === 'minor')) assert.ok(children(n.id).length > 0, `${n.id}: a minor at a dead end`);
  for (const { capstone } of DEV_BUILDS) {
    let cost = 0;
    for (let n = TREE.get(capstone)!; n.direction; n = TREE.get(n.parents![0]!)!) cost += n.cost;
    assert.ok(cost >= 26 && cost <= 40, `${capstone} costs ${cost}`);
  }
  // Side branches grow from minors, never from a major.
  for (const n of nodes.filter((n) => n.kind === 'major' && rebuilt.has(n.id))) for (const c of children(n.id)) assert.ok(c.kind !== 'notable', `${c.id} grows from a major`);
  const edges = nodes.flatMap((n) => [[n.parents![0]!, n.id] as const]);
  const side = (a: string, b: string, c: string) => {
    const [p, q, r] = [LAYOUT.get(a)!, LAYOUT.get(b)!, LAYOUT.get(c)!];
    return Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  };
  for (const [i, [a, b]] of edges.entries()) for (const [c, d] of edges.slice(i + 1)) {
    if (a === c || a === d || b === c || b === d) continue;
    assert.ok(!(side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0), `${a}-${b} crosses ${c}-${d}`);
  }
});

const toss = (b: Battle, id: string, to: [number, number], foeIndex = 0) => {
  const c = legalChoices(b, hero(b)).find((c) => c.action.id === id && hexEquals(c.from!, foe(b, foeIndex).pos) && hexEquals(c.target!, at(...to)));
  assert.ok(c, `${id} to ${to} isn't legal`);
  resolveTurn(b, [c]);
};

test('Hip Toss puts an enemy on another tile next to the hero, Swift; Domino hits one more', () => {
  const b = arena([[6, 4], [3, 5]], ['w-hip-toss', 'w-domino']);
  toss(b, 'hip toss', [4, 4 + 1]);
  assert.deepEqual(foe(b).pos, at(4, 5));
  assert.ok(foe(b).hp < 500 && foe(b, 1).hp < 500);
  assert.equal(b.tick, 0);
});

test('Stomp reaches every connected enemy; Earth\'s Roar jumps a gap', () => {
  const hit = (ids: string[]) => {
    const b = arena([[6, 4], [7, 4], [9, 4]], ids);
    play(b, 'stomp', 0);
    return b.units.filter((u) => u.team === 'enemy' && u.hp < 500).length;
  };
  assert.equal(hit(['w-stomp']), 2);
  assert.equal(hit(['w-stomp', 'w-roar']), 3);
});

test('Shatter hits only the Vulnerable; Earthquake shocks those beside them', () => {
  const b = arena([[7, 4], [8, 4]], ['w-aftershock', 'w-earthquake']);
  hero(b).momentum = 3;
  assert.ok(!choose(b, 'shatter'), 'nobody Vulnerable');
  foe(b).statuses.push({ id: 'vulnerable', ticks: 999, potency: 1, appliedTick: 0 });
  play(b, 'shatter');
  assert.ok(foe(b).hp < 500 && foe(b, 1).hp < 500);
});

test('Finisher: an execution keeps the turn and readies it; Champion\'s Guillotine raises the line and frees a Step', () => {
  const b = arena([[6, 4], [4, 4]], ['w-finisher', 'w-execution-slam']);
  foe(b).hp = 100;
  play(b, 'finisher', 0);
  assert.equal(b.units.filter((u) => u.team === 'enemy').length, 1);
  assert.equal(b.tick, 0, 'the turn goes on');
  assert.ok(choose(b, 'finisher', 3), 'ready again');
  assert.ok(choose(b, 'quick step', 0), 'a Swift Step');
  foe(b, 1).hp = 500;
  play(b, 'finisher', 3);
  assert.equal(b.tick, 1);
});

test('Human Shield: the grabbed enemy moves with the hero, takes a hit for them, and is let go', () => {
  const b = arena([[6, 4], [4, 4]], ['w-shield', 'w-lever']);
  play(b, 'human shield', 0);
  assert.ok(has(b, 'grabbed') && b.tick === 0);
  const hp = hero(b).hp;
  foe(b, 1).skills = [club];
  foe(b, 1).current = { action: club, elapsed: 0, dir: 0, tiles: [at(5, 4)] };
  wait(b);
  assert.equal(hero(b).hp, hp);
  assert.ok(foe(b).hp < 500);
  assert.ok(!has(b, 'grabbed'), 'let go as the turn starts');
  const walk = arena([[6, 4]], ['w-shield']);
  play(walk, 'human shield', 0);
  play(walk, 'step', 3);
  assert.deepEqual(foe(walk).pos, at(5, 4));
});

test('Throw: free on a grabbed enemy, and onto another both are hurt, Staggered and Vulnerable', () => {
  const b = arena([[6, 4], [8, 4]], ['w-shield', 'w-throw']);
  hero(b).momentum = 0;
  assert.ok(!legalChoices(b, hero(b)).some((c) => c.action.id === 'throw'), 'needs Momentum');
  play(b, 'human shield', 0);
  toss(b, 'throw', [8, 4]);
  assert.ok(foe(b).hp < 500 && foe(b, 1).hp < 500);
  assert.ok(has(b, 'vulnerable') && has(b, 'vulnerable', 1));
  assert.equal(hero(b).momentum, 0);
});

test('Heavenly Throw hurts everything on and next to where it lands', () => {
  const b = arena([[6, 4], [9, 4], [10, 4]], ['w-throw', 'w-heavenly']);
  hero(b).momentum = 3;
  toss(b, 'throw', [8, 4]);
  assert.ok(foe(b).hp < 500 && foe(b, 1).hp < 500);
  assert.equal(foe(b, 2).hp, 500);
});

test('Sprint mastered pushes 2 and Dazes only with a skill that says so', () => {
  const b = arena([[6, 4]], []);
  Object.assign((hero(b).perks ??= {}), { sprint: 1, sprintFar: 1 });
  hero(b).turn = { moved: 3 };
  play(b, 'punch', 0);
  assert.deepEqual([foe(b).pos, has(b, 'dazed')], [at(8, 4), false]);
});

test('Vital Blow adds Crit Damage on any enemy', () => {
  const crit = (ids: string[]) => {
    const b = arena([[6, 4]], ['w-slam', ...ids]);
    foe(b).statuses.push({ id: 'vulnerable', ticks: 999, potency: 1, appliedTick: 0 });
    return preview(b, choose(b, 'lift slam', 0)!).dealt.d0!;
  };
  assert.ok(crit(['w-vital-blow']) > crit([]));
});

test('A boosted cooldown stays one turn better than the skill’s own', () => {
  for (const [node, skill] of [['w-shield', 'human shield'], ['w-bull-charge', 'war cry'], ['e-mine-layer', 'mine layer'], ['m-banish', 'banish'], ['a-rope-arrow', 'rope arrow']] as const) {
    const base = BUILDS.flatMap((x) => x.adds ?? []).find((a) => a.id === skill) ?? all.flatMap((x) => (x.adds ? [x.adds] : [])).flat().find((a) => a.id === skill)!;
    const better = MASTERY_BUILDS.find((m) => m.id === `${node}+mastered`)!.skills![skill]!.cooldown;
    assert.equal(better, base.cooldown! - 1, skill);
  }
});

test('The skills whose push Dazes', () => {
  const skills = new Set(all.flatMap((x) => (x.adds ? [x.adds].flat() : [])).concat(BUILDS.flatMap((x) => x.grants ?? [])).filter((a) => a.dazes).map((a) => a.id));
  assert.deepEqual([...skills].sort(), ['charge', 'electromagnet', 'hard stop', 'kick', 'launcher', 'pinning shot', 'repulse', 'shoulder ram', 'trample', 'vent']);
});
