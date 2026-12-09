// Plays every encounter with an idle, a random, a simple heuristic and a reading player. Usage: node sim.ts [runs per encounter] [reader runs]

import { ENCOUNTERS, type Encounter } from '../../../src/content/encounters.ts';
import { chooseAction } from '../../../src/logic/ai.ts';
import { type ActionDef, type Battle, type Unit, battleResult, canStep, cooldownLeft, createBattle, hitTiles, isFreeToAct, startAction, tick } from '../../../src/logic/battle.ts';
import { type Direction, HEX_DIRECTIONS, type Hex, hexAdd, hexBoard, hexDistance, hexEquals } from '../../../src/logic/hex.ts';
import { hexKey, walkDistances } from '../../../src/logic/path.ts';
import { type Rng, createRng, pick } from '../../../src/logic/random.ts';

const MAX_TICKS = 1000;
const DIRECTIONS: Direction[] = [0, 1, 2, 3, 4, 5];

type Player = (battle: Battle, hero: Unit) => void;

const idle: Player = () => {};

/** Waits or uses any ready skill (stepping included), in any legal direction, all equally likely. */
const random = (rng: Rng): Player => (battle, hero) => {
  const action = pick(rng, [null, ...hero.skills.filter((a) => cooldownLeft(battle, hero, a) === 0)]);
  if (!action) return;
  const dirs = action.effect?.type === 'move' ? DIRECTIONS.filter((d) => canStep(battle, hero, d)) : DIRECTIONS;
  if (dirs.length > 0) startAction(battle, hero.id, action, pick(rng, dirs));
};

/** An enemy has started a hit on this tile that hasn't landed yet. */
const threatened = (battle: Battle, h: Hex) =>
  battle.units.some((u) => u.team === 'enemy' && u.current && u.current.elapsed <= u.current.action.windup && u.current.tiles.some((t) => hexEquals(t, h)));

/**
 * 1. Standing on a threatened tile: step to a safe one. 2. Otherwise use an attack that would land.
 * 3. Otherwise step towards the nearest enemy, but not onto a threatened tile. Ties are broken at random.
 */
const heuristic = (rng: Rng): Player => (battle, hero) => {
  const enemies = battle.units.filter((u) => u.team === 'enemy');
  const step = hero.skills.find((a) => a.effect?.type === 'move')!;
  const steps = DIRECTIONS.filter((d) => canStep(battle, hero, d))
    .map((dir) => ({ dir, pos: hexAdd(hero.pos, HEX_DIRECTIONS[dir]!) }))
    .filter((s) => !threatened(battle, s.pos));
  if (threatened(battle, hero.pos) && steps.length > 0) return startAction(battle, hero.id, step, pick(rng, steps).dir);

  const attacks = hero.skills
    .filter((a) => cooldownLeft(battle, hero, a) === 0)
    .flatMap((action) => DIRECTIONS.map((dir) => ({ action, dir })))
    .filter(({ action, dir }) => hitTiles(battle, hero.pos, action, dir).some((h) => enemies.some((e) => hexEquals(e.pos, h))));
  if (attacks.length > 0) {
    const { action, dir } = pick(rng, attacks);
    return startAction(battle, hero.id, action, dir);
  }

  const paths = enemies.map((e) => walkDistances(battle, e.pos));
  const distance = (h: Hex) => Math.min(...paths.map((p) => p.get(hexKey(h)) ?? Infinity));
  const nearest = Math.min(distance(hero.pos) - 1, ...steps.map((s) => distance(s.pos)));
  const closer = steps.filter((s) => distance(s.pos) === nearest);
  if (closer.length > 0) startAction(battle, hero.id, step, pick(rng, closer).dir);
};

/** Idle enemies decide. Like in the game, this comes before the player each tick. */
function enemiesDecide(battle: Battle): void {
  for (const unit of battle.units) {
    const choice = unit.team === 'enemy' ? chooseAction(battle, unit) : null;
    if (choice) startAction(battle, unit.id, choice.action, choice.dir);
  }
}

/** How many ticks ahead the reader plans, how many lines of play it follows, and how often it slips up. */
const READ_AHEAD = 8;
const READ_LINES = 6;
const READ_SLIP = 0.1;

type Option = { action: ActionDef; dir: Direction } | null;

const copyOf = (battle: Battle): Battle => ({
  ...battle,
  units: battle.units.map((u) => ({
    ...u,
    statuses: u.statuses.map((s) => ({ ...s })),
    cooldowns: { ...u.cooldowns },
    current: u.current && { ...u.current },
  })),
});
const heroOf = (battle: Battle) => battle.units.find((u) => u.team === 'player');

