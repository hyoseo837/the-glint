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
/** How far a side branch sits across its direction's spoke. */
const SIDE = 35;

/** `out` from the middle at an angle, and `side` across it (clockwise is +). */
export function polar(deg: number, out: number, side = 0): Spot {
  const a = (deg * Math.PI) / 180;
  return { x: Math.round(Math.sin(a) * out + Math.cos(a) * side), y: Math.round(-Math.cos(a) * out + Math.sin(a) * side) };
}

/** The `k`th node out along a direction (0 = its first), `side` across. */
const at = (direction: keyof typeof ANGLE, k: number, side = 0) => polar(ANGLE[direction], RING.first + k * RING.step, side);

export const LAYOUT = new Map<string, Spot>([
  // The trunk, straight up from the root at the bottom to its last node in the middle, where every direction starts.
  ...['root', 't-hp', 't-power', 'kick', 't-hp2', 't-mana', 't-power2'].map((id, i): [string, Spot] => [id, { x: 0, y: (6 - i) * TRUNK_STEP }]),
  ['w-hp', at('Warrior', 0)],
  ['w-defense', at('Warrior', 1, -SIDE)],
  ['brace', at('Warrior', 1, SIDE)],
  ['r-power', at('Rogue', 0)],
  ['r-crit', at('Rogue', 1, -SIDE)],
  ['dash', at('Rogue', 1, SIDE)],
  ['dash-cut', at('Rogue', 2, SIDE)],
  ['dash-edge', at('Rogue', 3, 0)],
  ['dash-reach', at('Rogue', 3, 2 * SIDE)],
  ['dash-flow', at('Rogue', 4, SIDE)],
  ['a-power', at('Archer', 0)],
  ['bow', at('Archer', 1)],
  ['pierce', at('Archer', 2, SIDE)],
  ['bow-range', at('Archer', 2, -SIDE)],
  ['bow-aim', at('Archer', 3, -SIDE)],
  ['m-power', at('Mage', 0)],
  ['unleash', at('Mage', 1, -SIDE)],
  ['arcane', at('Mage', 1, -3 * SIDE)],
  ['m-mana', at('Mage', 2, -3 * SIDE)],
  ['m-lifesteal', at('Mage', 1, SIDE)],
  ['reaper', at('Mage', 2, SIDE)],
  ['c-lifesteal', at('Cleric', 0)],
  ['c-hp', at('Cleric', 1)],
  ['e-defense', at('Engineer', 0)],
  ['e-hp', at('Engineer', 1)],
]);

/** Where the tree screen opens and the Center button goes: the middle. */
export const HOME: Spot = { x: 0, y: 0 };
