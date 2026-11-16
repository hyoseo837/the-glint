// A run: the map of rooms and the hero's way through it. Plain data, no rendering.

import { type Rng, pick, pickWeighted, randInt } from './random.ts';

export type RoomType = 'fight' | 'elite' | 'heal' | 'boss';
export type FightTier = 'fight' | 'elite' | 'boss';

/** How an act's map is built. Content data. */
export interface ActConfig {
  /** Floors before the boss; a route visits one room per floor, then the boss. */
  floors: number;
  /** Width of the map grid. */
  cols: number;
  /** Routes drawn from the bottom to the top; where they meet, rooms are shared. */
  paths: number;
  /** First floor (0-based) where rooms other than fights can appear. */
  specialFrom: number;
  /** Chances for rooms between `specialFrom` and the heal floor before the boss. */
  weights: Partial<Record<'fight' | 'elite' | 'heal', number>>;
  /** A heal room restores this share of max HP (rounded up). */
  healFraction: number;
  /** Encounter names to draw from for each fight tier. */
  encounters: Record<FightTier, string[]>;
}

export interface Room {
  id: number;
  /** 0 = the first floor; the boss is alone on the last floor. */
  floor: number;
  /** Column on the map grid, for layout. */
  col: number;
  type: RoomType;
  /** The encounter fought here (fight, elite and boss rooms). */
  encounter?: string;
  /** Rooms on the next floor this one leads to. */
  next: number[];
}

export interface Run {
  act: ActConfig;
  rooms: Room[];
  /** Rooms entered so far, in order; the last one is where the hero is. */
  path: number[];
  hp: number;
  maxHp: number;
  /** map = choosing the next room, fight = in the current room's fight, won/lost = run over. */
  state: 'map' | 'fight' | 'won' | 'lost';
}

/**
 * Slay the Spire-style map: `paths` routes climb from random columns, each floor moving to the
 * same column or a neighbor, never crossing another route. Rooms on the same cell are shared,
 * so routes branch and merge. Every last-floor room leads to the boss.
 */
export function generateMap(rng: Rng, act: ActConfig): Room[] {
  const { floors, cols, paths } = act;
  const cell = (floor: number, col: number) => floor * cols + col;
  const links = new Map<number, Set<number>>();
  const used = new Set<number>();
  let firstStart = -1;
  for (let p = 0; p < paths; p++) {
    let col = randInt(rng, cols);
    // At least two starting rooms, so the very first choice is a real one.
    while (p === 1 && cols > 1 && col === firstStart) col = randInt(rng, cols);
    if (p === 0) firstStart = col;
    for (let floor = 0; floor < floors; floor++) {
      used.add(cell(floor, col));
      if (floor === floors - 1) break;
      let to = Math.min(cols - 1, Math.max(0, col + randInt(rng, 3) - 1));
      // Crossing check: the neighbor this step would cut across already goes the other way.
      if (to !== col && links.get(cell(floor, to))?.has(cell(floor + 1, col))) to = col;
      if (!links.has(cell(floor, col))) links.set(cell(floor, col), new Set());
      links.get(cell(floor, col))!.add(cell(floor + 1, to));
      col = to;
    }
  }

  const cells = [...used].sort((a, b) => a - b);
  const idOf = new Map(cells.map((c, i) => [c, i]));
  const bossId = cells.length;
  const rooms: Room[] = cells.map((c, id) => {
    const floor = Math.floor(c / cols);
    const type = roomType(rng, act, floor);
    return {
      id,
      floor,
      col: c % cols,
      type,
      ...(type === 'heal' ? {} : { encounter: pick(rng, act.encounters[type]) }),
      next: floor === floors - 1 ? [bossId] : [...(links.get(c) ?? [])].map((n) => idOf.get(n)!).sort((a, b) => a - b),
    };
  });
  rooms.push({ id: bossId, floor: floors, col: (cols - 1) / 2, type: 'boss', encounter: pick(rng, act.encounters.boss), next: [] });
  return rooms;
}

/** First floor: fights. Floor before the boss: heal. In between: weighted, specials from `specialFrom`. */
function roomType(rng: Rng, act: ActConfig, floor: number): Exclude<RoomType, 'boss'> {
  if (floor === act.floors - 1) return 'heal';
  if (floor < act.specialFrom) return 'fight';
  return pickWeighted(rng, act.weights);
}

export function newRun(act: ActConfig, rng: Rng, maxHp: number): Run {
  return { act, rooms: generateMap(rng, act), path: [], hp: maxHp, maxHp, state: 'map' };
}

export function currentRoom(run: Run): Room | undefined {
  const id = run.path[run.path.length - 1];
  return id === undefined ? undefined : run.rooms[id];
}

/** Rooms the hero can enter next, left to right (ids are ordered by floor, then column). */
export function nextRooms(run: Run): Room[] {
  if (run.state !== 'map') return [];
  const here = currentRoom(run);
  return here ? here.next.map((id) => run.rooms[id]!) : run.rooms.filter((r) => r.floor === 0);
}

/** Moves into a room. Heal rooms take effect at once; fight rooms wait for finishFight. */
export function enterRoom(run: Run, id: number): void {
  const room = nextRooms(run).find((r) => r.id === id);
  if (!room) throw new Error(`Room ${id} can't be entered now`);
  run.path.push(id);
  if (room.type === 'heal') run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * run.act.healFraction));
  else run.state = 'fight';
}

/** Ends the current room's fight with the hero's remaining HP (0 or less = the run is lost). */
export function finishFight(run: Run, hpLeft: number): void {
  if (run.state !== 'fight') throw new Error('No fight in progress');
  if (hpLeft <= 0) {
    run.hp = 0;
    run.state = 'lost';
    return;
  }
  run.hp = Math.min(run.maxHp, hpLeft);
  run.state = currentRoom(run)!.type === 'boss' ? 'won' : 'map';
}
