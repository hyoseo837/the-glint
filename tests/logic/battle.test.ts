import test from 'node:test';
import assert from 'node:assert/strict';
import { hexBoard } from '../../src/../src/logic/hex.ts';
import {
  type ActionDef,
  type UnitSpec,
  battleResult,
  cooldownLeft,
  createBattle,
  getUnit,
  moveTargets,
  phaseOf,
  startAction,
  tick,
  tickSteps,
  ticksToStrike,
} from '../../src/../src/logic/battle.ts';

const strike: ActionDef = { id: 'strike', windup: 2, active: 1, recovery: 1 };
const step: ActionDef = { id: 'step', windup: 0, active: 1, recovery: 0, effect: { type: 'move' } };
const jab = (damage: number, windup = 0, keywords: ActionDef['keywords'] = []): ActionDef => ({
  id: 'jab',
  windup,
  active: 1,
  recovery: 0,
  keywords,
  effect: { type: 'hit', powerPercent: damage * 10, pattern: [{ q: 1, r: 0 }] },
});

// Regular board: q, r in 0..6 with 3 <= q + r <= 9; (3, 3) is the center. Direction 0 = +q.
function duel() {
  return createBattle(hexBoard(4, 4, 4), [
    { id: 'hero', team: 'player', pos: { q: 3, r: 5 }, hp: 10 },
    { id: 'goblin', team: 'enemy', pos: { q: 3, r: 1 }, hp: 10 },
  ]);
}

/** Hero at (2, 3) facing right into a goblin at (3, 3) facing left. */
function faceOff(goblinHp = 10) {
  return createBattle(hexBoard(4, 4, 4), [
    { id: 'hero', team: 'player', pos: { q: 2, r: 3 }, hp: 10 },
    { id: 'goblin', team: 'enemy', pos: { q: 3, r: 3 }, hp: goblinHp, facing: 3 },
  ]);
}

test('an action runs windup -> active -> recovery, then the unit is idle', () => {
  const b = duel();
  const hero = getUnit(b, 'hero');
  startAction(b, 'hero', strike);
  const phases = [];
  for (let i = 0; i < 5; i++) {
    phases.push(phaseOf(hero));
    tick(b);
  }
  assert.deepEqual(phases, ['windup', 'windup', 'active', 'recovery', null]);
  assert.equal(b.tick, 5);
});

test('units share one clock; idle units wait', () => {
  const b = duel();
  startAction(b, 'hero', strike);
  startAction(b, 'goblin', { id: 'heavy', windup: 3, active: 1, recovery: 2 });
  tick(b);
  tick(b);
  assert.equal(phaseOf(getUnit(b, 'hero')), 'active');
  assert.equal(phaseOf(getUnit(b, 'goblin')), 'windup');
  tick(b);
  tick(b);
  assert.deepEqual(b.units.filter((u) => !u.current).map((u) => u.id), ['hero']);
});

test('startAction rejects busy units, invalid timings and chip+breaker', () => {
  const b = duel();
  startAction(b, 'hero', strike);
  assert.throws(() => startAction(b, 'hero', strike), /busy/);
  assert.throws(() => startAction(b, 'goblin', { id: 'x', windup: 1, active: 0, recovery: 1 }), /Invalid/);
  assert.throws(() => startAction(b, 'goblin', { id: 'x', windup: 1.5, active: 1, recovery: 1 }), /Invalid/);
  assert.throws(() => startAction(b, 'goblin', jab(1, 0, ['chip', 'breaker'])), /chip and breaker/);
});

test('createBattle validates placement and HP', () => {
  const one = hexBoard(1, 1, 1);
  assert.throws(() => createBattle(one, [{ id: 'a', team: 'player', pos: { q: 2, r: 0 }, hp: 1 }]), /outside/);
  assert.throws(
    () =>
      createBattle(one, [
        { id: 'a', team: 'player', pos: { q: 0, r: 0 }, hp: 1 },
        { id: 'b', team: 'enemy', pos: { q: 0, r: 0 }, hp: 1 },
      ]),
    /occupied/,
  );
  assert.throws(() => createBattle(one, [{ id: 'a', team: 'player', pos: { q: 0, r: 0 }, hp: 0 }]), /HP/);
});

test('moveTargets are free adjacent board tiles', () => {
  const b = createBattle(hexBoard(4, 4, 4), [
    { id: 'hero', team: 'player', pos: { q: 3, r: 0 }, hp: 1 },
    { id: 'goblin', team: 'enemy', pos: { q: 4, r: 0 }, hp: 1 },
  ]);
  assert.deepEqual(moveTargets(b, 'hero'), [{ q: 2, r: 1 }, { q: 3, r: 1 }]);
});

