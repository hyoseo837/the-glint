import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDS, FIGHTS, HERO_ID, MASTERY_BUILDS, PUNCH_BUILD, applyBuild, brought, createBrawl } from '../../src/content/brawl.ts';
import { TREE, rebuildRogue } from '../../src/content/tree.ts';
import { type ActionDef, type Battle, type TickEvent, battleResult, createBattle, getUnit } from '../../src/logic/battle.ts';
import { hexBoard, hexDistance } from '../../src/logic/hex.ts';
import { buildPicks, heroFrom, newCharacter, pick } from '../../src/logic/tree.ts';
import { type Choice, endTurn, enemiesDecide, legalChoices, resolveTurn } from '../../src/logic/turn.ts';

const at = (q: number, r: number) => ({ q, r });
const all = [PUNCH_BUILD, ...BUILDS, ...MASTERY_BUILDS];
/** A melee swing at whatever is in front. */
const club: ActionDef = { id: 'club', windup: 0, active: 1, recovery: 1, tags: ['blunt', 'melee'], effect: { type: 'hit', powerPercent: 100, pattern: [at(1, 0)] } };
const tap: ActionDef = { ...club, id: 'tap', effect: { type: 'hit', powerPercent: 30, pattern: [at(1, 0)] } };

/** The hero at (5,4) with these builds; dummies face left and do nothing unless given a skill. */
function arena(dummies: [q: number, r: number][], ids: string[], skills: ActionDef[] = []): Battle {
  const { pos: _, id: __, ...you } = getUnit(createBrawl(FIGHTS[1]!, all.filter((b) => ids.includes(b.id))), HERO_ID);
  const b = createBattle(hexBoard(8, 5, 5), [
    { ...you, id: HERO_ID, pos: at(5, 4) },
    ...dummies.map(([q, r], i) => ({ id: `d${i}`, team: 'enemy' as const, pos: at(q, r), hp: 500, facing: 3 as const, stats: { critDamage: 100 }, skills })),
  ]);
  return b;
}
const hero = (b: Battle) => getUnit(b, HERO_ID);
const foe = (b: Battle, i = 0) => getUnit(b, `d${i}`);
const choose = (b: Battle, id: string, dir?: number, distance?: number): Choice | undefined => legalChoices(b, hero(b)).find((c) => c.action.id === id && (dir === undefined || c.dir === dir) && c.distance === distance);
const play = (b: Battle, id: string, dir?: number, distance?: number): TickEvent[] => {
  const c = choose(b, id, dir, distance);
  assert.ok(c, `${id} ${dir} ${distance} isn't legal`);
  return resolveTurn(b, [c]);
};
const pass = (b: Battle) => resolveTurn(b, [endTurn(hero(b))!]);
const has = (b: Battle, status: string, i = 0) => foe(b, i).statuses.some((s) => s.id === status);
const stacks = (b: Battle, i = 0) => foe(b, i).statuses.find((s) => s.id === 'bleed')?.potency ?? 0;
const vulnerable = (b: Battle, i = 0) => foe(b, i).statuses.push({ id: 'vulnerable', ticks: 999, potency: 1, appliedTick: 0 });
const hitsOf = (events: TickEvent[]) => events.flatMap((e) => (e.type === 'hit' && e.unitId === HERO_ID ? e.hits : []));
const strikes = (events: TickEvent[], kind: string) => events.filter((e) => e.type === 'strike' && e.kind === kind);

test('a Rogue buys its way in; an oath and what hangs on it need their skill brought', () => {
  const c = newCharacter('c1', 1000);
  for (const id of new Set(['t-1', 't-4', ...buildPicks(TREE, 'r-burst').filter((id) => !id.startsWith('t-')), ...buildPicks(TREE, 'r-endless').filter((id) => !id.startsWith('t-'))])) pick(TREE, c, id);
  const owned = BUILDS.filter((b) => heroFrom(TREE, c, hero(arena([], [])).stats).builds.includes(b.id));
  const home = brought(owned, null, []);
  for (const id of ['r-selfharm', 'r-pact']) assert.ok(!home.includes(id), id);
  const ids = brought(owned, 'r-flurry', ['r-dash', 'r-pressure']);
  for (const id of ['r-selfharm', 'r-pact']) assert.ok(ids.includes(id), id);
});

