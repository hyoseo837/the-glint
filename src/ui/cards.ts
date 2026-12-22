// Short explanations: what the info card says about enemies, kegs and buttons.

import { BUILDS, type Build, ENEMY_TEXT, type Kind, foeFits, powerText, titleCase } from '../content/brawl.ts';
import type { FoeRule } from '../logic/run.ts';
import { type Obstacle, type Unit, isVulnerable, ticksToStrike } from '../logic/battle.ts';
import type { TreeNode } from '../logic/tree.ts';
import { type Keyword, splitKeywords } from '../content/keywords.ts';
import { modifierText } from './menu.ts';

export interface Card {
  title: string;
  lines: string[];
}

export const BUTTON_CARDS: Record<string, Card> = {
  kick: { title: 'Kick', lines: ['Push one enemy next to you back 2 tiles, for 10.', 'Into a rock or the edge: 20 more, and dazed. Into another enemy: both take 20. Into a keg: boom!', 'Kick a keg: it slides 2 tiles and explodes where it hits something.'] },
  'grip stance': { title: 'Grip Stance', lines: ['Swift. Until the turn ends: take less damage, gain a little Block, and nothing pushes you.', 'Ready every third turn.'] },
  throw: { title: 'Throw', lines: ['Spend 2 Momentum (free on a grabbed enemy): tap an enemy next to you, then where to throw it, within 3 tiles.', 'Onto a unit: both take 40, and are Staggered and Vulnerable.', 'Ready every third turn.'] },
  'end-turn': { title: 'End Turn', lines: ['Do nothing this turn: the enemies still act.'] },
};

/** An enemy's or a keg's card; `foes`: the depth rules of the room, so an enemy's card names the ones that touch it. */
export function cardFor(thing: Unit | Obstacle, foes: FoeRule[] = []): Card {
  if (!('id' in thing) && thing.breakable) return { title: 'Cracked rock', lines: ['A rock that breaks when you push an enemy into it.'] };
  if (!('id' in thing)) return { title: 'Keg', lines: ['Anything that hits it sets it off, arrows and enemies too: 30 to everyone around it, you included. Rocks are the cover.', 'Kick it to slide it 2 tiles: it explodes where it hits something, or stops if nothing is in the way.'] };
  const ticks = ticksToStrike(thing);
  const has = (id: string) => thing.statuses.some((s) => s.id === id);
  const kind = thing.kind as Kind;
  const rage = thing.statuses.find((s) => s.id === 'rage')?.potency;
  return {
    title: `${kind[0]!.toUpperCase()}${kind.slice(1)} · ${thing.hp}/${thing.stats.maxHp} HP`,
    lines: [
      ENEMY_TEXT[kind],
      ...foes.filter((r) => foeFits(r, thing)).map((r) => r.text),
      ...(thing.shield ? [`Shields: ${thing.shield} left, each blocking one whole hit.`] : []),
      ...(thing.block ? [`Block: ${thing.block}. It soaks that much damage before its HP, and lasts through your next tap.`] : []),
      ...(thing.skills.some((a) => a.combo) ? [`Next in its combo: ${thing.skills.find((a) => a.combo?.[0] === (thing.combo ?? 0))?.id ?? ''}. The gold dot.`] : []),
      ...(rage ? [kind === 'glutton' ? `Grown: its bite deals ${rage / 10} more now, and it keeps growing.` : `Grown: hits ${rage}% harder now.`] : []),
      ...(has('dazed') ? ["Dazed: can't act."] : []),
      ...(has('floored') ? ['Floored: your next melee hit on it makes it Vulnerable, with 50% more Crit Damage.'] : []),
      ...(has('rooted') ? ["Rooted: it can't Step. Pushes still move it."] : []),
      ...(has('pushed') ? ['Recently pushed: until your next turn ends.'] : []),
      ...(has('weakened') ? [`Weakened: its next attack deals ${thing.statuses.find((s) => s.id === 'weakened')!.potency}% less.`] : []),
      ...(has('steadied') ? ["Steady: just got over Dazed, so it can't be Dazed this turn (only made Vulnerable). White chevrons."] : []),
      ...(has('brittle') ? ['Brittle: it gains half Block.'] : []),
      ...(has('bleed') ? [`Bleed ${thing.statuses.find((s) => s.id === 'bleed')!.potency}: it takes damage for each at the end of the enemy turn. The red drop.`] : []),
      ...(has('burn') ? [`Burning: hurt at the end of the enemy turn, past Defense and Block, for ${thing.statuses.find((s) => s.id === 'burn')!.potency} more turns.`] : []),
      ...(has('frozen') ? ['Frozen: it can’t act.'] : []),
      ...(has('poison') ? [`Poison ${thing.statuses.find((s) => s.id === 'poison')!.potency}: that much damage at the end of the enemy turn. It only wears off outside smoke.`] : []),
      ...(has('impaled') ? [`Impaled ${thing.statuses.find((s) => s.id === 'impaled')!.potency}: your hits on it deal 8% more for each.`] : []),
      ...(thing.turned?.on ? ['Turned by Whisper: it attacks its own side this turn.'] : []),
      ...(has('chilled') ? ["Chilled: it can't Step on its next turn. Blue ring."] : []),
      ...(has('sealed') ? ['Sealed: it gains no Block.'] : []),
      ...(has('afterimage') ? ['Marked by Shadow Leap: passing it again this turn makes it Vulnerable. Violet ring.'] : []),
      ...(isVulnerable(thing) ? ['Vulnerable: your next hit crits. Gold ring.'] : []),
      ...(has('marked') ? ['Marked: the next thing that hurts it makes it explode.'] : []),
      ...(ticks === 0 ? ['Hits the red tiles this turn, for the number on them.'] : ticks === 1 ? ['Hits the orange tiles next turn, for the number on them.'] : []),
    ],
  };
}

