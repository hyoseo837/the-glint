// Where each tree node is drawn, in tree units (about one node apart = 60). Layout only: the rules never read it,
// so the tree's shape can change without touching them. Placeholder shape (D-105, D-111): the trunk is a short straight
// line coming up from the bottom to the centre; the six directions spread out from there around a ring, neighbours
// closer on screen. No spoke points straight down, so the trunk runs up the gap between Mage and Cleric.

export interface Spot {
  x: number;
  y: number;
}

/** Each direction's angle from straight up, clockwise, in degrees, seen from the middle. */
export const ANGLE = { Warrior: 330, Rogue: 30, Archer: 90, Mage: 150, Cleric: 210, Engineer: 270 };
/** How far out each direction's first node sits, and the step between nodes after it. */
export const RING = { first: 130, step: 60 };
/** The step between trunk nodes, up the line from the root to the centre. */
const TRUNK_STEP = 45;
/** How far out a direction's name sits. */
const TITLE_OUT = 85;

/** `out` from the middle at an angle, and `side` across it (clockwise is +). */
export function polar(deg: number, out: number, side = 0): Spot {
  const a = (deg * Math.PI) / 180;
  return { x: Math.round(Math.sin(a) * out + Math.cos(a) * side), y: Math.round(-Math.cos(a) * out + Math.sin(a) * side) };
}

export const LAYOUT = new Map<string, Spot>([
  // The trunk: a short straight line up from the root to Training in the middle, where every direction starts.
  ['root', { x: 0, y: 2 * TRUNK_STEP }],
  ['t-1', { x: 0, y: TRUNK_STEP }],
  ['t-4', { x: 0, y: 0 }],
  // Kick and Catch Your Breath branch off its side.
  ['t-kick', { x: -60, y: TRUNK_STEP + 10 }],
  ['t-3', { x: -115, y: TRUNK_STEP + 25 }],
]);

/** Each direction's name, just out from the middle, so the empty ones still read as slices. */
export const TITLES = (Object.keys(ANGLE) as (keyof typeof ANGLE)[]).map((text) => ({ text, ...polar(ANGLE[text], TITLE_OUT) }));

/** Where the tree screen opens and the Center button goes: the middle. */
export const HOME: Spot = { x: 0, y: 0 };
