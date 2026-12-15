// Bots for the fights (src/content/brawl.ts): single fights, or whole runs with `run` as the first argument.
// Fights: node brawl.ts [fights per cell] [builds: none | all | pairs | e.g. trunk+bow,reaper] [bots] [fights] [part, e.g. 0/4]
//   prints average HP lost % (a loss = 100) / win % / turns per fight. `trunk` stands for the trunk's basics.
// Runs: node brawl.ts run [runs] [trees, e.g. none,trunk,trunk+bow+pierce] [bots] [depth, 1 if unset]
// First runs: node brawl.ts campaign [players] [routes, e.g. m-power+arcane+unleash,r-power+dash] [bots]: runs to each milestone (D-126).
//   a tree without the whole trunk gets the easing for the trunk nodes it has, as in the game.

import { type Battle, type Unit, battleResult } from '../../../src/logic/battle.ts';
import { AUGMENT_BUILDS, BUILDS, FIGHTS, HERO_ID, HERO_STATS, PUNCH_BUILD, RETIRED_BUILDS, brought, createBrawl, defaultLoadout, isActive } from '../../../src/content/brawl.ts';
import { depthActs } from '../../../src/content/depths.ts';
import { TREE, TRUNK } from '../../../src/content/tree.ts';
import { heroFrom, investment, runPoints } from '../../../src/logic/tree.ts';
import { GROWTH } from '../../../src/content/growth.ts';
import { buyItem, buyPotion, priceOf, startMomentum, currentRoom, enterRoom, finishFight, heroStats, leaveShop, newRun, nextAct, nextRooms, pickAugment, roomFoes, takeDrop } from '../../../src/logic/run.ts';
import { hexDistance } from '../../../src/logic/hex.ts';
import { type Rng, createRng, pick } from '../../../src/logic/random.ts';
import { type Choice, enemiesDecide, legalChoices, resolveTurn } from '../../../src/logic/turn.ts';

const MAX_TURNS = 60;
/** How often every bot does something random instead. */
const SLIP = 0.08;

const copyOf = (b: Battle): Battle => ({ ...b, obstacles: [...b.obstacles], units: b.units.map((u) => ({ ...u, statuses: u.statuses.map((s) => ({ ...s })), cooldowns: { ...u.cooldowns }, stats: { ...u.stats }, used: u.used && { ...u.used }, turn: u.turn && { ...u.turn }, tally: u.tally && { ...u.tally }, charges: u.charges && { ...u.charges }, refills: u.refills && { ...u.refills }, current: u.current && { ...u.current } })) });
const heroOf = (b: Battle): Unit | undefined => b.units.find((u) => u.id === HERO_ID);
const after = (b: Battle, c: Choice): Battle => {
  const copy = copyOf(b);
  resolveTurn(copy, [c]);
  return copy;
};
const options = (b: Battle) => legalChoices(b, heroOf(b)!);
const enemies = (b: Battle) => b.units.filter((u) => u.team === 'enemy');
const enemyHp = (b: Battle) => enemies(b).reduce((sum, e) => sum + e.hp, 0);
const nearest = (b: Battle) => {
  const h = heroOf(b);
  return h && enemies(b).length ? Math.min(...enemies(b).map((e) => hexDistance(e.pos, h.pos))) : 0;
};
const best = <T>(items: T[], score: (t: T) => number): T => {
  let [top, value] = [items[0]!, -Infinity];
  for (const t of items) {
    const v = score(t);
    if (v > value) [top, value] = [t, v];
  }
  return top;
};

type Bot = (b: Battle, rng: Rng) => Choice;

/** Keeps the most HP this turn, then hurts the most, then closes in. */
const safe = (b: Battle) => (heroOf(b)?.hp ?? -100) * 100 - enemyHp(b) - nearest(b);
/** Spends HP when it's worth it. */
const trade = (b: Battle) => {
  const h = heroOf(b);
  return h ? h.hp - enemies(b).reduce((sum, e) => sum + e.hp / 4 + 4, 0) + h.momentum * 1.2 - nearest(b) * 0.4 - b.tick * 0.5 : -1000;
};

