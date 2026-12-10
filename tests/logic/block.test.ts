import test from 'node:test';
import assert from 'node:assert/strict';
import { FIGHTS, HERO_ID, HERO_STATS, createBrawl, type Fight } from '../../src/content/brawl.ts';
import { ROCK } from '../../src/content/obstacles.ts';
import { type ActionDef, type UnitSpec, createBattle, endTick, getUnit, startAction, teamSteps, tick } from '../../src/logic/battle.ts';
import { hexBoard } from '../../src/logic/hex.ts';
import { blast } from '../../src/logic/triggers.ts';
import { endTurn, enemiesDecide, legalChoices, preview, resolveTurn } from '../../src/logic/turn.ts';

const jab = (damage: number, extra: Partial<ActionDef> = {}): ActionDef => ({ id: 'jab', windup: 0, active: 1, recovery: 0, keywords: [], effect: { type: 'hit', powerPercent: damage * 10, pattern: [{ q: 1, r: 0 }] }, ...extra });
const ring = [{ q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 }, { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 }];
const guard = (percent: number, pattern = [{ q: 0, r: 0 }]): ActionDef => ({ id: 'guard', windup: 0, active: 1, recovery: 0, effect: { type: 'block', powerPercent: percent, pattern } });

/** Hero at (2, 3) facing right; goblin at (3, 3) facing left. */
function duel(goblin: Partial<UnitSpec> = {}, hero: Partial<UnitSpec> = {}, obstacles = [] as Parameters<typeof createBattle>[2]) {
  return createBattle(
    hexBoard(4, 4, 4),
    [
      { id: 'hero', team: 'player', pos: { q: 2, r: 3 }, hp: 100, ...hero },
      { id: 'goblin', team: 'enemy', pos: { q: 3, r: 3 }, hp: 100, facing: 3, ...goblin },
    ],
    obstacles,
  );
}
/** The hero's part of a turn only: enemy Block is still up after it. */
const heroActs = (b: ReturnType<typeof duel>) => {
  const events = [...teamSteps(b, 'player')].flat();
  for (const _ of endTick(b));
  return events;
};
const hit = (events: ReturnType<typeof tick>) => {
  const e = events.find((x) => x.type === 'hit');
  return e?.type === 'hit' ? e.hits[0] : undefined;
};

test('a hit goes through a shield, then Block, then HP: a shield stops it whole and leaves Block alone', () => {
  const b = duel({ shield: 1, block: 15 });
  const goblin = getUnit(b, 'goblin');
  const jabbed = () => {
    startAction(b, 'hero', jab(10));
    return hit(heroActs(b));
  };
  assert.deepEqual([jabbed()?.blocked, goblin.hp, goblin.block, goblin.shield], [true, 100, 15, 0], 'the shield takes the whole hit');
  const second = jabbed();
  assert.deepEqual([second?.damage, second?.absorbed, goblin.hp, goblin.block], [0, 10, 100, 5], 'Block soaks 10');
  const third = jabbed();
  assert.deepEqual([third?.damage, third?.absorbed, goblin.hp, goblin.block], [5, 5, 95, 0], 'the last 5 of Block, then HP');
});

test('enemy Block lasts through the hero\'s tap and ends when the enemies act next', () => {
  const b = duel({ block: 20 });
  startAction(b, 'hero', jab(10));
  for (const _ of teamSteps(b, 'player'));
  assert.equal(getUnit(b, 'goblin').block, 10, 'the tap met it');
  const enemies = teamSteps(b, 'enemy');
  enemies.next();
  assert.equal(getUnit(b, 'goblin').block, undefined, 'gone as their turn starts');
});

test('the hero\'s Block soaks this turn\'s hits and is gone at the end of the turn', () => {
  const b = duel({ skills: [jab(10)] }, { stats: { power: 10 } });
  startAction(b, 'hero', guard(200));
  startAction(b, 'goblin', jab(10));
  const events = tick(b);
  assert.equal(getUnit(b, 'hero').hp, 100, 'the hit went into Block');
  assert.equal(events.find((e) => e.type === 'hit' && e.unitId === 'goblin') && hit(events.filter((e) => e.type === 'hit' && e.unitId === 'goblin'))?.absorbed, 10);
  assert.equal(getUnit(b, 'hero').block, undefined);
});

test('Block an ally got earlier in the enemy phase survives it, to meet the hero\'s next tap', () => {
  const b = createBattle(hexBoard(4, 4, 4), [
    { id: 'hero', team: 'player', pos: { q: 2, r: 3 }, hp: 100 },
    { id: 'cover', team: 'enemy', pos: { q: 4, r: 3 }, hp: 100, speed: 2, skills: [guard(150, ring)] },
    { id: 'ally', team: 'enemy', pos: { q: 3, r: 3 }, hp: 100, facing: 3, speed: 0, skills: [jab(0)] },
  ]);
  startAction(b, 'cover', getUnit(b, 'cover').skills[0]!);
  startAction(b, 'ally', jab(10));
  tick(b);
  assert.equal(getUnit(b, 'ally').block, 15);
  assert.equal(getUnit(b, 'cover').block, undefined, 'the cover covers others, not itself');
  startAction(b, 'hero', jab(10));
  assert.equal(hit(tick(b))?.absorbed, 10);
});

