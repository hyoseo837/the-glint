// What the Rogue nodes do in a fight (docs/design/tree.md → 2. Rogue: axes 1 and 3). Numbers are stand-ins; the
// percentages of tree.md count against Punch, so they're doubled here (Punch is 200% of Power).

import type { ActionDef } from '../logic/battle.ts';
import type { StatusApplication } from '../logic/statuses.ts';
import { INSTANT, lineAttack } from './actions.ts';
import type { Build } from './brawl.ts';

const VULNERABLE: StatusApplication = { id: 'vulnerable', ticks: 999 };

/** Two cuts that add up to one punch; mastery adds a third. */
export const FLURRY = lineAttack('flurry', ['melee', 'sharp'], { powerPercent: 100, range: 1, hits: 2 });
/** A skill that attacks. Reaches any enemy within range. */
export const KNIFE: ActionDef = { ...lineAttack('throwing knife', ['projectile', 'internal', 'swift'], { powerPercent: 120, range: 4, seeks: true, bounce: true }), pp: 2 };
/** Through enemies, cutting each one passed. */
export const SHADOW_LEAP: ActionDef = { id: 'shadow leap', ...INSTANT, cost: 1, pp: 2, cooldown: 2, keywords: ['chip'], tags: ['sharp'], effect: { type: 'dash', range: 3, powerPercent: 170 } };
export const DECOY: ActionDef = { id: 'phantom decoy', ...INSTANT, cost: 1, cooldown: 3, tags: ['swift'], effect: { type: 'decoy' } };
export const SHADOW_SWAP: ActionDef = { id: 'shadow swap', ...INSTANT, cost: 1, extra: true, tags: ['swift'], effect: { type: 'swap' } };
/** Takes its nature from the Loot thrown. */
export const THROW_LOOT: ActionDef = { ...lineAttack('throw loot', ['projectile'], { powerPercent: 240, range: 3, seeks: true, loot: true }), extra: true };

const leap = (effect: object) => ({ 'shadow leap': { effect } });
const flurry = (effect: object) => ({ flurry: { effect } });
const knife = (effect: object) => ({ 'throwing knife': { effect } });
/** Vital Point and what hangs on it: only with a skill of its axis brought (the Price of Self-Harm goes with it). */
const VITAL = ['r-flurry', 'r-knife'];

