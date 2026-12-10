import test from 'node:test';
import assert from 'node:assert/strict';
import { ACT_1 } from '../../src/content/acts.ts';
import { DEPTHS, depthAct, depthRules } from '../../src/content/depths.ts';
import { GROWTH } from '../../src/content/growth.ts';
import { createRng } from '../../src/logic/random.ts';
import { type FightTier, type Run, enterRoom, generateMap, newRun, roomFoes } from '../../src/logic/run.ts';
import { FIGHTS, HERO_ID, createBrawl, foeFits } from '../../src/content/brawl.ts';
import type { Unit } from '../../src/logic/battle.ts';
import { hexDistance, hexEquals } from '../../src/logic/hex.ts';
import type { Trigger } from '../../src/logic/triggers.ts';
import { BASE_STATS } from '../../src/logic/stats.ts';
import { clearDepth, newCharacter, openDepth, runPay } from '../../src/logic/tree.ts';

const SEEDS = Array.from({ length: 100 }, (_, i) => i + 1);

test('depth 1 is today\'s game: the same act, so the same seed gives the same map', () => {
  const before = structuredClone(ACT_1);
  assert.deepEqual(depthAct(1), ACT_1);
  for (let n = 1; n <= DEPTHS.length; n++) depthAct(n);
  assert.deepEqual(ACT_1, before, 'no depth changes ACT_1 itself');
  for (const seed of SEEDS.slice(0, 10)) assert.deepEqual(generateMap(createRng(seed), depthAct(1)), generateMap(createRng(seed), before));
});

test('each depth adds a rule: its act and its rule list differ from the one before', () => {
  for (let n = 2; n <= DEPTHS.length; n++) {
    assert.notDeepEqual(depthAct(n), depthAct(n - 1), `depth ${n}`);
    assert.equal(depthRules(n).length, n - 1);
    assert.deepEqual(depthRules(n).slice(0, -1), n > 2 ? depthRules(n - 1) : [], 'earlier rules included');
  }
});

test('every depth deals an encounter to every fight room', () => {
  for (let n = 1; n <= DEPTHS.length; n++)
    for (const seed of SEEDS) for (const room of generateMap(createRng(seed), depthAct(n))) if (room.type !== 'heal' && room.type !== 'shop') assert.ok(room.encounter, `depth ${n}, seed ${seed}, room ${room.id}`);
});

test('no depth puts two heals or two elites in a row on a route, and the floor rules hold (D-145)', () => {
  for (let n = 1; n <= DEPTHS.length; n++) {
    const act = depthAct(n);
    for (let seed = 1; seed <= 200; seed++) {
      const rooms = generateMap(createRng(seed), act);
      for (const r of rooms) {
        if (r.floor < act.specialFrom) assert.equal(r.type, 'fight');
        if (r.floor === act.floors - 1) assert.equal(r.type, 'heal');
        if (r.type !== 'heal' && r.type !== 'shop') assert.ok(r.encounter, `depth ${n}, seed ${seed}, room ${r.id}`);
        for (const next of r.next) {
          const t = rooms[next]!.type;
          assert.ok(!(t === r.type && (t === 'heal' || t === 'elite')), `depth ${n}, seed ${seed}: ${t} after ${t}, rooms ${r.id} -> ${next}`);
        }
      }
    }
  }
});

test('shops sell as many items as the act says, 2 if it says nothing', () => {
  const itemsSold = (depth: number) => {
    for (const seed of SEEDS) {
      const run = newRun(depthAct(depth), GROWTH, seed, { ...BASE_STATS, maxHp: 100 }, [], {}, [], depth);
      const shop = run.rooms.find((r) => r.type === 'shop');
      const before = shop && run.rooms.find((r) => r.next.includes(shop.id));
      if (!shop || !before) continue;
      run.path = [before.id];
      enterRoom(run, shop.id);
      return run.stock.filter((id) => GROWTH.items?.some((i) => i.id === id)).length;
    }
    throw new Error('no shop');
  };
  assert.equal(ACT_1.shopItems, undefined);
  assert.equal(itemsSold(1), 2);
  assert.equal(itemsSold(3), 1);
});

