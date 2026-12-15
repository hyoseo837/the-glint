// The first fight's prompts, one at a time. Each waits until the player has done the thing, whenever that is.
// Prompts about a skill show only if the hero has it. The first fight lends Kick, so it's taught before it's bought.

import type { TickEvent } from '../logic/battle.ts';
import type { Choice } from '../logic/turn.ts';

interface Lesson {
  id: string;
  text: string;
  /** Only for a hero with this skill. */
  needs?: string;
  done: (choice: Choice, events: TickEvent[]) => boolean;
}

const LESSONS: Lesson[] = [
  { id: 'step', text: 'Tap a blue tile to step. One tap is one turn: you act, then they do.', done: (c) => c.action.effect?.type === 'move' || c.action.effect?.type === 'dash' },
  { id: 'attack', text: "Get next to an enemy and tap it to punch. The red badge over its head is the damage it's about to do. Hover it to see where.", done: (c) => c.action.effect?.type === 'line' },
  {
    id: 'kill',
    text: 'Hover a tile before you tap: white on an HP bar is what it would take off. Taking a hit to land a punch is often worth it. Finish one off!',
    done: (c, events) => events.some((e) => (e.type === 'hit' || e.type === 'strike') && e.unitId === c.unitId && e.hits.some((h) => h.killed)),
  },
  {
    id: 'kick',
    needs: 'kick',
    text: 'Press Kick (on the left, or its number), then tap an enemy next to you: it flies back 2 tiles. Into a rock or the edge it takes 20 more and is dazed; into another enemy, both take 20; into a keg, boom! Keep clear of kegs: their blast hurts you too.',
    done: (c) => c.action.id === 'kick',
  },
  { id: 'win', text: 'Take them all down to win the fight!', done: () => false },
];

/** The ids of lessons done after this turn. */
export function learn(done: string[], choice: Choice, events: TickEvent[]): string[] {
  return LESSONS.filter((l) => done.includes(l.id) || l.done(choice, events)).map((l) => l.id);
}

/** The next prompt for a hero with these skills (by id). */
export function currentLesson(done: string[], skills: string[]): string | undefined {
  return LESSONS.find((l) => !done.includes(l.id) && (!l.needs || skills.includes(l.needs)))?.text;
}
