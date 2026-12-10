// A run: the map of rooms and the hero's way through it. Plain data, no rendering.

import { type ActivePotion, type Augment, type GearSlot, type GrowthConfig, type ItemDef, addXp, drinkPotion, rollAugments, tickPotions } from './growth.ts';
import { type Rng, createRng, pickWeighted, randInt, shuffled } from './random.ts';
import { type Modifier, type Stats, withModifiers } from './stats.ts';
import type { Trigger } from './triggers.ts';

export type RoomType = 'fight' | 'elite' | 'heal' | 'shop' | 'boss';
export type FightTier = 'fight' | 'elite' | 'boss';
const isFight = (type: RoomType): type is FightTier => type === 'fight' || type === 'elite' || type === 'boss';

/** How an act's map is built. Content data. */
export interface ActConfig {
  /** What the screens call it, e.g. "Act 2"; read it with `actName`. */
  name?: string;
  /** Multiplies the act's XP and gold rewards (not points or drops); 1 if unset. */
  rewardMult?: number;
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
  /** Items a shop sells besides its potions; 2 if unset (runs saved before depths have none). */
  shopItems?: number;
  /** Encounter names to draw from for each fight tier. */
  encounters: Record<FightTier, string[]>;
  /** The floors (counted from 1, both ends included) an encounter can be met on; unlisted: any floor (D-106). */
  encounterFloors?: Record<string, [number, number]>;
  /** XP and gold for winning a fight of each tier. */
  rewards: Record<FightTier, { xp: number; gold: number }>;
  /** Depth rules for the enemies (D-144); none if unset (runs saved before them have none). */
  foes?: FoeRule[];
}