/** A tree node's name: its build's, or its stat changes. */
export function nodeName(n: TreeNode): string {
  if (n.kind === 'root') return 'Start';
  const build = BUILDS.find((b) => b.id === n.build);
  return n.name ?? build?.name ?? (n.modifiers ?? []).map(modifierText).join(', ');
}

/** What a tree node does. `picked`: the builds the character already has, so a weapon says what it replaces. */
/** A node's card; `progress`: the character's steps toward its mastery, if it's major (D-125). */
export function nodeCard(n: TreeNode, picked: string[], progress?: number): Card {
  const build = BUILDS.find((b) => b.id === n.build);
  const size = n.kind === 'root' ? 'Where every character starts' : `${titleCase(n.kind)} node · ${n.direction ?? 'trunk'}`;
  return {
    title: nodeName(n),
    lines: [
      size,
      ...(n.kind === 'root' ? ['Step and Punch.'] : []),
      // A nameless stat node's title already says it.
      ...(build || n.name ? (n.modifiers ?? []).map(modifierText) : []),
      ...(build ? [powerText(build, BUILDS.filter((b) => picked.includes(b.id)))] : []),
      ...(build?.mastery && progress !== undefined ? [masteryLine(build.mastery, progress)] : []),
    ],
  };
}

/** The mastery line: the condition, the progress, what it gives (D-125). */
function masteryLine(m: NonNullable<Build['mastery']>, progress: number): string {
  return progress >= m.goal ? `Mastered: ${m.gives}.` : `Mastery: ${progress}/${m.goal} ${m.counts}, in runs. Then ${m.gives}.`;
}

/** Everything a node's card says, where its keywords are found. */
export function nodeText(n: TreeNode): string {
  const card = nodeCard(n, []);
  return [card.title, ...card.lines].join('\n');
}

/**
 * A text with its keyword terms highlighted. With `on`, hovering a term (mouse) or tapping it (touch) reports it,
 * so the tree can light up every node that has it.
 */
export function keywordText(text: string, on?: { enter: (k: Keyword) => void; leave: () => void; tap: (k: Keyword) => void }): Node[] {
  return splitKeywords(text).map(({ text: part, keyword }) => {
    if (!keyword) return document.createTextNode(part);
    const span = Object.assign(document.createElement('span'), { className: 'keyword', textContent: part });
    if (on) {
      span.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && on.enter(keyword));
      span.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && on.leave());
      span.addEventListener('click', (e) => (e as PointerEvent).pointerType !== 'mouse' && on.tap(keyword));
    }
    return span;
  });
}
