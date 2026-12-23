// The ground's enemies (docs/plans/redesign/05-act1.md). Numbers are at strength 1.

export type FoeKind = 'club' | 'sling' | 'potLid';

/** `beat` attacks, `breath` can't. */
export type Beat = 'beat' | 'breath';

export interface FoeData {
  name: string;
  hp: number;
  mobility: number;
  rhythm: Beat[];
  heavy?: boolean;
  /** Attacks from its three front tiles do nothing, except in its breath. */
  shield?: boolean;
  note: string;
}

export const FOES: Record<FoeKind, FoeData> = {
  club: { name: 'Club Dokkaebi', hp: 36, mobility: 4, rhythm: ['beat', 'beat', 'breath'], note: 'Swings through the 3 tiles in front: 11.' },
  sling: { name: 'Sling Dokkaebi', hp: 26, mobility: 2, rhythm: ['beat', 'breath'], note: 'A stone on your tile and the 6 around it, landing after your next turn: 9.' },
  potLid: { name: 'Pot-lid Dokkaebi', hp: 40, mobility: 4, rhythm: ['beat', 'beat', 'breath'], shield: true, note: 'Jabs the tile in front: 9. Nothing from the front hurts it, except in its breath.' },
};