test('blasts and collisions are soaked by Block too', () => {
  const rock = { ...ROCK, pos: { q: 4, r: 3 } };
  const b = duel({ block: 40 }, { stats: { power: 10 } }, [rock]);
  startAction(b, 'hero', { ...jab(10), effect: { type: 'hit', powerPercent: 100, pattern: [{ q: 1, r: 0 }], knockback: 1, collide: 200 } });
  const events = heroActs(b);
  const slam = events.find((e) => e.type === 'strike' && e.kind === 'slam');
  assert.ok(slam?.type === 'strike' && slam.hits[0]?.absorbed === 20 && slam.hits[0].damage === 0, 'the crash: 20 into Block');
  assert.deepEqual([getUnit(b, 'goblin').hp, getUnit(b, 'goblin').block], [100, 10]);
  const out: ReturnType<typeof tick> = [];
  blast(b, getUnit(b, 'hero'), 'blast', { q: 3, r: 3 }, 300, 1, out);
  const boom = out.find((e) => e.type === 'strike');
  assert.ok(boom?.type === 'strike' && boom.hits[0]?.absorbed === 10 && boom.hits[0].damage === 20, 'a 30 blast: 10 left in Block, 20 through');
  assert.equal(getUnit(b, 'goblin').hp, 80);
});

test('Lifesteal heals from the damage that reached HP, not what Block soaked', () => {
  const b = duel({ block: 6 }, { hp: 50, stats: { lifesteal: 100, maxHp: 100 } });
  startAction(b, 'hero', jab(10));
  const events = tick(b);
  assert.equal(hit(events)?.damage, 4);
  assert.equal(getUnit(b, 'hero').hp, 54);
});

test('a hit Block soaks entirely still interrupts a wind-up, and still hurts triggers', () => {
  const b = duel({ block: 50 });
  startAction(b, 'goblin', { id: 'smash', windup: 2, active: 1, recovery: 1, effect: { type: 'hit', powerPercent: 100, pattern: [{ q: -1, r: 0 }] } });
  startAction(b, 'hero', jab(10));
  const result = hit(heroActs(b));
  assert.deepEqual([result?.damage, result?.absorbed, result?.interrupted], [0, 12, true], 'a crit on a wind-up: 12, all of it soaked');
  assert.equal(getUnit(b, 'goblin').current, null);
});

test('a wide hit judges "from behind" for each victim by where it stands, not by the swing\'s direction (D-164)', () => {
  const arc = [{ q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: 1 }];
  const b = createBattle(hexBoard(4, 4, 4), [
    { id: 'hero', team: 'player', pos: { q: 3, r: 3 }, hp: 100, stats: { critDamage: 150 } },
    // Swing to the right. This one stands up-right of the hero and faces 2 (up-left): the swing seen from where it stands is its back.
    { id: 'behind', team: 'enemy', pos: { q: 4, r: 2 }, hp: 100, facing: 2, stats: { critDamage: 100 } },
    // This one is straight ahead, faces the same way, and is hit from the side: no crit.
    { id: 'side', team: 'enemy', pos: { q: 4, r: 3 }, hp: 100, facing: 2, stats: { critDamage: 100 } },
  ]);
  startAction(b, 'hero', jab(10, { effect: { type: 'hit', powerPercent: 100, pattern: arc } }), 0);
  const [e] = tick(b);
  assert.ok(e?.type === 'hit');
  const by = (id: string) => e.hits.find((h) => h.unitId === id)!;
  assert.deepEqual([by('behind').crit, by('behind').why, by('behind').damage], [true, 'from behind', 15]);
  assert.deepEqual([by('side').crit, by('side').damage], [false, 10]);
  // The preview agrees: it plays the same turn.
  assert.deepEqual(preview(createBattle(hexBoard(4, 4, 4), [{ id: 'hero', team: 'player', pos: { q: 3, r: 3 }, hp: 100, stats: { critDamage: 150 }, skills: [jab(10, { effect: { type: 'hit', powerPercent: 100, pattern: arc } })] }, { id: 'behind', team: 'enemy', pos: { q: 4, r: 2 }, hp: 100, facing: 2 }]), { unitId: 'hero', action: jab(10, { effect: { type: 'hit', powerPercent: 100, pattern: arc } }), dir: 0 }).crits, ['from behind']);
});

