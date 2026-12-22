// Random fights with finished builds: a crash, a turn that never ends, or a preview that lies.
// node scripts/stress.ts [fights per build, 40] [only builds whose capstone starts with this]

import { BUILDS, FIGHTS, HERO_ID, HERO_STATS, PUNCH_BUILD, brought, createBrawl } from '../src/content/brawl.ts';
import { DEV_BUILDS, TREE } from '../src/content/tree.ts';
import { type Unit, battleResult, getUnit } from '../src/logic/battle.ts';
import { createRng } from '../src/logic/random.ts';
import { buildPicks, heroFrom, newCharacter, pick } from '../src/logic/tree.ts';
import { enemiesDecide, legalChoices, preview, resolveTurn } from '../src/logic/turn.ts';

const [fights = 40, only = ''] = [Number(process.argv[2]) || 40, process.argv[3]];
const problems = new Map<string, string>();
const chosen = DEV_BUILDS.filter((d) => d.capstone.startsWith(only));

for (const d of chosen) {
  const c = newCharacter('c', 1000);
  for (const id of new Set(['t-1', 't-4', ...buildPicks(TREE, d.capstone), ...(d.also ?? [])])) pick(TREE, c, id);
  const has = heroFrom(TREE, c, HERO_STATS);
  const builds = brought(BUILDS.filter((b) => has.builds.includes(b.id)), d.attack ?? null, d.loadout).map((id) => [PUNCH_BUILD, ...BUILDS].find((b) => b.id === id)!);
  for (let seed = 0; seed < fights; seed++) {
    const rng = createRng(seed);
    try {
      const b = createBrawl(FIGHTS[seed % FIGHTS.length]!, builds, { hp: has.stats.maxHp, stats: has.stats });
      enemiesDecide(b);
      let [taps, tick] = [0, 0];
      while (!battleResult(b) && b.tick < 30) {
        const hero: Unit = getUnit(b, HERO_ID);
        const all = legalChoices(b, hero);
        const choice = all[Math.floor(rng() * all.length)]!;
        if (b.tick !== tick) [tick, taps] = [b.tick, 0];
        if (++taps > 60) throw new Error(`turn never ends, last ${choice.action.id}`);
        const [hp, before] = [hero.hp, JSON.stringify(b)];
        const seen = preview(b, choice);
        if (JSON.stringify(b) !== before) throw new Error(`preview changed something: ${choice.action.id}`);
        const foes = new Map(b.units.filter((u) => u.team === 'enemy').map((u) => [u.id, u.hp]));
        resolveTurn(b, [choice]);
        if (hero.hp !== hp - seen.hpLost + seen.healed) throw new Error(`hero HP differs: ${choice.action.id}`);
        for (const [id, was] of foes) if (was - (b.units.find((u) => u.id === id)?.hp ?? 0) !== Math.min(seen.dealt[id] ?? 0, was)) throw new Error(`HP bar differs: ${choice.action.id}`);
      }
    } catch (e) {
      const error = e as Error;
      problems.set(`${d.capstone}: ${error.message}`.slice(0, 200), `seed ${seed} ${error.stack?.split('\n')[1]?.trim()}`);
    }
  }
}
console.log(`${chosen.length} builds, ${fights} fights each:`, problems.size ? [...problems].slice(0, 25) : 'no problems');
process.exitCode = problems.size ? 1 : 0;
