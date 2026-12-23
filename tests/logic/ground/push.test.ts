import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PUSH } from '../../../src/content/ground/push.ts';
import { type Spec, type Stage, forksOf, nodesFor } from '../../../src/content/ground/kits.ts';
import { GROUND_FIGHTS } from '../../../src/content/ground/fights.ts';
import { act, blocked, legal, newFight } from '../../../src/logic/ground/turn.ts';
import { skillIn } from '../../../src/logic/ground/skills.ts';
import { play } from './bots.ts';
import { board, lost } from './helpers.ts';

const stomp = { k: 'skill', slot: 'line', at: { q: 8, r: 6 } } as const;

test('a later stage replaces the skill, and a build holds everything on the way', () => {
  const named = (spec: Spec) => skillIn(board(nodesFor(spec), []), 'bough')!.name;
  assert.equal(named({ bough: 'push', line: null, stage: 1, swapped: [] }), 'Shove');
  assert.equal(named({ bough: 'push', line: null, stage: 3, swapped: [] }), 'Break Shot');
  const siege = nodesFor({ bough: 'push', line: 'siege', stage: 2, swapped: ['wheel'] });
  assert.ok(['edgeWork', 'weight', 'siege', 'siege2', 'wheel'].every((n) => siege.includes(n)) && !siege.includes('straightLine'));
  // The first half leaves right after stage 3.
  assert.ok(!nodesFor({ bough: 'push', line: 'billiards', stage: 1, swapped: [] }).includes('ironShoulder'));
});

test('Follow the Dust leaves one step after a Ram', () => {
  const s = board(['ram', 'followDust'], [['club', 9, 6]]);
  const after = act(s, { k: 'skill', slot: 'bough', dir: 0 });
  assert.equal(after.turn, s.turn);
  assert.ok(legal(after).every((a) => a.k === 'end' || (a.k === 'walk' && a.path.length === 1)));
});

test('Run the Table: a kill lets you follow again', () => {
  const s = board(['runTheTable'], [['club', 14, 6], ['club', 8, 10]]);
  s.foes[0]!.hp = 1;
  for (const f of s.foes) f.pushedTurn = s.turn;
  const after = act(s, { k: 'skill', slot: 'line', foe: 1, dir: 0 });
  assert.equal(blocked(after, 'line'), null);
});

test('a ball takes others with it, and hurts them by how many they are', () => {
  const s = board(['roll', 'avalanche'], [['club', 9, 6], ['club', 11, 6]]);
  const after = act(s, { k: 'skill', slot: 'line', foe: 1 });
  assert.ok(lost(after, 0) > 0 && lost(after, 0) === lost(after, 1));
});

test('Avalanche II comes back off a wall', () => {
  const s = board(['snowball', 'avalanche2'], [['club', 9, 6]]);
  s.rocks = [{ q: 11, r: 6 }];
  const moves = act(s, { k: 'skill', slot: 'line', foe: 1 }).log.flatMap((e) => (e.t === 'move' && e.id === 1 ? e.path.map((t) => t.q) : []));
  assert.ok(Math.max(...moves) === 10 && moves.includes(9));
});

test('Landslide leaves the ball to be pushed once more', () => {
  const s = board(['landslide'], [['club', 9, 6]]);
  const after = act(s, { k: 'skill', slot: 'line', foe: 1 });
  assert.ok(legal(after).some((a) => a.k === 'skill' && a.slot === 'extra'));
});

test('the shock passes on weaker, and Fault Line keeps it strong', () => {
  const line: [string, 'club', number][] = [['', 'club', 9], ['', 'club', 10]];
  const foes = line.map(([, kind, q]) => [kind, q, 6] as ['club', number, number]);
  const weak = act(board(['stomp'], foes), stomp);
  assert.ok(lost(weak, 0) > lost(weak, 1) && lost(weak, 1) > 0);
  const strong = act(board(['faultLine'], foes), stomp);
  assert.equal(lost(strong, 0), lost(strong, 1));
});

test('touched from two sides takes more, and more again in Earthquake II', () => {
  const pair: ['club', number, number][] = [['club', 9, 6], ['club', 9, 5]];
  const plain = lost(act(board(['stomp'], pair), stomp));
  const one = lost(act(board(['stomp', 'quake'], pair), stomp));
  const two = lost(act(board(['stomp', 'quake', 'quake2'], pair), stomp));
  assert.ok(plain < one && one < two);
});

test('Earthquake III: the dead start a new shock', () => {
  const s = board(['stomp', 'quake3'], [['club', 9, 6], ['club', 10, 6], ['club', 11, 6], ['club', 12, 6]]);
  assert.equal(lost(act(s, stomp), 3), 0);
  s.foes[2]!.hp = 1;
  assert.ok(lost(act(s, stomp), 2) > 0, 'the fourth is next to the third, which died');
});

test('Trample shoves aside, and three hits make Block and an attack', () => {
  const foes: ['club', number, number][] = [['club', 9, 6], ['club', 10, 6], ['club', 11, 6]];
  const s = board(['trample', 'siege', 'siege2', 'stampede'], foes);
  const path = [9, 10, 11, 12].map((q) => ({ q, r: 6 }));
  const after = act(s, { k: 'walk', path });
  assert.equal(after.turn, s.turn, 'an attack is left');
  assert.ok(after.hero.block > 0 && after.foes.every((f) => f.hp < f.maxHp && f.pos.r !== 6));
});

test('every build at every stage plays to the end', () => {
  const lines = [null, ...PUSH.halves.flatMap((h) => h.lines.map((l) => l.id))];
  for (const line of lines)
    for (const stage of [1, 2, 3] as Stage[]) {
      const base: Spec = { bough: 'push', line, stage, swapped: [] };
      for (const swapped of [[], forksOf(base).map(([, b]) => b.id)]) {
        const nodes = nodesFor({ ...base, swapped });
        for (const [i, fight] of GROUND_FIGHTS.slice(0, 3).entries()) {
          play(newFight(fight, nodes, 1, i + stage), 'random', i + stage, 30);
          if (i === stage - 1) play(newFight(fight, nodes, 1, 7), 'simple', 7, 10);
        }
      }
    }
});