const BOTS: Record<string, Bot> = {
  /** Attacks whatever it can, ignoring danger. Never braces. */
  naive: (b) => {
    const all = options(b).filter((c) => c.action.id !== 'brace');
    const unleash = all.find((c) => c.action.id === 'unleash');
    if (unleash) return unleash;
    const swings = all.filter((c) => c.action.effect?.type === 'line');
    if (swings.length) return best(swings, (c) => -enemyHp(after(b, c)));
    return best(all, (c) => -nearest(after(b, c)));
  },
  avoider: (b, rng) => best(options(b), (c) => safe(after(b, c)) + rng() * 0.01),
  /** The same, two turns ahead. */
  avoider2: (b) =>
    best(options(b), (c) => {
      const x = after(b, c);
      return battleResult(x) ? safe(x) : Math.max(...options(x).map((d) => safe(after(x, d))));
    }),
  /** Plans three turns ahead and trades. */
  /** Sometimes careless: a player having a casual go. */
  casual: (b, rng) => (rng() < 0.35 ? BOTS.naive! : BOTS.trader!)(b, rng),
  trader: (b) => {
    let lines = options(b).map((first) => ({ first, b: after(b, first) }));
    for (let depth = 1; depth < 3; depth++) {
      lines = lines.sort((x, y) => trade(y.b) - trade(x.b)).slice(0, 8);
      lines = lines.flatMap((l) => (battleResult(l.b) ? [l] : options(l.b).map((c) => ({ first: l.first, b: after(l.b, c) }))));
    }
    return best(lines, (l) => trade(l.b)).first;
  },
};

/** Plays one fight to the end. */
function fight(b: Battle, name: string, rng: Rng): Battle {
  enemiesDecide(b);
  while (!battleResult(b) && b.tick < MAX_TURNS) resolveTurn(b, [rng() < SLIP ? pick(rng, options(b)) : BOTS[name]!(b, rng)]);
  return b;
}

/** Every build, retired powers too. */
const ALL = [PUNCH_BUILD, ...BUILDS, ...AUGMENT_BUILDS, ...RETIRED_BUILDS];
/** Tree node ids or build ids joined by +; `trunk` is the whole trunk, `none` nothing. */
const words = (set: string) => set.split('+').flatMap((w) => (w === 'trunk' ? TRUNK : w === 'none' ? [] : [w]));
const buildsOf = (set: string) => ALL.filter((b) => words(set).includes(b.id));
/** The hero a tree makes: node ids count with their stats and builds (as in the game); other words are build ids. */
function treeHero(set: string): { stats: typeof HERO_STATS; builds: string[]; invested: Record<string, number> } {
  const ids = words(set);
  const c = { id: 'sim', points: 0, picked: ids.filter((id) => TREE.has(id)), fresh: [], attack: null, loadout: [] };
  const { stats, builds } = heroFrom(TREE, c, HERO_STATS);
  // The loadout a player gets without choosing (D-124): first weapon, then skills in the order given, up to the slots.
  const owned = builds.flatMap((id) => BUILDS.find((b) => b.id === id) ?? []);
  const { attack, loadout } = defaultLoadout(owned);
  return { stats, builds: [...brought(owned, attack, loadout), ...ids.filter((id) => !TREE.has(id))], invested: investment(TREE, c) };
}