export const ROGUE_BUILDS: Build[] = [
  // --- Entry ---
  { id: 'r-2', name: 'Weak Spot, Pommel Strike', text: 'Back attacks make the enemy Vulnerable. Kick deals 4 more.', triggers: [{ on: 'hit', when: 'back', do: [{ type: 'status', status: VULNERABLE }] }], skills: { kick: { add: { powerPercent: 40 } } } },
  { id: 'r-3', name: 'Shadow Cloak', text: 'If you Stepped or Dashed this turn, gain 5 Block when your action ends.', triggers: [{ on: 'end', when: 'moved', do: [{ type: 'block', amount: 5 }] }] },
  { id: 'r-4', name: 'Read Weakness', text: '12% more damage to Vulnerable enemies.', perks: { weakness: 12 } },
  { id: 'r-5', name: 'Nimble Body', text: '10 more Max HP. 15% more Crit Damage from behind.', perks: { backCrit: 15 } },
  { id: 'r-6', name: 'Weight of Gold', text: '1 more damage for every 50 gold you hold (up to 12).', perks: { gold: 1 } },

  // --- Axis 1: Shadow Leap ---
  { id: 'r-dash', name: 'Shadow Leap', text: 'Spend 1 Momentum: Dash 2 or 3 tiles in a straight line, through enemies, with 17 Sharp damage to each one passed. 2 PP. Ready every third turn.', adds: SHADOW_LEAP, mastery: { goal: 30, when: { on: 'hit', skills: ['shadow leap'] }, counts: 'enemies passed with Shadow Leap', gives: 'Shadow Leap reaches 4 tiles', skills: { 'shadow leap': { add: { range: 1 } } } } },
  { id: 'r-swift-step', name: 'Instant Footwork', text: 'Shadow Leap is Swift.', skills: { 'shadow leap': { tags: ['sharp', 'swift'] } } },
  { id: 'r-backstab-flow', name: 'Behind the Lines', text: 'Stopping behind an enemy you passed with Shadow Leap makes it Vulnerable.', skills: leap({ behind: true }) },
  { id: 'r-feint', name: 'Feint', text: 'Enemies you pass with Shadow Leap turn away from where you land, and their attack with them.', skills: leap({ feint: true }) },
  { id: 'r-shadow-wall', name: 'Shadow Wall', text: 'Gain 4 Block for every enemy Shadow Leap passes.', skills: leap({ wall: 4 }) },

  // The Genji path: chain pierce.
  { id: 'r-pierce', name: 'Piercing Slash', text: 'Each further enemy passed in one Shadow Leap takes 25% more. Enemies passed get an afterimage mark for the turn; passing a marked one again makes it Vulnerable just before the hit.', skills: { 'shadow leap': { effect: { marks: true }, add: { ramp: 25 } } }, mastery: { goal: 25, when: { on: 'mark' }, counts: 'marks set off', gives: 'setting off a mark also adds 1 Bleed', skills: leap({ markBleed: true }) } },
  { id: 'r-flash-chain', name: 'Flash Chain', text: 'Passing 2 or more enemies in one Shadow Leap takes 1 turn off its cooldown, once a turn.', skills: leap({ flash: true }) },
  { id: 'r-harvest', name: 'Mark Harvest', text: 'Each mark you set off adds 4 Block when your action ends.', triggers: [{ on: 'end', do: [{ type: 'block', amount: 4, per: 'setoffs' }] }] },
  { id: 'r-wind-cut', name: 'Wind Cut', text: "Marked enemies are Chilled: they can't Step on their next turn.", skills: leap({ markChill: true }) },
  { id: 'r-cutting-arc', name: 'Cutting Arc', text: 'Piercing Slash grows by 40% for each further enemy, not 25%.', skills: { 'shadow leap': { add: { ramp: 15 } } } },
  { id: 'r-sprint', name: 'Sprint', text: 'Moving 2 or more tiles in a turn arms Sprint: your next melee attack makes its target Vulnerable just before it hits, and pushes it 1 tile.', perks: { sprint: 1 }, mastery: { goal: 30, when: { on: 'sprint' }, counts: 'Sprint hits', gives: 'a Sprint push that runs into something leaves it Dazed', perks: { sprintDaze: 1 } } },
  { id: 'r-quick-step', name: 'Quick Step', text: 'Your first Step each turn is Swift.', perks: { quickStep: 1 } },
  { id: 'r-thrust', name: 'Momentum Thrust', text: '12% more damage to melee attacks and Projectiles for every tile you moved this turn.', perks: { thrust: 12 } },
  { id: 'r-deadly-exit', name: 'Deadly Exit', text: 'After a Sprint hit, you step straight back, once a turn.', perks: { deadlyExit: 1 } },
  { id: 'r-pact', name: 'Shadow Pact', text: 'Oath: you take 20% more damage from hits, while Shadow Leap is brought.', needs: ['r-dash'], perks: { taken: 20 }, mastery: { goal: 25, when: { on: 'avoided' }, counts: 'hits a shield or an Evasion Charge stopped', gives: 'only 10% more damage', perks: { taken: -10 } } },
  { id: 'r-endless', name: 'Endless Shadow', text: 'A crit or kill on the way of Shadow Leap gives back its Momentum and 1 PP, once per enemy per turn. Enemies passed lose 1 Defense for the fight (up to 4).', skills: leap({ refund: true, shred: 1 }), mastery: { goal: 15, when: { on: 'use', skills: ['shadow leap'], nth: 3 }, counts: 'turns with 3 Shadow Leaps', gives: 'each kill on a leap adds 35% to your next melee attack or Throwing Knife', skills: leap({ killBoost: 35 }) } },

  // Mirage.
  { id: 'r-mirage', name: 'Mirage', text: 'Start each fight with 1 of 2 Evasion Charges; one comes back every 3 turns. A hit of 8 or more spends one: it does nothing, and you move behind the attacker.', perks: { evadeMax: 2, evadeAt: 8 }, mastery: { goal: 20, when: { on: 'avoided' }, counts: 'hits dodged or shielded', gives: 'whoever you dodge is Vulnerable for a turn', triggers: [{ on: 'avoided', do: [{ type: 'status', status: { id: 'vulnerable', ticks: 1 } }] }] } },
  { id: 'r-lingering', name: 'Lingering Image', text: '1 more of the Evasion Charges you can hold.', perks: { evadeMax: 1 } },
  { id: 'r-quick-reset', name: 'Quick Reset', text: 'Every 2 crits bring the next of your Evasion Charges back 1 turn sooner, once a turn.', triggers: [{ on: 'crit', every: 2, perTurn: 1, do: [{ type: 'hasten' }] }] },
  { id: 'r-keen', name: 'Keen Sense', text: 'Evasion Charges answer a hit of 5 or more.', perks: { evadeAt: -3 } },
  { id: 'r-taunt', name: 'Taunting Feet', text: 'While you hold one of your Evasion Charges, the attacks of enemies next to you turn toward you when your action ends.', triggers: [{ on: 'end', do: [{ type: 'taunt', evading: true }] }] },

  // Mirage → Decoy.
  { id: 'r-decoy', name: 'Phantom Decoy', text: 'A skill. Swift, spend 1 Momentum: leave a Decoy (1 HP, 2 turns) on your tile and Step 1 tile. When you attack in melee, it also hits an enemy next to it for 10 Sharp. Ready every fourth turn.', adds: DECOY, mastery: { goal: 25, when: { on: 'hit', skills: ['phantom decoy'] }, counts: "the Decoy's hits", gives: "the Decoy's hits count as from behind", perks: { decoyBack: 1 } } },
  { id: 'r-swap', name: 'Shadow Swap', text: 'While your Decoy stands: spend 1 Momentum to trade places with it. Swift, once a turn.', needs: ['r-decoy'], grants: [SHADOW_SWAP] },
  { id: 'r-decoy-burst', name: 'Decoy Burst', text: 'A Decoy destroyed or running out deals 14 Sharp damage to the enemies next to it and makes them Vulnerable.', perks: { decoyBurst: 1 } },
  { id: 'r-double', name: 'Double Image', text: 'A new Decoy gives you and it 1 shield each.', perks: { doubleImage: 1 } },
  { id: 'r-counter', name: 'Phantom Counter', text: 'When a shield or an Evasion Charge stops a hit, a Decoy appears behind the attacker and you both counter: it is Vulnerable first, 24 Sharp each.', triggers: [{ on: 'avoided', do: [{ type: 'counter', powerPercent: 240 }] }], mastery: { goal: 20, when: { on: 'hit', skills: ['phantom counter'] }, counts: 'counters', gives: 'each counter gives 1 Momentum, once per enemy per turn', triggers: [{ on: 'hit', skills: ['phantom counter'], eachEnemy: true, do: [{ type: 'momentum', amount: 1 }] }] } },

  // Mirage → Pickpocket.
  { id: 'r-pickpocket', name: 'Pickpocket', text: "Passing an enemy with Shadow Leap, or a back attack, takes its weapon as Loot (up to 2): its attack this turn is off. Once per enemy every 3 turns. Throw Loot hits for 24 with the weapon's nature: Sharp 1 Bleed, Blunt Knockback 1, Internal past Defense.", perks: { lootMax: 2 }, grants: [THROW_LOOT], triggers: [{ on: 'hit', skills: ['shadow leap'], do: [{ type: 'steal' }] }, { on: 'hit', when: 'back', do: [{ type: 'steal' }] }], mastery: { goal: 25, when: { on: 'steal' }, counts: 'weapons taken', gives: 'you can hold 3 Loot', perks: { lootMax: 1 } } },
  { id: 'r-fingers', name: 'Quick Fingers', text: 'Attacks from the side take Loot too.', triggers: [{ on: 'hit', when: 'side', do: [{ type: 'steal' }] }] },
  { id: 'r-fence', name: 'Fence', text: '5% more damage for each Loot you hold.', perks: { fence: 5 } },
  { id: 'r-heavy-loot', name: 'Heavy Loot', text: 'Blunt Loot has Knockback 2.', perks: { heavyLoot: 1 } },
  { id: 'r-long-arm', name: 'Long Arm', text: 'Throw Loot reaches 4 tiles.', skills: { 'throw loot': { add: { range: 1 } } } },
  { id: 'r-thief', name: 'Master Thief', text: 'Throw Loot is Swift. A weapon thrown back at its owner leaves it Dazed. A kill with Loot takes from the nearest enemy, once a turn.', perks: { thief: 1 }, skills: { 'throw loot': { tags: ['projectile', 'swift'] } }, mastery: { goal: 20, when: { on: 'kill', skills: ['throw loot'] }, counts: 'kills with Loot', gives: 'you start each fight holding a rock (Blunt Loot)', perks: { rock: 1 } } },

  // --- Axis 3: Flurry and Blood ---
  { id: 'r-flurry', name: 'Flurry', text: '', weapon: FLURRY, mastery: { goal: 40, when: { on: 'crit', skills: ['flurry'] }, counts: 'crits with Flurry', gives: 'Flurry hits 3 times', skills: { flurry: { add: { hits: 1 } } } } },
  { id: 'r-cuts', name: 'Continuous Cuts', text: 'Each Flurry hit deals 1 more.', skills: { flurry: { add: { powerPercent: 10 } } } },
  { id: 'r-gap', name: 'Find the Gap', text: 'Flurry makes its target Vulnerable just before the last hit.', skills: flurry({ gap: true }) },
  { id: 'r-rhythm', name: 'Rhythm Step', text: 'On the turn after a Flurry, your first Step is Swift.', triggers: [{ on: 'use', skills: ['flurry'], do: [{ type: 'swiftStep' }] }] },
  { id: 'r-gale', name: 'Gale Dance', text: 'Flurry hits once more.', skills: { flurry: { add: { hits: 1 } } } },

  // The Bleed engine.
  { id: 'r-serrated', name: 'Serrated Edge', text: 'A Sharp crit adds 1 Bleed: 3 turns, 5 damage each at the end of the enemy turn, past Block and shields, up to 5.', triggers: [{ on: 'crit', when: 'sharp', do: [{ type: 'bleed', stacks: 1 }] }], mastery: { goal: 40, when: { on: 'bleed' }, counts: 'Bleed added', gives: 'your attacks ignore 3 Defense on enemies with 3 or more Bleed', perks: { bleedPierce: 3 } } },
  { id: 'r-bleed-edge', name: 'Saw Blade', text: 'Each further hit on the same enemy in a turn deals 6 more, with 15% more Crit Damage.', perks: { sawFlat: 6, sawCrit: 15 } },
  { id: 'r-overbleed', name: 'Overbleed', text: 'Bleed has no limit and lasts 1 turn more.', perks: { overbleed: 1 } },
  { id: 'r-trail', name: 'Blood Trail', text: "A Step costs an enemy one Bleed's damage at once.", perks: { bloodTrail: 1 } },
  { id: 'r-clot', name: 'Clotting', text: 'Enemies with 3 or more Bleed are Chilled on their next turn.', perks: { clot: 1 } },
  { id: 'r-flow', name: 'Killing Flow', text: 'The 3rd hit on the same enemy in a turn gives 1 Momentum.', triggers: [{ on: 'hit', nthOn: 3, do: [{ type: 'momentum', amount: 1 }] }], mastery: { goal: 25, when: { on: 'hit', nthHit: 5 }, counts: 'turns with 5 hits', gives: 'your 5th hit in a turn lets the next Swift skill use no PP', triggers: [{ on: 'hit', nthHit: 5, do: [{ type: 'freeUse' }] }] } },
  { id: 'r-release', name: 'Release', text: 'At 6 Momentum, 40% more Crit Damage.', perks: { release: 40 } },
  { id: 'r-adrenaline', name: 'Adrenaline', text: 'Each Momentum you spend adds 3 Block when your action ends.', triggers: [{ on: 'end', do: [{ type: 'block', amount: 3, per: 'spent' }] }] },
  { id: 'r-execution', name: 'Execution Instinct', text: 'Flurry on an enemy at 35% HP or less makes it Vulnerable just before the first hit.', skills: flurry({ finisher: 35 }) },
  { id: 'r-battle-rhythm', name: 'Battle Rhythm', text: 'Gain 2 Block for each Momentum left when your action ends.', triggers: [{ on: 'end', do: [{ type: 'block', amount: 2, per: 'momentum' }] }] },
  { id: 'r-seal', name: 'Single-Strike Seal', text: 'Oath: attacks with a single hit deal 35% less, while Flurry is brought.', needs: ['r-flurry'], perks: { singleHitPenalty: 35 }, mastery: { goal: 25, when: { on: 'attack', atLeast: 4 }, counts: 'attacks of 4 or more hits', gives: 'only 15% less', perks: { singleHitPenalty: -20 } } },
  { id: 'r-storm', name: 'Blood Storm', text: "Flurry's last hit keeps the enemy Vulnerable, then strikes again for 8 once per hit landed this turn. Every 2 of those strikes set off 1 Bleed.", skills: flurry({ storm: 80, stormBleed: true }), mastery: { goal: 20, when: { on: 'kill', skills: ['flurry'] }, counts: 'kills with Flurry', gives: 'the extra strikes are Internal, and half the damage a kill had left over goes to the nearest enemy', skills: flurry({ stormInternal: true, overkill: true }) } },

  // Vitals.
  { id: 'r-selfharm', name: 'Price of Self-Harm', text: 'Oath: at each turn start you lose 6% of your HP, while Flurry or Throwing Knife is brought.', needs: VITAL, perks: { drain: 6 }, triggers: [{ on: 'turn', do: [{ type: 'drain' }] }], mastery: { goal: 30, when: { on: 'turn' }, counts: 'turns paid', gives: 'you lose only 3%', perks: { drain: -3 } } },
  { id: 'r-vital', name: 'Vital Point', text: 'While Flurry or Throwing Knife is brought: the last hit of a melee attack is Internal, ignores Defense and Block, and deals 25% more.', needs: VITAL, perks: { vitalPoint: 25 }, mastery: { goal: 20, when: { on: 'crit', when: 'last' }, counts: 'last-hit crits', gives: 'on a turn you hurt yourself, a last-hit crit gives 15% of that HP as Block', triggers: [{ on: 'crit', when: 'last', do: [{ type: 'block', amount: 0.15, per: 'harm' }] }] } },
  { id: 'r-sublimation', name: 'Sublimation', text: 'When you pay the Price of Self-Harm: 1 Momentum and 5 Block.', needs: VITAL, perks: { sublimation: 1 } },
  { id: 'r-resonance', name: 'Blood Resonance', text: '25% more Internal damage on a turn you hurt yourself.', needs: VITAL, perks: { resonance: 25 } },
  { id: 'r-do-or-die', name: 'Do or Die', text: 'At half HP or less, the last hit of a melee attack deals 35% more.', needs: VITAL, perks: { doOrDie: 35 } },
  { id: 'r-blood-guard', name: 'Blood Guard', text: 'On a turn you hurt yourself, gain half that HP as Block when your action ends.', needs: VITAL, triggers: [{ on: 'end', do: [{ type: 'block', amount: 0.5, per: 'harm' }] }] },
  { id: 'r-pressure', name: 'Pressure Point', text: "An enemy hit by Internal damage gains half Block for 2 turns. On an enemy at half HP or less, your attack's first hit is Internal too.", perks: { pressurePoint: 1 }, mastery: { goal: 40, when: { on: 'hit', when: 'low' }, counts: 'hits on enemies at half HP or less', gives: '25% more Internal damage against them', perks: { lowInternal: 25 } } },
  { id: 'r-meridian', name: 'Meridian Block', text: 'An enemy your Internal damage hits gains no Block at all for 2 turns.', perks: { meridian: 1 } },
  { id: 'r-backflow', name: 'Backflow', text: 'An enemy under Pressure Point takes 7 Internal damage when it attacks.', perks: { backflow: 70 } },
  { id: 'r-chain-wound', name: 'Chain Wound', text: 'Breaking Block with Internal damage makes the enemy Vulnerable.', perks: { chainWound: 1 } },
  { id: 'r-stiffen', name: 'Stiffen', text: '2 Internal hits on one enemy in a turn leave it Chilled.', perks: { stiffen: 1 } },
  { id: 'r-burst', name: 'Burst Vein', text: 'Every 3 Internal hits on one enemy burst it: 16% of its Max HP (8% for a boss), past its Defense, and it is Dazed. Enemies next to it take half and 2 Bleed. You gain Block worth half the burst. Sharp and Blunt attacks deal 35% less.', perks: { burstEvery: 3, burstPenalty: 35 }, mastery: { goal: 15, when: { on: 'burst', hpBelow: 40 }, counts: 'bursts with 40% HP or less', gives: 'a burst every 2 Internal hits', perks: { burstEvery: -1 } } },

  // Knives.
  { id: 'r-knife', name: 'Throwing Knife', text: 'A skill. Swift, 2 PP: 12 Internal damage to any enemy within 4 tiles. With a wall, an obstacle or another enemy right behind it, the knife bounces to an enemy next to it.', adds: KNIFE, mastery: { goal: 25, when: { on: 'bounce' }, counts: 'bounces', gives: 'a bounced knife counts as from behind and adds 1 Bleed', skills: knife({ bounceBack: true }) } },
  { id: 'r-poisoned', name: 'Poisoned Edge', text: 'Throwing Knife deals 40% more to an enemy with Bleed.', skills: knife({ bleedBonus: 40 }) },
  { id: 'r-retrieve', name: 'Retrieve', text: 'A kill with Throwing Knife gives 1 PP back, once a turn.', triggers: [{ on: 'kill', skills: ['throwing knife'], perTurn: 1, do: [{ type: 'pp' }] }] },
  { id: 'r-extra-knife', name: 'Extra Knife', text: 'Throwing Knife has 3 PP.', skills: { 'throwing knife': { pp: 3 } } },
  { id: 'r-vital-knife', name: 'Vital Knife', text: 'A Throwing Knife from behind makes its target Vulnerable just before it hits.', skills: knife({ vital: true }) },
  { id: 'r-needle', name: 'Shadow Needle', text: 'A Throwing Knife from behind, or into a Vulnerable enemy, spends no PP (once per enemy per turn) and splits onto every enemy next to it: Internal damage, Vulnerable, and 1 Bleed set off on each.', skills: knife({ needle: true }), mastery: { goal: 25, when: { on: 'crit', skills: ['throwing knife'] }, counts: 'crits with Throwing Knife', gives: 'Throwing Knife reaches 5 tiles, and split knives deal 25% more', skills: { 'throwing knife': { add: { range: 1 }, effect: { splitUp: 25 } } } } },
];