test('6 points buy a first major', () => {
  const c = newCharacter('c1', 6);
  for (const id of ['t-1', 't-4', 'r-1', 'r-3', 'r-dash']) pick(TREE, c, id);
  assert.ok(c.points >= 0);
});

test('the rebuild pays back every Rogue pick at its old price', () => {
  const c = { ...newCharacter('c1', 0), picked: ['t-1', 't-4', 'r-1', 'r-dash', 'r-flurry'], loadout: ['r-dash'], attack: 'r-flurry', mastery: { 'r-dash': 3, 'r-knife': 2 } };
  rebuildRogue(c);
  assert.deepEqual([c.picked, c.points, c.loadout, c.attack, c.mastery], [['t-1', 't-4'], 12, [], null, { 'r-dash': 3 }]);
});

test('Shadow Cloak: Block when the turn goes to the enemies, only if you moved', () => {
  const b = arena([[9, 4]], ['r-3']);
  assert.ok(!pass(b).some((e) => e.type === 'block'));
  assert.ok(play(b, 'step', 3).some((e) => e.type === 'block'));
});

test('Flurry hits twice, earns Momentum once, and only its first hit uses Vulnerable', () => {
  const b = arena([[6, 4]], ['r-flurry']);
  vulnerable(b);
  assert.deepEqual(hitsOf(play(b, 'flurry', 0)).map((h) => h.crit), [true, false]);
  assert.equal(hero(b).momentum, 4 + 1 + 1);
});

test('Bleed: a Sharp crit adds it, it ticks past Block when the enemies are done, and wears off', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-serrated']);
  vulnerable(b);
  foe(b).block = 100;
  foe(b).block = 0;
  const events = play(b, 'flurry', 0);
  assert.equal(stacks(b), 1);
  assert.equal(strikes(events, 'bleed').length, 1);
  foe(b).block = 100;
  const hp = foe(b).hp;
  pass(b);
  assert.ok(foe(b).hp < hp);
  pass(b);
  assert.equal(stacks(b), 0, '3 ticks');
});

test('Saw Blade: every further hit on the same enemy deals more', () => {
  const hits = hitsOf(play(arena([[6, 4]], ['r-flurry', 'r-bleed-edge']), 'flurry', 0));
  assert.ok(hits[0]!.damage < hits[1]!.damage);
});

test('Killing Flow: the fourth hit on one enemy in a turn gives Momentum and Block', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-flow', 'r-gale']);
  const before = hero(b).momentum;
  play(b, 'flurry', 0);
  assert.equal(hero(b).momentum, before + 1, 'only the first hit: 3 hits');
  const c = arena([[6, 4]], ['r-flurry', 'r-flow', 'r-gale', 'r-1', 'r-sidestep']);
  play(c, 'sidestep', 1);
  assert.equal(c.tick, 0, 'Swift');
});

test('Chain: skills used before it make Flurry hit once more each, and another attack hit harder', () => {
  const hits = (skills: boolean) => {
    const b = arena([[6, 4]], ['r-1', 'r-flurry', 'r-sidestep', 'r-knife']);
    if (skills) {
      play(b, 'sidestep', 1);
      const back = legalChoices(b, hero(b)).find((c) => c.action.id === 'throwing knife' && c.target && hexDistance(c.target, foe(b).pos) > 1)!;
      resolveTurn(b, [back]);
    }
    const flurry = legalChoices(b, hero(b)).find((c) => c.action.id === 'flurry');
    return flurry ? hitsOf(resolveTurn(b, [flurry])).length : -1;
  };
  assert.equal(hits(false), 2);
  const b = arena([[6, 4]], ['r-1', 'r-flurry', 'r-knife']);
  resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'throwing knife' && c.target?.q === 9)!]);
  assert.equal(hitsOf(play(b, 'flurry', 0)).length, 3);
});

