// The ground's fights.

import type { FoeKind } from './foes.ts';

export interface GroundFight {
  id: string;
  name: string;
  foes: FoeKind[];
}

export const GROUND_FIGHTS: GroundFight[] = [
  { id: 'clubs', name: 'Three Clubs', foes: ['club', 'club', 'club'] },
  { id: 'sling', name: 'Two Clubs and a Sling', foes: ['club', 'club', 'sling'] },
  { id: 'lids', name: 'Two Pot-lids, two Slings and a Club', foes: ['potLid', 'potLid', 'sling', 'sling', 'club'] },
];
