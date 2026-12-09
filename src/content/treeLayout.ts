// Where each tree node is drawn, in tree units (about one node apart = 90). Layout only: the rules never read it,
// so the tree's shape can change without touching them. Placeholder shape: a trunk going up, then six spokes.

export interface Spot {
  x: number;
  y: number;
}

const TRUNK_STEP = 90;
/** Where the trunk ends and the directions begin. */
const HUB: Spot = { x: 0, y: -4 * TRUNK_STEP };
/** Each direction's angle from straight up, clockwise, in degrees. */
const SPOKE = { Engineer: -120, Warrior: -72, Rogue: -24, Archer: 24, Mage: 72, Cleric: 120 };

/** `out` from the hub along a direction's spoke, and `side` across it (clockwise is +). */
function spoke(direction: keyof typeof SPOKE, out: number, side = 0): Spot {
  const a = (SPOKE[direction] * Math.PI) / 180;
  const [dx, dy] = [Math.sin(a), -Math.cos(a)];
  return { x: Math.round(HUB.x + dx * out - dy * side), y: Math.round(HUB.y + dy * out + dx * side) };
}

export const LAYOUT = new Map<string, Spot>([
  ['root', { x: 0, y: 0 }],
  ['kick', { x: 0, y: -TRUNK_STEP }],
  ['dash', { x: 0, y: -2 * TRUNK_STEP }],
  ['brace', { x: 0, y: -3 * TRUNK_STEP }],
  ['unleash', HUB],
  ['w-hp', spoke('Warrior', 130)],
  ['w-defense', spoke('Warrior', 220)],
  ['dash-cut', spoke('Rogue', 130)],
  ['dash-edge', spoke('Rogue', 220, -45)],
  ['dash-reach', spoke('Rogue', 220, 45)],
  ['dash-flow', spoke('Rogue', 310)],
  ['a-power', spoke('Archer', 130)],
  ['bow', spoke('Archer', 220)],
  ['pierce', spoke('Archer', 310)],
  ['m-power', spoke('Mage', 130)],
  ['m-lifesteal', spoke('Mage', 220)],
  ['reaper', spoke('Mage', 310)],
  ['c-lifesteal', spoke('Cleric', 130)],
  ['e-defense', spoke('Engineer', 130)],
]);

/** Where the tree screen opens and the Center button goes: the trunk, with the first nodes of each direction. */
export const HOME: Spot = { x: 0, y: -2.5 * TRUNK_STEP };