/** Wait, every step, and every attack at or right next to an enemy. */
function optionsFor(battle: Battle, hero: Unit): Option[] {
  const enemies = battle.units.filter((u) => u.team === 'enemy');
  const near = (h: Hex) => enemies.some((e) => hexDistance(e.pos, h) <= 1);
  const ready = hero.skills.filter((a) => cooldownLeft(battle, hero, a) === 0);
  const all = ready.flatMap((action) => DIRECTIONS.map((dir) => ({ action, dir })));
  return [
    null,
    ...all.filter(({ action, dir }) => (action.effect?.type === 'move' ? canStep(battle, hero, dir) : hitTiles(battle, hero.pos, action, dir).some(near))),
  ];
}

/** The battle after the player does `option`, up to their next decision. */
function afterOption(battle: Battle, option: Option): Battle {
  const b = copyOf(battle);
  const hero = heroOf(b)!;
  if (option) startAction(b, hero.id, option.action, option.dir);
  do {
    tick(b);
    if (battleResult(b)) break;
    enemiesDecide(b);
  } while (!isFreeToAct(hero));
  return b;
}

/** How good a position is for the player: their HP, the enemies' HP, and (slightly) being close and quick. */
function score(battle: Battle): number {
  const hero = heroOf(battle);
  if (!hero) return -1000;
  const enemies = battle.units.filter((u) => u.team === 'enemy');
  const closest = Math.min(...enemies.map((e) => hexDistance(e.pos, hero.pos)), 99);
  return hero.hp - enemies.reduce((sum, e) => sum + e.hp / 2 + 8, 0) - (enemies.length ? closest * 0.3 : 0) - battle.tick * 0.1;
}

/** Plans ahead, knowing exactly what enemies will do, but slips up now and then: a good player who isn't perfect. */
const reader = (rng: Rng): Player => (battle, hero) => {
  const options = optionsFor(battle, hero);
  let choice: Option;
  if (rng() < READ_SLIP) choice = pick(rng, options);
  else {
    const limit = battle.tick + READ_AHEAD;
    let lines = options.map((first) => ({ first, b: afterOption(battle, first) }));
    for (;;) {
      lines = lines.sort((x, y) => score(y.b) - score(x.b)).slice(0, READ_LINES);
      if (lines.every(({ b }) => battleResult(b) || b.tick >= limit)) break;
      lines = lines.flatMap((line) =>
        battleResult(line.b) || line.b.tick >= limit ? [line] : optionsFor(line.b, heroOf(line.b)!).map((o) => ({ first: line.first, b: afterOption(line.b, o) })),
      );
    }
    choice = lines[0]!.first;
  }
  if (choice) startAction(battle, hero.id, choice.action, choice.dir);
};

const PLAYERS = { idle: () => idle, random, heuristic, reader };

function fight(encounter: Encounter, player: Player) {
  const battle = createBattle(hexBoard(...encounter.board), encounter.units, encounter.obstacles);
  while (!battleResult(battle) && battle.tick < MAX_TICKS) {
    enemiesDecide(battle);
    const hero = heroOf(battle);
    if (hero && isFreeToAct(hero)) player(battle, hero);
    tick(battle);
  }
  return { result: battleResult(battle) ?? 'unfinished', ticks: battle.tick, hp: heroOf(battle)?.hp ?? 0 };
}

const runs = Number(process.argv[2] ?? 500);
// The reader is slow, so it plays fewer fights (0 skips it).
const readerRuns = Number(process.argv[3] ?? 20);
if (!Number.isInteger(runs) || runs < 1 || !Number.isInteger(readerRuns) || readerRuns < 0) throw new Error('Usage: node sim.ts [runs per encounter] [reader runs]');
const RUNS = { idle: 1, random: runs, heuristic: runs, reader: readerRuns };

const rows = ENCOUNTERS.flatMap((encounter) =>
  (['idle', 'random', 'heuristic', 'reader'] as const).filter((name) => RUNS[name] > 0).map((name) => {
    const results = Array.from({ length: RUNS[name] }, (_, seed) => {
      try {
        return fight(encounter, PLAYERS[name](createRng(seed)));
      } catch (error) {
        throw new Error(`Crash in "${encounter.name}", ${name} player, seed ${seed}`, { cause: error });
      }
    });
    const ticks = results.map((r) => r.ticks).sort((a, b) => a - b);
    const won = results.filter((r) => r.result === 'won');
    const count = (result: string) => results.filter((r) => r.result === result).length;
    return {
      encounter: encounter.name,
      tier: encounter.tier,
      player: name,
      runs: results.length,
      won: won.length,
      'win %': Math.round((won.length / results.length) * 100),
      lost: count('lost'),
      unfinished: count('unfinished'),
      'median ticks': ticks[Math.floor(ticks.length / 2)],
      'max ticks': ticks.at(-1),
      'avg HP left (wins)': won.length ? Math.round(won.reduce((sum, r) => sum + r.hp, 0) / won.length) : '-',
    };
  }),
);
console.table(rows);