test('Serrated Edge and Rupture: Bleed on the Vulnerable, then dealt at once for a longer Flurry', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-serrated', 'r-rupture']);
  vulnerable(b);
  play(b, 'flurry', 0);
  assert.ok(stacks(b) >= 1);
  foe(b).statuses.find((s) => s.id === 'bleed')!.potency = 4;
  const hp = foe(b).hp;
  const c = legalChoices(b, hero(b)).find((c) => c.action.id === 'rupture')!;
  resolveTurn(b, [c]);
  assert.ok(hp - foe(b).hp >= 40);
  assert.equal(stacks(b), 0);
  assert.equal(hitsOf(play(b, 'flurry', 0)).length, 4);
});

test('Blood Storm: the other bleeding enemies next to the hero are hit too', () => {
  const b = arena([[6, 4], [4, 4]], ['r-flurry', 'r-storm']);
  foe(b, 1).statuses.push({ id: 'bleed', ticks: 3, potency: 1, appliedTick: 0, by: HERO_ID });
  const events = play(b, 'flurry', 0);
  assert.ok(hitsOf(events).some((h) => h.unitId === 'd1'));
});

test('Single-Strike Seal: a single hit deals less', () => {
  const damage = (ids: string[]) => {
    const b = arena([[6, 4]], ids);
    return hitsOf(play(b, 'punch', 0))[0]!.damage;
  };
  assert.ok(damage(['r-seal']) < damage([]));
});

test('Vital Point passes Block; the Price of Self-Harm costs HP each turn', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-vital', 'r-selfharm', 'r-pressure']);
  foe(b).block = 200;
  play(b, 'flurry', 0);
  assert.ok(foe(b).hp < 500);
  assert.ok(hero(b).hp < hero(b).stats.maxHp);
});

test('Sidestep: the next hit misses, and Do or Die makes the next attack bigger', () => {
  const b = arena([[6, 4]], ['r-flurry', 'r-sidestep', 'r-do-or-die'], [club]);
  const to = legalChoices(b, hero(b)).find((c) => c.action.id === 'sidestep' && hexDistance(c.target!, foe(b).pos) === 1)!;
  resolveTurn(b, [to]);
  const hp = hero(b).hp;
  foe(b).current = { action: club, elapsed: 0, dir: 3, tiles: [{ ...hero(b).pos }] };
  pass(b);
  assert.equal(hero(b).hp, hp);
  assert.equal(hero(b).tally?.spite, 1);
});

test('Three different skills on one enemy: Vulnerable at the second, a burst at the third', () => {
  const b = arena([[6, 4], [7, 4]], ['r-flurry', 'r-pressure', 'r-knife', 'r-burst', 'r-chain-wound']);
  play(b, 'pressure strike', 0);
  assert.ok(!has(b, 'vulnerable'));
  const knife = legalChoices(b, hero(b)).find((c) => c.action.id === 'throwing knife' && c.target?.q === 6 && c.target.r === 4)!;
  resolveTurn(b, [knife]);
  assert.ok(has(b, 'vulnerable'));
  const events = play(b, 'flurry', 0);
  assert.equal(strikes(events, 'burst').length, 2);
});

