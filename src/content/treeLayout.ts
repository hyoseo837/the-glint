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
/** How far out an empty direction's name sits, clear of the trunk. */
const TITLE_OUT = 145;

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
  // Warrior, by angle and distance: Hold the Line on the Engineer side, then Lift and Slam, then Boulders and Charge
  // next to Rogue. Spaced wider than Rogue, leaving room for clusters between them.
  ...(
    [
      ['w-1', 325, 130],
      ['w-2', 316, 175],
      ['w-stance', 301, 230],
      ['w-iron-skin', 293, 310],
      ['w-breathe', 292, 385],
      ['w-immovable', 291, 460],
      ['w-thorns', 305, 310],
      ['w-counter-trip', 300, 385],
      ['w-reversal', 299, 465],
      ['w-grudge', 309, 390],
      ['w-shockwave-body', 308, 475],
      ['w-slam', 322, 240],
      ['w-heavy-slam', 318, 320],
      ['w-aftershock', 315, 400],
      ['w-earthquake', 315, 500],
      ['w-bone-breaker', 325, 420],
      ['w-execution-slam', 322, 525],
      ['w-plant-feet', 332, 310],
      ['w-last-stand', 333, 385],
      ['w-one-blow', 333, 465],
      ['w-boulder', 347, 225],
      ['w-shatter-rock', 343, 300],
      ['w-boulder-storm', 342, 400],
      ['w-bulldoze', 354, 305],
      ['w-bull-charge', 353, 400],
    ] as const
  ).map(([id, deg, out]): [string, Spot] => [id, polar(deg, out)]),
  // Rogue, by angle and distance from the middle: Shadow Leap on the Warrior side, Flurry and Blood on the Archer side,
  // room between them for the Smoke axis.
  ...(
    [
      ['r-1', 30, 130],
      ['r-2', 33, 175],
      ['r-dash', 15, 200],
      ['r-swift-step', 8, 260],
      ['r-backstab-flow', 7, 322],
      ['r-endless-shadow', 6, 390],
      ['r-afterimage', 20, 265],
      ['r-phantom-counter', 21, 332],
      ['r-flurry', 45, 200],
      ['r-bleed-edge', 40, 262],
      ['r-crit-momentum', 39, 324],
      ['r-blood-storm', 38, 390],
      ['r-chi-strike', 53, 262],
      ['r-rupture', 50, 326],
      ['r-heart-piercer', 49, 394],
      ['r-dart', 60, 312],
      ['r-shadow-needle', 61, 378],
    ] as const
  ).map(([id, deg, out]): [string, Spot] => [id, polar(deg, out)]),
]);

/** Each direction's name, just out from the middle, so the empty ones still read as slices. */
// A direction with nodes there has its name closer in, beside the link.
export const TITLES = (Object.keys(ANGLE) as (keyof typeof ANGLE)[]).map((text) => ({ text, ...(text === 'Rogue' || text === 'Warrior' ? polar(ANGLE[text], 90, -40) : polar(ANGLE[text], TITLE_OUT)) }));

/** Where the tree screen opens and the Center button goes: between the trunk and the Rogue capstones. */
export const HOME: Spot = { x: 0, y: -140 };
