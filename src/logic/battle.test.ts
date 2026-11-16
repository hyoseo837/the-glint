import test from 'node:test';
import assert from 'node:assert/strict';
import { hexBoard } from './hex.ts';
import {
  type ActionDef,
  battleResult,
  createBattle,
  getUnit,
  idleUnits,
  moveTargets,
  phaseOf,
  startAction,
  tick,
  tickSteps,
  ticksLeft,
} from './battle.ts';

const strike: ActionDef = { id: 'strike', windup: 2, active: 1, recovery: 1 };
const step: ActionDef = { id: 'step', windup: 0, active: 1, recovery: 0, effect: { type: 'move' } };
const jab = (damage: number, windup = 0, keywords: ActionDef['keywords'] = []): ActionDef => ({
  id: 'jab',
  windup,
  active: 1,
  recovery: 0,
  keywords,
  effect: { type: 'hit', damage, pattern: [{ q: 1, r: 0 }] },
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
  assert.equal(ticksLeft(getUnit(b, 'goblin')), 4);
  tick(b);
  tick(b);
  assert.deepEqual(idleUnits(b).map((u) => u.id), ['hero']);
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
    hits: [{ unitId: 'goblin', pos: { q: 3, r: 3 }, damage: 2, interrupted: false, killed: true, statuses: [], knockedTo: null }],
  });
  assert.equal(b.tick, 0); // mid-tick: goblin already gone, archer not yet moved
  assert.deepEqual(getUnit(b, 'archer').pos, { q: 4, r: 3 });

  const rest = [...steps];
  assert.deepEqual(rest.map((e) => [e.unitId, e.type]), [['archer', 'move']]); // dead goblin never acts
  assert.equal(b.tick, 1);
});

const withStatus = (app: import('./statuses.ts').StatusApplication, extra: object = {}): ActionDef => ({
  ...jab(1),
  effect: { type: 'hit', damage: 1, pattern: [{ q: 1, r: 0 }], statuses: [app], ...extra },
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

test('knockback pushes along the hit direction and stops at the board edge', () => {
  const b = faceOff();
  startAction(b, 'hero', { ...jab(1), effect: { type: 'hit', damage: 1, pattern: [{ q: 1, r: 0 }], knockback: 5 } });
  const [event] = tick(b);
  assert.deepEqual(getUnit(b, 'goblin').pos, { q: 6, r: 3 }); // q = 6 is the edge
  assert.deepEqual(event?.type === 'hit' && event.hits[0]?.knockedTo, { q: 6, r: 3 });
});

test('weak attacker and vulnerable victim change hit damage', () => {
  const b = faceOff();
  getUnit(b, 'hero').statuses.push({ id: 'weak', ticks: 5, potency: 1, appliedTick: 0 });
  getUnit(b, 'goblin').statuses.push({ id: 'vulnerable', ticks: 5, potency: 3, appliedTick: 0 });
  startAction(b, 'hero', jab(2));
  tick(b);
  assert.equal(getUnit(b, 'goblin').hp, 6); // 2 - 1 + 3
});
