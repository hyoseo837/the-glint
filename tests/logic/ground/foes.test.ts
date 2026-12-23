import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GROUND_FIGHTS } from '../../../src/content/ground/fights.ts';
import { type Spec, nodesFor } from '../../../src/content/ground/kits.ts';
import { show, strikes } from '../../../src/logic/ground/enemies.ts';
import { attackTiles } from '../../../src/logic/ground/danger.ts';
import { act, newFight } from '../../../src/logic/ground/turn.ts';
import { actFight, newAct, wonFight } from '../../../src/logic/ground/act.ts';
import { hurtFoe, isHidden } from '../../../src/logic/ground/state.ts';
import { settleBet } from '../../../src/logic/ground/bet.ts';
import { hexDistance } from '../../../src/logic/hex.ts';
import { play } from './bots.ts';
import { board, lost } from './helpers.ts';

const hex = (q: number, r: number) => ({ q, r });

test('a killed wisp bursts at once, on friends too', () => {
  const s = board([], [['wisp', 9, 6], ['club', 10, 6]]);
  s.foes[0]!.hp = 1;
  const after = act(s, { k: 'attack', foe: 1 });
  assert.ok(after.foes.length === 1 && after.foes[0]!.hp < after.foes[0]!.maxHp && after.hero.hp < 100);
});

test('the drummer makes those near him hit harder', () => {
  const blow = (drum: boolean) => {
    const s = board([], [['club', 9, 6], ['drummer', 11, 6]]);
    for (const f of s.foes) show(s, f);
    if (!drum) s.foes[1]!.intent = { t: 'none' };
    s.foes[0]!.intent = { t: 'attack', rel: [hex(-1, 0)], damage: 11 };
    strikes(s);
    return 100 - s.hero.hp;
  };
  assert.ok(blow(true) > blow(false));
});

test('taffy holds you to one tile, and the tray hits only those in it', () => {
  const s = board([], [['taffy', 9, 6]]);
  s.foes[0]!.beat = 1;
  show(s, s.foes[0]!);
  assert.equal(attackTiles(s, s.foes[0]!).length, 0);
  s.taffy = [{ at: s.hero.pos, turns: 3 }];
  assert.ok(attackTiles(s, s.foes[0]!).length > 0);
});

test('the pickpocket takes gold, flees, and pays back double when caught', () => {
  const s = board([], [['pickpocket', 9, 6], ['club', 8, 11]]);
  show(s, s.foes[0]!);
  const robbed = act(s, { k: 'end' });
  assert.equal(robbed.gold, s.gold - 20);
  const thief = robbed.foes.find((f) => f.kind === 'pickpocket')!;
  assert.ok(thief.gone !== undefined);
  hurtFoe(robbed, thief, 99);
  assert.equal(robbed.gold, s.gold + 20);
});

test('the champion throws you away from himself, into his friends', () => {
  const s = board([], [['champion', 9, 6], ['club', 3, 6]]);
  show(s, s.foes[0]!);
  strikes(s);
  assert.ok(hexDistance(s.hero.pos, hex(9, 6)) > 1);
  assert.ok(100 - s.hero.hp > 14, 'the friend swung too');
});

test('a hat brother is unseen until hit', () => {
  const s = board([], [['hat', 9, 6]]);
  assert.ok(isHidden(s, s.foes[0]!));
  hurtFoe(s, s.foes[0]!, 1);
  assert.ok(!isHidden(s, s.foes[0]!));
});

test('the band plays together, faster as it thins', () => {
  const beats = (n: number) => {
    let s = board([], Array.from({ length: n }, (_, i) => ['band', 12, 4 + i] as ['band', number, number]));
    let played = 0;
    for (let i = 0; i < 6; i++) {
      s = act(s, { k: 'end' });
      if (s.foes.every((f) => f.intent.t === 'attack')) played++;
    }
    return played;
  };
  assert.ok(beats(4) < beats(3) && beats(3) < beats(2));
});

test('Bulgasari grows by eating iron', () => {
  const s = board([], [['bulgasari', 12, 6]]);
  s.iron = [hex(12, 7)];
  const fed = act(s, { k: 'end' });
  assert.ok(fed.foes[0]!.maxHp > s.foes[0]!.maxHp && fed.iron.length === 0);
});

test('a bet won costs the King, a bet lost heals him', () => {
  const s = board([], [['king', 12, 6]]);
  s.bet = { kind: 'twice', taken: true, left: 1, hits: 2 };
  settleBet(s, false);
  assert.ok(lost(s) > 0);
});

test('Dokgakgwi lands where it showed and a ring runs out', () => {
  const s = board([], [['dokgakgwi', 14, 6]]);
  show(s, s.foes[0]!);
  strikes(s);
  assert.ok(s.hero.hp < 100 && s.rings.length === 1 && hexDistance(s.foes[0]!.pos, s.hero.pos) <= 1);
});

test('every fight plays, with every kind of kit', () => {
  const kits: Spec[] = [
    { bough: 'push', line: 'billiards', stage: 2, swapped: [], second: { bough: 'throw', stage: 2 } },
    { bough: 'push', line: 'siege', stage: 3, swapped: [] },
    { bough: 'push', line: 'quake', stage: 3, swapped: [] },
    { bough: 'push', line: 'avalanche', stage: 3, swapped: [] },
    { bough: 'throw', line: 'needle', stage: 3, swapped: [] },
    { bough: 'throw', line: 'stings', stage: 3, swapped: [] },
    { bough: 'throw', line: 'trickster', stage: 3, swapped: [] },
    { bough: 'throw', line: 'moon', stage: 2, swapped: [] },
  ];
  for (const [i, fight] of GROUND_FIGHTS.entries()) {
    for (const [k, spec] of kits.entries()) play(newFight(fight, nodesFor(spec), 1, i * 10 + k, spec.bough), 'random', i + k, 20);
    play(newFight(fight, nodesFor(kits[i % kits.length]!), 1, i, kits[i % kits.length]!.bough), 'simple', i, 4);
  }
});

test('a short act: six fights from their floors, HP carried, a rest before the elite and the boss', () => {
  for (let seed = 1; seed < 20; seed++) {
    const a = newAct(seed);
    assert.deepEqual(a.fights.map((f) => f.floors), ['1-3', '1-3', '3-6', 'elite', '6-9', 'boss']);
    assert.notEqual(a.fights[0], a.fights[1]);
  }
  const a = { ...newAct(1), hp: 40 };
  const first = actFight(a, ['shove'], 1, 'push');
  assert.equal(first.hero.hp, 40);
  assert.ok(actFight({ ...a, index: 3 }, ['shove'], 1, 'push').hero.hp > 40);
  assert.equal(wonFight(a, first).index, 1);
});
