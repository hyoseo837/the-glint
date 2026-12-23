// The characters the ground can be tested with, and the skill texts, as written in docs/plans/redesign/03-boughs/.

export interface Preset {
  name: string;
  nodes: string[];
  strength: number;
}

export const PRESETS: Preset[] = [
  { name: 'New hero', nodes: ['shove'], strength: 0.7 },
  { name: 'Grown hero', nodes: ['breakShot', 'cueBall', 'billiards2'], strength: 1 },
];

/** A skill's text by slot: each node the hero has adds its line. */
export const SKILL_TEXT: Record<string, Record<string, string>> = {
  bough: {
    shove: 'Push the enemy in front of you 3 tiles. Crashing into something or someone hurts both: 10.',
    breakShot: 'Push all three 7 tiles. They bounce off walls and rocks and roll on.',
  },
  line: {
    followThrough: 'Rush to an enemy you pushed this turn or last that is 2 or more tiles away. Push it 2 and take its tile.',
    cueBall: 'Rush to an enemy you pushed this turn or last that is 2 or more tiles away. Push it 4, in the direction you choose, and take its tile.',
    billiards2: 'An enemy that is crashed into flies on with all the distance that was left.',
  },
};
