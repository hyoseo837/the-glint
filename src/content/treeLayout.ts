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
      ['r-1', 29.9, 130],
      ['r-3', 20.7, 196], ['r-2', 13.7, 155], ['r-4', 39.1, 200], ['r-powder', 30.4, 232], ['r-6', 25, 283], ['r-5', 44.1, 262],
      // Shadows: thin, winding, splitting often.
      ['r-dash', 16.9, 303],
      ['r-swift-step', 14.1, 346],
      ['r-feint', 18.8, 386],
      ['r-snap', 12.1, 390],
      ['r-flash-chain', 23.1, 493],
      ['r-cutting-arc', 22.6, 567],
      ['r-harvest', 20.7, 608],
      ['r-pierce', 16.3, 646],
      ['r-wind-cut', 13.7, 610],
      ['r-sprint', 13.5, 777],
      ['r-thrust', 8, 775],
      ['r-deadly-exit', 11.3, 811],
      ['r-pact', 4, 850],
      ['r-endless', 7, 945],
      ['r-shadow-wall', 8.4, 313],
      ['r-backstab-flow', 1.6, 284],
      ['r-mirage', 2, 375],
      ['r-lingering', -2.1, 445],
      ['r-decoy', 1, 525],
      ['r-double', -2.2, 587],
      ['r-taunt', -6.1, 560],
      ['r-decoy-burst', -4.1, 631],
      ['r-swap', -0.6, 677],
      ['r-quick-reset', -6, 760],
      ['r-counter', 0, 870],
      ['r-keen', 5, 445],
      ['r-pickpocket', 14.1, 449],
      ['r-fingers', 12.4, 493],
      ['r-fence', 17.7, 486],
      ['r-heavy-loot', 15.8, 528],
      ['r-second-hand', 10.8, 573],
      ['r-long-arm', 11, 645],
      ['r-thief', 11.2, 742],
      // Smoke, up the middle.
      ['r-smoke', 31.5, 320],
      ['r-opening', 25.6, 377],
      ['r-thick', 31.1, 416],
      ['r-mist', 28, 456],
      ['r-distrust', 26.6, 541],
      ['r-whisper', 25, 607],
      ['r-contagion', 21.1, 654],
      ['r-incite-blood', 24.9, 667],
      ['r-misfire', 25.1, 726],
      ['r-incite', 21.4, 700],
      ['r-bystander', 22.7, 853],
      ['r-betrayal', 18.6, 898],
      ['r-concentrate', 30.6, 514],
      ['r-venom', 29.3, 597],
      ['r-choke', 28.8, 675],
      ['r-erosion', 31.7, 706],
      ['r-aftermath', 31.4, 770],
      ['r-ignite', 28, 780],
      ['r-embers', 27.2, 859],
      ['r-choking', 27, 955],
      ['r-footprints', 39.7, 371],
      ['r-smoke-rest', 32.6, 371],
      ['r-veil', 39, 445],
      ['r-ambush-step', 35.8, 510],
      ['r-vanish', 36, 590],
      ['r-patience', 34.4, 665],
      ['r-quiet', 37, 700],
      ['r-mark-prey', 36.8, 770],
      ['r-assassinate', 33.3, 840],
      ['r-fangs', 34, 920],
      ['r-exposed', 33, 990],
      ['r-unseen', 34, 1080],
      ['r-lucky', 41.9, 503],
      ['r-coin', 41.5, 593],
      ['r-gold-shield', 42, 670],
      ['r-bribe', 45, 716],
      ['r-high-roller', 45, 785],
      ['r-ricochet', 40.2, 760],
      ['r-called', 40, 850],
      ['r-trickster', 40, 960],
      // Flurry and Blood: thin, winding, splitting often.
      ['r-flurry', 59, 330],
      ['r-cuts', 54.1, 401],
      ['r-gale', 47.7, 385],
      ['r-serrated', 55.9, 471],
      ['r-bleed-edge', 51, 540],
      ['r-trail', 47.1, 512],
      ['r-overbleed', 45.6, 573],
      ['r-rupture', 54.1, 615],
      ['r-clot', 49, 675],
      ['r-flow', 52, 750],
      ['r-adrenaline', 48, 825],
      ['r-battle-rhythm', 44, 855],
      ['r-seal', 50, 895],
      ['r-storm', 47, 980],
      ['r-gap', 65, 400],
      ['r-rhythm', 60.1, 439],
      ['r-sidestep', 68, 480],
      ['r-do-or-die', 63.1, 545],
      ['r-vital', 66, 620],
      ['r-resonance', 61, 685],
      ['r-backflow', 57, 705],
      ['r-meridian', 58, 779],
      ['r-pressure', 64, 760],
      ['r-chain-wound', 60, 835],
      ['r-selfharm', 64, 900],
      ['r-burst', 60, 975],
      ['r-poisoned', 74, 455],
      ['r-knife', 72, 555],
      ['r-extra-knife', 76, 625],
      ['r-retrieve', 72, 664],
      ['r-vital-knife', 74, 730],
      ['r-blink', 78, 710],
      ['r-landing', 73, 810],
      ['r-needle', 76, 900],
    ] as const
  ).map(([id, deg, out]): [string, Spot] => [id, polar(deg, out)]),
  // Archer: long straight reaches.
  ...(
    [
      // Short Arrow and Strong Bow, below the headshots.
      ['a-short-arrow', 111.9, 300],
      ['a-keen-short-arrow', 118, 370],
      ['a-blunt-head', 121, 445],
      ['a-impact-arrow', 121.5, 518],
      ['a-off-balance', 121.1, 595],
      ['a-pinning-shot', 121, 670],
      ['a-crush-arrow', 121, 746],
      ['a-wall-breaker', 121, 820],
      ['a-rope-arrow', 121, 895],
      ['a-strong-rope', 121, 970],
      ['a-armour-breaker-bow', 121, 1045],
      ['a-counterweight', 118.2, 552],
      ['a-splinters', 116.6, 633],
      ['a-tactical-distance', 116.1, 781],
      ['a-nailed', 118.2, 842],
      ['a-barrel-boost', 122.4, 333],
      ['a-quick-exit', 128.9, 305],
      ['a-ambush-arrow', 135.6, 332],
      ['a-barbed-arrow', 135, 420],
      ['a-deep-barbs', 135, 501],
      ['a-reckless-archer', 135, 580],
      ['a-feather-recall', 135, 660],
      ['a-sharp-extraction', 135, 740],
      ['a-blood-shield', 135, 820],
      ['a-bloody-quiver', 135, 899],
      ['a-lingering-barb', 130, 775],
      ['a-recall-leap', 129, 845],
      ['a-painful-steps', 148.1, 450],
      ['a-lead-shaft', 148, 549],
      ['a-heavy-steps', 148, 650],
      ['a-overload', 148, 750],
      ['a-pin-cushion', 148, 850],
      ['a-bleeding-barbs', 155, 480],
      ['a-expose', 156, 560],
      ['a-heavy-barbs', 155, 680],
      ['a-splinter-spread', 156, 760],
      ['a-1', 90, 130],
      ['a-bow', 90.9, 195],
      ['a-barbed-heads', 91.4, 263],
      ['a-light-quiver', 82.8, 283],
      ['a-gilded-broadheads', 99.2, 231],
      ['a-aim-for-the-vitals', 92.1, 330],
      ['a-true-zero', 93.5, 393],
      ['a-heavy-draw', 94.3, 463],
      ['a-steel-string', 97, 535],
      ['a-armour-piercer', 97, 608],
      ['a-pierced-ankles', 97, 685],
      ['a-shatter-warhead', 97, 760],
      ['a-piercing-arrow', 97, 835],
      ['a-long-shaft', 97, 910],
      ['a-snipers-recoil', 97, 985],
      ['a-hundred-step-strike', 97, 1060],
      ['a-chain-exposure', 101, 700],
      ['a-terrain-breaker', 103, 760],
      ['a-perfect-draw', 89.7, 532],
      ['a-still-sniper', 93.2, 563],
      ['a-shock-warhead', 93, 625],
      ['a-bank-shot', 87, 605],
      ['a-ricochet-spin', 87, 685],
      ['a-angle-read', 87, 765],
      ['a-split-arrow', 87, 845],
      ['a-third-head', 87, 925],
      ['a-trick-shot-master', 87, 1005],
      ['a-hidden-line', 83, 715],
      ['a-cornered', 82, 780],
      ['a-opening-aim', 100.3, 379],
      ['a-focused-breath', 99, 424],
      ['a-spot-the-vital', 99.7, 477],
      ['a-light-bow', 109.7, 463],
      ['a-quick-pulls', 110.2, 514],
      ['a-volley-guard', 110, 595],
      ['a-snap-reload', 111, 666],
      ['a-gap-shot', 111, 738],
      ['a-building-intent', 111, 810],
      ['a-arrow-rain', 111, 882],
      ['a-heavy-rain', 111, 954],
      ['a-light-shafts', 111, 1026],
      ['a-gale-volley', 111, 1098],
      ['a-weak-spot-flurry', 113.5, 549],
      ['a-light-steps', 114.4, 594],
      ['a-retrieve-round', 115.2, 825],
      ['a-lethal-reload', 117.5, 887],
    ] as const
  ).map(([id, deg, out]): [string, Spot] => [id, polar(deg, out)]),
]);

/** Each direction's name, just out from the middle, so the empty ones still read as slices. */
// A direction with nodes there has its name closer in, beside the link.
export const TITLES = (Object.keys(ANGLE) as (keyof typeof ANGLE)[]).map((text) => ({ text, ...(text === 'Rogue' || text === 'Warrior' || text === 'Archer' ? polar(ANGLE[text], 90, -40) : polar(ANGLE[text], TITLE_OUT)) }));

/** Where the tree screen opens and the Center button goes: between the trunk and the Rogue capstones. */
export const HOME: Spot = { x: 0, y: -140 };
