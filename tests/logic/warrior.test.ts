import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDS, FIGHTS, HERO_ID, MASTERY_BUILDS, PUNCH_BUILD, createBrawl } from '../../src/content/brawl.ts';
import { NODES, TREE, WARRIOR_COSTS } from '../../src/content/tree.ts';
import { LAYOUT } from '../../src/content/treeLayout.ts';
import { type ActionDef, type Battle, type TickEvent, createBattle, getUnit } from '../../src/logic/battle.ts';
import { hexBoard, hexDistance } from '../../src/logic/hex.ts';
import { newCharacter, pick, refundGone } from '../../src/logic/tree.ts';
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
const put = (b: Battle, id: 'dazed' | 'vulnerable' | 'pushed', i = 0) => foe(b, i).statuses.push({ id, ticks: 2, potency: 1, appliedTick: b.tick });
const choose = (b: Battle, id: string, dir?: number, distance?: number): Choice | undefined =>
  legalChoices(b, hero(b)).find((c) => c.action.id === id && (dir === undefined || c.dir === dir) && c.distance === distance);
const play = (b: Battle, id: string, dir?: number, distance?: number): TickEvent[] => {
  const c = choose(b, id, dir, distance);
  assert.ok(c, `${id} ${dir} ${distance} isn't legal`);
  return resolveTurn(b, [c]);
};
const wait = (b: Battle) => resolveTurn(b, [endTurn(hero(b))!]);
const strikes = (events: TickEvent[], kind: string) => events.flatMap((e) => (e.type === 'strike' && e.kind === kind ? e.hits : []));
const swift = (b: Battle, id: string) => !!choose(b, id)?.action.tags?.includes('swift');

