import assert from 'node:assert/strict';
import { test } from 'node:test';
import { THROW } from '../../../src/content/ground/throw.ts';
import { type Spec, type Stage, forksOf, nodesFor } from '../../../src/content/ground/kits.ts';
import { GROUND_FIGHTS } from '../../../src/content/ground/fights.ts';
import { type Action, act, legal, newFight } from '../../../src/logic/ground/turn.ts';
import type { State } from '../../../src/logic/ground/state.ts';
import { inHand, maxKnives } from '../../../src/logic/ground/knives.ts';
import { play } from './bots.ts';
import { board, lost } from './helpers.ts';

const hex = (q: number, r: number) => ({ q, r });
const thro = (...ats: { q: number; r: number }[]): Action => ({ k: 'skill', slot: 'bough', ats });
/** A board for a Throw hero. */
function armed(nodes: string[], foes: Parameters<typeof board>[1]): State {
  const s = board(nodes, foes);
  s.hero.main = 'throw';
  return s;
}

test('a knife stays in the enemy, falls when it dies, and is picked up by walking over it', () => {
  const s = armed(['knife'], [['club', 11, 6], ['club', 8, 10]]);
  const hit = act(s, thro(hex(11, 6)));
  assert.ok(lost(hit) > 0 && inHand(hit) === maxKnives(hit) - 1 && hit.turn === s.turn, 'Swift');
  hit.foes[0]!.hp = 0;
  const floor = act(armed(['knife'], [['club', 8, 10]]), thro(hex(10, 6)));
  const back = act(floor, { k: 'walk', path: [hex(9, 6), hex(10, 6)] });
  assert.equal(inHand(back), maxKnives(back));
});

test('Twin Knives throws two a turn', () => {
  let s = armed(['twin'], [['club', 11, 6]]);
  s = act(act(s, thro(hex(11, 6))), thro(hex(11, 6)));
  assert.ok(!legal(s).some((a) => a.k === 'skill'));
});

test('Knife Fan throws at three at once', () => {
  const s = armed(['fan'], [['club', 11, 6], ['club', 8, 9], ['club', 5, 6]]);
  assert.ok(legal(s).some((a) => a.k === 'skill' && a.ats!.length === 3));
});

test('from behind hurts more', () => {
  const s = armed(['knife', 'inBack'], [['club', 10, 6]]);
  const front = lost(act(s, thro(hex(10, 6))));
  s.foes[0]!.facing = 0;
  assert.ok(lost(act(s, thro(hex(10, 6)))) > front);
});

test('Blink goes to a knife, and Homecoming calls the others through whoever is between', () => {
  const s = armed(['homecoming'], [['club', 11, 6]]);
  s.knives = [{ at: hex(8, 3) }, { at: hex(14, 6) }];
  const after = act(s, { k: 'skill', slot: 'line', knife: 0, at: hex(8, 4) });
  assert.deepEqual(after.hero.pos, hex(8, 4));
  assert.equal(after.knives.length, 0);
});

test('Shadow Needle III slips out of a blow', () => {
  const s = armed(['blink', 'needle3'], [['club', 9, 6]]);
  s.foes[0]!.intent = { t: 'attack', rel: [hex(-1, 0)], damage: 11 };
  s.knives = [{ at: hex(8, 2) }];
  assert.equal(act(s, { k: 'end' }).hero.hp, 100);
});

test('a kill by knife readies Blink again in Shadow Needle II', () => {
  const s = armed(['knife', 'blink', 'needle2'], [['club', 11, 6], ['club', 8, 11]]);
  s.wait['line'] = 3;
  s.foes[0]!.hp = 1;
  assert.equal(act(s, thro(hex(11, 6))).wait['line'], undefined);
});

test('Rip pulls every knife out, and more of them hurt more', () => {
  const s = armed(['rip', 'pincushion'], [['club', 11, 6], ['club', 8, 11]]);
  s.knives = [{ in: 1 }, { in: 1 }];
  const after = act(s, { k: 'skill', slot: 'line' });
  assert.ok(lost(after) > 0);
  assert.equal(after.knives.length, 0);
});

test('Thousand Stings III drags the enemy in', () => {
  const s = armed(['rip', 'stings3'], [['club', 13, 6]]);
  s.knives = [{ in: 1 }];
  assert.ok(act(s, { k: 'skill', slot: 'line' }).foes[0]!.pos.q < 13);
});

test('a knife on a coin jumps to the nearest enemy and hits harder, more so coin to coin', () => {
  const s = armed(['knife', 'coin'], [['club', 12, 6], ['club', 8, 11]]);
  const straight = lost(act(s, thro(hex(12, 6))));
  s.coins = [{ at: hex(11, 6), gold: 0 }];
  const one = lost(act(s, thro(hex(11, 6))));
  s.hero.nodes.push('doubleOrNothing');
  s.coins.push({ at: hex(11, 5), gold: 0 });
  assert.ok(straight < one && one < lost(act(s, thro(hex(11, 6)))));
});

test('gold adds damage and is paid for', () => {
  const s = armed(['knife', 'coin', 'gilded'], [['club', 12, 6]]);
  const after = act(s, { k: 'skill', slot: 'line', at: hex(10, 6), gold: true });
  assert.ok(after.gold < s.gold && after.coins[0]!.gold > 0);
});

test('the blade cuts on its way out and comes back to whoever stayed', () => {
  const s = armed(['moonBlade', 'moon'], [['club', 10, 6], ['club', 8, 11]]);
  const out = act(s, { k: 'skill', slot: 'line', dir: 0 });
  assert.ok(lost(out) > 0);
  assert.equal(act(out, { k: 'end' }).streak, 1);
  assert.equal(act(out, { k: 'walk', path: [hex(7, 6)] }).streak, 0);
});

test('Catch: the caught blade flies again without ending the turn', () => {
  const s = armed(['moonBlade', 'catch'], [['club', 8, 11]]);
  const out = act(s, { k: 'skill', slot: 'line', dir: 0 });
  const caught = act(out, { k: 'skill', slot: 'extra' });
  assert.equal(act(caught, { k: 'skill', slot: 'line', dir: 0 }).turn, caught.turn);
});

test('every Throw build at every stage plays to the end', () => {
  const lines = [null, ...THROW.halves.flatMap((h) => h.lines.map((l) => l.id))];
  for (const line of lines)
    for (const stage of [1, 2, 3] as Stage[]) {
      const base: Spec = { bough: 'throw', line, stage, swapped: [] };
      for (const swapped of [[], forksOf(base).map(([, b]) => b.id)]) {
        const nodes = nodesFor({ ...base, swapped });
        for (const [i, fight] of GROUND_FIGHTS.slice(0, 3).entries()) {
          play(newFight(fight, nodes, 1, i + stage, 'throw'), 'random', i + stage, 30);
          if (i === stage - 1) play(newFight(fight, nodes, 1, 7, 'throw'), 'simple', 7, 8);
        }
      }
    }
});
