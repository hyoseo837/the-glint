// The ground's enemies (docs/plans/redesign/05-act1.md). Numbers are at strength 1.

export type FoeKind = 'club' | 'sling' | 'potLid' | 'wisp' | 'drummer' | 'taffy' | 'pickpocket' | 'champion' | 'hat' | 'band' | 'bulgasari' | 'king' | 'dokgakgwi';

export interface FoeData {
  name: string;
  hp: number;
  mobility: number;
  /** `beat` attacks, `breath` can't. */
  rhythm: ('beat' | 'breath')[];
  /** Pushed 2 tiles less, and never moved by another enemy crashing into it. */
  heavy?: boolean;
  /** Attacks from its three front tiles do nothing, except in its breath. */
  shield?: boolean;
  /** Daze costs a boss its breath, not an attack. */
  boss?: boolean;
  note: string;
}

export const FOES: Record<FoeKind, FoeData> = {
  club: { name: 'Club Dokkaebi', hp: 36, mobility: 4, rhythm: ['beat', 'beat', 'breath'], note: 'Swings through the 3 tiles in front: 11.' },
  sling: { name: 'Sling Dokkaebi', hp: 26, mobility: 2, rhythm: ['beat', 'breath'], note: 'A stone on your tile and the 6 around it, landing after your next turn: 9.' },
  potLid: { name: 'Pot-lid Dokkaebi', hp: 40, mobility: 4, rhythm: ['beat', 'beat', 'breath'], shield: true, note: 'Jabs the tile in front: 9. Nothing from the front hurts it, except in its breath.' },
  wisp: { name: 'Wisp', hp: 16, mobility: 5, rhythm: ['beat'], note: 'Rushes up and bursts a turn later: 16 to everyone within 1, friends too. Killed, it bursts at once.' },
  drummer: { name: 'Drummer', hp: 28, mobility: 3, rhythm: ['beat'], note: 'Never attacks. While it drums, everyone within 4 deals 4 more.' },
  taffy: { name: 'Taffy Seller', hp: 34, mobility: 3, rhythm: ['beat', 'beat', 'breath'], note: 'Pours taffy on 7 tiles (Mobility 1 there), then hits whoever is stuck in it: 14.' },
  pickpocket: { name: 'Pickpocket', hp: 22, mobility: 5, rhythm: ['beat'], note: 'Takes 20 gold and runs for the edge; gone in 4 turns. Catch him and get double.' },
  champion: { name: 'Ssireum Champion', hp: 150, mobility: 3, rhythm: ['beat', 'beat', 'breath'], heavy: true, note: 'Grabs you if next to him and throws you 4 tiles (14); then slams everything within 2 (20). In his breath he takes a quarter more.' },
  hat: { name: 'Hat Brother', hp: 70, mobility: 4, rhythm: ['beat', 'breath'], note: 'Invisible. A hook across 4 tiles in a line: 15. A hit knocks the hat off for 2 turns.' },
  band: { name: 'Market Band', hp: 45, mobility: 3, rhythm: ['beat'], note: 'All attack on the same beat: 9 each. Each that falls makes the rest play faster.' },
  bulgasari: { name: 'Bulgasari', hp: 170, mobility: 3, rhythm: ['beat', 'beat', 'beat', 'breath'], heavy: true, boss: true, note: 'Eats iron (+15 HP, +3 damage). Gore, gore: 15. Stomp within 2: 21. Walk over iron to remove it.' },
  king: { name: 'Dokkaebi King', hp: 200, mobility: 4, rhythm: ['beat', 'beat', 'breath'], boss: true, note: 'Sweeps half a ring (16), throws his club along a line (18), then fetches it. Makes bets.' },
  dokgakgwi: { name: 'Dokgakgwi', hp: 160, mobility: 0, rhythm: ['beat', 'beat', 'beat', 'breath', 'breath'], boss: true, note: 'Hops: 22 where it lands, then a ring runs outward for 3 turns, 10. After three hops it falls over.' },
};