test('winning at the deepest open depth opens the next; a lower win or a loss never does', () => {
  const c = newCharacter('c');
  const won = (depth: number, state: 'won' | 'lost' = 'won') => clearDepth(c, { ...newRun(ACT_1, GROWTH, 1, { ...BASE_STATS, maxHp: 100 }, [], {}, [], depth), state }, 4);
  assert.equal(openDepth(c, 4), 1);
  assert.equal(won(1, 'lost'), false);
  assert.equal(openDepth(c, 4), 1);
  assert.equal(won(1), true);
  assert.equal(openDepth(c, 4), 2);
  assert.equal(won(2), true);
  assert.equal(won(1), false, 'a lower depth again');
  assert.equal(c.cleared, 2);
  assert.equal(openDepth(c, 4), 3);
  c.cleared = 4;
  assert.equal(openDepth(c, 4), 4, 'never past the last depth');
});

test('a run pays its rooms at its depth\'s value; a win adds the win bonus, a first clear its bonus too (D-144)', () => {
  const c = newCharacter('c');
  const at = (depth: number, state: 'won' | 'lost' | 'fight', rooms: number) => ({ ...newRun(depthAct(depth), GROWTH, 1, { ...BASE_STATS, maxHp: 100 }, [], {}, [], depth), state, path: Array.from({ length: rooms }, (_, i) => i) });
  const pays = (run: ReturnType<typeof at>, abandoned = false) => runPay(run, DEPTHS[run.depth - 1]!.points, clearDepth(c, run, DEPTHS.length), abandoned);
  assert.deepEqual(pays(at(1, 'lost', 4)), { rooms: 4, win: 0, first: 0 }, 'a loss pays rooms only');
  assert.deepEqual(pays(at(1, 'won', 10)), { rooms: 10, win: 5, first: 10 }, 'a first depth-1 win: 25');
  assert.deepEqual(pays(at(1, 'won', 10)), { rooms: 10, win: 5, first: 0 }, 'a second clear: no first-clear bonus');
  assert.deepEqual(pays(at(2, 'lost', 3)), { rooms: 6, win: 0, first: 0 }, '2 a room at depth 2');
  assert.deepEqual(pays(at(2, 'fight', 3), true), { rooms: 4, win: 0, first: 0 }, 'abandoned mid-fight: the rooms got through');
  assert.deepEqual(pays(at(2, 'won', 10)), { rooms: 20, win: 10, first: 20 });
  for (const d of DEPTHS) assert.ok(d.points.room > 0 && d.points.win > 0 && d.points.first > 0);
});

test('a first clear picks the newly opened depth in the lobby; a repeat, a lower win or the last depth leave the pick alone', () => {
  const c = newCharacter('c');
  const won = (depth: number) => {
    c.depth = depth; // the lobby's pick is the depth played
    return clearDepth(c, { ...newRun(ACT_1, GROWTH, 1, { ...BASE_STATS, maxHp: 100 }, [], {}, [], depth), state: 'won' }, 3);
  };
  assert.equal(won(1), true);
  assert.equal(c.depth, 2, 'first clear of 1: depth 2 picked');
  assert.equal(won(1), false);
  assert.equal(c.depth, 1, 'a repeat clear keeps the depth played');
  assert.equal(won(2), true);
  assert.equal(c.depth, 3);
  assert.equal(won(1), false);
  assert.equal(c.depth, 1, 'a lower-depth win keeps the depth played');
  assert.equal(won(3), true);
  assert.equal(c.depth, 3, 'the last depth: nothing new to pick');
  c.depth = 2;
  clearDepth(c, { ...newRun(ACT_1, GROWTH, 1, { ...BASE_STATS, maxHp: 100 }, [], {}, [], 2), state: 'lost' }, 3);
  assert.equal(c.depth, 2, 'a loss changes nothing');
});

