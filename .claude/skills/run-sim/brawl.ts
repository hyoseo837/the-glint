// Bots for the Momentum brawl prototype (src/content/brawl.ts).
// Usage: node brawl.ts [fights per cell] [powers: none | all | pairs | e.g. heavy+wind,reaper] [bots] [fights] [part, e.g. 0/4]
// Prints average HP lost % (a loss = 100) / win % / turns per fight.

import { type Battle, type Unit, battleResult } from '../../../src/logic/battle.ts';
import { BUILDS, FIGHTS, HERO_ID, createBrawl } from '../../../src/content/brawl.ts';
import { hexDistance } from '../../../src/logic/hex.ts';
import { type Rng, createRng, pick } from '../../../src/logic/random.ts';
import { type Choice, enemiesDecide, legalChoices, resolveTurn } from '../../../src/logic/turn.ts';

const MAX_TURNS = 60;
/** How often every bot does something random instead. */
const SLIP = 0.08;

const copyOf = (b: Battle): Battle => ({ ...b, obstacles: [...b.obstacles], units: b.units.map((u) => ({ ...u, statuses: u.statuses.map((s) => ({ ...s })), cooldowns: { ...u.cooldowns }, current: u.current && { ...u.current } })) });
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
  /** Attacks whatever it can, ignoring danger. */
  naive: (b) => {
    const all = options(b);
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
  trader: (b) => {
    let lines = options(b).map((first) => ({ first, b: after(b, first) }));
    for (let depth = 1; depth < 3; depth++) {
      lines = lines.sort((x, y) => trade(y.b) - trade(x.b)).slice(0, 8);
      lines = lines.flatMap((l) => (battleResult(l.b) ? [l] : options(l.b).map((c) => ({ first: l.first, b: after(l.b, c) }))));
    }
    return best(lines, (l) => trade(l.b)).first;
  },
};

const runs = Number(process.argv[2] ?? 8);
const wanted = process.argv[3] ?? 'none';
const bots = (process.argv[4] ?? 'naive,avoider,avoider2,trader').split(',');
const fights = FIGHTS.filter((f) => (process.argv[5] ?? 'Horde,Surrounded,Swarm').split(',').includes(f.name));
const sets = wanted === 'all' ? [[], ...BUILDS.map((b) => [b])] : wanted === 'pairs' ? BUILDS.flatMap((x, i) => BUILDS.slice(i + 1).map((y) => [x, y])) : wanted.split(',').map((w) => BUILDS.filter((b) => w.split('+').includes(b.id)));
const rows: string[][] = [];
const half = process.argv[6]?.split('/').map(Number);
for (const [i, builds] of sets.entries()) {
  if (half && i % half[1]! !== half[0]) continue;
  if (builds.some((b) => b.noAttack) && builds.some((b) => b.weapon)) continue;
  for (const name of bots) {
    const row = [builds.map((b) => b.name).join('+') || 'none', name];
    for (const fight of fights) {
      let [lost, won, turns, stuck] = [0, 0, 0, 0];
      const n = runs;
      for (let seed = 0; seed < n; seed++) {
        const rng = createRng(seed);
        const b = createBrawl(fight, builds);
        enemiesDecide(b);
        while (!battleResult(b) && b.tick < MAX_TURNS) resolveTurn(b, [rng() < SLIP ? pick(rng, options(b)) : BOTS[name]!(b, rng)]);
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
for (const r of [['powers', 'bot', ...fights.map((f) => f.name)], ...rows]) console.log(r.map((v) => v.padEnd(22)).join(''));