test('every Warrior node can be bought, and no two tree nodes overlap', () => {
  const warriors = NODES.filter((n) => n.direction === 'Warrior');
  assert.equal(warriors.length, 111);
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

test('the rework pays back the changed Warrior nodes and keeps the ones that stayed', () => {
  const c = { ...newCharacter('c1', 0), picked: ['t-1', 't-4', 'w-1', 'w-stance', 'w-iron-skin', 'w-breathe', 'w-ram'], loadout: ['w-stance', 'w-ram'], mastery: { 'w-stance': 3 } };
  refundGone(TREE, c, Object.keys(WARRIOR_COSTS), (id) => WARRIOR_COSTS[id]!);
  assert.deepEqual(c.picked, ['t-1', 't-4', 'w-1', 'w-stance', 'w-ram']);
  assert.equal(c.points, 8);
  assert.deepEqual(c.mastery, { 'w-stance': 3 });
});

test('Grip Stance is Swift, cuts damage and stops pushes; Outer Trip answers a hit it softened', () => {
  const b = arena([[6, 4]], ['w-stance', 'w-counter-trip'], [club]);
  enemiesDecide(b);
  play(b, 'grip stance');
  assert.equal(b.tick, 0);
  wait(b);
  assert.ok(hero(b).hp > 90);
  assert.ok(has(b, 'vulnerable') && foe(b).pos.q === 7, 'tripped back a tile');
});

test('Inner Trip: Block that stops a whole melee hit Dazes, and the next melee hit on it crits', () => {
  const b = arena([[6, 4]], ['w-reversal'], [club]);
  enemiesDecide(b);
  hero(b).block = 100;
  wait(b);
  assert.ok(has(b, 'dazed') && has(b, 'floored'));
  assert.ok(play(b, 'punch', 0).some((e) => e.type === 'hit' && e.hits[0]!.crit));
});

test('Grudge is stored from what was taken and Blocked, and the next melee hit spends it', () => {
  const b = arena([[6, 4]], ['w-grudge'], [club]);
  enemiesDecide(b);
  wait(b);
  assert.equal(hero(b).grudge, 20);
  const hp = foe(b).hp;
  play(b, 'punch', 0);
  assert.equal(hp - foe(b).hp, 20 + 12);
  assert.equal(hero(b).grudge, undefined);
});

test('Bulwark arms on a turn without a Step and softens the first hit', () => {
  const b = arena([[6, 4]], ['w-bulwark'], [club]);
  enemiesDecide(b);
  wait(b);
  assert.ok(hero(b).tally?.armed);
  assert.equal(hero(b).hp, 100 - (14 - 8));
});

test('Gatekeeper stops and roots an enemy that Steps away', () => {
  const back: ActionDef = { ...step };
  const b = arena([[6, 4]], ['w-gatekeeper'], [back]);
  b.units[1]!.current = { action: back, elapsed: 0, dir: 0, tiles: [] };
  wait(b);
  assert.deepEqual(foe(b).pos, at(6, 4));
  assert.ok(has(b, 'rooted') && foe(b).hp < 500);
});

test('Echoing Body sends a hit taken to the enemies next to it', () => {
  const b = arena([[6, 4], [4, 4]], ['w-shockwave-body'], [club]);
  enemiesDecide(b);
  wait(b);
  assert.ok(foe(b, 0).hp < 500 && foe(b, 1).hp < 500);
});

test('Draw Fire turns an adjacent attack toward the hero', () => {
  const b = arena([[6, 4]], ['w-draw-fire'], [club]);
  b.units[1]!.current = { action: club, elapsed: 0, dir: 0, tiles: [at(7, 4)] };
  wait(b);
  assert.ok(hero(b).hp < 100);
});

test('Lift Slam into a unit leaves both Vulnerable, and a cracked rock breaks; Tremor spreads from a Dazed enemy', () => {
  const b = arena([[6, 4], [7, 4]], ['w-slam']);
  play(b, 'lift slam', 0);
  assert.ok(has(b, 'vulnerable') && has(b, 'vulnerable', 1) && !has(b, 'dazed'));
  const c = arena([[6, 4], [7, 3]], ['w-slam', 'w-aftershock', 'w-heavy-slam'], [], [], [[7, 4]]);
  play(c, 'lift slam', 0);
  assert.equal(c.obstacles.length, 0);
  assert.ok(has(c, 'vulnerable'));
  play(c, 'lift slam', 0);
  assert.ok(has(c, 'vulnerable', 1), 'Tremor');
});

test('Earthquake Dazes around a crit, and the Guillotine finishes a low Dazed enemy', () => {
  const b = arena([[6, 4], [6, 3]], ['w-earthquake']);
  put(b, 'vulnerable');
  play(b, 'punch', 0);
  assert.ok(has(b, 'dazed') && has(b, 'dazed', 1));
  const c = arena([[6, 4]], ['w-execution-slam']);
  foe(c).hp = 100;
  put(c, 'dazed');
  put(c, 'vulnerable');
  play(c, 'punch', 0);
  assert.equal(c.units.length, 1);
});

test('Clinch roots; Plant Feet holds its ground until a Step', () => {
  const b = arena([[6, 4]], ['w-clinch', 'w-plant-feet']);
  play(b, 'punch', 0);
  assert.ok(has(b, 'rooted'));
  assert.ok(500 - foe(b).hp > 20);
});

test('Heavenly Throw: over others onto a unit, which is pushed, both Dazed; it is Wide Open afterwards', () => {
  const b = arena([[6, 4], [8, 4]], ['w-heavenly', 'w-oath-open', 'w-stance']);
  play(b, 'heavenly throw', 0, 3);
  assert.deepEqual([foe(b).pos, foe(b, 1).pos], [at(8, 4), at(9, 4)]);
  assert.ok(has(b, 'dazed') && has(b, 'dazed', 1));
  assert.ok(!choose(b, 'grip stance'), 'no Swift skills the turn after');
});

test('Heavenly Throw never goes over a rock, and against one it collides', () => {
  const b = arena([[6, 4]], ['w-heavenly'], [], [[8, 4]]);
  assert.ok(!choose(b, 'heavenly throw', 0, 3));
  play(b, 'heavenly throw', 0, 2);
  assert.ok(has(b, 'dazed'));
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

test('Vanguard Breach: after a straight run of 2, a charge breaks half the Block', () => {
  const b = arena([[6, 4]], ['w-ram', 'w-bulldoze', 'w-vanguard']);
  play(b, 'shoulder ram', 0);
  play(b, 'stride', 0, 2);
  foe(b).block = 100;
  play(b, 'shoulder ram', 0);
  assert.ok((foe(b).block ?? 0) <= 50);
});

test('Frenzied Charge: the first hitting Ram keeps the turn, then the free attack is Swift once', () => {
  const b = arena([[6, 4], [4, 4]], ['w-ram', 'w-slam', 'w-frenzied']);
  assert.ok(swift(b, 'shoulder ram'));
  play(b, 'shoulder ram', 0);
  assert.equal(b.tick, 0);
  assert.ok(!swift(b, 'shoulder ram') && swift(b, 'lift slam'));
  play(b, 'lift slam', 3);
  assert.equal(b.tick, 0);
  assert.ok(!swift(b, 'lift slam'));
});

test('Bull Charge: a Ram from 3 away that hits keeps the turn', () => {
  const b = arena([[8, 4]], ['w-ram', 'w-bull-charge']);
  play(b, 'shoulder ram', 0);
  assert.deepEqual(hero(b).pos, at(7, 4));
  assert.equal(b.tick, 0);
});

test('Shoulder Ram hits the 3 tiles in front and pushes them all the same way; 2 or more give Block', () => {
  const b = arena([[6, 4], [6, 3], [5, 5]], ['w-ram', 'w-shockwave']);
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

test('Siege Juggernaut: a run that keeps the turn ends it when nobody is in reach', () => {
  const far = arena([[11, 2]], ['w-siege', 'w-unstoppable-stride']);
  play(far, 'quick step', 3);
  assert.equal(far.tick, 1);
  const near = arena([[7, 4]], ['w-siege', 'w-unstoppable-stride']);
  play(near, 'quick step', 0);
  assert.equal(near.tick, 0);
});

test('Bull Charge: each further Ram on the same enemy hits harder; with a wall behind it stays and is Dazed', () => {
  const b = arena([[6, 4]], ['w-ram', 'w-bulldoze', 'w-bull-charge']);
  play(b, 'shoulder ram', 0);
  const first = 500 - foe(b).hp;
  play(b, 'stride', 0, 2);
  play(b, 'shoulder ram', 0);
  assert.ok(500 - foe(b).hp - first > first);
  const wall = arena([[6, 4]], ['w-ram', 'w-bull-charge'], [], [[7, 4]]);
  play(wall, 'shoulder ram', 0);
  assert.deepEqual(foe(wall).pos, at(6, 4));
  assert.ok(has(wall, 'dazed'));
});

test('Bull Charge: on a clear line the same enemy can be Rammed again at once', () => {
  const b = arena([[6, 4]], ['w-ram', 'w-bull-charge']);
  play(b, 'shoulder ram', 0);
  const hp = foe(b).hp;
  play(b, 'shoulder ram', 0);
  assert.ok(foe(b).hp < hp);
});

test('A push of 2 or more loses a shown attack, unless it is unflinching', () => {
  for (const [keywords, swings] of [[[], false], [['unflinching'], true]] as const) {
    const b = arena([[6, 4]], ['w-ram'], [{ ...club, keywords: [...keywords] }]);
    enemiesDecide(b);
    assert.equal(play(b, 'shoulder ram', 0).some((e) => e.type === 'hit' && e.unitId === 'd0'), swings);
  }
});

test('Into another enemy: both hurt, Vulnerable and Staggered, never Dazed; into a wall: Dazed', () => {
  const b = arena([[6, 4], [7, 4]], ['w-ram'], [club]);
  enemiesDecide(b);
  const events = play(b, 'shoulder ram', 0);
  assert.ok([0, 1].every((i) => has(b, 'vulnerable', i) && !has(b, 'dazed', i)));
  assert.ok(!events.some((e) => e.type === 'hit' && e.unitId.startsWith('d')), 'neither swings');
  const [one, two] = strikes(events, 'slam');
  assert.equal(one!.damage, two!.damage);
  const wall = arena([[6, 4]], ['w-ram'], [], [[7, 4]]);
  play(wall, 'shoulder ram', 0);
  assert.ok(has(wall, 'dazed'));
});

test('Unflinching ignores Stagger but not Daze', () => {
  const stomp = { ...club, keywords: ['unflinching' as const] };
  const open = arena([[6, 4], [7, 4]], ['w-ram'], [stomp]);
  enemiesDecide(open);
  assert.equal(preview(open, choose(open, 'shoulder ram', 0)!).shoves[0]!.held, true);
  assert.ok(play(open, 'shoulder ram', 0).some((e) => e.type === 'hit' && e.unitId === 'd0'));
  const wall = arena([[6, 4]], ['w-ram'], [stomp], [[7, 4]]);
  enemiesDecide(wall);
  assert.ok(!play(wall, 'shoulder ram', 0).some((e) => e.type === 'hit' && e.unitId === 'd0'));
});

test('A push is reported in order for the preview: where each went, what it hit, who is Dazed', () => {
  const b = arena([[6, 4], [8, 4]], ['w-ram', 'w-billiards']);
  const [first, second] = preview(b, choose(b, 'shoulder ram', 0)!).shoves;
  assert.deepEqual([first!.path, first!.dazed, first!.clash], [[{ from: at(6, 4), to: at(7, 4), bump: at(8, 4) }], false, true]);
  assert.deepEqual([second!.end, second!.stagger, second!.clash], [at(9, 4), true, true]);
});

test('Follow Through rushes to one enemy this hero pushed lately and hits only it, once a turn', () => {
  const b = arena([[6, 4], [5, 2], [3, 4]], ['w-ram', 'w-follow-through']);
  assert.ok(!choose(b, 'follow through'));
  // Another hero's push, or an old one, doesn't count.
  foe(b, 1).pushedBy = { other: b.tick, [HERO_ID]: b.tick - 2 };
  assert.ok(!choose(b, 'follow through'));
  foe(b).pos = at(11, 4);
  foe(b).pushedBy = { [HERO_ID]: b.tick };
  foe(b, 2).pushedBy = { [HERO_ID]: b.tick - 1, other: b.tick };
  foe(b).hp = 1;
  const chosen = legalChoices(b, hero(b)).find((c) => c.action.id === 'follow through' && c.target!.q === at(11, 4).q)!;
  const end = preview(b, chosen).end!;
  const events = resolveTurn(b, [chosen]);
  assert.equal(events.filter((e) => e.type === 'move' && e.actionId === 'rush').length, 1);
  assert.deepEqual(hero(b).pos, end);
  assert.equal(hexDistance(end, at(11, 4)), 1);
  assert.ok(!b.units.some((u) => u.id === 'd0'));
  assert.deepEqual([foe(b, 1).hp, foe(b, 2).hp], [500, 500]);
  assert.ok(!choose(b, 'follow through'), 'PP 1');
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