// --- Enemy rules (depths 5-10) ------------------------------------------------------------------

/** The units of `name` fought at `depth` in a room of `tier` on `floor` (from 1). */
function fought(name: string, depth: number, tier: FightTier, floor: number) {
  const run = { act: depthAct(depth), path: [0], rooms: [{ id: 0, type: tier, floor: floor - 1 }] } as unknown as Run;
  const foes = roomFoes(run);
  return { foes, units: createBrawl(FIGHTS.find((f) => f.name === name)!, [], undefined, foes).units };
}
const kindOf = (units: Unit[], kind: string) => units.filter((u) => u.kind === kind);
const unflinching = (u: Unit) => u.skills.filter((a) => a.keywords?.includes('unflinching')).map((a) => a.id);

test('ten depths; depth 10 has every rule, six of them for the enemies', () => {
  assert.equal(DEPTHS.length, 10);
  assert.equal(depthRules(10).length, 9, 'depth 1 adds none');
  assert.equal(depthAct(10).foes?.length, 6);
  assert.equal(depthAct(4).foes, undefined, 'depths 1-4 leave the enemies alone');
});

test('depth 5: shieldbearers carry 3 shields, and no one else gets any', () => {
  assert.deepEqual(kindOf(fought('Shield line', 4, 'fight', 2).units, 'shieldbearer').map((u) => u.shield), [2]);
  const { units } = fought('Shield line', 5, 'fight', 2);
  assert.deepEqual(kindOf(units, 'shieldbearer').map((u) => u.shield), [3]);
  assert.ok(units.filter((u) => u.kind !== 'shieldbearer').every((u) => !u.shield));
});

test('depth 6: in elite fights only, the wound-up hits are unflinching', () => {
  for (const [name, kind, hit] of [['Brutes', 'brute', 'stomp'], ['Feast', 'glutton', 'bite'], ['Feast', 'duelist', 'lunge']] as const) {
    for (const u of kindOf(fought(name, 6, 'elite', 7).units, kind)) assert.deepEqual(unflinching(u), [hit], `${name}: ${kind}`);
    for (const u of kindOf(fought(name, 5, 'elite', 7).units, kind)) assert.deepEqual(unflinching(u), [], `${name} at depth 5`);
  }
  const brutes = fought('Brutes', 6, 'elite', 4).units;
  assert.ok(brutes.filter((u) => u.kind !== 'brute' && u.kind !== 'hero').every((u) => unflinching(u).length === 0), 'nothing without a windup');
  assert.deepEqual(kindOf(fought('Gatehouse', 6, 'elite', 5).units, 'summoner').map(unflinching), [[]], 'a call is no hit');
  assert.deepEqual(kindOf(fought('Brute gang', 10, 'fight', 5).units, 'brute').map(unflinching), [[]], 'not in normal fights');
});

test('depth 7: a Sentry joins normal fights from floor 4, not before, not elites', () => {
  const added = (units: Unit[]) => units.filter((u) => u.id === 'sentry (depth)');
  assert.equal(added(fought('Scouts', 7, 'fight', 3).units).length, 0);
  assert.equal(added(fought('Patrol', 7, 'fight', 4).units).length, 1);
  assert.equal(added(fought('Brutes', 7, 'elite', 5).units).length, 0);
  assert.equal(added(fought('Patrol', 6, 'fight', 5).units).length, 0);
});

test('depth 8: goblins grow every turn, summoned ones too; nobody else does', () => {
  const grows = (u: { triggers?: Trigger[] }) => (u.triggers ?? []).some((t) => t.do.some((e) => e.type === 'grow' && e.percent === 10 && e.max === 50));
  const { units } = fought('Gathering', 8, 'fight', 7);
  assert.ok(kindOf(units, 'goblin').length && kindOf(units, 'goblin').every(grows));
  assert.ok(units.filter((u) => u.kind !== 'goblin').every((u) => !grows(u)));
  const call = kindOf(units, 'summoner')[0]!.skills.find((a) => a.effect?.type === 'summon')!.effect;
  assert.ok(call?.type === 'summon' && grows(call.unit));
  assert.ok(kindOf(fought('Gathering', 7, 'fight', 7).units, 'goblin').every((u) => !grows(u)));
});

