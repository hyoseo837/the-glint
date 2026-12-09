// Short explanations: what the info card says about enemies, kegs and buttons.

import { ENEMY_TEXT, type Kind } from '../content/brawl.ts';
import { type Obstacle, type Unit, ticksToStrike } from '../logic/battle.ts';

export interface Card {
  title: string;
  lines: string[];
}

export const BUTTON_CARDS: Record<string, Card> = {
  kick: { title: 'Kick', lines: ['Knock the three tiles in front of you back 2.', 'Into a rock or the edge: dazed. Into a keg: boom!'] },
  unleash: { title: 'Unleash', lines: ['Spend all 6 Momentum: 30 to every enemy within 2 tiles.', 'White on their HP bars: what it would take off.'] },
  brace: { title: 'Brace', lines: ['Take half damage this turn.'] },
};

export function cardFor(thing: Unit | Obstacle): Card {
  if (!('id' in thing)) return { title: 'Keg', lines: ['Hit it, or kick someone into it: 30 to every enemy around. It never hurts you.'] };
  const ticks = ticksToStrike(thing);
  const has = (id: string) => thing.statuses.some((s) => s.id === id);
  const kind = thing.kind as Kind;
  return {
    title: `${kind[0]!.toUpperCase()}${kind.slice(1)} · ${thing.hp}/${thing.stats.maxHp} HP`,
    lines: [
      ENEMY_TEXT[kind],
      ...(has('dazed') ? ["Dazed: can't act. Your hits deal half again as much."] : []),
      ...(has('marked') ? ['Marked: the next thing that hurts it makes it explode.'] : []),
      ...(ticks === 0 ? ['Hits the red tiles this turn, for the number on them.'] : ticks === 1 ? ['Hits the orange tiles next turn, for the number on them.'] : []),
    ],
  };
}