/** One whole run (every act) at a depth: the run at its end, its turns, and where it was lost. */
function playRun(hero: ReturnType<typeof treeHero>, picks: typeof ALL, seed: number, name: string, depth = 1) {
  const rng = createRng(seed * 7919 + 1);
  let turns = 0;
  let died: string | undefined;
  const [act, ...ahead] = depthActs(depth);
  const run = newRun(act!, GROWTH, seed + 1, hero.stats, picks.map((b) => b.id), hero.invested, [], depth, ahead);
  while (run.state !== 'won' && run.state !== 'lost') {
    if (run.state === 'augment') pickAugment(run, Math.floor(rng() * run.augmentOffer.length));
    // Placeholder items are all about the same size: always wear the drop.
    else if (run.state === 'loot') takeDrop(run, true);
    else if (run.state === 'act') nextAct(run);
    else if (run.state === 'shop') {
      // An item for an empty slot first, then potions.
      for (const i of run.growth.items ?? []) if (run.stock.includes(i.id) && !run.equipment[i.slot] && run.gold >= priceOf(run, i.price)) buyItem(run, i.id);
      for (const p of run.growth.potions) if (run.gold >= priceOf(run, p.price)) buyPotion(run, p.id);
      leaveShop(run);
    } else {
      // Rests when hurt, elites when healthy, shops with gold.
      const max = heroStats(run).maxHp;
      const value = (t: string) => (t === 'heal' ? (run.hp < max * 0.6 ? 3 : 0) : t === 'elite' ? (run.hp > max * 0.75 ? 2 : -1) : t === 'shop' ? (run.gold >= 40 ? 2.5 : 0.5) : 1);
      const room = best(nextRooms(run), (r) => value(r.type) + rng() * 0.1);
      enterRoom(run, room.id);
      if (run.state !== 'fight') continue;
      const b = fight(createBrawl(FIGHTS.find((f) => f.name === room.encounter)!, ALL.filter((x) => run.powers.includes(x.id)), { hp: run.hp, stats: heroStats(run), momentum: startMomentum(run) }, roomFoes(run)), name, rng);
      turns += b.tick;
      const won = battleResult(b) === 'won';
      if (!won) died = room.encounter!;
      finishFight(run, won ? heroOf(b)!.hp : 0);
    }
  }
  return { run, turns, died };
}

/**
 * A player's first runs (D-126): from an empty tree, each run's points bought in order (the trunk, then `route`),
 * in that order. Prints after how many runs the trunk is done, the first new skill past the trunk is picked (a
 * direction's first big node), and the route is done (median over players).
 */
function campaign(players: number, route: string[], name: string): void {
  const order = [...TRUNK, ...route];
  const at = { trunk: [] as number[], big: [] as number[], route: [] as number[] };
  for (let p = 0; p < players; p++) {
    const picked: string[] = [];
    let points = 0;
    const mark = (k: keyof typeof at, n: number) => at[k].length <= p && at[k].push(n);
    for (let n = 1; n <= 80 && picked.length < order.length; n++) {
      const hero = treeHero(picked.join('+') || 'none');
      const { run } = playRun(hero, ALL.filter((b) => hero.builds.includes(b.id)), p * 1000 + n, name);
      points += runPoints(run);
      for (const id of order.slice(picked.length)) {
        const cost = TREE.get(id)!.cost;
        if (cost > points) break;
        points -= cost;
        picked.push(id);
      }
      if (TRUNK.every((id) => picked.includes(id))) mark('trunk', n);
      if (picked.some((id) => !TRUNK.includes(id) && BUILDS.some((b) => b.id === TREE.get(id)!.build && isActive(b)))) mark('big', n);
      if (picked.length === order.length) mark('route', n);
    }
    for (const k of Object.keys(at) as (keyof typeof at)[]) mark(k, Infinity);
  }
  const median = (xs: number[]) => xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  const cost = order.reduce((sum, id) => sum + TREE.get(id)!.cost, 0);
  console.log(`${route.join('+')}, ${name}: ${cost} points in all · trunk done after run ${median(at.trunk)} · first new skill after run ${median(at.big)} · route done after run ${median(at.route)}`);
}

