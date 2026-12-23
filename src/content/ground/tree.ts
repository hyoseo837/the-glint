// The shape of a bough (docs/plans/redesign/02-tree.md): its own nodes, two halves, four capstone lines.
// Texts are the design files', word for word.

export type NodeKind = 'skill' | 'small' | 'passive' | 'build';

export interface TreeNodeData {
  id: string;
  name: string;
  kind: NodeKind;
  text: string;
}

/** A node, or a fork: one of two. */
export type Step = TreeNodeData | [TreeNodeData, TreeNodeData];

export interface LineData {
  id: string;
  name: string;
  /** skill I, build I, a small one, skill II, a fork, build II, a small one, skill III, build III. */
  steps: Step[];
}

export interface BoughData {
  id: string;
  name: string;
  /** stage 1, a fork, stage 2, a small one, a passive, a fork, a small one, stage 3, two small ones. */
  steps: Step[];
  /** The first leaves right after stage 3, the second after the last two small nodes. */
  halves: { name: string; steps: Step[]; lines: LineData[] }[];
}

export const node = (kind: NodeKind) => (id: string, name: string, text: string): TreeNodeData => ({ id, name, kind, text });
export const skill = node('skill');
export const small = node('small');
export const passive = node('passive');
export const build = node('build');
