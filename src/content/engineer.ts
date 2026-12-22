// What the Engineer nodes do in a fight (docs/plans/engineer-tree.md). Numbers are stand-ins.

import type { ActionDef, Effect } from '../logic/battle.ts';
import type { Trigger } from '../logic/triggers.ts';
import { INSTANT } from './actions.ts';
import type { Build } from './brawl.ts';

const swift = (id: string, effect: Effect, extra: Partial<ActionDef> = {}): ActionDef => ({ id, ...INSTANT, tags: ['swift'], effect, ...extra });

export const SAW = swift('saw module', { type: 'temper', module: 'saw' }, { scrap: 1 });
export const VIBRATION = swift('vibration module', { type: 'temper', module: 'vibration' }, { scrap: 1 });
export const HEAT = swift('heat module', { type: 'temper', module: 'heat' }, { scrap: 1 });
export const NAILS = swift('nail gun', { type: 'temper', module: 'nails' }, { scrap: 2 });
export const OVERDRIVE = swift('overdrive', { type: 'overdrive' }, { cooldown: 3 });
export const RIP_OUT: ActionDef = { id: 'rip out', ...INSTANT, cooldown: 2, tags: ['sharp'], effect: { type: 'ripOut' } };
export const STOKE = swift('stoke', { type: 'stoke' }, { cooldown: 2 });
export const VENT = swift('vent', { type: 'vent' });
export const MAGNET_PULL = swift('magnet pull', { type: 'magnet', pull: true }, { cooldown: 2 });
export const MAGNET_PUSH = swift('magnet push', { type: 'magnet', pull: false }, { cooldown: 2 });
export const REPULSE = swift('repulse', { type: 'repulse' }, { cooldown: 3 });
export const ELECTROMAGNET = swift('electromagnet', { type: 'electromagnet' }, { pp: 1 });

const mastery = (goal: number, event: Trigger['on'], counts: string, gives: string, gain: Pick<Build, 'skills' | 'triggers' | 'perks'>, when: Omit<Trigger, 'do' | 'on'> = {}) => ({ goal, when: { on: event, ...when }, counts, gives, ...gain });
const casts = (...ids: string[]) => ({ skills: ids });

