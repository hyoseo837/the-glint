// What a test character has: everything on the way to the stage picked, with a choice at each fork.

import { PUSH } from './push.ts';
import { THROW } from './throw.ts';
import type { BoughData, Step, TreeNodeData } from './tree.ts';

export const BOUGHS: BoughData[] = [PUSH, THROW];

export type Stage = 1 | 2 | 3;

export interface Spec {
  bough: string;
  /** A capstone line's id; null: only the bough. */
  line: string | null;
  stage: Stage;
  /** Nodes chosen instead of a fork's first option. */
  swapped: string[];
}

export interface Preset {
  name: string;
  nodes: string[];
  strength: number;
}

export const PRESETS: Preset[] = [
  { name: 'New hero', nodes: ['shove'], strength: 0.7 },
  { name: 'Grown hero', nodes: ['breakShot', 'cueBall', 'billiards2'], strength: 1 },
];

/** Steps up to and including the nth node of a kind. */
function upTo(steps: Step[], kind: 'skill' | 'build', n: number): Step[] {
  let seen = 0;
  const end = steps.findIndex((s) => !Array.isArray(s) && s.kind === kind && ++seen === n);
  return steps.slice(0, end + 1);
}

/** Every step on the way to the spec's stage. */
export function stepsOf(spec: Spec): Step[] {
  const bough = BOUGHS.find((b) => b.id === spec.bough)!;
  if (!spec.line) return upTo(bough.steps, 'skill', spec.stage);
  const half = bough.halves.findIndex((h) => h.lines.some((l) => l.id === spec.line));
  const line = bough.halves[half]!.lines.find((l) => l.id === spec.line)!;
  const trunk = half === 0 ? upTo(bough.steps, 'skill', 3) : bough.steps;
  return [...trunk, ...bough.halves[half]!.steps, ...upTo(line.steps, 'build', spec.stage)];
}

export const chosen = (spec: Spec, step: Step): TreeNodeData => (!Array.isArray(step) ? step : (step.find((n) => spec.swapped.includes(n.id)) ?? step[0]));

export const nodesFor = (spec: Spec): string[] => stepsOf(spec).map((s) => chosen(spec, s).id);

/** The forks on the way, each as its two nodes. */
export const forksOf = (spec: Spec) => stepsOf(spec).filter((s): s is [TreeNodeData, TreeNodeData] => Array.isArray(s));

const ALL: TreeNodeData[] = BOUGHS.flatMap((b) => [...b.steps, ...b.halves.flatMap((h) => [...h.steps, ...h.lines.flatMap((l) => l.steps)])]).flat();
export const nodeData = (id: string) => ALL.find((n) => n.id === id)!;
