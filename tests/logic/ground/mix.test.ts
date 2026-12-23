import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOUGHS, type Spec, type Stage, nodesFor } from '../../../src/content/ground/kits.ts';
import { GROUND_FIGHTS } from '../../../src/content/ground/fights.ts';
import { act, newFight } from '../../../src/logic/ground/turn.ts';
import { skillIn } from '../../../src/logic/ground/skills.ts';
import { play } from './bots.ts';
import { board } from './helpers.ts';

test('a second bough brings its skill, and the knot once both are at stage 2', () => {
  const spec: Spec = { bough: 'push', line: null, stage: 2, swapped: [], second: { bough: 'throw', stage: 2 } };
  const s = board(nodesFor(spec), [['club', 9, 6]]);
  assert.equal(skillIn(s, 'second')!.name, 'Twin Knives');
  assert.ok(nodesFor(spec).includes('looseBlades'));
  assert.ok(!nodesFor({ ...spec, second: { bough: 'throw', stage: 1 } }).includes('looseBlades'));
});

test('Loose Blades: a crash sends the knife on', () => {
  const s = board(['shove', 'looseBlades'], [['club', 9, 6], ['club', 8, 10]]);
  s.rocks = [{ q: 10, r: 6 }];
  s.knives = [{ in: 1 }];
  assert.deepEqual(act(s, { k: 'skill', slot: 'bough', foe: 1 }).knives, [{ in: 2 }]);
});

test('Steamroll: a ball over a knife sets it off on everyone in it', () => {
  const s = board(['roll', 'steamroll'], [['club', 9, 6], ['club', 10, 6]]);
  s.knives = [{ at: { q: 12, r: 6 } }];
  const after = act(s, { k: 'skill', slot: 'line', foe: 1 });
  assert.ok(after.foes.every((f) => f.hp < f.maxHp));
});

test('every build takes the other bough at every stage and plays', () => {
  let n = 0;
  for (const main of BOUGHS) {
    const other = BOUGHS.find((b) => b !== main)!;
    for (const line of [null, ...main.halves.flatMap((h) => h.lines.map((l) => l.id))])
      for (const stage of [1, 2, 3] as Stage[])
        for (const second of [1, 2, 3] as Stage[]) {
          const nodes = nodesFor({ bough: main.id, line, stage, swapped: [], second: { bough: other.id, stage: second } });
          n++;
          play(newFight(GROUND_FIGHTS[n % 3]!, nodes, 1, n, main.id), 'random', n, 25);
          if (n % 9 === 0) play(newFight(GROUND_FIGHTS[n % 3]!, nodes, 1, n, main.id), 'simple', n, 6);
        }
  }
});
