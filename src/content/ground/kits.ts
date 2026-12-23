// What a test character has: everything on the way to the stage picked, with a choice at each fork.

import { PUSH } from './push.ts';
import { THROW } from './throw.ts';
import { type BoughData, type Step, type TreeNodeData, passive, skill } from './tree.ts';

export const BOUGHS: BoughData[] = [PUSH, THROW];

export type Stage = 1 | 2 | 3;

export interface Spec {
  bough: string;
  /** A capstone line's id; null: only the bough. */
  line: string | null;
  stage: Stage;
  /** Nodes chosen instead of a fork's first option. */
  swapped: string[];
  /** The other bough, taken as a second one. */
  second?: { bough: string; stage: Stage } | null;
}

export interface Preset {
  name: string;
  nodes: string[];
  /** What it has at the Fast tempo. */
  fast: string[];
  strength: number;
}

export const PRESETS: Preset[] = [
  { name: 'New hero', nodes: ['shove'], fast: ['fastRam'], strength: 0.7 },
  { name: 'Grown hero', nodes: ['breakShot', 'cueBall', 'billiards2'], fast: ['fastBreakShot', 'fastFollow', 'billiards2', 'fastChain'], strength: 1 },
];

/** Steps up to and including the nth node of a kind. */
function upTo(steps: Step[], kind: 'skill' | 'build', n: number): Step[] {
  let seen = 0;
  const end = steps.findIndex((s) => !Array.isArray(s) && s.kind === kind && ++seen === n);
  return steps.slice(0, end + 1);
}

/** Every step on the way to the spec's stage, the second bough's included. */
export function stepsOf(spec: Spec): Step[] {
  const second = spec.second && spec.second.bough !== spec.bough ? upTo(BOUGHS.find((b) => b.id === spec.second!.bough)!.steps, 'skill', spec.second.stage) : [];
  return [...ownSteps(spec), ...second];
}

function ownSteps(spec: Spec): Step[] {
  const bough = BOUGHS.find((b) => b.id === spec.bough)!;
  if (!spec.line) return upTo(bough.steps, 'skill', spec.stage);
  const half = bough.halves.findIndex((h) => h.lines.some((l) => l.id === spec.line));
  const line = bough.halves[half]!.lines.find((l) => l.id === spec.line)!;
  const trunk = half === 0 ? upTo(bough.steps, 'skill', 3) : bough.steps;
  return [...trunk, ...bough.halves[half]!.steps, ...upTo(line.steps, 'build', spec.stage)];
}

/** The knot between Push and Throw (04-knots.md): it shows once both skills reach their second stage. */
export const KNOT = skill('looseBlades', 'Loose Blades', 'When an enemy with a knife crashes, the knife jumps to the nearest other enemy.');
export const knotted = (spec: Spec) => !!spec.second && spec.second.bough !== spec.bough && spec.second.stage >= 2 && (spec.line !== null || spec.stage >= 2);

export const chosen = (spec: Spec, step: Step): TreeNodeData => (!Array.isArray(step) ? step : (step.find((n) => spec.swapped.includes(n.id)) ?? step[0]));

export const nodesFor = (spec: Spec): string[] => [...stepsOf(spec).map((s) => chosen(spec, s).id), ...(knotted(spec) ? [KNOT.id] : [])];

/** The forks on the way, each as its two nodes. */
export const forksOf = (spec: Spec) => stepsOf(spec).filter((s): s is [TreeNodeData, TreeNodeData] => Array.isArray(s));

/** The Fast tempo's own versions, for the two presets only. */
const FAST_NODES: TreeNodeData[] = [
  skill('fastRam', 'Ram', '2 Momentum. Rush in a straight line to an enemy up to 2 tiles away, push it 2 tiles, and take the tile it stood on. 6 damage. A crash hurts both: 10.'),
  skill('fastBreakShot', 'Break Shot', '2 Momentum. Rush in a straight line to an enemy up to 3 tiles away and push it and the enemies on both sides of it 4 tiles, bouncing off rocks and the edge. 6 damage each. You take the tile the one you ran at stood on.'),
  skill('fastFollow', 'Follow Through', 'Free, Swift, once a turn. Rush to an enemy you pushed this turn or last that is 2 or more tiles away. Push it 3 and take its tile.'),
  passive('fastChain', 'Chain', 'An action that kills an enemy doesn’t end your turn.'),
];

const ALL: TreeNodeData[] = [KNOT, ...FAST_NODES, ...BOUGHS.flatMap((b) => [...b.steps, ...b.halves.flatMap((h) => [...h.steps, ...h.lines.flatMap((l) => l.steps)])]).flat()];
export const nodeData = (id: string) => ALL.find((n) => n.id === id)!;
