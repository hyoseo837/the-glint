// The ground's fights: act 1's table, then one for each elite and boss (docs/plans/redesign/05-act1.md).

import type { FoeKind } from './foes.ts';

export interface GroundFight {
  id: string;
  name: string;
  /** `fast`: only the Fast tempo lists it. */
  floors: '1-3' | '3-6' | '6-9' | 'elite' | 'boss' | 'fast';
  foes: FoeKind[];
  /** Each one's HP, instead of its own; the fight then ignores enemy strength. */
  hp?: number;
}

const fight = (floors: GroundFight['floors'], id: string, name: string, ...foes: FoeKind[]): GroundFight => ({ id, name, floors, foes });

export const GROUND_FIGHTS: GroundFight[] = [
  fight('1-3', 'clubs', 'Three Clubs', 'club', 'club', 'club'),
  fight('1-3', 'sling', 'Two Clubs and a Sling', 'club', 'club', 'sling'),
  fight('1-3', 'lid', 'A Pot-lid and two Clubs', 'potLid', 'club', 'club'),
  fight('1-3', 'wisps', 'Two Wisps and two Clubs', 'wisp', 'wisp', 'club', 'club'),
  fight('3-6', 'drum', 'A Drummer and three Clubs', 'drummer', 'club', 'club', 'club'),
  fight('3-6', 'wall', 'Two Pot-lids and two Slings', 'potLid', 'potLid', 'sling', 'sling'),
  fight('3-6', 'taffy', 'Taffy, a Club and two Wisps', 'taffy', 'club', 'wisp', 'wisp'),
  fight('3-6', 'thief', 'A Pickpocket, two Clubs and a Sling', 'pickpocket', 'club', 'club', 'sling'),
  fight('6-9', 'guards', 'A Drummer, two Pot-lids, two Clubs', 'drummer', 'potLid', 'potLid', 'club', 'club'),
  fight('6-9', 'crowd', 'Five Clubs and a Wisp', 'club', 'club', 'club', 'club', 'club', 'wisp'),
  fight('6-9', 'floor', 'Two Taffy, two Slings, a Club', 'taffy', 'taffy', 'sling', 'sling', 'club'),
  fight('6-9', 'all', 'Pickpocket, Drummer, Clubs, Wisps', 'pickpocket', 'drummer', 'club', 'club', 'wisp', 'wisp'),
  fight('elite', 'champion', 'Ssireum Champion', 'champion', 'club', 'club'),
  fight('elite', 'hats', 'Hat Brothers', 'hat', 'hat'),
  fight('elite', 'band', 'Market Band', 'band', 'band', 'band', 'band'),
  fight('boss', 'bulgasari', 'Bulgasari', 'bulgasari'),
  fight('boss', 'king', 'Dokkaebi King', 'king'),
  fight('boss', 'dokgakgwi', 'Dokgakgwi', 'dokgakgwi'),
  /** Step 1's third fight. */
  fight('3-6', 'lids', 'Two Pot-lids, two Slings and a Club', 'potLid', 'potLid', 'sling', 'sling', 'club'),
  { ...fight('fast', 'ten', 'Ten Clubs', ...Array<FoeKind>(10).fill('club')), hp: 18 },
];

export const FAST_FIGHTS = ['clubs', 'sling', 'lids', 'crowd', 'ten'].map((id) => GROUND_FIGHTS.find((f) => f.id === id)!);
