// Plays every encounter with an idle, a random and a simple heuristic player. Usage: node sim.ts [runs per encounter]

import { ENCOUNTERS, type Encounter } from '../../../src/content/encounters.ts';
import { chooseAction } from '../../../src/logic/ai.ts';
import { type Battle, type Unit, battleResult, canStep, cooldownLeft, createBattle, hitTiles, isFreeToAct, startAction, tick } from '../../../src/logic/battle.ts';
import { type Direction, HEX_DIRECTIONS, type Hex, hexAdd, hexBoard, hexEquals } from '../../../src/logic/hex.ts';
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

const PLAYERS = { idle: () => idle, random, heuristic };

function fight(encounter: Encounter, player: Player) {
  const battle = createBattle(hexBoard(...encounter.board), encounter.units, encounter.obstacles);
  while (!battleResult(battle) && battle.tick < MAX_TICKS) {
    // Same order as the game: enemies decide first, then the player.
    for (const unit of battle.units) {
      const choice = unit.team === 'enemy' ? chooseAction(battle, unit) : null;
      if (choice) startAction(battle, unit.id, choice.action, choice.dir);
    }
    const hero = battle.units.find((u) => u.team === 'player');
    if (hero && isFreeToAct(hero)) player(battle, hero);
    tick(battle);
  }
  return { result: battleResult(battle) ?? 'unfinished', ticks: battle.tick, hp: battle.units.find((u) => u.team === 'player')?.hp ?? 0 };
}

const runs = Number(process.argv[2] ?? 500);
if (!Number.isInteger(runs) || runs < 1) throw new Error('Usage: node sim.ts [runs per encounter]');

const rows = ENCOUNTERS.flatMap((encounter) =>
  (['idle', 'random', 'heuristic'] as const).map((name) => {
    const results = Array.from({ length: name === 'idle' ? 1 : runs }, (_, seed) => {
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
