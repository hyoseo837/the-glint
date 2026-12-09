// Where each tree node is drawn, in tree units (about one node apart = 80). Layout only: the rules never read it,
// so the tree's shape can change without touching them. Placeholder shape (D-105, D-110): the trunk is a small curl at
// the centre, the root on the outside winding in to its last node in the middle; the six directions spread out from
// there around a ring, neighbours closer on screen. The trunk's nodes sit between the directions' spokes.

export interface Spot {
  x: number;
  y: number;
}

/** Each direction's angle from straight up, clockwise, in degrees, seen from the middle. */
export const ANGLE = { Warrior: 330, Rogue: 30, Archer: 90, Mage: 150, Cleric: 210, Engineer: 270 };
/** How far out each direction's first node sits, and the step between nodes after it. */
export const RING = { first: 170, step: 80 };
/** The trunk's curl: each node's angle (between two spokes) and distance from the middle, from the root inward. */
const CURL: [deg: number, out: number][] = [
  [180, 100],
  [240, 92],
  [300, 84],
  [0, 76],
  [60, 66],
  [0, 0],
];

/** `out` from the middle at an angle, and `side` across it (clockwise is +). */
export function polar(deg: number, out: number, side = 0): Spot {
  const a = (deg * Math.PI) / 180;
  return { x: Math.round(Math.sin(a) * out + Math.cos(a) * side), y: Math.round(-Math.cos(a) * out + Math.sin(a) * side) };
}

/** The `k`th node out along a direction (0 = its first), `side` across. */
const at = (direction: keyof typeof ANGLE, k: number, side = 0) => polar(ANGLE[direction], RING.first + k * RING.step, side);

export const LAYOUT = new Map<string, Spot>([
  // The trunk winds inward, from the root at the bottom to its last node in the middle, where every direction starts.
  ...['root', 't-hp', 't-power', 'kick', 't-hp2', 't-power2'].map((id, i): [string, Spot] => [id, polar(...CURL[i]!)]),
  ['w-hp', at('Warrior', 0)],
  ['w-defense', at('Warrior', 1, -45)],
  ['brace', at('Warrior', 1, 45)],
  ['r-power', at('Rogue', 0)],
  ['r-crit', at('Rogue', 1, -45)],
  ['dash', at('Rogue', 1, 45)],
  ['dash-cut', at('Rogue', 2, 45)],
  ['dash-edge', at('Rogue', 3, 0)],
  ['dash-reach', at('Rogue', 3, 90)],
  ['dash-flow', at('Rogue', 4, 45)],
  ['a-power', at('Archer', 0)],
  ['bow', at('Archer', 1)],
  ['pierce', at('Archer', 2)],
  ['m-power', at('Mage', 0)],
  ['unleash', at('Mage', 1, -45)],
  ['m-lifesteal', at('Mage', 1, 45)],
  ['reaper', at('Mage', 2, 45)],
  ['c-lifesteal', at('Cleric', 0)],
  ['c-hp', at('Cleric', 1)],
  ['e-defense', at('Engineer', 0)],
  ['e-hp', at('Engineer', 1)],
]);

/** Where the tree screen opens and the Center button goes: the middle. */
export const HOME: Spot = { x: 0, y: 0 };