test('depth 9: every enemy, summons too, has 20% more Power; the hero is untouched', () => {
  const { units } = fought('Gathering', 9, 'fight', 7);
  const plain = fought('Gathering', 8, 'fight', 7).units;
  for (const u of units.filter((x) => x.team === 'enemy')) assert.equal(u.stats.power, 12, u.id);
  assert.equal(units.find((u) => u.id === HERO_ID)!.stats.power, plain.find((u) => u.id === HERO_ID)!.stats.power);
  const call = kindOf(units, 'summoner')[0]!.skills.find((a) => a.effect?.type === 'summon')!.effect;
  assert.ok(call?.type === 'summon' && call.unit.stats?.power === 12);
});

test('depth 10: the boss brings a Summoner', () => {
  assert.equal(kindOf(fought('Warband', 10, 'boss', 10).units, 'summoner').length, 1);
  assert.equal(kindOf(fought('Warband', 9, 'boss', 10).units, 'summoner').length, 0);
});

test('added enemies stand on free tiles of the arena in every run fight at depth 10, the Sentry 3 tiles from the hero', () => {
  for (const f of FIGHTS.filter((x) => x.tier)) {
    const { units } = fought(f.name, 10, f.tier!, f.tier === 'boss' ? 10 : 9);
    const battle = createBrawl(f, []);
    const extra = units.filter((u) => u.id.endsWith('(depth)'));
    assert.equal(extra.length, f.tier === 'elite' ? 0 : 1, f.name);
    const hero = units.find((u) => u.id === HERO_ID)!;
    for (const u of extra) {
      assert.ok(battle.tiles.some((t) => hexEquals(t, u.pos)), `${f.name}: in the arena`);
      assert.ok(!battle.obstacles.some((o) => hexEquals(o.pos, u.pos)), `${f.name}: not on a rock or keg`);
      assert.equal(units.filter((x) => hexEquals(x.pos, u.pos)).length, 1, `${f.name}: alone on its tile`);
      if (u.kind === 'sentry') assert.equal(hexDistance(u.pos, hero.pos), 3, f.name);
    }
  }
});

test('a fight with no rules is the fight as it was: practice, and depth 1 in a run', () => {
  for (const f of FIGHTS) {
    assert.deepEqual(fought(f.name, 1, f.tier ?? 'fight', 9).foes, []);
    assert.deepEqual(createBrawl(f, [], undefined, []), createBrawl(f, []));
  }
});

test('an enemy\'s card names the rules that touch it: the added Sentry, not the fight\'s own', () => {
  const { foes, units } = fought('Watchpost', 10, 'fight', 5);
  const lines = (id: string) => foes.filter((r) => foeFits(r, units.find((u) => u.id === id)!)).map((r) => r.text.slice(0, 8));
  assert.deepEqual(lines('sentry (depth)'), ['Depth 7:', 'Depth 9:']);
  assert.deepEqual(lines('sentry 1'), ['Depth 9:']);
  assert.deepEqual(lines('goblin 1'), ['Depth 8:', 'Depth 9:']);
  const elite = fought('Brutes', 10, 'elite', 5);
  assert.deepEqual(elite.foes.filter((r) => foeFits(r, elite.units.find((u) => u.id === 'brute 1')!)).map((r) => r.text.slice(0, 8)), ['Depth 6:', 'Depth 9:']);
  assert.deepEqual(elite.foes.filter((r) => foeFits(r, elite.units.find((u) => u.id === 'archer 1')!)).map((r) => r.text.slice(0, 8)), ['Depth 9:']);
});
