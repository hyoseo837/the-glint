// The Gilded Trickster line: coins a throw jumps off.

import { type Hex, hexDistance, hexEquals } from '../hex.ts';
import { behind, nearest, stick } from './knives.ts';
import { FOES } from '../../content/ground/foes.ts';
import { type Foe, type State, has } from './state.ts';

export const goldCap = (s: State) => (has(s, 'gilded2') ? 30 : has(s, 'gilded') ? 10 : 0);
export const coinsPerTurn = (s: State) => (has(s, 'spareChange') ? 2 : 1);

/** Loses its next attack: the shown one, or the next it would show. */
export function daze(s: State, f: Foe): void {
  // A boss loses its breath instead (when it next comes to one).
  if (!FOES[f.kind].boss && (f.intent.t === 'attack' || f.intent.t === 'pour' || f.intent.t === 'drum')) f.intent = { t: 'none' };
  else f.dazed = true;
  s.log.push({ t: 'text', at: f.pos, text: 'dazed!' });
}

/** A throw lands on the coin at `at`: it jumps on, and hits for double. */
export function coinShot(s: State, at: Hex, bonus: number): void {
  const used = [s.coins.find((c) => hexEquals(c.at, at))!];
  const left = () => s.coins.filter((c) => !used.includes(c));
  while (has(s, 'doubleOrNothing') && left().length) {
    const last = used.at(-1)!;
    used.push(left().sort((a, b) => hexDistance(a.at, last.at) - hexDistance(b.at, last.at))[0]!);
  }
  s.coins = left();
  const from = used.at(-1)!.at;
  const gold = used.reduce((n, c) => n + c.gold, 0);
  let target = nearest(s, from);
  if (!target) return;
  const times = 2 ** used.length;
  const fly = (f: Foe, origin: Hex) => {
    const around = has(s, 'allIn') && used.length >= 3 ? s.foes.filter((o) => o !== f && hexDistance(o.pos, f.pos) <= 2) : [];
    for (const x of [f, ...around]) {
      // The doubled knife; only the one aimed at keeps it.
      const extra = 8 * (times - 1) + gold + bonus;
      if (x === f) stick(s, x, origin, extra, has(s, 'heads') ? true : behind(x, origin));
      else stick(s, x, origin, extra);
      if (has(s, 'tails') && x.hp > 0) daze(s, x);
    }
  };
  s.log.push({ t: 'text', at: from, text: `x${times}` });
  const hit = new Set<number>();
  for (let origin = from; target; ) {
    hit.add(target.id);
    const where: Hex = target.pos;
    fly(target, origin);
    if (target.hp > 0 || !gold) break;
    if (has(s, 'gilded2')) s.gold += gold;
    if (!has(s, 'gilded3')) break;
    origin = where;
    target = nearest(s, where, Infinity, hit);
  }
}