test('a step moves when its active tick resolves, and turns the unit', () => {
  const b = duel();
  const hero = getUnit(b, 'hero');
  startAction(b, 'hero', step, 2); // up-left: (3,5) -> (3,4)
  assert.equal(hero.facing, 2);
  assert.deepEqual(hero.pos, { q: 3, r: 5 });
  tick(b);
  assert.deepEqual(hero.pos, { q: 3, r: 4 });
});

test('steps off the board or into a unit are rejected', () => {
  const b = createBattle(hexBoard(4, 4, 4), [
    { id: 'hero', team: 'player', pos: { q: 3, r: 6 }, hp: 1 },
    { id: 'goblin', team: 'enemy', pos: { q: 4, r: 5 }, hp: 1 },
  ]);
  assert.throws(() => startAction(b, 'hero', step, 5), /move target/); // (3,7): off the board
  assert.throws(() => startAction(b, 'hero', step, 1), /move target/); // (4,5): the goblin
});

test('same tile, same tick: the player wins even when listed last', () => {
  const b = createBattle(hexBoard(4, 4, 4), [
    { id: 'goblin', team: 'enemy', pos: { q: 3, r: 2 }, hp: 1 },
    { id: 'hero', team: 'player', pos: { q: 3, r: 4 }, hp: 1 },
  ]);
  startAction(b, 'goblin', step, 5);
  startAction(b, 'hero', step, 2);
  tick(b);
  assert.deepEqual(getUnit(b, 'hero').pos, { q: 3, r: 3 });
  assert.deepEqual(getUnit(b, 'goblin').pos, { q: 3, r: 2 });
});

test('enemies resolve by speed', () => {
  const b = createBattle(hexBoard(4, 4, 4), [
    { id: 'hero', team: 'player', pos: { q: 0, r: 6 }, hp: 1 },
    { id: 'slow', team: 'enemy', pos: { q: 3, r: 2 }, hp: 1, speed: 1 },
    { id: 'fast', team: 'enemy', pos: { q: 3, r: 4 }, hp: 1, speed: 5 },
  ]);
  startAction(b, 'slow', step, 5);
  startAction(b, 'fast', step, 2);
  tick(b);
  assert.deepEqual(getUnit(b, 'fast').pos, { q: 3, r: 3 });
  assert.deepEqual(getUnit(b, 'slow').pos, { q: 3, r: 2 });
});

test('a hit damages opposing units on its pattern, rotated to its direction', () => {
  const b = createBattle(hexBoard(4, 4, 4), [
    { id: 'hero', team: 'player', pos: { q: 3, r: 3 }, hp: 10 },
    { id: 'left', team: 'enemy', pos: { q: 2, r: 3 }, hp: 10 },
    { id: 'right', team: 'enemy', pos: { q: 4, r: 3 }, hp: 10 },
  ]);
  startAction(b, 'hero', jab(3), 3); // pattern (1,0) rotated 3 steps = (-1,0): left
  tick(b);
  assert.equal(getUnit(b, 'left').hp, 7);
  assert.equal(getUnit(b, 'right').hp, 10);
  assert.equal(getUnit(b, 'hero').facing, 3);
});

test('hits are tile-locked: stepping out during windup dodges', () => {
  const b = faceOff();
  startAction(b, 'hero', jab(3, 1), 0);
  startAction(b, 'goblin', step, 1); // (3,3) -> (4,2), resolves this tick
  tick(b);
  tick(b);
  assert.equal(getUnit(b, 'goblin').hp, 10);
});

test('a hit during windup interrupts; the unit is idle from the next tick', () => {
  const b = faceOff();
  startAction(b, 'goblin', strike);
  startAction(b, 'hero', jab(1));
  tick(b);
  assert.equal(getUnit(b, 'goblin').current, null);
});

test('unflinching resists, chip never interrupts, breaker always does', () => {
  const unflinching: ActionDef = { ...strike, keywords: ['unflinching'] };
  const cases: [ActionDef, ActionDef, boolean][] = [
    [jab(1), unflinching, false],
    [jab(1, 0, ['chip']), strike, false],
    [jab(1, 0, ['breaker']), unflinching, true],
  ];
  for (const [attack, windup, interrupted] of cases) {
    const b = faceOff();
    startAction(b, 'goblin', windup);
    startAction(b, 'hero', attack);
    tick(b);
    assert.equal(getUnit(b, 'goblin').current === null, interrupted, `${attack.keywords} vs ${windup.keywords}`);
    assert.equal(getUnit(b, 'goblin').hp, 9);
  }
});

