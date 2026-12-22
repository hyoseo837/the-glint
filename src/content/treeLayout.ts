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

/** A hub and its minors around it: two beside it, two further out, one straight out. */
function fan(id: string, deg: number, out: number, minors: string[] = []): [string, Spot][] {
  const at = [[-52, 8], [52, 8], [-36, 62], [36, 62], [0, 96]] as const;
  return [[id, polar(deg, out)], ...minors.map((m, i): [string, Spot] => [m, polar(deg, out + at[i]![1], at[i]![0])])];
}

/**
 * A direction's picture (docs/plans/*-tree.png) is a wide fan that opens upward from a point under it. Narrowed to the
 * direction's slice and stretched outward, in the same order: `at` are places on the picture, in pixels.
 */
function drawn(deg: number, at: Record<string, [x: number, y: number]>): [string, Spot][] {
  const FROM = { x: 1055, y: 1500 };
  /** The picture's fan spans this much either side; the slice gives it this much. */
  const SPREAD = { picture: 61, slice: 28 };
  /** How far out the picture's innermost nodes sit, and tree units for each of its pixels outward. */
  const OUT = { from: 560, at: 420, per: 1.9 };
  return Object.entries(at).map(([id, [x, y]]) => {
    const [dx, dy] = [x - FROM.x, FROM.y - y];
    const angle = (Math.atan2(dx, dy) * 180) / Math.PI;
    return [id, polar(deg + (angle * SPREAD.slice) / SPREAD.picture, OUT.at + (Math.hypot(dx, dy) - OUT.from) * OUT.per)];
  });
}