/** The enemies' choices over `turns` turns against a hero who only ends turns: what each shows, and its Block, as the hero taps. */
function watch(enemies: Fight['enemies'], turns: number, hero: [number, number] = [5, 4]) {
  const fight: Fight = { name: 'x', note: '', hero, enemies, rocks: [], kegs: [] };
  const b = createBrawl(fight, [], { hp: 100000, stats: { ...HERO_STATS, maxHp: 100000 } });
  enemiesDecide(b);
  const rows: Record<string, string>[] = [];
  for (let t = 0; t < turns; t++) {
    rows.push(Object.fromEntries(b.units.filter((u) => u.team === 'enemy').map((u) => [u.id, `${u.current?.action.id ?? '-'}${u.block ? `/${u.block}` : ''}`])));
    resolveTurn(b, [endTurn(getUnit(b, HERO_ID))!]);
  }
  return rows;
}

test('the Brute hunkers down every fourth turn when you are within 3 tiles: 20 Block, up for your next tap only', () => {
  const rows = watch({ brute: [[7, 4]] }, 9).map((r) => r['brute 1']);
  assert.deepEqual(rows.map((r) => r!.startsWith('hunker')), [true, false, false, false, true, false, false, false, true]);
  assert.deepEqual([rows[1], rows[2]], ['stomp/20', 'stomp'], 'Block 20 for one tap');
  assert.ok(watch({ brute: [[10, 4]] }, 1)[0]!['brute 1'] === 'step', 'too far away to bother');
});

test('the Duelist\'s combo has a 4th step: after the lunge, a parry for 15 Block, then it starts over', () => {
  const rows = watch({ duelist: [[6, 4]] }, 11).map((r) => r['duelist 1']!);
  assert.deepEqual(rows, ['jab', 'sweep', 'lunge', 'lunge', 'parry', 'jab/15', 'sweep', 'lunge', 'lunge', 'parry', 'jab/15']);
});

test('the Shieldbearer covers each ally next to it every third turn, and only with one there; the Chief rallies', () => {
  const alone = watch({ shieldbearer: [[7, 4]] }, 8).map((r) => r['shieldbearer 1']);
  assert.ok(alone.every((r) => !r!.startsWith('cover')), 'nobody to cover');
  const rows = watch({ shieldbearer: [[7, 4]], goblin: [[8, 4]] }, 2);
  assert.deepEqual([rows[0]!['shieldbearer 1'], rows[1]!['goblin 1']], ['cover', 'step/15'], 'the ally gets 15, the Shieldbearer itself none');
  assert.equal(rows[1]!['shieldbearer 1']!.includes('/'), false);
  const rally = watch({ chief: [[7, 4]], goblin: [[8, 4]] }, 5);
  assert.deepEqual([rally[0]!['chief 1'], rally[1]!['chief 1'], rally[1]!['goblin 1'], rally[4]!['chief 1']], ['rally', 'stomp/10', 'step/10', 'rally'], '10 to itself and an ally within 2, every fourth turn');
});

test('what a tap would do to an enemy\'s Block shows in its preview; the hero\'s own Block is in what the turn costs him', () => {
  const b = duel({ block: 8 });
  const punch: ActionDef = { id: 'punch', windup: 0, active: 1, recovery: 0, effect: { type: 'line', powerPercent: 200, range: 1 } };
  getUnit(b, 'hero').skills = [punch];
  const o = preview(b, legalChoices(b, getUnit(b, 'hero'))[0]!);
  assert.deepEqual([o.dealt, o.absorbed], [{ goblin: 12 }, { goblin: 8 }]);
  assert.equal(getUnit(b, 'goblin').block, 8, 'previews never change the real fight');
  // The enemy's blow in the same turn, against the hero's Brace.
  const c = duel({ skills: [jab(10)] }, { skills: [guard(200)] });
  startAction(c, 'goblin', jab(10));
  const brace = preview(c, legalChoices(c, getUnit(c, 'hero'))[0]!);
  assert.equal(brace.hpLost, 0);
});

test('a mid-fight save keeps Block: saved and loaded, the fight plays on the same', () => {
  const b = duel({ block: 17, skills: [jab(10)] });
  const loaded = JSON.parse(JSON.stringify(b)) as typeof b;
  assert.equal(getUnit(loaded, 'goblin').block, 17);
  for (const battle of [b, loaded]) {
    startAction(battle, 'hero', jab(10));
    tick(battle);
  }
  assert.deepEqual(loaded.units.map((u) => [u.id, u.hp, u.block]), b.units.map((u) => [u.id, u.hp, u.block]));
  assert.equal(getUnit(loaded, 'goblin').block, undefined, 'the enemies acted: it ended');
});

test('every fight has legal choices with Block around: the real fights run to a result with the new patterns', () => {
  for (const f of FIGHTS) {
    const b = createBrawl(f, []);
    enemiesDecide(b);
    for (let t = 0; t < 30 && b.units.some((u) => u.team === 'player') && b.units.some((u) => u.team === 'enemy'); t++) resolveTurn(b, [legalChoices(b, getUnit(b, HERO_ID))[0]!]);
  }
});
