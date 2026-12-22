// What the glint look shows for a character (docs/plans/visual-direction.md): read off the tree picks, never off what
// is brought. No PixiJS here, so it's testable.

import type { Tree } from '../logic/tree.ts';

export interface GlintPart {
  direction: string;
  /** 0, 1 or 2: the axis with the most owned nodes. */
  axis: number;
  /** 1 seed, 2 form, 3 full, 4 awakened. */
  stage: number;
  /** Nodes owned in the direction: grows the shape a little inside its stage. */
  nodes: number;
  capstone?: string | undefined;
}

export interface GlintSpec {
  main?: GlintPart;
  second?: GlintPart;
}

/** A node's axis: the major closest to the start of its path. Undefined for the nodes before the axes split. */
function axisRoot(tree: Tree, id: string): string | undefined {
  let root: string | undefined;
  for (let n = tree.get(id); n && n.kind !== 'root'; n = tree.get(n.parents?.[0] ?? '')) if (n.kind === 'major' && n.direction) root = n.id;
  return root;
}

function part(tree: Tree, picked: readonly string[], direction: string): GlintPart | undefined {
  const mine = picked.map((id) => tree.get(id)!).filter((n) => n?.direction === direction);
  const majors = mine.filter((n) => n.kind === 'major').length;
  const capstone = mine.find((n) => n.kind === 'capstone')?.id;
  if (!majors && !capstone) return undefined;
  // The axes, in the order the tree lists them.
  const axes = [...new Set([...tree.values()].filter((n) => n.direction === direction).map((n) => axisRoot(tree, n.id)).filter((a) => a))];
  const count = axes.map((a) => mine.filter((n) => axisRoot(tree, n.id) === a).length);
  const axis = capstone ? axes.indexOf(axisRoot(tree, capstone)) : count.indexOf(Math.max(...count));
  return { direction, axis: Math.max(0, axis), stage: capstone ? 4 : Math.min(3, majors), nodes: mine.length, ...(capstone ? { capstone } : {}) };
}

/** The main direction is the one with the most owned nodes (a tie: picked first); the second shows up to stage 2. */
export function glintSpec(tree: Tree, picked: readonly string[]): GlintSpec {
  const directions = [...new Set(picked.map((id) => tree.get(id)?.direction).filter((d): d is string => !!d))];
  const parts = directions.map((d) => part(tree, picked, d)).filter((p) => p !== undefined);
  const [main, second] = parts.sort((a, b) => b.nodes - a.nodes);
  return { ...(main ? { main } : {}), ...(second ? { second: { ...second, stage: Math.min(2, second.stage) } } : {}) };
}

/** The ?dev stepper: the same build shown at another stage (0: the bare blade). */
export function atStage(spec: GlintSpec, stage: number): GlintSpec {
  const main = spec.main ?? { direction: 'Warrior', axis: 0, stage: 1, nodes: 4 };
  if (stage === 0) return {};
  return { ...(spec.second ? { second: spec.second } : {}), main: { ...main, stage } };
}
