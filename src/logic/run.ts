// A run: the map of rooms and the hero's way through it. Plain data, no rendering.

import { type ActivePotion, type Augment, type GrowthConfig, addXp, drinkPotion, rollAugments, rollLevelChoices, tickPotions } from './growth.ts';
import { type Rng, createRng, pickWeighted, randInt, shuffled } from './random.ts';
import { type Modifier, type Stats, withModifiers } from './stats.ts';

export type RoomType = 'fight' | 'elite' | 'heal' | 'shop' | 'boss';
export type FightTier = 'fight' | 'elite' | 'boss';
const isFight = (type: RoomType): type is FightTier => type === 'fight' || type === 'elite' || type === 'boss';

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
  weights: Partial<Record<'fight' | 'elite' | 'heal' | 'shop', number>>;
  /** A heal room restores this share of max HP (rounded up). */
  healFraction: number;
  /** Encounter names to draw from for each fight tier. */
  encounters: Record<FightTier, string[]>;
  /** The floors (counted from 1, both ends included) an encounter can be met on; unlisted: any floor (D-106). */
  encounterFloors?: Record<string, [number, number]>;
  /** XP and gold for winning a fight of each tier. */
  rewards: Record<FightTier, { xp: number; gold: number }>;
  /** Winning these also offers an augment, on top of the one at the start (D-117). A boss ends the act, so it's for acts before the last. */
  augmentAfter?: FightTier[];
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
  growth: GrowthConfig;
  /** Everything random in the run comes from it, so a saved run plays on the same. */
  seed: number;
  /** The builds the character's tree gave the hero (the tree can't change during a run). */
  powers: string[];
  rooms: Room[];
  /** Rooms entered so far, in order; the last one is where the hero is. */
  path: number[];
  /** The hero's stats before any run growth. Use heroStats() for the real numbers. */
  heroBase: Stats;
  /** Bonuses picked at level-ups; they last the whole run. */
  bonuses: Modifier[];
  potions: ActivePotion[];
  /** Augments picked this run (D-117), and the ones waiting: `pendingAugments` still to pick, `augmentOffer` the current 3. */
  augments: Augment[];
  pendingAugments: number;
  augmentOffer: Augment[];
  /** Meta points the character put in each direction: augment offers lean toward them. */
  invested: Record<string, number>;
  hp: number;
  level: number;
  /** XP toward the next level. */
  xp: number;
  gold: number;
  /** Level-ups won but not picked yet; `offer` is the current pick. */
  pendingLevels: number;
  offer: Modifier[];
  /** Potion ids still for sale in the current shop. */
  stock: string[];
  /**
   * map = choosing the next room, fight = in the current room's fight, augment = picking an augment, levelUp = picking
   * a bonus, shop = in a shop, won/lost = run over.
   */
  state: 'map' | 'fight' | 'augment' | 'levelUp' | 'shop' | 'won' | 'lost';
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

  // Each pool is shuffled once and dealt out by position, so a route rarely meets the same fight twice in a row.
  const pools = { fight: shuffled(rng, act.encounters.fight), elite: shuffled(rng, act.encounters.elite), boss: shuffled(rng, act.encounters.boss) };
  const fits = (floor: number) => (name: string) => {
    const [from, to] = act.encounterFloors?.[name] ?? [1, Infinity];
    return floor + 1 >= from && floor + 1 <= to;
  };
  const deal = (tier: FightTier, floor: number, col: number) => {
    const pool = pools[tier].filter(fits(floor));
    return pool[(floor * 2 + col) % pool.length]!;
  };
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
      ...(isFight(type) ? { encounter: deal(type, floor, c % cols) } : {}),
      next: floor === floors - 1 ? [bossId] : [...(links.get(c) ?? [])].map((n) => idOf.get(n)!).sort((a, b) => a - b),
    };
  });
  rooms.push({ id: bossId, floor: floors, col: (cols - 1) / 2, type: 'boss', encounter: deal('boss', floors, 0), next: [] });
  return rooms;
}

/** First floor: fights. Floor before the boss: heal. In between: weighted, specials from `specialFrom`. */
function roomType(rng: Rng, act: ActConfig, floor: number): Exclude<RoomType, 'boss'> {
  if (floor === act.floors - 1) return 'heal';
  if (floor < act.specialFrom) return 'fight';
  return pickWeighted(rng, act.weights);
}

export function newRun(act: ActConfig, growth: GrowthConfig, seed: number, heroBase: Stats, powers: string[] = [], invested: Record<string, number> = {}): Run {
  const run: Run = {
    act,
    growth,
    seed,
    powers,
    rooms: generateMap(createRng(seed), act),
    path: [],
    heroBase,
    bonuses: [],
    potions: [],
    augments: [],
    pendingAugments: 1, // one to start the run with
    augmentOffer: [],
    invested,
    hp: heroBase.maxHp,
    level: 0,
    xp: 0,
    gold: 0,
    pendingLevels: 0,
    offer: [],
    stock: [],
    state: 'map',
  };
  nextPick(run);
  return run;
}