test('actions already active are not interrupted; both same-tick hits land', () => {
  const b = faceOff();
  startAction(b, 'hero', jab(2));
  startAction(b, 'goblin', jab(2));
  tick(b);
  assert.equal(getUnit(b, 'hero').hp, 8);
  assert.equal(getUnit(b, 'goblin').hp, 8);
});

test('a unit killed by the player does not act that tick; the battle is won', () => {
  const b = faceOff(2);
  startAction(b, 'hero', jab(2));
  startAction(b, 'goblin', jab(5));
  tick(b);
  assert.equal(getUnit(b, 'hero').hp, 10);
  assert.equal(b.units.length, 1);
  assert.equal(battleResult(b), 'won');
});

test('tick reports each effect in resolution order, with state updated step by step', () => {
  const b = createBattle(hexBoard(4, 4, 4), [
    { id: 'goblin', team: 'enemy', pos: { q: 3, r: 3 }, hp: 2, facing: 3 },
    { id: 'hero', team: 'player', pos: { q: 2, r: 3 }, hp: 10 },
    { id: 'archer', team: 'enemy', pos: { q: 4, r: 3 }, hp: 5, speed: 1 },
  ]);
  startAction(b, 'archer', step, 1);
  startAction(b, 'goblin', jab(5));
  startAction(b, 'hero', jab(2));

  const steps = tickSteps(b);
  const first = steps.next().value;
  assert.deepEqual(first, {
    type: 'hit',
    unitId: 'hero',
    actionId: 'jab',
    tiles: [{ q: 3, r: 3 }],
    hits: [{ unitId: 'goblin', pos: { q: 3, r: 3 }, damage: 2, crit: false, interrupted: false, killed: true, statuses: [], knockedTo: null }],
    healed: 0,
  });
  assert.equal(b.tick, 0); // mid-tick: goblin already gone, archer not yet moved
  assert.deepEqual(getUnit(b, 'archer').pos, { q: 4, r: 3 });

  const rest = [...steps];
  assert.deepEqual(rest.map((e) => [e.unitId, e.type]), [['archer', 'move']]); // dead goblin never acts
  assert.equal(b.tick, 1);
});

const withStatus = (app: import('../../src/../src/logic/statuses.ts').StatusApplication, extra: object = {}): ActionDef => ({
  ...jab(1),
  effect: { type: 'hit', powerPercent: 10, pattern: [{ q: 1, r: 0 }], statuses: [app], ...extra },
});

test('bleed: damage at each tick end after the hit, then it wears off', () => {
  const b = faceOff();
  startAction(b, 'hero', withStatus({ id: 'bleed', ticks: 2, potency: 2 }));
  const first = tick(b); // hit lands (-1); bleed doesn't count the tick it was applied in
  assert.deepEqual(first.map((e) => e.type), ['hit']);
  assert.equal(getUnit(b, 'goblin').hp, 9);
  const second = tick(b);
  assert.deepEqual(second.map((e) => e.type), ['status']);
  tick(b);
  assert.equal(getUnit(b, 'goblin').hp, 5);
  tick(b);
  assert.equal(getUnit(b, 'goblin').hp, 5);
  assert.deepEqual(getUnit(b, 'goblin').statuses, []);
});

test('bleed can kill', () => {
  const b = faceOff(2);
  startAction(b, 'hero', withStatus({ id: 'bleed', ticks: 3, potency: 1 }));
  tick(b);
  const events = tick(b);
  assert.deepEqual(events, [{ type: 'status', unitId: 'goblin', status: 'bleed', pos: { q: 3, r: 3 }, damage: 1, killed: true }]);
  assert.equal(battleResult(b), 'won');
});