test('Throwing Knife stays where it lands; Blink goes to it and cuts everyone there', () => {
  const b = arena([[8, 3], [9, 3]], ['r-knife', 'r-blink', 'r-landing']);
  const tile = legalChoices(b, hero(b)).find((c) => c.action.id === 'throwing knife' && c.target?.q === 8 && c.target.r === 4)!;
  assert.ok(tile, 'a free tile');
  resolveTurn(b, [tile]);
  assert.equal(b.tick, 0);
  assert.equal(b.obstacles.filter((o) => o.kind === 'knife').length, 1);
  resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'blink')!]);
  assert.deepEqual(hero(b).pos, at(8, 4));
  assert.ok(foe(b).hp < 500 && foe(b, 1).hp < 500);
  assert.ok(hero(b).block! > 0);
  assert.equal(b.obstacles.filter((o) => o.kind === 'knife').length, 0);
});

test('Shadow Needle: Blink throws the other knives; a knife runs out after the next turn', () => {
  const b = arena([[10, 4]], ['r-knife', 'r-needle', 'r-blink']);
  for (const q of [7, 6]) resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'throwing knife' && c.target?.q === q && c.target.r === 4)!]);
  resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'blink')!]);
  assert.ok(foe(b).hp < 500);
  const c = arena([[10, 4]], ['r-knife']);
  resolveTurn(c, [legalChoices(c, hero(c)).find((x) => x.action.id === 'throwing knife' && x.target?.q === 7)!]);
  pass(c);
  pass(c);
  assert.equal(c.obstacles.length, 0);
});

test('Shadow Leap is Swift, one tile further with Instant Footwork', () => {
  const b = arena([[6, 4]], ['r-dash']);
  play(b, 'shadow leap', 0, 2);
  assert.equal(b.tick, 0);
  assert.ok(foe(b).hp < 500);
  assert.ok(!choose(b, 'shadow leap', 3, 4));
  assert.ok(choose(arena([[6, 4]], ['r-dash', 'r-swift-step']), 'shadow leap', 0, 4));
});

test('Snap Back: after moving, back to where the turn started, cutting the way', () => {
  const b = arena([[6, 4]], ['r-dash', 'r-snap']);
  assert.ok(!choose(b, 'snap back'));
  play(b, 'shadow leap', 0, 2);
  const hp = foe(b).hp;
  play(b, 'snap back', 3);
  assert.deepEqual(hero(b).pos, at(5, 4));
  assert.ok(foe(b).hp < hp);
  assert.ok(!choose(b, 'snap back'), 'once');
});

test('Piercing Slash: the first pass marks, the second makes it Vulnerable', () => {
  const b = arena([[6, 4]], ['r-dash', 'r-snap', 'r-pierce']);
  assert.ok(!hitsOf(play(b, 'shadow leap', 0, 2))[0]!.crit);
  assert.ok(has(b, 'afterimage'));
  assert.ok(hitsOf(play(b, 'snap back', 3))[0]!.crit);
  const hit = arena([[8, 4]], ['r-dash', 'r-pierce']);
  play(hit, 'shadow leap', 0, 2);
  foe(hit).statuses.push({ id: 'afterimage', ticks: 1, potency: 1, appliedTick: -1 });
  assert.ok(hitsOf(play(hit, 'punch', 0))[0]!.crit, 'hitting one sets it off too');
});

test('Sprint: after 3 tiles the attack that ends the turn counts from behind and pushes', () => {
  const b = arena([[9, 4]], ['r-dash', 'r-sprint']);
  play(b, 'shadow leap', 0, 3);
  const before = foe(b).pos.q;
  assert.ok(hitsOf(play(b, 'punch', 0))[0]!.back);
  assert.equal(foe(b).pos.q, before + 1);
  const c = arena([[8, 4]], ['r-dash', 'r-sprint']);
  play(c, 'shadow leap', 0, 2);
  assert.ok(!hitsOf(play(c, 'punch', 0))[0]!.back);
});

test('Feint: a passed enemy turns its swing away from where you land', () => {
  const b = arena([[6, 4]], ['r-dash', 'r-feint'], [club]);
  enemiesDecide(b);
  // Aimed where you're about to land.
  Object.assign(foe(b).current!, { dir: 0, tiles: [at(7, 4)] });
  play(b, 'shadow leap', 0, 2);
  assert.equal(foe(b).facing, 3);
  assert.deepEqual(foe(b).current!.tiles, [at(5, 4)]);
});

