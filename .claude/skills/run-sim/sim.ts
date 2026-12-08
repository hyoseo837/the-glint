// Plays every encounter with an idle and a random player. Usage: node sim.ts [random runs per encounter]

import { ENCOUNTERS, type Encounter } from '../../../src/content/encounters.ts';
import { chooseAction } from '../../../src/logic/ai.ts';
import { type Battle, type Unit, battleResult, canStep, cooldownLeft, createBattle, isFreeToAct, startAction, tick } from '../../../src/logic/battle.ts';
import { type Direction, hexBoard } from '../../../src/logic/hex.ts';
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
if (!Number.isInteger(runs) || runs < 1) throw new Error('Usage: node sim.ts [random runs per encounter]');

const rows = ENCOUNTERS.flatMap((encounter) =>
  (['idle', 'random'] as const).map((name) => {
    const results = Array.from({ length: name === 'idle' ? 1 : runs }, (_, seed) => {
      try {
        return fight(encounter, name === 'idle' ? idle : random(createRng(seed)));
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
      lost: count('lost'),
      unfinished: count('unfinished'),
      'median ticks': ticks[Math.floor(ticks.length / 2)],
      'max ticks': ticks.at(-1),
      'avg HP left (wins)': won.length ? Math.round(won.reduce((sum, r) => sum + r.hp, 0) / won.length) : '-',
    };
  }),
);
console.table(rows);
