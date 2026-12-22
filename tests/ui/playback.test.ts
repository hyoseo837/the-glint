import type { TickEvent } from '../../src/logic/battle.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BUILDS, FIGHTS, HERO_ID, HERO_STATS, createBrawl } from '../../src/content/brawl.ts';
import { RETIRED_BUILDS } from '../logic/retired.ts';
/** The skills the tree can give, for fights that test them all. */
const BASICS = ['kick', 'dash', 'brace', 'unleash'];
import { battleResult, endTick, teamSteps } from '../../src/logic/battle.ts';
import { createRng, pick } from '../../src/logic/random.ts';
import { enemiesDecide, legalChoices, startChoices } from '../../src/logic/turn.ts';
import { MAX_MS, advance, isBoom, lookBefore, plan } from '../../src/ui/playback.ts';

test('playback: one explosion per beat, never over the time limit, and it ends at what really happened', () => {
  let chains = 0;
  for (let seed = 0; seed < 30; seed++) {
    const rng = createRng(seed);
    const battle = createBrawl(FIGHTS[seed % FIGHTS.length]!, [...BUILDS, ...RETIRED_BUILDS].filter((b) => ['reaper', 'staff', 'wind', 'thorns', ...BASICS].includes(b.id)), { hp: 100, stats: { ...HERO_STATS, lifesteal: 20 } });
    enemiesDecide(battle);
    while (!battleResult(battle) && battle.tick < 30) {
      const hero = battle.units.find((u) => u.id === HERO_ID)!;
      startChoices(battle, [pick(rng, legalChoices(battle, hero))]);
      for (const team of ['player', 'enemy'] as const) {
        const actions = [];
        let before = lookBefore(battle);
        for (const events of teamSteps(battle, team)) {
          actions.push(events);
          const beats = plan([events], Infinity)[0]!;
          if (beats.length > 2) chains++;
          for (const beat of beats) {
            assert.ok(beat.events.filter(isBoom).length <= 1);
            advance(before, beat);
          }
          assert.deepEqual(before.units.map((u) => u.id), battle.units.map((u) => u.id));
          for (const u of battle.units) assert.equal(before.hp.get(u.id), u.hp);
          before = lookBefore(battle);
        }
        const ms = plan(actions, MAX_MS[team]).flat().reduce((sum, b) => sum + b.ms, 0);
        assert.ok(ms <= MAX_MS[team] + 0.001);
      }
      for (const _ of endTick(battle));
      if (!battleResult(battle)) enemiesDecide(battle);
    }
  }
  assert.ok(chains > 0, 'no chains to check');
});

test('enemies struck by one hit fly in the same beat; collisions come one after another', () => {
  const slide = (unitId: string): TickEvent => ({ type: 'move', unitId, actionId: 'push', from: { q: 0, r: 0 }, to: { q: 1, r: 0 }, moved: true });
  const slam: TickEvent = { type: 'strike', unitId: 'hero', kind: 'slam', tiles: [], hits: [] };
  const struck = (unitId: string) => ({ unitId, pos: { q: 0, r: 0 }, damage: 1, crit: false, back: false, interrupted: false, killed: false, statuses: [], knockedTo: null, raw: 1 });
  const [beats] = plan([[{ type: 'hit', unitId: 'hero', actionId: 'shoulder ram', tiles: [], hits: [struck('a'), struck('b')], healed: 0 }, slide('a'), slam, slide('chain'), slide('b'), slam]], 900);
  assert.deepEqual(beats!.map((b) => b.events.map((e) => (e.type === 'move' ? e.unitId : e.type))), [['hit', 'a', 'b'], ['strike'], ['chain'], ['strike']]);
});
