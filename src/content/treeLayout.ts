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
  // Warrior: its shape is its picture's (docs/plans/warrior-tree.png), narrowed to its slice. Entry, then Ram and
  // Charge up the middle; the other two axes are still placed by angle and distance.
  ...drawn(ANGLE.Warrior, {
    'w-1': [1010, 915], 'w-2': [894, 935], 'w-4': [903, 994], 'w-5': [1138, 851], 'w-3': [1034, 756], 'w-6': [987, 790],
    'w-charge': [1010, 682], 'w-steel-shoulder': [893, 638], 'w-ram': [880, 561], 'w-accelerated': [861, 487],
    'w-bank-off': [911, 458], 'w-impact-stun': [942, 408], 'w-shatter-rock': [815, 426], 'w-chasing': [781, 357],
    'w-disable': [722, 360], 'w-rubble': [669, 335], 'w-breaker-lines': [772, 279], 'w-breakthrough': [743, 209],
    'w-billiards': [696, 147], 'w-charge-momentum': [1145, 613], 'w-advance': [1188, 653], 'w-bulldoze': [1145, 536],
    'w-unstoppable-stride': [1046, 452], 'w-trample': [1047, 376], 'w-impact-armour': [1068, 301],
    'w-line-pressure': [1126, 308], 'w-vanguard': [1180, 286], 'w-hard-stop': [1061, 225],
    'w-crushing-advance': [1042, 150], 'w-siege': [1053, 74], 'w-kick-follow': [1257, 491], 'w-frenzied': [1303, 427],
    'w-raging': [1320, 353], 'w-bloody-charge': [1378, 365], 'w-endless-drive': [1434, 348], 'w-pile-driver': [1334, 277],
    'w-double-ram': [1378, 213], 'w-oath-charge': [1417, 147], 'w-bull-charge': [1427, 70],
  }),
  // Axis 1.
  ...fan('w-stance', 285, 400, ['w-practised', 'w-steel-muscle', 'w-low-centre', 'w-glare']),
  ...fan('w-iron-skin', 272, 690, ['w-stone-body', 'w-unbroken', 'w-iron-jaw', 'w-heavy-armour']),
  ...fan('w-bulwark', 269, 990, ['w-firm-line', 'w-raise-shields', 'w-focused-guard', 'w-unmoving', 'w-hold-gate']),
  ...fan('w-oath-still', 268, 1240),
  ...fan('w-gatekeeper', 268, 1380),
  ...fan('w-thorns', 286, 760, ['w-sharp-studs', 'w-shock-absorb', 'w-draw-fire', 'w-spiked-wall']),
  ...fan('w-counter-trip', 281, 1170, ['w-gap-kick', 'w-off-balance', 'w-ready-guard', 'w-exploit']),
  ...fan('w-reversal', 280, 1440),
  ...fan('w-grudge', 293, 1030, ['w-boiling-blood', 'w-price-pain', 'w-overwhelming', 'w-unyielding']),
  ...fan('w-oath-reckless', 291, 1310),
  ...fan('w-shockwave-body', 290, 1440),
  // Axis 2.
  ...fan('w-slam', 310, 460, ['w-strong-back', 'w-big-throw', 'w-crushing-impact', 'w-repeat-slam']),
  ...fan('w-heavy-slam', 304, 760, ['w-footlock', 'w-domino', 'w-takedown', 'w-battle-surge']),
  ...fan('w-aftershock', 301, 1080, ['w-spreading', 'w-resonance-tremor', 'w-collapse', 'w-roar']),
  ...fan('w-earthquake', 300, 1360),
  ...fan('w-bone-breaker', 311, 1080, ['w-armour-crush', 'w-vital-blow', 'w-bloodlust', 'w-crushing-blow']),
  ...fan('w-execution-slam', 310, 1360),
  ...fan('w-plant-feet', 319, 800, ['w-mountain', 'w-gather', 'w-unshaken', 'w-heavy-guard']),
  ...fan('w-clinch', 319, 1080, ['w-bear-hug', 'w-tight-grip', 'w-lever', 'w-brace-against']),
  ...fan('w-oath-open', 319, 1350),
  ...fan('w-heavenly', 319, 1480),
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