export const LAYOUT = new Map<string, Spot>([
  // The trunk: a short straight line up from the root to Training in the middle, where every direction starts.
  ['root', { x: 0, y: 2 * TRUNK_STEP }],
  ['t-1', { x: 0, y: TRUNK_STEP }],
  ['t-4', { x: 0, y: 0 }],
  // Kick and Catch Your Breath branch off its side.
  ['t-kick', { x: -60, y: TRUNK_STEP + 10 }],
  ['t-3', { x: -115, y: TRUNK_STEP + 25 }],
  // Warrior: thick and short, with few long side branches. Placed on a picture-like plane (see `drawn`), from its
  // picture (docs/plans/warrior-tree.png) and grown unevenly. Ram and Charge up the middle; the other two axes are
  // still placed by angle and distance.
  ...drawn(ANGLE.Warrior, {
    'w-1': [1010, 915], 'w-2': [880, 935], 'w-4': [905, 1008], 'w-5': [1140, 860], 'w-3': [1030, 760], 'w-6': [925, 800],
    'w-charge': [1000, 690], 'w-steel-shoulder': [885, 660], 'w-ram': [845, 575], 'w-accelerated': [755, 540],
    'w-impact-stun': [768, 618], 'w-bank-off': [790, 458], 'w-shatter-rock': [712, 405], 'w-chasing': [778, 338],
    'w-rubble': [882, 345], 'w-disable': [686, 298], 'w-breaker-lines': [706, 228], 'w-breakthrough': [615, 198],
    'w-billiards': [635, 112], 'w-charge-momentum': [1115, 622], 'w-advance': [1212, 668], 'w-bulldoze': [1098, 522],
    'w-unstoppable-stride': [998, 452], 'w-trample': [1036, 372], 'w-impact-armour': [968, 298],
    'w-line-pressure': [1065, 292], 'w-vanguard': [1125, 232], 'w-hard-stop': [958, 214], 'w-crushing-advance': [1012, 152],
    'w-stance': [819, 925], 'w-practised': [731, 997], 'w-steel-muscle': [759, 1047], 'w-provoke': [655, 1004],
    'w-firm-line': [579, 981], 'w-raise-shields': [572, 1039], 'w-unmoving': [520, 1092], 'w-iron-skin': [504, 973],
    'w-stone-body': [428, 991], 'w-heavy-armour': [436, 1050], 'w-iron-jaw': [418, 1106], 'w-bulwark': [353, 989],
    'w-hold-gate': [279, 965], 'w-oath-still': [201, 969], 'w-gatekeeper': [126, 985], 'w-low-centre': [789, 816],
    'w-glare': [856, 786], 'w-thorns': [735, 763], 'w-shock-absorb': [624, 802], 'w-counter-trip': [546, 791],
    'w-ready-guard': [480, 753], 'w-off-balance': [448, 802], 'w-exploit': [396, 830], 'w-read': [418, 705],
    'w-gap-kick': [345, 686], 'w-reversal': [270, 669], 'w-sharp-studs': [715, 670], 'w-grudge': [672, 608],
    'w-boiling-blood': [630, 543], 'w-price-pain': [674, 504], 'w-unyielding': [693, 448], 'w-grudge-blow': [565, 500],
    'w-overwhelming': [505, 453], 'w-oath-reckless': [466, 385], 'w-shockwave-body': [418, 327],
    'w-slam': [1289, 918], 'w-strong-back': [1316, 810], 'w-crushing-impact': [1230, 762], 'w-hip-toss': [1385, 752],
    'w-domino': [1372, 662], 'w-stomp': [1455, 600], 'w-spreading': [1452, 522], 'w-resonance-tremor': [1545, 478],
    'w-roar': [1462, 432], 'w-aftershock': [1560, 402], 'w-collapse': [1655, 388], 'w-earthquake': [1672, 300],
    'w-battle-surge': [1495, 812], 'w-heavy-slam': [1486, 885], 'w-bone-breaker': [1568, 750], 'w-vital-blow': [1636, 690],
    'w-armour-crush': [1600, 625], 'w-bloodlust': [1650, 562], 'w-finisher': [1722, 704], 'w-crushing-blow': [1795, 648],
    'w-execution-slam': [1842, 568], 'w-big-throw': [1380, 999], 'w-repeat-slam': [1345, 1062], 'w-shield': [1462, 992],
    'w-bear-hug': [1548, 966], 'w-tight-grip': [1560, 1045], 'w-lever': [1605, 1078], 'w-clinch': [1640, 942],
    'w-brace-against': [1718, 978], 'w-plant-feet': [1724, 1062], 'w-throw': [1796, 930], 'w-gather': [1852, 988],
    'w-oath-open': [1940, 960], 'w-heavenly': [2012, 1015],
    'w-siege': [976, 76], 'w-kick-follow': [1222, 505], 'w-frenzied': [1240, 412], 'w-raging': [1345, 372],
    'w-endless-drive': [1462, 398], 'w-bloody-charge': [1302, 290], 'w-pile-driver': [1392, 240],
    'w-double-ram': [1338, 178], 'w-oath-charge': [1428, 130], 'w-bull-charge': [1402, 58],
  }),
  // Rogue, by angle and distance from the middle: Shadow Leap on the Warrior side, Flurry and Blood on the Archer side,
  // the middle left for the Smoke axis. Minors sit around their major, with room between for clusters.
  ...(
    [
      ['r-1', 30, 130],
      ['r-3', 20, 190], ['r-2', 15, 160], ['r-4', 39, 200], ['r-powder', 30, 232], ['r-6', 25, 285], ['r-5', 44, 262],
      // Shadows: thin, winding, splitting often.
      ['r-dash', 17, 300],
      ['r-swift-step', 14, 345],
      ['r-feint', 19, 385],
      ['r-snap', 10, 420],
      ['r-flash-chain', 13, 495],
      ['r-cutting-arc', 18, 520],
      ['r-harvest', 17, 585],
      ['r-pierce', 8, 560],
      ['r-wind-cut', 11, 630],
      ['r-sprint', 5, 695],
      ['r-thrust', 8, 775],
      ['r-deadly-exit', 12, 800],
      ['r-pact', 4, 850],
      ['r-endless', 7, 945],
      ['r-shadow-wall', 9, 310],
      ['r-backstab-flow', 2, 285],
      ['r-mirage', 2, 375],
      ['r-lingering', -2, 445],
      ['r-decoy', 1, 525],
      ['r-double', -4, 590],
      ['r-taunt', -6, 560],
      ['r-decoy-burst', -3, 635],
      ['r-swap', -2, 680],
      ['r-quick-reset', -6, 760],
      ['r-counter', 0, 870],
      ['r-keen', 5, 445],
      ['r-pickpocket', 24, 455],
      ['r-fingers', 23, 545],
      ['r-fence', 28, 520],
      ['r-heavy-loot', 30, 465],
      ['r-second-hand', 20, 650],
      ['r-long-arm', 24, 730],
      ['r-thief', 21, 850],
      // Flurry and Blood: thin, winding, splitting often.
      ['r-flurry', 46, 330],
      ['r-cuts', 41, 400],
      ['r-gale', 35, 385],
      ['r-serrated', 43, 470],
      ['r-bleed-edge', 38, 540],
      ['r-trail', 33, 510],
      ['r-overbleed', 32, 575],
      ['r-rupture', 41, 615],
      ['r-clot', 36, 675],
      ['r-flow', 39, 750],
      ['r-adrenaline', 35, 825],
      ['r-battle-rhythm', 31, 855],
      ['r-seal', 37, 895],
      ['r-storm', 34, 980],
      ['r-gap', 52, 400],
      ['r-rhythm', 47, 440],
      ['r-sidestep', 55, 480],
      ['r-do-or-die', 50, 545],
      ['r-vital', 53, 620],
      ['r-resonance', 48, 685],
      ['r-backflow', 44, 705],
      ['r-meridian', 45, 780],
      ['r-pressure', 51, 760],
      ['r-chain-wound', 47, 835],
      ['r-selfharm', 51, 900],
      ['r-burst', 47, 975],
      ['r-poisoned', 61, 455],
      ['r-knife', 59, 555],
      ['r-extra-knife', 63, 625],
      ['r-retrieve', 59, 665],
      ['r-vital-knife', 61, 730],
      ['r-blink', 65, 710],
      ['r-landing', 60, 810],
      ['r-needle', 63, 900],
    ] as const
  ).map(([id, deg, out]): [string, Spot] => [id, polar(deg, out)]),
]);

/** Each direction's name, just out from the middle, so the empty ones still read as slices. */
// A direction with nodes there has its name closer in, beside the link.
export const TITLES = (Object.keys(ANGLE) as (keyof typeof ANGLE)[]).map((text) => ({ text, ...(text === 'Rogue' || text === 'Warrior' ? polar(ANGLE[text], 90, -40) : polar(ANGLE[text], TITLE_OUT)) }));

/** Where the tree screen opens and the Center button goes: between the trunk and the Rogue capstones. */
export const HOME: Spot = { x: 0, y: -140 };