/** A depth rule for enemies: the fights and enemies it touches, then what it changes in them, or the enemy it adds. */
export interface FoeRule {
  /** The line an enemy's card shows when the rule touches it, e.g. "Depth 5: carries 3 shields." */
  text: string;
  /** Only in these fights; all if unset. */
  tiers?: FightTier[];
  /** Only these enemy kinds; all if unset. */
  kinds?: string[];
  /** Only from this floor up (counted from 1). */
  fromFloor?: number;
  /** Its HP, instead of its own. */
  hp?: number;
  /** Its shields, instead of its own. */
  shield?: number;
  /** Changes to its skills by id, as a build's (`patchSkills`): `effect` sets fields, `add` adds to number fields, the rest set the action's own (e.g. `recovery`). */
  skills?: Record<string, { recovery?: number; effect?: object; add?: Record<string, number> }>;
  /** Power, in percent added. */
  power?: number;
  /** Block it starts the fight with and gets at the end of every turn, so it has it for each of the hero's taps. */
  block?: number;
  triggers?: Trigger[];
  /** Its wound-up hits get the unflinching keyword. */
  unflinching?: true;
  /** Changes no one: adds an enemy of this kind, about `near` tiles from the hero. */
  add?: string;
  near?: number;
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
  /** The current act as built at the run's depth, saved whole, so a run keeps its rules. */
  act: ActConfig;
  /** The acts still to come, in order, built and saved the same way. */
  ahead: ActConfig[];
  /** The current act, counted from 1. */
  actNo: number;
  /** Rooms entered in earlier acts. */
  roomsBefore: number;
  /** The depth picked for the run (D-144); its rules are already in `act`. */
  depth: number;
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
  /** Stat bonuses from level-ups in runs started before augments came from level-ups (D-128); empty in new runs. */
  bonuses: Modifier[];
  potions: ActivePotion[];
  /** Equipment worn (D-128), whole, so content changes don't break saves. */
  equipment: Partial<Record<GearSlot, ItemDef>>;
  /** What the last elite dropped, waiting for Wear it / Keep yours. */
  drop: ItemDef | null;
  /** Augments picked this run, and the ones waiting: `pendingAugments` still to pick (one per level-up, D-138), `augmentOffer` the current 3. */
  augments: Augment[];
  pendingAugments: number;
  augmentOffer: Augment[];
  /** Owned skills left at home (build id and name): what an extra-slot augment can bring along (D-138). */
  spare: { id: string; name: string }[];
  /** Meta points the character put in each direction: augment offers lean toward them. */
  invested: Record<string, number>;
  hp: number;
  level: number;
  /** XP toward the next level. */
  xp: number;
  gold: number;
  /** Potion and item ids still for sale in the current shop. */
  stock: string[];
  /**
   * map = choosing the next room, fight = in the current room's fight, loot = an elite's drop to wear or not, augment =
   * picking an augment (the start, or a level-up), shop = in a shop, act = an act's boss is beaten and the next act
   * waits, won/lost = run over.
   */
  state: 'map' | 'fight' | 'loot' | 'augment' | 'shop' | 'act' | 'won' | 'lost';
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
  const typeAt = new Map<number, RoomType>();
  const rooms: Room[] = cells.map((c, id) => {
    const floor = Math.floor(c / cols);
    // Never two heals or two elites in a row on a route (D-145): no type a room below leads in from, and no heal right below the boss's heal floor.
    const below = [...links].filter(([, to]) => to.has(c)).map(([from]) => typeAt.get(from));
    const banned = new Set<RoomType>(below.filter((t) => t === 'heal' || t === 'elite') as RoomType[]);
    if (floor === floors - 2) banned.add('heal');
    const type = roomType(rng, act, floor, banned);
    typeAt.set(c, type);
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

/** First floor: fights. Floor before the boss: heal. In between: weighted without the `banned` types, specials from `specialFrom`. */
function roomType(rng: Rng, act: ActConfig, floor: number, banned: Set<RoomType>): Exclude<RoomType, 'boss'> {
  if (floor === act.floors - 1) return 'heal';
  if (floor < act.specialFrom) return 'fight';
  const allowed = Object.fromEntries(Object.entries(act.weights).filter(([type, w]) => w && !banned.has(type as RoomType)));
  return Object.keys(allowed).length ? pickWeighted(rng, allowed as ActConfig['weights']) : 'fight';
}

export function newRun(act: ActConfig, growth: GrowthConfig, seed: number, heroBase: Stats, powers: string[] = [], invested: Record<string, number> = {}, spare: Run['spare'] = [], depth = 1, ahead: ActConfig[] = []): Run {
  const run: Run = {
    act,
    ahead,
    actNo: 1,
    roomsBefore: 0,
    depth,
    growth,
    seed,
    powers,
    rooms: generateMap(createRng(seed), act),
    path: [],
    heroBase,
    bonuses: [],
    potions: [],
    equipment: {},
    drop: null,
    augments: [],
    pendingAugments: 0, // none to start with: the first comes with the first level-up (D-138)
    augmentOffer: [],
    spare,
    invested,
    hp: heroBase.maxHp,
    level: 0,
    xp: 0,
    gold: 0,
    stock: [],
    state: 'map',
  };
  return run;
}

/** The hero's stats right now: base + old level-up bonuses + augments + equipment + active potions. */
export function heroStats(run: Run): Stats {
  const gear = Object.values(run.equipment).flatMap((i) => i.modifiers);
  return withModifiers(run.heroBase, [...run.bonuses, ...run.augments.flatMap((a) => a.modifiers ?? []), ...gear, ...run.potions.flatMap((a) => a.potion.modifiers)]);
}

/** The hero's stats with `item` worn instead of what's in its slot: for the comparison. */
export const statsIfWorn = (run: Run, item: ItemDef): Stats => heroStats({ ...run, equipment: { ...run.equipment, [item.slot]: item } });

/** Puts an item on, replacing its slot's. More Max HP heals as much; less lowers HP to the new max, never below 1. */
function wear(run: Run, item: ItemDef): void {
  const before = heroStats(run).maxHp;
  run.equipment[item.slot] = item;
  const after = heroStats(run).maxHp;
  if (after > before) run.hp += after - before;
  run.hp = Math.max(1, Math.min(run.hp, after));
}

/** `n` different items, seeded, none of them already worn. */
function rollItems(run: Run, salt: number, n: number): ItemDef[] {
  const worn = Object.values(run.equipment).map((i) => i.id);
  return shuffled(createRng(run.seed + salt + run.roomsBefore + run.path.length), (run.growth.items ?? []).filter((i) => !worn.includes(i.id))).slice(0, n);
}

export const actName = (act: ActConfig): string => act.name ?? 'Act 1';

/** Into the next act, after this one's boss: a new map, full HP, everything else kept. */
export function nextAct(run: Run): void {
  const act = run.ahead[0];
  if (run.state !== 'act' || !act) throw new Error('No next act to enter');
  run.ahead = run.ahead.slice(1);
  run.roomsBefore += run.path.length;
  run.act = act;
  run.actNo++;
  run.rooms = generateMap(createRng(run.seed + run.actNo * 100_003), act);
  run.path = [];
  run.hp = heroStats(run).maxHp;
  run.state = 'map';
}

export function currentRoom(run: Run): Room | undefined {
  const id = run.path[run.path.length - 1];
  return id === undefined ? undefined : run.rooms[id];
}

/** The depth's enemy rules for the current room: the ones for its tier and floor. */
export function roomFoes(run: Run): FoeRule[] {
  const room = currentRoom(run);
  if (!room) return [];
  return (run.act.foes ?? []).filter((r) => (!r.tiers || r.tiers.includes(room.type as FightTier)) && room.floor + 1 >= (r.fromFloor ?? 1));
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
  if (room.type === 'heal') run.hp = Math.min(maxHp, run.hp + Math.ceil((maxHp * run.act.healFraction * (100 + perk(run, 'restPercent'))) / 100));
  else if (room.type === 'shop') {
    // Potions, and 2 random items (D-128; fewer at some depths), seeded so a reload sells the same.
    run.stock = [...run.growth.potions.map((p) => p.id), ...rollItems(run, 2000, run.act.shopItems ?? 2).map((i) => i.id)];
    run.state = 'shop';
  } else run.state = 'fight';
}

/**
 * Ends the current room's fight with the hero's remaining HP (0 or less = the run is lost).
 * Potions count down either way. A win pays XP and gold; each level-up is an augment to pick (D-128).
 * The last act's boss wins the run; an earlier one pays and drops an item like an elite.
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
  if (type === 'boss' && !run.ahead.length) {
    run.state = 'won';
    return;
  }
  // Augments (D-138): more gold and XP, more from elites, healing after fights.
  const reward = run.act.rewards[type];
  const mult = run.act.rewardMult ?? 1;
  const elite = type === 'elite' ? perk(run, 'elitePercent') : 0;
  run.gold += Math.round((reward.gold * mult * (100 + perk(run, 'goldPercent') + elite)) / 100);
  for (const a of run.augments) if (a.heal && (a.heal.after === 'fight' || type === 'elite')) run.hp += a.heal.amount;
  run.hp = Math.min(heroStats(run).maxHp, run.hp);
  const grown = addXp(run.growth, run.level, run.xp, Math.round((reward.xp * mult * (100 + perk(run, 'xpPercent') + elite)) / 100));
  run.level = grown.level;
  run.xp = grown.xp;
  run.pendingAugments += grown.levels;
  // An elite or a boss drops an item first, then the level-up's augment (D-128).
  const [drop] = type !== 'fight' ? rollItems(run, 3000, 1) : [];
  if (drop) {
    run.drop = drop;
    run.state = 'loot';
  } else nextPick(run);
}

/** Wears the dropped item, or keeps what's worn; the drop is gone either way. */
export function takeDrop(run: Run, wearIt: boolean): void {
  if (run.state !== 'loot' || !run.drop) throw new Error('No drop to take');
  if (wearIt) wear(run, run.drop);
  run.drop = null;
  nextPick(run);
}

/** Offers the next pending augment, or returns to the map (after a boss: on to the act screen). */
export function nextPick(run: Run): void {
  while (run.pendingAugments > 0) {
    // Its own stream per pick, apart from level-ups': reloading the page can't reroll an offer.
    const usable = (a: Augment) => (!a.needs || a.needs.some((id) => run.powers.includes(id))) && (!a.slot || run.spare.length > 0);
    const spare = run.spare[run.augments.length % Math.max(1, run.spare.length)];
    run.augmentOffer = rollAugments(createRng(run.seed + 1000 + run.augments.length), run.growth.augments ?? [], run.invested, run.augments.map((a) => a.id), usable).map((a) =>
      // The extra slot names the skill it brings along.
      a.slot && spare ? { ...a, build: spare.id, text: a.text.replace('{skill}', spare.name) } : a,
    );
    if (run.augmentOffer.length) {
      run.state = 'augment';
      return;
    }
    run.pendingAugments = 0; // nothing left to offer
  }
  run.state = currentRoom(run)?.type === 'boss' ? 'act' : 'map';
}

/** Takes one of the offered augments: for the rest of the run. Max HP also heals by as much. */
export function pickAugment(run: Run, index: number): void {
  const augment = run.augmentOffer[index];
  if (run.state !== 'augment' || !augment) throw new Error(`No augment choice ${index}`);
  run.augments.push(augment);
  if (augment.build) run.powers = [...run.powers, augment.build];
  if (augment.slot) run.spare = run.spare.filter((s) => s.id !== augment.build);
  for (const m of augment.modifiers ?? []) if (m.stat === 'maxHp') run.hp += m.add;
  run.pendingAugments--;
  run.augmentOffer = [];
  nextPick(run);
}

/** How much of an augment effect the run has, summed (D-138). */
function perk(run: Run, key: 'restPercent' | 'goldPercent' | 'xpPercent' | 'elitePercent' | 'discount'): number {
  return run.augments.reduce((sum, a) => sum + (a[key] ?? 0), 0);
}

/** A shop price after discounts (D-138). */
export const priceOf = (run: Run, price: number) => Math.round((price * (100 - Math.min(90, perk(run, 'discount')))) / 100);

/** The Momentum each fight starts with: the usual, or more from an augment (D-138). */
export const startMomentum = (run: Run): number | undefined => Math.max(0, ...run.augments.map((a) => a.startMomentum ?? 0)) || undefined;

/** Buys and drinks a potion from the current shop. Each potion is sold once per shop. */
export function buyPotion(run: Run, id: string): void {
  const potion = run.growth.potions.find((p) => p.id === id);
  if (run.state !== 'shop' || !potion || !run.stock.includes(id)) throw new Error(`${id} isn't for sale here`);
  if (run.gold < priceOf(run, potion.price)) throw new Error(`Not enough gold for ${id}`);
  run.gold -= priceOf(run, potion.price);
  run.stock = run.stock.filter((s) => s !== id);
  drinkPotion(run.potions, potion);
}

/** Buys an item from the current shop and wears it at once, replacing its slot's. */
export function buyItem(run: Run, id: string): void {
  const item = run.growth.items?.find((i) => i.id === id);
  if (run.state !== 'shop' || !item || !run.stock.includes(id)) throw new Error(`${id} isn't for sale here`);
  if (run.gold < priceOf(run, item.price)) throw new Error(`Not enough gold for ${id}`);
  run.gold -= priceOf(run, item.price);
  run.stock = run.stock.filter((s) => s !== id);
  wear(run, item);
}

export function leaveShop(run: Run): void {
  if (run.state !== 'shop') throw new Error('Not in a shop');
  run.stock = [];
  run.state = 'map';
}
