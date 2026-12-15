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
  // Warrior, by angle and distance: Hold the Line on the Engineer side, then Lift and Slam, then Ram and Charge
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
      ['w-ram', 347, 225],
      ['w-shatter-rock', 343, 300],
      ['w-boulder-storm', 342, 400],
      ['w-bulldoze', 354, 305],
      ['w-bull-charge', 353, 400],
    ] as const
  ).map(([id, deg, out]): [string, Spot] => [id, polar(deg, out)]),
  // Rogue, by angle and distance from the middle: Shadow Leap on the Warrior side, Flurry and Blood on the Archer side,
  // the middle left for the Smoke axis. Minors sit around their major, with room between for clusters.
  ...(
    [
      ['r-1', 30, 130],
      ['r-2', 30, 208], ['r-3', 19, 175], ['r-4', 41, 175], ['r-5', 23, 252], ['r-6', 37, 252],
      // Shadow Leap.
      ['r-dash', 13, 270], ['r-swift-step', 2, 255], ['r-backstab-flow', 3, 322], ['r-feint', 19, 320], ['r-shadow-wall', 7, 212],
      // 1-A.
      ['r-pierce', 5, 440], ['r-flash-chain', 1, 400], ['r-harvest', 0, 470], ['r-wind-cut', 10, 410], ['r-cutting-arc', 9, 485],
      ['r-sprint', 2, 600], ['r-quick-step', -3, 560], ['r-thrust', -3, 640], ['r-deadly-exit', 7, 575],
      ['r-pact', 1, 710], ['r-endless', 0, 820],
      // 1-B.
      ['r-mirage', 17, 420], ['r-lingering', 15, 500], ['r-quick-reset', 22, 385], ['r-keen', 24, 450], ['r-taunt', 21, 505],
      ['r-decoy', 12, 620], ['r-swap', 8, 660], ['r-decoy-burst', 16, 670], ['r-double', 7, 730], ['r-counter', 11, 780],
      ['r-pickpocket', 23, 620], ['r-fingers', 19, 590], ['r-fence', 28, 590], ['r-heavy-loot', 27, 665], ['r-long-arm', 19, 705], ['r-thief', 23, 770],
      // Flurry.
      ['r-flurry', 47, 270], ['r-cuts', 57, 245], ['r-gap', 58, 310], ['r-rhythm', 41, 315],
      // 3-A.
      ['r-serrated', 41, 420], ['r-bleed-edge', 35, 385], ['r-overbleed', 34, 450], ['r-trail', 41, 478], ['r-clot', 46, 362],
      ['r-flow', 39, 560], ['r-release', 34, 525], ['r-adrenaline', 33, 590], ['r-execution', 44, 525], ['r-battle-rhythm', 44, 605], ['r-gale', 34, 660],
      ['r-seal', 40, 680], ['r-storm', 40, 790],
      // 3-B.
      ['r-selfharm', 56, 385], ['r-vital', 55, 480], ['r-sublimation', 50, 455], ['r-resonance', 50, 515], ['r-do-or-die', 61, 440], ['r-blood-guard', 61, 510],
      ['r-pressure', 51, 610], ['r-meridian', 46, 665], ['r-backflow', 56, 640], ['r-chain-wound', 47, 725], ['r-stiffen', 55, 710], ['r-burst', 51, 790],
      ['r-knife', 63, 600], ['r-poisoned', 68, 560], ['r-retrieve', 68, 630], ['r-extra-knife', 60, 678], ['r-vital-knife', 68, 695], ['r-needle', 62, 740],
    ] as const
  ).map(([id, deg, out]): [string, Spot] => [id, polar(deg, out)]),
]);

/** Each direction's name, just out from the middle, so the empty ones still read as slices. */
// A direction with nodes there has its name closer in, beside the link.
export const TITLES = (Object.keys(ANGLE) as (keyof typeof ANGLE)[]).map((text) => ({ text, ...(text === 'Rogue' || text === 'Warrior' ? polar(ANGLE[text], 90, -40) : polar(ANGLE[text], TITLE_OUT)) }));

/** Where the tree screen opens and the Center button goes: between the trunk and the Rogue capstones. */
export const HOME: Spot = { x: 0, y: -140 };