/** The hero's stats right now: base + level-up bonuses + augments + active potions. */
export function heroStats(run: Run): Stats {
  return withModifiers(run.heroBase, [...run.bonuses, ...run.augments.flatMap((a) => a.modifiers ?? []), ...run.potions.flatMap((a) => a.potion.modifiers)]);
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

/** Moves into a room. Heal rooms take effect at once; shops open; fight rooms wait for finishFight. */
export function enterRoom(run: Run, id: number): void {
  const room = nextRooms(run).find((r) => r.id === id);
  if (!room) throw new Error(`Room ${id} can't be entered now`);
  run.path.push(id);
  const maxHp = heroStats(run).maxHp;
  if (room.type === 'heal') run.hp = Math.min(maxHp, run.hp + Math.ceil(maxHp * run.act.healFraction));
  else if (room.type === 'shop') {
    run.stock = run.growth.potions.map((p) => p.id);
    run.state = 'shop';
  } else run.state = 'fight';
}

/**
 * Ends the current room's fight with the hero's remaining HP (0 or less = the run is lost).
 * Potions count down either way. A win pays XP and gold; level-ups wait to be picked.
 */
export function finishFight(run: Run, hpLeft: number): void {
  if (run.state !== 'fight') throw new Error('No fight in progress');
  run.potions = tickPotions(run.potions);
  if (hpLeft <= 0) {
    run.hp = 0;
    run.state = 'lost';
    return;
  }
  run.hp = Math.min(heroStats(run).maxHp, hpLeft);
  const type = currentRoom(run)!.type as FightTier;
  if (type === 'boss') {
    run.state = 'won';
    return;
  }
  const reward = run.act.rewards[type];
  run.gold += reward.gold;
  const grown = addXp(run.growth, run.level, run.xp, reward.xp);
  run.level = grown.level;
  run.xp = grown.xp;
  run.pendingLevels += grown.levels;
  if (run.act.augmentAfter?.includes(type)) run.pendingAugments++;
  nextPick(run);
}

/** Offers the next pending pick: augments first, then level-ups; or returns to the map. */
function nextPick(run: Run): void {
  while (run.pendingAugments > 0) {
    // Its own stream per pick, apart from level-ups': reloading the page can't reroll an offer.
    run.augmentOffer = rollAugments(createRng(run.seed + 1000 + run.augments.length), run.growth.augments ?? [], run.invested, run.augments.map((a) => a.id), run.powers);
    if (run.augmentOffer.length) {
      run.state = 'augment';
      return;
    }
    run.pendingAugments = 0; // nothing left to offer
  }
  if (run.pendingLevels > 0) {
    // A fresh stream per pick: reloading the page can't reroll an offer.
    run.offer = rollLevelChoices(createRng(run.seed + 1 + run.bonuses.length), run.growth);
    run.state = 'levelUp';
  } else {
    run.offer = [];
    run.state = 'map';
  }
}

/** Takes one of the offered level-up bonuses. Max HP bonuses also heal by the same amount. */
export function pickLevelUp(run: Run, index: number): void {
  const bonus = run.offer[index];
  if (run.state !== 'levelUp' || !bonus) throw new Error(`No level-up choice ${index}`);
  run.bonuses.push(bonus);
  if (bonus.stat === 'maxHp') run.hp += bonus.add;
  run.pendingLevels--;
  nextPick(run);
}

/** Takes one of the offered augments: for the rest of the run. Max HP also heals by as much. */
export function pickAugment(run: Run, index: number): void {
  const augment = run.augmentOffer[index];
  if (run.state !== 'augment' || !augment) throw new Error(`No augment choice ${index}`);
  run.augments.push(augment);
  if (augment.build) run.powers = [...run.powers, augment.build];
  for (const m of augment.modifiers ?? []) if (m.stat === 'maxHp') run.hp += m.add;
  run.pendingAugments--;
  run.augmentOffer = [];
  nextPick(run);
}

/** Buys and drinks a potion from the current shop. Each potion is sold once per shop. */
export function buyPotion(run: Run, id: string): void {
  const potion = run.growth.potions.find((p) => p.id === id);
  if (run.state !== 'shop' || !potion || !run.stock.includes(id)) throw new Error(`${id} isn't for sale here`);
  if (run.gold < potion.price) throw new Error(`Not enough gold for ${id}`);
  run.gold -= potion.price;
  run.stock = run.stock.filter((s) => s !== id);
  drinkPotion(run.potions, potion);
}

export function leaveShop(run: Run): void {
  if (run.state !== 'shop') throw new Error('Not in a shop');
  run.stock = [];
  run.state = 'map';
}