/** Whole runs with the real map, rewards, level-ups and shop: `run [runs] [trees] [bots]`. */
function runs(n: number, tree: string, bots: string[], depth: number): void {
  const hero = treeHero(tree);
  const picks = ALL.filter((b) => hero.builds.includes(b.id));
  for (const name of bots) {
    let [won, turns, levels, augments, wonAugments, gear] = [0, 0, 0, 0, 0, 0];
    const reached: number[] = [];
    const died: Record<string, number> = {};
    for (let seed = 0; seed < n; seed++) {
      const { run, turns: t, died: d } = playRun(hero, picks, seed, name, depth);
      turns += t;
      if (d) died[d] = (died[d] ?? 0) + 1;
      augments += run.augments.length;
      gear += Object.keys(run.equipment).length;
      if (run.state === 'won') (won++, (wonAugments += run.augments.length));
      levels += run.level;
      reached.push(run.roomsBefore + run.path.length);
    }
    console.log(`${tree}, ${name.padEnd(8)}${depth > 1 ? ` depth ${depth}` : ''} won ${Math.round((won / n) * 100)}% of runs · ${Math.round(turns / n)} turns a run · level ${(levels / n).toFixed(1)} · ${(augments / n).toFixed(1)} augments a run${won ? ` (${(wonAugments / won).toFixed(1)} in won runs)` : ''} · ${(gear / n).toFixed(1)} of 3 gear slots filled · usually reaches room ${reached.sort((a, b) => a - b)[Math.floor(n / 2)]} of ${depthActs(depth).reduce((sum, a) => sum + a.floors + 1, 0)} · lost to ${JSON.stringify(died)}`);
  }
}

if (process.argv[2] === 'campaign') {
  for (const route of process.argv[4]!.split(',')) for (const name of (process.argv[5] ?? 'casual,trader').split(',')) campaign(Number(process.argv[3] ?? 20), route.split('+'), name);
  process.exit(0);
}

if (process.argv[2] === 'run') {
  for (const tree of (process.argv[4] ?? 'none,trunk').split(',')) runs(Number(process.argv[3] ?? 50), tree, (process.argv[5] ?? 'casual,trader').split(','), Number(process.argv[6] ?? 1));
  process.exit(0);
}

const count = Number(process.argv[2] ?? 8);
const wanted = process.argv[3] ?? 'none';
const bots = (process.argv[4] ?? 'naive,avoider,avoider2,trader').split(',');
const fights = FIGHTS.filter((f) => (process.argv[5] ?? 'Horde,Surrounded,Swarm').split(',').includes(f.name));
const sets = wanted === 'all' ? [[], ...ALL.map((b) => [b])] : wanted === 'pairs' ? ALL.flatMap((x, i) => ALL.slice(i + 1).map((y) => [x, y])) : wanted.split(',').map(buildsOf);
const rows: string[][] = [];
const half = process.argv[6]?.split('/').map(Number);
for (const [i, builds] of sets.entries()) {
  if (half && i % half[1]! !== half[0]) continue;
  for (const name of bots) {
    const row = [builds.map((b) => b.name).join('+') || 'none', name];
    for (const f of fights) {
      let [lost, won, turns, stuck] = [0, 0, 0, 0];
      const n = count;
      for (let seed = 0; seed < n; seed++) {
        const b = fight(createBrawl(f, builds), name, createRng(seed));
        const result = battleResult(b);
        if (result === 'won') won++;
        if (!result) stuck++;
        lost += result === 'won' ? 100 - heroOf(b)!.hp : 100;
        turns += b.tick;
      }
      row.push(`${String(Math.round(lost / n)).padStart(3)} / ${Math.round((won / n) * 100)}% / ${Math.round(turns / n)}t${stuck ? ` (${stuck} unfinished)` : ''}`);
    }
    rows.push(row);
  }
}
for (const r of [['builds', 'bot', ...fights.map((f) => f.name)], ...rows]) console.log(r.map((v) => v.padEnd(22)).join(''));
