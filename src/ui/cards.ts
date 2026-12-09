// Short explanations: what the info card says about enemies, kegs and buttons.

import { BUILDS, ENEMY_TEXT, type Kind, powerText } from '../content/brawl.ts';
import { type Obstacle, type Unit, ticksToStrike } from '../logic/battle.ts';
import type { TreeNode } from '../logic/tree.ts';
import { modifierText } from './menu.ts';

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

/** A tree node's name: its build's, or its stat changes. */
export function nodeName(n: TreeNode): string {
  if (n.kind === 'root') return 'Start';
  const build = BUILDS.find((b) => b.id === n.build);
  return build?.name ?? (n.modifiers ?? []).map(modifierText).join(', ');
}

/** What a tree node does. `picked`: the builds the character already has, so a weapon says what it replaces. */
export function nodeCard(n: TreeNode, picked: string[]): Card {
  const build = BUILDS.find((b) => b.id === n.build);
  const size = n.kind === 'root' ? 'Where every character starts' : `${n.kind === 'major' ? 'Big node' : 'Small node'} · ${n.direction ?? 'trunk'}`;
  return {
    title: nodeName(n),
    lines: [
      size,
      ...(n.kind === 'root' ? ['Step and Punch.'] : []),
      // A stat node's name already says it.
      ...(build ? (n.modifiers ?? []).map(modifierText) : []),
      ...(build ? [powerText(build, BUILDS.filter((b) => picked.includes(b.id)))] : []),
      ...(build?.placeholder ? ['A placeholder: it will be split into smaller nodes.'] : []),
      ...(n.keywords.length ? [`Keywords: ${n.keywords.join(', ')}`] : []),
    ],
  };
}