export const ENGINEER_BUILDS: Build[] = [
  // --- Entry ---
  { id: 'e-1', name: 'Scrap and Workbench', text: 'Start fights with 2 Scrap; 1 more for each cracked rock or enemy Block broken. Once a turn, breaking a rock doesn’t end the turn.', perks: { scrapper: 2 } },
  { id: 'e-demolition-sight', name: 'Demolition Sight', text: '40% more against Block.', perks: { demolition: 40 } },
  { id: 'e-reinforced-tools', name: 'Reinforced Tools', text: 'Your constructs have 8 more HP; 3 more weapon damage while holding a module.', perks: { toolDamage: 3, toughBuild: 8 } },
  { id: 'e-piston-arm', name: 'Piston Arm', text: 'Your collisions deal 25% more. Pushing an enemy into something gives 1 Scrap, once a turn.', perks: { collidePct: 25, piston: 1 } },
  { id: 'e-circuit-tuning', name: 'Circuit Tuning', text: 'Your first Scrap skill each fight costs 1 less.', perks: { tuned: 1 } },

  // --- Axis 1: Field Forging ---
  { id: 'e-field-tempering', name: 'Field Tempering', text: 'Swift, 1 Scrap: fit a module on your weapon for 3 turns. Saw: Sharp, 25% more from behind. Vibration: Blunt, pushes 1. Heat: Internal, 1 Heat a hit.', adds: SAW, grants: [VIBRATION, HEAT], mastery: mastery(40, 'use', 'modules fitted', 'they last 4 turns', { perks: { longTemper: 1 } }, casts('saw module', 'vibration module', 'heat module')) },
  { id: 'e-hot-weld', name: 'Hot Weld', text: 'Heat module: 3 more damage per Heat.', perks: { hotWeld: 3 } },
  { id: 'e-module-rack', name: 'Module Rack', text: 'Hold two different modules at once.', perks: { rack: 1 }, mastery: mastery(35, 'turn', 'turns', '7 Block when your action ends while holding two', { perks: { rackBlock: 7 } }) },
  { id: 'e-alloy-synergy', name: 'Alloy Synergy', text: '20% more on your free attack with two modules.', perks: { alloy: 20 } },
  { id: 'e-quick-swap', name: 'Quick Swap', text: 'Your first module each turn costs no Scrap; one swapped out fires a parting shot on your next hit (Saw: 1 Bleed; Vibration: push 1 more; Heat: 2 Heat).', perks: { freeSwaps: 1, partingShot: 1 }, mastery: mastery(30, 'use', 'modules fitted', '1 Momentum when you swap twice in a turn', { perks: { swapMomentum: 1 } }, casts('saw module', 'vibration module', 'heat module')) },
  { id: 'e-hot-swap', name: 'Hot Swap', text: 'Swapping into Heat gives 2 Heat.', perks: { hotSwap: 2 } },
  { id: 'e-ready-rack', name: 'Ready Rack', text: 'Start fights with the Saw fitted.', perks: { readySaw: 1 } },
  { id: 'e-clean-change', name: 'Clean Change', text: 'A swap removes your newest debuff, once a turn.', perks: { cleanChange: 1 } },
  { id: 'e-rhythm', name: 'Rhythm', text: '15% more per swap this turn, up to 45%.', perks: { rhythm: 15 } },
  { id: 'e-overdrive', name: 'Overdrive', text: 'A skill. Swift: your next attack deals 30% more. Ready every fourth turn.', adds: OVERDRIVE, mastery: mastery(15, 'use', 'overdrives', 'it is ready a turn sooner', { skills: { overdrive: { cooldown: 2 } } }, casts('overdrive')) },
  { id: 'e-fast-hands', name: 'Fast Hands', text: 'Overdrive also gives 1 Momentum.', perks: { fastHands: 1 } },
  { id: 'e-module-juggler', name: 'Module Juggler', text: 'Hold all three modules; each swap in a turn adds 20% to your next hit, which makes its target Vulnerable just before. Module pairs resonate for free.', perks: { rack: 1, juggle: 20 }, mastery: mastery(30, 'use', 'modules fitted', 'two free swaps a turn', { perks: { freeSwaps: 1 } }, casts('saw module', 'vibration module', 'heat module')) },
  { id: 'e-saw-vibration-resonance', name: 'Saw-Vibration Resonance', text: 'A push from behind into a wall Dazes (your pushes into walls already do).' },
  { id: 'e-vibration-heat-resonance', name: 'Vibration-Heat Resonance', text: 'With both fitted, pushed enemies deal 10 Internal around them.', perks: { vibeHeat: 1 } },
  { id: 'e-heat-saw-resonance', name: 'Heat-Saw Resonance', text: 'With both fitted, 40% more Crit Damage on Bleeding or Burning enemies.', perks: { heatSaw: 1 } },

  // Nails.
  { id: 'e-nail-driver', name: 'Nail Driver', text: 'A module for 2 Scrap: your free attack fires 3 nails of 7, 2 tiles straight. A target with something behind it is pinned (Rooted).', grants: [NAILS], mastery: mastery(35, 'hit', 'hits', '3 more per nail', { perks: { nailUp: 30 } }) },
  { id: 'e-long-barrel', name: 'Long Barrel', text: 'Nails reach 3.', perks: { longNail: 1 } },
  { id: 'e-last-nail', name: 'Last Nail', text: 'The last nail ignores Defense.', perks: { lastNail: 1 } },
  { id: 'e-nail-wall', name: 'Nail Wall', text: 'Pinned enemies stay a wall: they can’t be pushed.', perks: { nailWall: 1 } },
  { id: 'e-armour-nails', name: 'Armour Nails', text: 'Nails break Block half again as fast.', perks: { sacredNail: 1 } },
  { id: 'e-rip-out', name: 'Rip Out', text: 'A skill: every Rooted enemy within 4 takes 20 Sharp and is pulled 1. Ready every third turn.', adds: RIP_OUT, mastery: mastery(15, 'use', 'pulls', 'it is ready every other turn', { skills: { 'rip out': { cooldown: 1 } } }, casts('rip out')) },
  { id: 'e-barbs', name: 'Barbs', text: 'Rip Out adds 1 Bleed.', perks: { ripBleed: 1 } },
  { id: 'e-heavy-magazine', name: 'Heavy Magazine', text: 'Oath: nails deal 15% less each.', perks: { lightNails: 15 }, mastery: mastery(20, 'kill', 'kills', 'only 5% less', { perks: { lightNails: -10 } }) },
  { id: 'e-rivet-storm', name: 'Rivet Storm', text: 'The nail gun fires 4 nails; all 4 into a pinned target Daze it.', perks: { storm4: 1 }, mastery: mastery(20, 'hit', 'hits', '5 more per nail', { perks: { nailUp: 50 } }) },

  // Battle forging.
  { id: 'e-keen-saw', name: 'Keen Saw', text: 'Saw: 35% more Crit Damage, and crits add 1 Bleed.', perks: { keenSaw: 35 } },
  { id: 'e-practised-tempering', name: 'Practised Tempering', text: 'Each swap: 6 Block when your action ends.', perks: { practised: 6 } },
  { id: 'e-high-output-vibration', name: 'High-Output Vibration', text: 'Vibration pushes 1 further and Chills.', perks: { highOutput: 1 } },
  { id: 'e-hit-tempering', name: 'Hit Tempering', text: 'While holding a module, take 25% less, and each hit on you adds 2 Heat (once per enemy per turn).', perks: { hitTemper: 25 }, mastery: mastery(30, 'hurt', 'hits taken', 'each adds 4 Block when your action ends', { perks: { hitTemperBlock: 4 } }) },
  { id: 'e-heat-keep', name: 'Heat Keep', text: 'Heat doesn’t fade.', perks: { heatKeep: 1 } },
  { id: 'e-tempered-body', name: 'Tempered Body', text: 'Max HP +20; Defense +1 while holding a module.', perks: { temperedDef: 10 } },
  { id: 'e-heat-coating', name: 'Heat Coating', text: 'Take 75% less from Burn, and gain 1 Heat each turn while Burning.', perks: { heatCoat: 1 } },
  { id: 'e-preheat', name: 'Preheat', text: 'At 3 Heat you Overheat: your melee hits add 16 past Defense and make their target Vulnerable just before, once per enemy per turn.', perks: { preheat: 160 }, mastery: mastery(30, 'hit', 'hits', '10 Block when your action ends Overheated', { perks: { preheatBlock: 10 } }) },
  { id: 'e-rapid-preheat', name: 'Rapid Preheat', text: 'Fitting the Heat module gives 2 Heat.', perks: { rapidHeat: 2 } },
  { id: 'e-heat-shield', name: 'Heat Shield', text: 'Ending your action Overheated: 9 Block.', perks: { heatShield: 9 } },
  { id: 'e-melt-strike', name: 'Melt Strike', text: 'Overheated hits take 2 Defense off for the fight.', perks: { meltStrike: 20 } },
  { id: 'e-incandescent', name: 'Incandescent', text: '45% more Crit Damage while Overheated.', perks: { incandescent: 45 } },
  { id: 'e-stoke', name: 'Stoke', text: 'A skill. Swift: 2 Heat and 5 Block. Ready every third turn.', adds: STOKE, mastery: mastery(15, 'use', 'stokes', 'it is ready every other turn', { skills: { stoke: { cooldown: 1 } } }, casts('stoke')) },
  { id: 'e-bellows', name: 'Bellows', text: 'Stoke gives 1 more Heat.', perks: { bellows: 1 } },
  { id: 'e-critical-warning', name: 'Critical Warning', text: 'Oath: Overheated for a third turn without venting burns you for 12% of Max HP.', perks: { warning: 12 }, mastery: mastery(20, 'kill', 'kills', 'only 6%', { perks: { warning: -6 } }) },
  { id: 'e-furnace-smith', name: 'Furnace Smith', text: 'While Overheated you can Vent (Swift): spend all Heat for 52 Internal down a line of 3, past Defense, melting rocks and Block.', grants: [VENT], perks: { vent: 520 }, mastery: mastery(20, 'use', 'vents', '68, and they Burn', { perks: { vent: 160, ventBurn: 1 } }, casts('vent')) },

  // Magnet.
  { id: 'e-reactive-armour', name: 'Reactive Armour', text: 'Hits on you are answered with 6 Internal per Heat.', perks: { reactive: 60 } },
  { id: 'e-magnetic-core', name: 'Magnetic Core', text: 'A skill. Swift: pull an enemy within 3 two tiles, or push it two. Hits on you with a module, and what you break, give Charge (up to 5). Ready every third turn.', adds: MAGNET_PULL, grants: [MAGNET_PUSH], perks: { magnetic: 1 }, mastery: mastery(15, 'use', 'pulls', 'ready every other turn', { skills: { 'magnet pull': { cooldown: 1 }, 'magnet push': { cooldown: 1 } } }, casts('magnet pull', 'magnet push')) },
  { id: 'e-lodestone', name: 'Lodestone', text: 'Pulled enemies are Chilled.', perks: { lodestone: 1 } },
  { id: 'e-scrap-magnet', name: 'Scrap Magnet', text: 'Scrap lies nowhere yet: nothing to draw in.' },
  { id: 'e-attract-and-strike', name: 'Attract and Strike', text: '30% more on an enemy you pulled this turn.', perks: { attractStrike: 30 } },
  { id: 'e-polarity', name: 'Polarity', text: '1 Charge when you pull an enemy up to you.', perks: { polarity: 1 } },
  { id: 'e-repulse', name: 'Repulse', text: 'A skill. Swift: push everything next to you 2 tiles away. Ready every fourth turn.', adds: REPULSE, mastery: mastery(15, 'use', 'repulses', 'it is ready a turn sooner', { skills: { repulse: { cooldown: 2 } } }, casts('repulse')) },
  { id: 'e-strong-field', name: 'Strong Field', text: 'Repulse deals 8 Blunt.', perks: { strongField: 80 } },
  { id: 'e-electromagnet', name: 'Electromagnet', text: 'At 5 Charge, once a turn, spend it (Swift): pull every enemy with Block or a shield 2 tiles toward you; what collides takes damage.', grants: [ELECTROMAGNET], mastery: mastery(20, 'use', 'uses', 'every enemy within 3 is pulled', { perks: { widePull: 1 } }, casts('electromagnet')) },
];
