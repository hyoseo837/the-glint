// Where each tree node is drawn, in tree units (about one node apart = 90). Layout only: the rules never read it,
// so the tree's shape can change without touching them. Placeholder shape (D-103): the six directions around a ring,
// centred on the trunk's last node, Warrior straight up and the rest clockwise; each border zone sits between its two
// neighbours. The trunk runs in to the centre through the gap between Mage and Cleric.

export interface Spot {
  x: number;
  y: number;
}

/** Each direction's angle from straight up, clockwise, in degrees; a border sits halfway between its two. */
export const ANGLE = { Warrior: 0, Rogue: 60, Archer: 120, Mage: 180, Cleric: 240, Engineer: 300 };
const TRUNK_ANGLE = 210;
const TRUNK_STEP = 65;

/** `out` from the centre at an angle, and `side` across it (clockwise is +). */
export function polar(deg: number, out: number, side = 0): Spot {
  const a = (deg * Math.PI) / 180;
  return { x: Math.round(Math.sin(a) * out + Math.cos(a) * side), y: Math.round(-Math.cos(a) * out + Math.sin(a) * side) };
}

const ROGUE_ARCHER = 90;
const ENGINEER_WARRIOR = 330;

export const LAYOUT = new Map<string, Spot>([
  // The trunk, from the root in to the centre.
  ...['root', 't-hp', 't-power', 'kick', 't-hp2', 't-power2'].map((id, i): [string, Spot] => [id, polar(TRUNK_ANGLE, (5 - i) * TRUNK_STEP)]),
  ['w-hp', polar(ANGLE.Warrior, 150)],
  ['w-defense', polar(ANGLE.Warrior, 240)],
  ['r-power', polar(ANGLE.Rogue, 150)],
  ['r-crit', polar(ANGLE.Rogue, 240)],
  ['a-power', polar(ANGLE.Archer, 150)],
  ['bow', polar(ANGLE.Archer, 240)],
  ['pierce', polar(ANGLE.Archer, 330)],
  ['m-power', polar(ANGLE.Mage, 150)],
  ['m-lifesteal', polar(ANGLE.Mage, 240)],
  ['reaper', polar(ANGLE.Mage, 330)],
  ['c-lifesteal', polar(ANGLE.Cleric, 150)],
  ['c-hp', polar(ANGLE.Cleric, 240)],
  ['e-defense', polar(ANGLE.Engineer, 150)],
  ['e-hp', polar(ANGLE.Engineer, 240)],
  // Border zones.
  ['dash', polar(ROGUE_ARCHER, 250)],
  ['unleash', polar(ROGUE_ARCHER, 340, -70)],
  ['dash-cut', polar(ROGUE_ARCHER, 340, 40)],
  ['dash-edge', polar(ROGUE_ARCHER, 430, 0)],
  ['dash-reach', polar(ROGUE_ARCHER, 430, 80)],
  ['dash-flow', polar(ROGUE_ARCHER, 520, 40)],
  ['brace', polar(ENGINEER_WARRIOR, 250)],
  ['wr-crit', polar(30, 250)],
  ['am-power', polar(150, 250)],
  ['mc-lifesteal', polar(TRUNK_ANGLE, 400)],
  ['ce-defense', polar(270, 250)],
]);

/** Where the tree screen opens and the Center button goes: the ring's centre, trunk included. */
export const HOME: Spot = { x: 0, y: 60 };