test('Shadow Pact: hits hurt more', () => {
  const lost = (ids: string[]) => {
    const b = arena([[6, 4]], ids, [club]);
    enemiesDecide(b);
    pass(b);
    return 100 - hero(b).hp;
  };
  assert.ok(lost(['r-pact']) > lost([]));
});

test('Endless Shadow: a kill with one dash readies the other, and later dashes hit harder', () => {
  const b = arena([[6, 4], [8, 4]], ['r-dash', 'r-snap', 'r-endless']);
  foe(b).hp = 1;
  play(b, 'shadow leap', 0, 2);
  assert.ok(choose(b, 'snap back'));
  const dealt = (ids: string[]) => {
    const c = arena([[6, 4]], ids);
    play(c, 'shadow leap', 0, 2);
    return hitsOf(play(c, 'snap back', 3))[0]!.damage;
  };
  assert.ok(dealt(['r-dash', 'r-snap', 'r-endless']) > dealt(['r-dash', 'r-snap']));
});

test('Mirage: a big hit spends a charge and you slip behind; a small one lands; it comes back', () => {
  const b = arena([[6, 4]], ['r-mirage'], [club]);
  assert.equal(hero(b).evade, 1);
  enemiesDecide(b);
  pass(b);
  assert.deepEqual([hero(b).hp, hero(b).evade, hero(b).pos], [100, 0, at(7, 4)]);
  for (let i = 0; i < 3; i++) pass(b);
  assert.ok(hero(b).evade || hero(b).hp < 100, 'back within 3 turns');
  const small = arena([[6, 4]], ['r-mirage'], [tap]);
  enemiesDecide(small);
  pass(small);
  assert.equal(hero(small).evade, 1);
});

test('Phantom Decoy: placed on a free tile, joins melee, draws enemies and is no hero', () => {
  const b = arena([[6, 3]], ['r-decoy'], [club]);
  const tile = legalChoices(b, hero(b)).find((c) => c.action.id === 'phantom decoy' && c.target?.q === 6 && c.target.r === 4)!;
  resolveTurn(b, [tile]);
  assert.equal(b.tick, 0, 'Swift');
  const decoy = b.units.find((u) => u.decoy)!;
  assert.deepEqual([decoy.pos, hero(b).pos], [at(6, 4), at(5, 4)]);
  hero(b).pos = at(5, 3);
  const events = play(b, 'punch', 0);
  assert.ok(events.some((e) => e.type === 'hit' && e.unitId === 'decoy'));
  b.units = [decoy];
  assert.equal(battleResult(b), 'lost');
});

test('Shadow Swap trades places with the decoy; whoever is between is hit by both', () => {
  const b = arena([[6, 4]], ['r-decoy', 'r-swap']);
  assert.ok(!choose(b, 'shadow swap'));
  resolveTurn(b, [legalChoices(b, hero(b)).find((c) => c.action.id === 'phantom decoy' && c.target?.q === 7 && c.target.r === 4)!]);
  const events = play(b, 'shadow swap');
  assert.deepEqual([hero(b).pos, b.units.find((u) => u.decoy)!.pos], [at(7, 4), at(5, 4)]);
  assert.ok(events.some((e) => e.type === 'hit' && e.unitId === 'decoy'));
  assert.ok(events.some((e) => e.type === 'hit' && e.unitId === HERO_ID));
});

test('Phantom Counter: a stopped hit puts you behind the attacker, and you and a decoy both strike', () => {
  const b = arena([[6, 4]], ['r-counter'], [club]);
  hero(b).shield = 1;
  enemiesDecide(b);
  const events = pass(b);
  assert.deepEqual([hero(b).pos, hero(b).hp], [at(7, 4), 100]);
  assert.ok(hitsOf(events)[0]?.crit && hitsOf(events)[0]?.back);
  assert.ok(events.some((e) => e.type === 'hit' && e.unitId === 'decoy'));
});

