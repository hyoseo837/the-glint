// What the Engineer nodes do in a fight (docs/plans/engineer-tree.md). Numbers are stand-ins.

import type { ActionDef, Effect } from '../logic/battle.ts';
import type { Trigger } from '../logic/triggers.ts';
import { INSTANT, lineAttack } from './actions.ts';
import type { Build } from './brawl.ts';

const swift = (id: string, effect: Effect, extra: Partial<ActionDef> = {}): ActionDef => ({ id, ...INSTANT, tags: ['swift'], effect, ...extra });

export const SAW = swift('saw module', { type: 'temper', module: 'saw' }, { scrap: 1, pp: 3 });
export const VIBRATION = swift('vibration module', { type: 'temper', module: 'vibration' }, { scrap: 1, pp: 3 });
export const HEAT = swift('heat module', { type: 'temper', module: 'heat' }, { scrap: 1, pp: 3 });
export const NAILS = swift('nail gun', { type: 'temper', module: 'nails' }, { scrap: 2, pp: 3 });
export const OVERDRIVE = swift('overdrive', { type: 'overdrive' }, { cooldown: 3 });
export const RIP_OUT: ActionDef = { id: 'rip out', ...INSTANT, cooldown: 3, tags: ['sharp'], effect: { type: 'ripOut' } };
export const STOKE = swift('stoke', { type: 'stoke' }, { cooldown: 2 });
export const VENT = swift('vent', { type: 'vent' }, { dazes: true, extra: true });
export const MAGNET_PULL = swift('magnet pull', { type: 'magnet', pull: true }, { cooldown: 3 });
export const MAGNET_PUSH = swift('magnet push', { type: 'magnet', pull: false }, { cooldown: 3 });
export const REPULSE = swift('repulse', { type: 'repulse' }, { dazes: true, cooldown: 4 });
export const ELECTROMAGNET = swift('electromagnet', { type: 'electromagnet' }, { dazes: true, pp: 1, extra: true });
export const TURRET = swift('deploy turret', { type: 'deploy', kind: 'turret' }, { scrap: 1, pp: 3 });
export const BEACON = swift('deploy beacon', { type: 'deploy', kind: 'beacon' }, { scrap: 1, pp: 3 });
export const REMOTE_PULSE = swift('remote pulse', { type: 'remotePulse' }, { cooldown: 2 });
export const FOCUS_FIRE = swift('focus fire', { type: 'focusFire' }, { cooldown: 3 });
export const RELOCATE = swift('relocate', { type: 'relocate' }, { cooldown: 1 });
export const TEARDOWN = swift('teardown', { type: 'teardown' }, { extra: true, pp: 3 });
export const BARRICADE = swift('barricade', { type: 'deploy', kind: 'barricade' }, { scrap: 1, pp: 3 });
export const SLIDE = swift('slide', { type: 'slide', range: 2 }, { cooldown: 2 });
export const MINE = swift('mine layer', { type: 'mine', range: 2 }, { scrap: 1, cooldown: 2 });
export const CRATE = swift('crate', { type: 'deploy', kind: 'crate' }, { scrap: 1, cooldown: 3 });
export const DETONATE = swift('detonate mines', { type: 'detonateMines' }, { extra: true });
export const SATCHEL = swift('satchel charge', { type: 'satchel' }, { scrap: 1, cooldown: 2 });
export const LAUNCHER: ActionDef = { ...lineAttack('launcher', ['melee', 'blunt'], { powerPercent: 160, range: 1, knockback: 3, collide: 100 }), dazes: true, cooldown: 3 };
export const SCRAP_SHOT: ActionDef = { ...lineAttack('scrap shot', ['projectile', 'blunt'], { powerPercent: 240, range: 3, seeks: true }), cooldown: 2, scrap: 1 };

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
  { id: 'e-saw-vibration-resonance', name: 'Saw-Vibration Resonance', text: 'With both fitted, enemies you push get 2 Bleed.', perks: { sawVibe: 2 } },
  { id: 'e-vibration-heat-resonance', name: 'Vibration-Heat Resonance', text: 'With both fitted, pushed enemies deal 10 Internal around them.', perks: { vibeHeat: 1 } },
  { id: 'e-heat-saw-resonance', name: 'Heat-Saw Resonance', text: 'With both fitted, 40% more Crit Damage on Bleeding or Burning enemies.', perks: { heatSaw: 1 } },

  // Nails.
  { id: 'e-nail-driver', name: 'Nail Driver', text: 'A module for 2 Scrap: your free attack fires 3 nails of 7, 2 tiles straight. A target with something behind it is pinned (Rooted).', grants: [NAILS], mastery: mastery(35, 'hit', 'hits', '3 more per nail', { perks: { nailUp: 30 } }) },
  { id: 'e-long-barrel', name: 'Long Barrel', text: 'Nails reach 3.', perks: { longNail: 1 } },
  { id: 'e-last-nail', name: 'Last Nail', text: 'The last nail ignores Defense.', perks: { lastNail: 1 } },
  { id: 'e-nail-wall', name: 'Nail Wall', text: 'Pinned enemies stay a wall: they can’t be pushed.', perks: { nailWall: 1 } },
  { id: 'e-armour-nails', name: 'Armour Nails', text: 'Nails break Block half again as fast.', perks: { sacredNail: 1 } },
  { id: 'e-rip-out', name: 'Rip Out', text: 'A skill: every Rooted enemy within 4 takes 20 Sharp and is pulled 1. Ready every fourth turn.', adds: RIP_OUT, mastery: mastery(15, 'use', 'pulls', 'it is ready every third turn', { skills: { 'rip out': { cooldown: 2 } } }, casts('rip out')) },
  { id: 'e-barbs', name: 'Barbs', text: 'Rip Out adds 1 Bleed.', perks: { ripBleed: 1 } },
  { id: 'e-heavy-magazine', name: 'Heavy Magazine', text: 'Oath: nails deal 15% less each.', perks: { lightNails: 15 }, mastery: mastery(20, 'kill', 'kills', 'only 5% less', { perks: { lightNails: -10 } }) },
  { id: 'e-rivet-storm', name: 'Rivet Storm', text: 'The nail gun fires 4 nails; all 4 into a pinned target make it Vulnerable.', perks: { storm4: 1 }, mastery: mastery(20, 'hit', 'hits', '5 more per nail', { perks: { nailUp: 50 } }) },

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
  { id: 'e-magnetic-core', name: 'Magnetic Core', text: 'A skill. Swift: pull an enemy within 3 two tiles, or push it two. Hits on you with a module, and what you break, give Charge (up to 5). Ready every fourth turn.', adds: MAGNET_PULL, grants: [MAGNET_PUSH], perks: { magnetic: 1 }, mastery: mastery(15, 'use', 'pulls', 'ready every third turn', { skills: { 'magnet pull': { cooldown: 2 }, 'magnet push': { cooldown: 2 } } }, casts('magnet pull', 'magnet push')) },
  { id: 'e-lodestone', name: 'Lodestone', text: 'Pulled enemies are Chilled.', perks: { lodestone: 1 } },
  { id: 'e-scrap-magnet', name: 'Scrap Magnet', text: 'Scrap lies nowhere yet: nothing to draw in.' },
  { id: 'e-attract-and-strike', name: 'Attract and Strike', text: '30% more on an enemy you pulled this turn.', perks: { attractStrike: 30 } },
  { id: 'e-polarity', name: 'Polarity', text: '1 Charge when you pull an enemy up to you.', perks: { polarity: 1 } },
  { id: 'e-repulse', name: 'Repulse', text: 'A skill. Swift: push everything next to you 2 tiles away. Ready every fifth turn. Into something solid, its push Dazes.', adds: REPULSE, mastery: mastery(15, 'use', 'repulses', 'it is ready a turn sooner', { skills: { repulse: { cooldown: 3 } } }, casts('repulse')) },
  { id: 'e-strong-field', name: 'Strong Field', text: 'Repulse deals 8 Blunt.', perks: { strongField: 80 } },
  { id: 'e-electromagnet', name: 'Electromagnet', text: 'At 5 Charge, once a turn, spend it (Swift): pull every enemy with Block or a shield 2 tiles toward you; what collides takes damage. Into something solid, its push Dazes.', grants: [ELECTROMAGNET], mastery: mastery(20, 'use', 'uses', 'every enemy within 3 is pulled', { perks: { widePull: 1 } }, casts('electromagnet')) },

  // --- Axis 2: Turrets and Beacons ---
  { id: 'e-deploy', name: 'Deploy', text: 'Swift, 1 Scrap: place a turret or a beacon within 2, up to 2 of each. Hit a beacon and every turret within 3 of it fires 17 at the nearest enemy within 4.', adds: TURRET, grants: [BEACON], perks: { deployer: 1 }, mastery: mastery(50, 'use', 'constructs built', 'turrets deal 4 more', { perks: { turretUp: 40 } }, casts('deploy turret', 'deploy beacon')) },
  { id: 'e-long-barrel-2', name: 'Long Barrel', text: 'Turrets reach 5 and crit 25% harder.', perks: { longAim: 25 } },
  { id: 'e-signal-amp', name: 'Signal Amp', text: 'Beacons reach 4. Hitting one with a module fitted gives the shots that module’s trait.', perks: { pulseUp: 1, signalAmp: 1 }, mastery: mastery(30, 'use', 'pulses started', 'that hit doesn’t end the turn, once a turn', { perks: { swiftSignal: 1 } }, casts('punch')) },
  { id: 'e-wide-broadcast', name: 'Wide Broadcast', text: 'Beacons reach 5.', perks: { pulseUp: 1 } },
  { id: 'e-relay', name: 'Relay', text: 'A beacon within another’s pulse pulses too.', perks: { relay: 1 }, mastery: mastery(30, 'turn', 'turns', '6 Block for each relay', { perks: { relayBlock: 6 } }) },
  { id: 'e-overcharge', name: 'Overcharge', text: '2 relays in a turn: 1 Scrap next turn.', perks: { overcharge: 1 } },
  { id: 'e-field-lines', name: 'Field Lines', text: 'Enemies on a straight line between two beacons take 12 per pulse.', perks: { fieldLines: 120 } },
  { id: 'e-synced-aim', name: 'Synced Aim', text: 'A relay aims turrets at the weakest enemy and makes it Vulnerable, once a turn.', perks: { synced: 1 } },
  { id: 'e-efficient-relay', name: 'Efficient Relay', text: 'Relayed pulses don’t count against a beacon’s limit.', perks: { efficient: 1 } },
  { id: 'e-remote-pulse', name: 'Remote Pulse', text: 'A skill. Swift: set off one of your beacons, wherever it is. Ready every third turn.', adds: REMOTE_PULSE, mastery: mastery(15, 'use', 'remote pulses', 'it is ready every other turn', { skills: { 'remote pulse': { cooldown: 1 } } }, casts('remote pulse')) },
  { id: 'e-clean-signal', name: 'Clean Signal', text: 'Turrets answering Remote Pulse deal 20% more.', perks: { cleanSignal: 20 } },
  { id: 'e-chain-grid', name: 'Chain Grid', text: 'Relayed pulses fire turrets twice; with 2 beacons the oldest pulses at your turn start; enemies in a pulse are Vulnerable.', perks: { grid: 1 }, mastery: mastery(30, 'use', 'constructs built', '3 turrets and 3 beacons', { perks: { moreBuilds: 1 } }, casts('deploy turret', 'deploy beacon')) },
  { id: 'e-amplified-fire', name: 'Amplified Fire', text: 'Turrets deal 25% more.', perks: { amplified: 25 } },
  { id: 'e-interference', name: 'Interference', text: 'Enemies in a pulse have 2 less Defense that turn.', perks: { interference: 1 } },
  { id: 'e-backflow', name: 'Backflow', text: 'Setting a beacon off by hitting it: 6 Block when your action ends.', perks: { backflowBlock: 6 } },
  { id: 'e-impact-sensor', name: 'Impact Sensor', text: 'Beacons also pulse when an enemy hits them, when a unit is thrown into them, and once for each of your hits. Up to 4 pulses a turn.', perks: { sensor: 1 }, mastery: mastery(40, 'use', 'constructs built', 'every 3rd sensor pulse gives 1 Scrap, once a turn', { perks: { sensorScrap: 1 } }, casts('deploy turret', 'deploy beacon')) },
  { id: 'e-hypersensitive', name: 'Hypersensitive', text: '6 pulses per beacon a turn.', perks: { hyper: 6 } },
  { id: 'e-shock-return', name: 'Shock Return', text: 'An enemy hitting your construct takes 14 back, and the nearest beacon pulses.', perks: { shockReturn: 140 } },
  { id: 'e-combo-sync', name: 'Combo Sync', text: '3 hits on one enemy: the nearest beacon pulses, once a turn.', perks: { comboSync: 1 } },
  { id: 'e-cooling', name: 'Cooling', text: 'A turret that fires 3 times in a turn: 7 Block for it and you.', perks: { cooling: 7 } },
  { id: 'e-focus-fire', name: 'Focus Fire', text: 'A skill. Swift: every turret that can reach it shoots an enemy you choose. Ready every fourth turn.', adds: FOCUS_FIRE, mastery: mastery(15, 'use', 'volleys', 'it is ready every third turn', { skills: { 'focus fire': { cooldown: 2 } } }, casts('focus fire')) },
  { id: 'e-tracer', name: 'Tracer', text: 'The enemy you Focus Fire on is Vulnerable first.', perks: { tracer: 1 } },
  { id: 'e-light-beacons', name: 'Light Beacons', text: 'Oath: beacons have 8 HP.', perks: { lightBeacons: 8 }, mastery: mastery(20, 'use', 'volleys', '12 HP', { perks: { lightBeacons: 4 } }, casts('focus fire')) },
  { id: 'e-resonant-gatling', name: 'Resonant Gatling', text: 'A turret’s shots in one turn grow 25% each; they make targets Vulnerable just before, once per enemy per turn.', perks: { gatling: 1 }, mastery: mastery(20, 'use', 'volleys', 'shots pierce 30% of Defense and crit 35% harder', { perks: { pierceShot: 1 } }, casts('focus fire')) },

  // Upgrades.
  { id: 'e-emergency-drop', name: 'Emergency Drop', text: 'The first Deploy each fight is free.', perks: { freeDeploy: 1 } },
  { id: 'e-dug-in', name: 'Dug In', text: '4 Block per construct beside you when your action ends.', perks: { dugIn: 4 } },
  { id: 'e-proximity-pulse', name: 'Proximity Pulse', text: 'An enemy ending its move next to a beacon sets it off, once a turn.', perks: { proximity: 1 } },
  { id: 'e-field-upgrade', name: 'Field Upgrade', text: 'Deploy on your own construct next to you upgrades it: 15 more HP, full repair; turrets deal 35% more; beacons also zap what’s beside them.', perks: { upgrade: 1 }, mastery: mastery(25, 'use', 'deploys', 'a destroyed upgraded one drops 1 Scrap', { perks: { levelScrap: 1 } }, casts('deploy turret', 'deploy beacon')) },
  { id: 'e-remote-mod', name: 'Remote Mod', text: 'Upgrade within 3.', perks: { remoteMod: 1 } },
  { id: 'e-heavy-turret', name: 'Heavy Turret', text: 'Upgraded turrets deal 40% to units next to their target.', perks: { heavyTurret: 1 } },
  { id: 'e-shield-generator', name: 'Shield Generator', text: 'Upgrading gives the construct and you a shield, twice a fight.', perks: { shieldGen: 2 } },
  { id: 'e-mana-rewiring', name: 'Mana Rewiring', text: 'Oath: Max Mana -1.', mastery: mastery(20, 'use', 'constructs built', 'the Max Mana comes back', { perks: { manaBack: 1 } }, casts('deploy turret', 'deploy beacon')) },
  { id: 'e-tool-belt', name: 'Tool Belt', text: '+1 skill slot. Use 2 different skills in a turn: 7 Block.', perks: { slots: 1, beltBlock: 7 }, mastery: mastery(30, 'use', 'skills used', '1 Momentum on using 3 different ones', { perks: { beltMomentum: 1 } }) },
  { id: 'e-tactical-belt', name: 'Tactical Belt', text: 'Your Step on a fight’s first turn is Swift.', perks: { openStep: 1 } },
  { id: 'e-mobile-maintenance', name: 'Mobile Maintenance', text: '3 Block per skill used when your action ends.', perks: { maintenance: 3 } },
  { id: 'e-multitask', name: 'Multitask', text: 'After 2 different skills in a turn, the next costs 1 less Scrap or Mana.', perks: { multitask: 1 } },
  { id: 'e-gear-mastery', name: 'Gear Mastery', text: '6% more damage and Crit Damage per skill you brought.', perks: { gear: 6 } },
  { id: 'e-relocate', name: 'Relocate', text: 'A skill. Swift: move one of your constructs up to 3 tiles. Ready every other turn.', adds: RELOCATE, mastery: mastery(15, 'use', 'moves', 'ready every turn', { skills: { relocate: { cooldown: 0 } } }, casts('relocate')) },
  { id: 'e-well-oiled', name: 'Well Oiled', text: 'A relocated construct regains 5 HP.', perks: { wellOiled: 5 } },
  { id: 'e-heavy-frame', name: 'Heavy Frame', text: 'Oath: your Step is ready only every other turn.', skills: { step: { cooldown: 1 } }, mastery: mastery(15, 'use', 'upgrades', 'the Step comes back', { skills: { step: { cooldown: 0 } } }, casts('deploy turret', 'deploy beacon')) },
  { id: 'e-mobile-fortress', name: 'Mobile Fortress', text: '+1 more skill slot; constructs reach level 3 (turrets fire twice, beacons reach 5). Beside your construct take 25% less and can’t be pushed.', perks: { slots: 1, fortress: 1 }, mastery: mastery(20, 'use', 'deploys', 'each upgrade: 6 more Block every turn', { perks: { upgradeBlock: 6 } }, casts('deploy turret', 'deploy beacon')) },
  { id: 'e-repair-drone', name: 'Repair Drone', text: 'Constructs repair 5 when your action ends.', perks: { repair: 5 } },
  { id: 'e-teardown', name: 'Teardown', text: 'Swift: tear down your construct within 2. Its Scrap comes back; 16 Blunt shrapnel to enemies beside it, pushed 1.', grants: [TEARDOWN], mastery: mastery(25, 'use', 'teardowns', '8 Block when your action ends', { perks: { teardownBlock: 8 } }, casts('teardown')) },
  { id: 'e-shrapnel-spray', name: 'Shrapnel Spray', text: 'Teardown deals 24 and 2 Bleed.', perks: { shrapnelSpray: 240 } },
  { id: 'e-tactical-retreat', name: 'Tactical Retreat', text: 'A Swift Step after a teardown, once a turn.', perks: { retreat: 1 } },
  { id: 'e-unstable-core', name: 'Unstable Core', text: 'Constructs at half HP when your action ends explode twice as hard.', perks: { unstable: 1 } },
  { id: 'e-salvage', name: 'Salvage', text: '1 extra Scrap per teardown, once a turn.', perks: { salvage: 1 } },
  { id: 'e-scrap-shot', name: 'Scrap Shot', text: 'A skill, 1 Scrap: 24 Blunt damage to an enemy within 3. A kill gives the Scrap back. Ready every third turn.', adds: SCRAP_SHOT, mastery: mastery(20, 'hit', 'shots that hit', 'it deals 4 more', { skills: { 'scrap shot': { add: { powerPercent: 40 } } } }, casts('scrap shot')) },
  { id: 'e-sharp-edges', name: 'Sharp Edges', text: 'Scrap Shot adds 1 Bleed.', perks: { sharpEdges: 1 } },
  { id: 'e-demolition-expert', name: 'Demolition Expert', text: 'A construct destroyed or torn down explodes: 36 past Defense within 2, Vulnerable; you get 1 Scrap and a free Deploy.', perks: { demolish: 2 }, mastery: mastery(25, 'use', 'teardowns', 'radius 3, and they Burn', { perks: { demolish: 1, demolishBurn: 1 } }, casts('teardown')) },

  // --- Axis 3: Barricades and Mines ---
  { id: 'e-gilded-tinker', name: 'Gilded Tinker', text: '1 more weapon and turret damage per 50 gold held, up to 12.', perks: { gold: 1 } },
  { id: 'e-spare-parts', name: 'Spare Parts', text: 'Hold 10 Scrap. Each Scrap spent: 3 Block when your action ends.', perks: { scrapCap: 10, spare: 3 } },
  { id: 'e-barricade', name: 'Barricade', text: 'A skill. Swift, 1 Scrap: a 12 HP wall on an empty tile within 2, up to 3. Break it yourself and the Scrap comes back.', adds: BARRICADE, perks: { deployer: 1 }, mastery: mastery(40, 'use', 'walls built', '4 at once', { perks: { moreWalls: 1 } }, casts('barricade')) },
  { id: 'e-sturdy-frame', name: 'Sturdy Frame', text: 'Barricades have 6 more HP.', perks: { sturdy: 6 } },
  { id: 'e-reinforced-walls', name: 'Reinforced Walls', text: 'Barricades have 10 more HP; side by side they share damage. An enemy that hits one loses 1 Defense.', perks: { sturdy: 10, reinforced: 1 }, mastery: mastery(30, 'use', 'walls built', 'they mend 3 each turn', { perks: { wallMend: 3 } }, casts('barricade')) },
  { id: 'e-fast-mortar', name: 'Fast Mortar', text: 'Barricade reaches 3.', perks: { mortar: 1 } },
  { id: 'e-taunt-post', name: 'Taunt Post', text: 'Enemies beside a barricade that can’t reach you hit it (they already do).' },
  { id: 'e-overlapping-plates', name: 'Overlapping Plates', text: 'Barricades side by side give 3 Block each.', perks: { overlap: 3 } },
  { id: 'e-rebar', name: 'Rebar', text: 'Barricades can’t be pushed.', perks: { rebar: 1 } },
  { id: 'e-spiked-walls', name: 'Spiked Walls', text: 'An enemy that collides with your barricade takes double collision damage; the barricade loses 4 HP.', perks: { spiked: 1 }, mastery: mastery(30, 'slam', 'collisions', '1 Scrap back, once a turn', { perks: { spikeScrap: 1 } }) },
  { id: 'e-impact-plates', name: 'Impact Plates', text: '50% more collision damage into your barricades.', perks: { impactPlates: 50 } },
  { id: 'e-ricochet-wall', name: 'Ricochet Wall', text: 'What collides with your barricade bounces 1 back.', perks: { ricochet: 1 } },
  { id: 'e-barbs-2', name: 'Barbs', text: 'An enemy hitting a barricade takes 6 Sharp and 1 Bleed.', perks: { wallBarbs: 60 } },
  { id: 'e-splinters', name: 'Splinters', text: 'A broken barricade deals 12 Sharp to enemies beside it.', perks: { splinters: 120 } },
  { id: 'e-slide', name: 'Slide', text: 'A skill. Swift: push one of your barricades up to 2 tiles in a straight line. Ready every third turn.', adds: SLIDE, mastery: mastery(15, 'use', 'slides', 'it is ready every other turn', { skills: { slide: { cooldown: 1 } } }, casts('slide')) },
  { id: 'e-greased-rails', name: 'Greased Rails', text: 'Slide goes 3.', skills: { slide: { add: { range: 1 } } } },
  { id: 'e-crushing-walls', name: 'Crushing Walls', text: 'Hitting your barricade slides it away from you; what’s in the way is pushed. Against a wall it is crushed for 40 Blunt.', perks: { crushing: 1 }, mastery: mastery(20, 'slam', 'crushes', 'slides go 2 tiles', { perks: { longSlide: 1 } }) },

  // Mines.
  { id: 'e-quick-build', name: 'Quick Build', text: 'The first Barricade each fight is free.', perks: { quickBuild: 1 } },
  { id: 'e-cover', name: 'Cover', text: 'Beside your barricade, ranged hits deal 25% less.', perks: { cover: 25 } },
  { id: 'e-scrap-wall', name: 'Scrap Wall', text: 'Breaking your own barricade: 6 Block when your action ends.', perks: { scrapWall: 6 } },
  { id: 'e-mine-layer', name: 'Mine Layer', text: 'A skill. Swift, 1 Scrap: a mine within 2, up to 3. An enemy stepping or pushed onto it takes 20 Blunt, and those beside it are pushed 1. Ready every third turn.', adds: MINE, mastery: mastery(30, 'use', 'mines laid', 'it is ready every other turn', { skills: { 'mine layer': { cooldown: 1 } } }, casts('mine layer')) },
  { id: 'e-blast-radius', name: 'Blast Radius', text: 'Mines push 1 further.', perks: { blastRadius: 1 } },
  { id: 'e-shaped-charges', name: 'Shaped Charges', text: 'Pick the way each mine blows: it pushes 2 along that line.', perks: { shaped: 1 }, mastery: mastery(25, 'use', 'mines laid', '25% more per mine in a chain', { perks: { chainBoom: 25 } }, casts('mine layer')) },
  { id: 'e-long-shove', name: 'Long Shove', text: 'Shaped mines push 3.', perks: { longShove: 1 } },
  { id: 'e-domino-primer', name: 'Domino Primer', text: 'A mine set off by a chain pushes 1 further.', perks: { domino2: 1 } },
  { id: 'e-guide-lines', name: 'Guide Lines', text: 'Chains shown before they happen: not built yet.' },
  { id: 'e-directed-shrapnel', name: 'Directed Shrapnel', text: '30% more to the one on the mine.', perks: { directed: 30 } },
  { id: 'e-crate', name: 'Crate', text: 'A skill. Swift, 1 Scrap: a 15 HP crate within 2; enemies beside it hit it instead of you. Ready every fourth turn.', adds: CRATE, mastery: mastery(15, 'use', 'crates', 'it is ready a turn sooner', { skills: { crate: { cooldown: 2 } } }, casts('crate')) },
  { id: 'e-nailed-shut', name: 'Nailed Shut', text: 'The crate has 10 more HP.', perks: { nailedShut: 10 } },
  { id: 'e-unstable-payload', name: 'Unstable Payload', text: 'Oath: your mines hurt you (half) when you are beside them.', perks: { unstablePayload: 1 }, mastery: mastery(20, 'use', 'mines laid', 'they no longer do', { perks: { unstablePayload: -1 } }, casts('mine layer')) },
  { id: 'e-detonation-network', name: 'Detonation Network', text: 'A Swift Detonate sets off all your mines, nearest first, each 20% harder than the last. Mines reach 3.', grants: [DETONATE], perks: { longMine: 1 }, mastery: mastery(20, 'use', 'detonations', '5 mines', { perks: { moreMines: 2 } }, casts('detonate mines')) },

  // Bombs.
  { id: 'e-primer', name: 'Primer', text: 'An enemy pushed onto a mine sets it off 50% harder.', perks: { primer: 50 } },
  { id: 'e-lure', name: 'Lure', text: 'Enemies walk over mines on their way: not built (it changes how enemies think).' },
  { id: 'e-recovery', name: 'Recovery', text: 'Step onto your own mine to pick it up and get the Scrap back.', perks: { recovery: 1 } },
  { id: 'e-satchel-charge', name: 'Satchel Charge', text: 'A skill. Swift, 1 Scrap: stick a charge on an enemy beside you. After the enemies act it goes off: 30 Blunt to it and everyone beside it.', adds: SATCHEL, mastery: mastery(25, 'use', 'charges', 'it is ready every other turn', { skills: { 'satchel charge': { cooldown: 1 } } }, casts('satchel charge')) },
  { id: 'e-heavy-charge', name: 'Heavy Charge', text: '50% bigger blast.', perks: { heavyCharge: 50 } },
  { id: 'e-quick-stick', name: 'Quick Stick', text: 'Satchel Charge is ready a turn sooner.', skills: { 'satchel charge': { cooldown: 1 } } },
  { id: 'e-marked-carrier', name: 'Marked Carrier', text: 'The carrier is Vulnerable.', perks: { markedCarrier: 1 } },
  { id: 'e-wide-blast', name: 'Wide Blast', text: 'Charges reach 2 tiles, for 25% less.', perks: { wideBomb: 1 } },
  { id: 'e-launcher', name: 'Launcher', text: 'A skill: 16 Blunt damage to an enemy next to you, pushed 3; a charge on it hits 50% harder. Ready every fourth turn. Into something solid, its push Dazes.', adds: LAUNCHER, mastery: mastery(20, 'hit', 'launches that hit', 'it deals 4 more', { skills: { launcher: { add: { powerPercent: 40 } } } }, casts('launcher')) },
  { id: 'e-spring-load', name: 'Spring Load', text: 'Launcher pushes 4.', skills: { launcher: { add: { knockback: 1 } } } },
  { id: 'e-short-fuse', name: 'Short Fuse', text: 'Oath: a charge going off next to you hurts you in full.', perks: { shortFuse: 100 }, mastery: mastery(20, 'kill', 'kills', 'only half', { perks: { shortFuse: -50 } }) },
  { id: 'e-sticky-bomb', name: 'Sticky Bomb', text: 'Charges stack on one enemy (each adds 100%), drop where it dies, and you can have 3 out. Satchel Charge 3 times a turn.', perks: { sticky: 1 }, skills: { 'satchel charge': { pp: 3, cooldown: 0 } }, mastery: mastery(20, 'use', 'charges', '3 or more charges going off on one enemy Daze it', { perks: { dazeBomb: 1 } }, casts('satchel charge')) },
];
