// The Dokkaebi King's bets: decided at the end of your turns, once taken.

import { hexDistance } from '../hex.ts';
import { type State, hurtFoe } from './state.ts';

export const BET_TEXT = {
  still: 'I bet you can’t stand still for two turns.',
  twice: 'I bet you can’t hit me twice next turn.',
  close: 'I bet you won’t get closer than three tiles.',
  unhit: 'I bet you’ll be hit before I count to two.',
};

/** At the end of your turn (`hit`: the enemies' answer has landed on you). */
export function settleBet(s: State, hit: boolean): void {
  const bet = s.bet;
  const king = s.foes.find((f) => f.kind === 'king');
  if (!bet || !king) return void (s.bet = null);
  if (!bet.taken) {
    if (--bet.left <= 0) s.bet = null;
    return;
  }
  bet.left--;
  const won =
    bet.kind === 'still' ? (s.now.walked ? false : bet.left <= 0 ? true : null)
    : bet.kind === 'twice' ? bet.hits >= 2
    : bet.kind === 'close' ? hexDistance(s.hero.pos, king.pos) < 3
    : hit ? false : bet.left <= 0 ? true : null;
  bet.hits = 0;
  if (won === null) return;
  s.bet = null;
  // At half HP he bets double.
  const stake = king.hp <= king.maxHp / 2 ? 45 : 30;
  s.log.push({ t: 'text', at: king.pos, text: won ? 'you win the bet' : 'he wins the bet' });
  if (won) hurtFoe(s, king, stake);
  else king.hp = Math.min(king.maxHp, king.hp + stake);
}