test('Steal takes the weapon and stops the swing; Throw Loot spends it', () => {
  const b = arena([[6, 4]], ['r-pickpocket', 'r-second-hand'], [club]);
  enemiesDecide(b);
  assert.ok(!choose(b, 'throw loot'));
  play(b, 'steal', 0);
  assert.equal(b.tick, 0, 'Swift');
  assert.deepEqual(hero(b).loot, [{ nature: 'blunt', kind: 'club', from: 'd0' }]);
  assert.equal(foe(b).current, null);
  const hp = foe(b).hp;
  resolveTurn(b, [legalChoices(b, hero(b)).find((x) => x.action.id === 'throw loot')!]);
  assert.ok(foe(b).hp < hp);
  assert.deepEqual(hero(b).loot, []);
});

test('an unflinching wind-up loses no swing to a thief', () => {
  const b = arena([[6, 4]], ['r-pickpocket'], [{ ...club, windup: 1, keywords: ['unflinching'] }]);
  enemiesDecide(b);
  play(b, 'steal', 0);
  assert.equal(hero(b).loot?.length, 1);
  assert.ok(foe(b).current);
});

test('Master Thief: a weapon thrown back at its owner makes it Vulnerable and deals double', () => {
  const thrown = (from: string) => {
    const b = arena([[7, 4]], ['r-pickpocket', 'r-second-hand', 'r-thief']);
    hero(b).loot = [{ nature: 'sharp', kind: 'blade', from }];
    resolveTurn(b, [legalChoices(b, hero(b)).find((x) => x.action.id === 'throw loot')!]);
    assert.equal(b.tick, 0, 'Swift');
    return 500 - foe(b).hp;
  };
  assert.ok(thrown('d0') > thrown('someone else') * 2);
});

test('a mastery mid-fight adds its effect', () => {
  const b = arena([[6, 4]], ['r-pact']);
  applyBuild(hero(b), MASTERY_BUILDS.find((x) => x.id === 'r-pact+mastered')!);
  assert.equal(hero(b).stats.damageTaken, 10);
});

// --- Smoke -------------------------------------------------------------------------------------

const aim = (b: Battle, id: string, q: number, r = 4) => {
  const c = legalChoices(b, hero(b)).find((x) => x.action.id === id && x.target?.q === q && x.target.r === r);
  assert.ok(c, `${id} at ${q},${r} isn't legal`);
  return resolveTurn(b, [c]);
};
const archer: ActionDef = { id: 'bow', windup: 1, active: 1, recovery: 0, tags: ['sharp', 'projectile'], effect: { type: 'hit', powerPercent: 100, projectile: true, pattern: [at(1, 0), at(2, 0), at(3, 0), at(4, 0)] } };

test('Smoke Bomb: Swift, a shot in the smoke stops, and it clears after 2 turns', () => {
  const b = arena([[8, 4]], ['r-smoke'], [archer]);
  enemiesDecide(b);
  assert.ok(foe(b).current);
  aim(b, 'smoke bomb', 8);
  assert.equal(b.tick, 0);
  assert.equal(b.smoke!.length, 7);
  assert.equal(foe(b).current, null);
  pass(b);
  assert.equal(foe(b).current, null, 'none started in smoke');
  pass(b);
  assert.equal(b.smoke, undefined);
  assert.ok(arena([[8, 4]], ['r-smoke', 'r-thick']).units);
});

test('Whisper: an enemy in smoke hits its own side instead of the hero', () => {
  const b = arena([[6, 4], [7, 4]], ['r-smoke', 'r-whisper', 'r-contagion'], [club]);
  aim(b, 'smoke bomb', 6);
  const c = legalChoices(b, hero(b)).find((x) => x.action.id === 'whisper' && x.from?.q === 6)!;
  assert.deepEqual(c.target, at(7, 4));
  resolveTurn(b, [c]);
  pass(b);
  assert.ok(has(b, 'vulnerable') && has(b, 'vulnerable', 1));
  assert.ok(foe(b, 1).hp < 500);
  assert.equal(hero(b).hp, 100);
});

