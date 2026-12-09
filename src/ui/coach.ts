// The first fight's prompts, one at a time. Each waits until the player has done the thing, whenever that is.
// Prompts about a skill show only if the hero has it: an empty tree has just Step and Punch.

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
  { id: 'step', text: 'Tap a blue tile to step. One tap is one turn: you act, then they do.', done: (c) => c.action.id === 'step' || c.action.id === 'dash' },
  { id: 'attack', text: "Get next to an enemy and tap it to punch. The red badge over its head is the damage it's about to do. Hover it to see where.", done: (c) => c.action.effect?.type === 'line' },
  {
    id: 'kill',
    text: 'Hover a tile before you tap: white on an HP bar is what it would take off. Taking a hit to land a punch is often worth it. Finish one off!',
    done: (c, events) => events.some((e) => (e.type === 'hit' || e.type === 'strike') && e.unitId === c.unitId && e.hits.some((h) => h.killed)),
  },
  { id: 'dash', needs: 'dash', text: 'Punching and getting hit fill your gold Momentum. Spend 2: tap a green tile to dash through enemies.', done: (c) => c.action.id === 'dash' },
  { id: 'kick', needs: 'kick', text: "Press Kick and pick a direction. Into a rock or the edge, they're dazed. Into a keg: boom!", done: (c) => c.action.id === 'kick' },
  { id: 'unleash', needs: 'unleash', text: 'When Momentum is full, Unleash hits everything near you.', done: (c) => c.action.id === 'unleash' },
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