test('stun cancels even an unflinching windup and blocks actions for its duration', () => {
  const b = faceOff();
  startAction(b, 'goblin', { ...strike, keywords: ['unflinching'] });
  startAction(b, 'hero', withStatus({ id: 'stun', ticks: 1 }));
  const [event] = tick(b);
  assert.equal(event?.type === 'hit' && event.hits[0]?.interrupted, true);
  const goblin = getUnit(b, 'goblin');
  assert.equal(goblin.current, null);
  assert.throws(() => startAction(b, 'goblin', strike), /can't act/); // stunned during the next tick
  tick(b);
  startAction(b, 'goblin', strike); // free again
});

test('rooted: no steps, and a step already under way is blocked', () => {
  const b = faceOff();
  startAction(b, 'goblin', { ...step, windup: 1 }, 1);
  startAction(b, 'hero', withStatus({ id: 'rooted', ticks: 2 }));
  tick(b);
  tick(b);
  assert.deepEqual(getUnit(b, 'goblin').pos, { q: 3, r: 3 });
  assert.deepEqual(moveTargets(b, 'goblin'), []);
});

test('a knocked-back unit takes its attack with it: the hit lands in front of where it is now', () => {
  const shove: ActionDef = { ...jab(1, 0, ['chip']), effect: { type: 'hit', powerPercent: 10, pattern: [{ q: 1, r: 0 }], knockback: 1 } };
  const reach = (n: number): ActionDef => ({
    ...jab(10, 2),
    effect: { type: 'hit', powerPercent: 100, pattern: Array.from({ length: n }, (_, i) => ({ q: i + 1, r: 0 })) },
  });
  // Shoved during the windup (tick 1) or on the very tick the hit lands (tick 2).
  for (const shoveTick of [1, 2]) {
    for (const [range, hpLeft] of [[1, 100], [2, 90]] as const) {
      const b = statDuel();
      startAction(b, 'goblin', reach(range));
      for (let t = 0; t <= 2; t++) {
        if (t === shoveTick) startAction(b, 'hero', shove);
        tick(b);
      }
      assert.deepEqual(getUnit(b, 'goblin').pos, { q: 4, r: 3 });
      assert.equal(getUnit(b, 'hero').hp, hpLeft, `reach ${range}, shoved on tick ${shoveTick}`);
    }
  }
});

test('knockback pushes along the hit direction and stops at the board edge', () => {
  const b = faceOff();
  startAction(b, 'hero', { ...jab(1), effect: { type: 'hit', powerPercent: 10, pattern: [{ q: 1, r: 0 }], knockback: 5 } });
  const [event] = tick(b);
  assert.deepEqual(getUnit(b, 'goblin').pos, { q: 6, r: 3 }); // q = 6 is the edge
  assert.deepEqual(event?.type === 'hit' && event.hits[0]?.knockedTo, { q: 6, r: 3 });
});

test('weak attacker (50%) and vulnerable victim (crit, 120%) change hit damage', () => {
  const b = faceOff(100);
  getUnit(b, 'hero').statuses.push({ id: 'weak', ticks: 5, potency: 50, appliedTick: 0 });
  getUnit(b, 'goblin').statuses.push({ id: 'vulnerable', ticks: 5, potency: 1, appliedTick: 0 });
  startAction(b, 'hero', jab(10)); // 10 x 50% x 120% = 6
  const [event] = tick(b);
  assert.equal(getUnit(b, 'goblin').hp, 94);
  assert.equal(event?.type === 'hit' && event.hits[0]?.crit, true);
});

// --- Stats: docs/design/stats.md ---

/** Hero at (2, 3) facing right; goblin at (3, 3) with the given facing and stats. */
function statDuel(goblin: Partial<UnitSpec> = {}, hero: Partial<UnitSpec> = {}) {
  return createBattle(hexBoard(4, 4, 4), [
    { id: 'hero', team: 'player', pos: { q: 2, r: 3 }, hp: 100, ...hero },
    { id: 'goblin', team: 'enemy', pos: { q: 3, r: 3 }, hp: 100, facing: 3, ...goblin },
  ]);
}
const hitDealt = (events: ReturnType<typeof tick>) => {
  const e = events.find((x) => x.type === 'hit');
  return e?.type === 'hit' ? e.hits[0] : undefined;
};

test('damage = skill % of Power, reduced by Defense', () => {
  const b = statDuel({ stats: { defense: 25 } }, { stats: { power: 20 } });
  startAction(b, 'hero', jab(15)); // 150% of 20 = 30, x 100/125 = 24
  assert.equal(hitDealt(tick(b))?.damage, 24);
});

test('crits: back attacks, mid-windup targets and crit skills; never a frontal hit on an idle foe', () => {
  const front = statDuel();
  startAction(front, 'hero', jab(10));
  assert.deepEqual([hitDealt(tick(front))?.crit, getUnit(front, 'goblin').hp], [false, 90]);

  const back = statDuel({ facing: 0 }); // the goblin faces away
  startAction(back, 'hero', jab(10));
  assert.deepEqual([hitDealt(tick(back))?.crit, getUnit(back, 'goblin').hp], [true, 88]);

  const windup = statDuel();
  startAction(windup, 'goblin', strike);
  startAction(windup, 'hero', jab(10, 0, ['chip'])); // chip: no interrupt, still a crit
  assert.equal(hitDealt(tick(windup))?.crit, true);

  const skill = statDuel();
  startAction(skill, 'hero', { ...jab(10), effect: { type: 'hit', powerPercent: 100, pattern: [{ q: 1, r: 0 }], crit: true } });
  assert.equal(hitDealt(tick(skill))?.crit, true);
});

test('ticksToStrike counts down to the tick the hit lands, then stops', () => {
  const b = statDuel();
  const goblin = getUnit(b, 'goblin');
  assert.equal(ticksToStrike(goblin), null); // idle
  startAction(b, 'goblin', { ...jab(10, 2), recovery: 1 });
  const seen = [0, 1, 2, 3].map(() => {
    const ticks = ticksToStrike(goblin);
    tick(b);
    return ticks;
  });
  assert.deepEqual(seen, [2, 1, 0, null]);
  startAction(b, 'goblin', { id: 'step', windup: 1, active: 1, recovery: 0, effect: { type: 'move' } }, 0);
  assert.equal(ticksToStrike(goblin), null); // not a hit
});

test('Haste shortens the windup, rounded up, but never below 1 tick; a 0 windup stays 0', () => {
  for (const [base, haste, windup] of [[3, 0, 3], [3, 33, 3], [3, 34, 2], [3, 100, 1], [1, 100, 1], [0, 0, 0], [0, 100, 0]] as const) {
    const b = statDuel({}, { stats: { haste } });
    startAction(b, 'hero', { ...strike, windup: base });
    assert.equal(getUnit(b, 'hero').current!.action.windup, windup, `windup ${base}, haste ${haste}`);
  }
});

test('cooldowns start when the action fires, shortened by Cooldown Reduction', () => {
  const big: ActionDef = { ...jab(1), id: 'big', cooldown: 3 };
  const b = statDuel();
  startAction(b, 'hero', big); // fires on tick 0
  tick(b);
  const hero = getUnit(b, 'hero');
  assert.equal(cooldownLeft(b, hero, big), 3);
  assert.throws(() => startAction(b, 'hero', big), /cooldown/);
  tick(b);
  tick(b);
  assert.equal(cooldownLeft(b, hero, big), 1);
  tick(b);
  assert.equal(cooldownLeft(b, hero, big), 0);
  startAction(b, 'hero', big);

  const fast = statDuel({}, { stats: { cooldownReduction: 50 } });
  startAction(fast, 'hero', big);
  tick(fast);
  assert.equal(cooldownLeft(fast, getUnit(fast, 'hero'), big), 2); // ceil(3 x 50%)
});

test('an interrupted action starts no cooldown, unless it is committed', () => {
  for (const [keywords, left] of [[[], 0], [['committed'], 2]] as const) {
    const b = statDuel();
    const charge: ActionDef = { ...strike, id: 'charge', cooldown: 2, keywords: [...keywords] };
    startAction(b, 'goblin', charge);
    startAction(b, 'hero', jab(1));
    tick(b);
    const goblin = getUnit(b, 'goblin');
    assert.equal(goblin.current, null);
    assert.equal(cooldownLeft(b, goblin, charge), left);
  }
});

test('Tenacity shortens debuffs (rounded up); Lifesteal heals with Healing Bonus, up to max HP', () => {
  const b = statDuel({ stats: { tenacity: 50 } }, { hp: 50, stats: { maxHp: 100, lifesteal: 50, healingBonus: 20 } });
  startAction(b, 'hero', { ...jab(10), effect: { type: 'hit', powerPercent: 100, pattern: [{ q: 1, r: 0 }], statuses: [{ id: 'bleed', ticks: 3, potency: 1 }] } });
  const events = tick(b);
  assert.equal(getUnit(b, 'goblin').statuses[0]?.ticks, 2); // ceil(3 x 50%)
  assert.equal(events[0]?.type === 'hit' && events[0].healed, 6); // 10 x 50% x 120%
  assert.equal(getUnit(b, 'hero').hp, 56);

  const full = statDuel({}, { stats: { lifesteal: 100 } });
  startAction(full, 'hero', jab(10));
  tick(full);
  assert.equal(getUnit(full, 'hero').hp, 100);
});