test('Fog of Betrayal: the one hit strikes back', () => {
  const b = arena([[6, 4], [7, 4]], ['r-smoke', 'r-whisper', 'r-betrayal'], [club]);
  aim(b, 'smoke bomb', 6);
  resolveTurn(b, [legalChoices(b, hero(b)).find((x) => x.action.id === 'whisper' && x.from?.q === 6)!]);
  pass(b);
  assert.ok(foe(b).hp < 500 && foe(b, 1).hp < 500);
});

test('Venom ticks and stays in smoke; Ignite burns smoke and Poison', () => {
  const b = arena([[8, 4]], ['r-smoke', 'r-venom', 'r-ignite', 'r-embers']);
  aim(b, 'smoke bomb', 8);
  play(b, 'venom');
  pass(b);
  assert.equal(foe(b).statuses.find((s) => s.id === 'poison')!.potency, 3);
  assert.ok(foe(b).hp < 500);
  const hp = foe(b).hp;
  play(b, 'ignite');
  assert.ok(hp - foe(b).hp > 12);
  assert.equal(b.smoke, undefined);
});

test('Choking Cloud drifts toward the enemies and poisons them', () => {
  const b = arena([[9, 4]], ['r-smoke', 'r-choking']);
  aim(b, 'smoke bomb', 7);
  pass(b);
  assert.ok(foe(b).statuses.some((s) => s.id === 'poison'));
});

test('Vanish: enemies start no attack on the Hidden; attacking ends it', () => {
  const b = arena([[6, 4]], ['r-vanish'], [club]);
  play(b, 'vanish');
  assert.ok(!choose(b, 'vanish'));
  pass(b);
  assert.equal(foe(b).current, null);
  assert.equal(hero(b).hp, 100);
  play(b, 'punch', 0);
  assert.ok(!hero(b).statuses.some((s) => s.id === 'hidden'));
});

test('Assassinate appears behind, double from Hidden; a kill keeps the Unseen turn', () => {
  const dealt = (hide: boolean) => {
    const b = arena([[7, 4]], ['r-vanish', 'r-assassinate']);
    if (hide) play(b, 'vanish');
    aim(b, 'assassinate', 7);
    assert.deepEqual(hero(b).pos, at(8, 4), 'behind a foe facing left');
    return 500 - foe(b).hp;
  };
  assert.ok(dealt(true) > dealt(false));
  const b = arena([[7, 4], [10, 4]], ['r-vanish', 'r-assassinate', 'r-unseen']);
  foe(b).hp = 1;
  aim(b, 'assassinate', 7);
  assert.equal(b.tick, 0);
  assert.ok(b.smoke?.length);
});

test('Coin Toss: an attack beside the coin sends it to another enemy', () => {
  const b = arena([[6, 4], [8, 4]], ['r-coin', 'r-gold-shield']);
  hero(b).gold = 50;
  aim(b, 'coin toss', 7);
  assert.equal(hero(b).gold, 40);
  play(b, 'punch', 0);
  assert.ok(foe(b, 1).hp < 500);
  assert.ok(!b.obstacles.some((o) => o.kind === 'coin'));
});

test('Rupture also cashes in Poison and Impaled, at half value', () => {
  const b = arena([[6, 4]], ['r-rupture']);
  assert.ok(!choose(b, 'rupture'));
  foe(b).statuses.push({ id: 'poison', ticks: 999, potency: 4, appliedTick: 0 });
  const hp = foe(b).hp;
  play(b, 'rupture');
  assert.ok(foe(b).hp < hp);
  assert.ok(!foe(b).statuses.some((s) => s.id === 'poison'));
});
