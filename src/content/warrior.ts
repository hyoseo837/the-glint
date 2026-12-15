// What the Warrior nodes do in a fight (docs/design/tree.md → 1. Warrior). Numbers are stand-ins; the percentages of
// tree.md count against Punch, so they're doubled here (Punch is 200% of Power).

import type { Build } from './brawl.ts';

export const WARRIOR_BUILDS: Build[] = [
  { id: 'w-2', name: 'Sturdy Legs', text: 'Block you gain is 15% more. A push moves you 1 tile less.', perks: { blockGain: 15, knockbackResist: 1 } },
];
