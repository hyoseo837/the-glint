// Battle state and the shared tick clock. Plain data, no rendering.

import { type Direction, type Hex, HEX_DIRECTIONS, hexAdd, hexDistance, hexEquals, hexLine, hexNeighbors, hexRotate, hexToward, hexStraight } from './hex.ts';
import { type Keyword, interrupts } from './keywords.ts';
import { BASE_STATS, type Stats, healing, hitDamage, reduceByPercent } from './stats.ts';
import {
  STATUS_RULES,
  type Status,
  type StatusApplication,
  type StatusId,
  applyStatus,
  dealtPercent,
  hasRule,
} from './statuses.ts';
import { BLEED_PERCENT, bleed, setOffBleed, stacksOf } from './bleed.ts';
import { poisonOf, assassinate, bomb, ignite, inSmoke, isHidden, poisonTick, smokeAt, smokeEnd, smokeTurn, strikeCoins, toss as flip, turnedStrike, unhide, vanish, venom, whisper } from './smoke.ts';
import { type Snare, hopBack, huntEnd, huntTurn, nearBait, nearSnare, overwatch, placeBait, snareLeap, springSnares, watch } from './hunt.ts';
import { type Floor, type Talisman, burn, burnDamage, burnOf, burnTick, gilt, detonate, gather, icy, mark, nova, spreadFlame, talismanEnd, talismanSweep, talismanTurn } from './talisman.ts';
import { banish, mirrorEnd, mirrorGuard, mirrorTurn, raise, reflect, swap } from './mirror.ts';
import { type Bomb, type Mine, sharedDamage, springMines, wallAfter, wallEffect, wallEnd, wallHit, wallTurn } from './walls.ts';
import { type Construct, buildAfter, buildEffect, buildEnd, buildTurn, constructHit, proximity } from './beacons.ts';
import { type Module, forgeAfter, forgeBefore, forgeEffect, forgeEnd, forgeHit, forgeHurt, forgeKnockback, forgeSnapshot, forgeTurn, gainScrap, holds, payScrap, scrapOf } from './forge.ts';
import { carried, hammers, judging, leap, shieldCounter, smiteAfter, smiteBefore, smiteEnd, smiteHit, vow } from './smite.ts';
import { blessing, debuffs, isGuarded, karmaAfter, karmaEnd, karmaOf, karmaTurn, penance } from './karma.ts';
import { clericAfter, clericEffect, clericEnd, clericTurn, counted, cyclePrayer, graceSpend, hurt as painHurt, onHoly } from './cleric.ts';
import { backlash, canPay, moment, pay, refillMana, timeEnd, tune } from './time.ts';
import { barbEnd, barbLanded, barbsOf, burstBarbs, impale, painfulStep, recall, rope } from './barb.ts';
import { aim, arrowLanded, bounces, shotEnd, shotTurn, spot, wallBy } from './shot.ts';
import { hexKey } from './path.ts';
import { behind, decoyGone, decoyOf, decoyStrike, spawnDecoy, swapDecoy } from './decoy.ts';
import { evade, refillEvasion, slip } from './evasion.ts';
import { armBulwark, guarded, storeGrudge } from './guard.ts';
import { type Loot, steal } from './loot.ts';
import { grab, letGo, shatter, stomp, toss } from './lift.ts';
import { answer, echoGrudge, provoke, reverse, settle } from './hold.ts';
import { might } from './might.ts';
import { shred, breakRock, push, shoveOne } from './push.ts';
import { throwFoe } from './throw.ts';
import { zoneStops } from './zone.ts';
import { MAX_MOMENTUM, type StrikeKind, type Struck, type Trigger, explodeAt, fire, setOffMarks, strike, takeMark } from './triggers.ts';

export type Team = 'player' | 'enemy';
export type Phase = 'windup' | 'active' | 'recovery';

/** What an action does on its first active tick. */
export type Effect =
  | { type: 'move' } // step one tile in the action's direction
  /** Moves 2 to `range` tiles in a straight line, hitting every enemy passed (nobody at 0 damage). Rocks stop it, units don't. */
  | {
      type: 'dash';
      range: number;
      powerPercent: number;
      /** Stopping behind a passed enemy makes it Vulnerable. */
      behind?: boolean;
      /** Each further enemy passed takes this % more (Piercing Slash). */
      ramp?: number;
      /** Passed enemies get an afterimage mark; passing a marked one again this turn makes it Vulnerable first. */
      marks?: boolean;
      markBleed?: boolean;
      /** Marked ones deal less with their next attack (Wind Cut): this %. */
      markWeak?: number;
      /** Passed enemies turn their shown attack away from where the dash lands (Feint). */
      feint?: boolean;
      /** Block gained for each enemy passed (Shadow Wall). */
      wall?: number;
      /** Passing 2 or more takes 1 turn off its cooldown, once a turn (Flash Chain). */
      flash?: boolean;
    }
  /** Leaves a Shadow Decoy on the user's tile and steps one tile. */
  | { type: 'decoy' }
  /** The user and its decoy trade places. */
  | { type: 'swap' }
  /** Hits the first foe in a straight line. How its modifiers combine: see `lineAttack` below. */
  | {
      type: 'line';
      /** Forbidden Chant: what everyone next to the target takes, % of Power. */
      splash?: number;
      /** The last of its hits ignores Defense (Last Nail). */
      pierceLast?: boolean;
      /** Flying Slash: spends all the Mana, this much % of Power more for each. */
      perMana?: number;
      /** Shatter: what a chilled or frozen target sends to those beside it, % of Power. */
      shards?: number;
      /** Parting Shot: the hero jumps a tile back afterwards. */
      hop?: true;
      /** Leaves this many arrows stuck in (Short Arrow, Lead Shaft). */
      impale?: number;
      /** An arrow that only goes by bouncing (Bank Shot), this many times at most. */
      bank?: number;
      /** Also this many enemies next to the target, for this % of it (Split Arrow). */
      split?: number;
      splitPercent?: number;
      powerPercent: number;
      range: number;
      /** Hits the 3 tiles in front, all pushed the same way (Shoulder Ram). */
      wide?: boolean;
      /** Passes through everyone in the line (only along one of the six straight lines). */
      pierce?: boolean;
      /** Can be aimed at any tile within `range`, not only along the six straight lines (D-112). */
      anywhere?: boolean;
      /** Goes straight to any foe within `range`: nothing on the way stops it (a spell, not a projectile). */
      seeks?: boolean;
      /** Hits this many times (1 if missing). */
      hits?: number;
      /** With a rock or the edge right behind the target: double damage and Dazed (Pile Driver). */
      pin?: boolean;
      /** Thrown at a free tile too, and it stays where it lands: Throwing Knife. */
      knife?: boolean;
      /** One hit more for each Chain (and for Rupture's), instead of Chain's damage: Flurry. */
      chained?: boolean;
      /** On an enemy another skill has hit this turn it doesn't use its cooldown, once a turn: Pressure Strike. */
      pressing?: boolean;
      /** Grudge Blow: the whole Grudge goes into it. */
      grudge?: boolean;
      /** A target left at this % of its Max HP or less dies (a boss: half of it): Finisher. */
      execute?: number;
      /** This % more on a bleeding target. */
      bleedBonus?: number;
      /** From behind: the target is made Vulnerable just before the hit. */
      vital?: boolean;
      /** At this % of its Max HP or less, the target is made Vulnerable just before the first hit. */
      finisher?: number;
      /** The target is made Vulnerable just before the last hit. */
      gap?: boolean;
      /** Half of what a killing storm had left over goes on to the nearest foe. */
      /** Throws the oldest Loot held, with its nature. */
      loot?: boolean;
      /** Each foe hit bursts: this % of Power to every other foe next to it. */
      burstPercent?: number;
      /** Statuses on each foe hit directly. They go on after the bursts. */
      statuses?: StatusApplication[];
      /** As on a 'hit': pushes each foe along the line, with what happens when something stops it. */
      knockback?: number;
      collide?: number;
      wallStatuses?: StatusApplication[];
    }
  /** Throw: an adjacent enemy onto a tile within `range`; `powerPercent` hurts both when it lands on a unit. */
  | { type: 'throw'; range: number; powerPercent: number }
  /** Hip Toss: an adjacent enemy onto another free tile next to the user, hurt as it lands. */
  | { type: 'toss'; powerPercent: number }
  /** Stomp: an adjacent enemy and every enemy touching it, and so on: all Staggered and Vulnerable. */
  | { type: 'stomp'; powerPercent: number }
  /** Shatter: every Vulnerable enemy within `radius`. */
  | { type: 'shatter'; radius: number; powerPercent: number }
  /** Human Shield: holds an adjacent enemy until the next turn. */
  | { type: 'grab' }
  /** Charge: runs up to `range` tiles straight; the first enemy met is pushed along for the tiles left. */
  | { type: 'charge'; range: number }
  /** Trample: runs up to `range` tiles straight through enemies and cracked rocks, hitting each and pushing it aside. */
  | { type: 'trample'; range: number; powerPercent: number }
  /** Provoke: enemies within `radius` are pulled 1 tile, and the attacks of those next to the user turn to it. */
  | { type: 'provoke'; radius: number }
  /** Reversal: the chosen enemy's next melee attack on the user does nothing; it is hit and thrown to the other side. */
  | { type: 'reversal'; powerPercent: number }
  /** Rupture: all the Bleed left on an enemy within `radius`, at once. */
  | { type: 'rupture'; radius: number }
  /** Sidestep: a step to a free tile next to the user; the next hit on it misses. */
  | { type: 'sidestep' }
  /** Blink: to one of the user's knives, cutting everyone next to it. */
  | { type: 'blink'; powerPercent: number }
  /** Snap Back: back to where the turn started, cutting everyone on the straight way. */
  | { type: 'snap'; powerPercent: number }
  /** Steal: takes the weapon of an enemy next to the user. */
  | { type: 'filch' }
  | { type: 'recall'; radius: number; powerPercent: number }
  | { type: 'talisman'; range: number }
  | { type: 'detonate' }
  | { type: 'gather'; range: number }
  | { type: 'flame'; range: number }
  | { type: 'area'; range: number; powerPercent: number }
  | { type: 'nova' }
  | { type: 'mirror' }
  | { type: 'moment'; range: number }
  | { type: 'echo' }
  | { type: 'mend'; range: number; percent: number }
  | { type: 'holyBurst' }
  | { type: 'consecrate' }
  | { type: 'penance' }
  | { type: 'leap'; range: number }
  | { type: 'vow' }
  | { type: 'brace' }
  | { type: 'temper'; module: Module }
  | { type: 'overdrive' }
  | { type: 'stoke' }
  | { type: 'vent' }
  | { type: 'ripOut' }
  | { type: 'magnet'; pull: boolean }
  | { type: 'repulse' }
  | { type: 'electromagnet' }
  | { type: 'deploy'; kind: 'turret' | 'beacon' | 'crate' | 'barricade' }
  | { type: 'remotePulse' }
  | { type: 'focusFire' }
  | { type: 'relocate' }
  | { type: 'teardown' }
  | { type: 'mine'; range: number }
  | { type: 'slide'; range: number }
  | { type: 'detonateMines' }
  | { type: 'satchel' }
  | { type: 'blessing'; range: number }
  | { type: 'manaSurge'; gain: number }
  | { type: 'phase'; range: number }
  | { type: 'banish'; range: number }
  | { type: 'snare'; far: number }
  | { type: 'watch' }
  | { type: 'bait'; range: number }
  | { type: 'rope'; range: number; tiles: number }
  /** The Archer: the next shot is a headshot; arrows on a tile and around it (shot.ts). */
  | { type: 'draw' }
  | { type: 'rain'; range: number; powerPercent: number }
  /** The Rogue's Smoke axis (smoke.ts). */
  | { type: 'smoke'; turns: number }
  | { type: 'whisper' | 'venom' | 'vanish' | 'coin' }
  | { type: 'ignite' | 'assassinate'; powerPercent: number }
  /** War Cry: every enemy within `radius` is Vulnerable for a turn. */
  | { type: 'cry'; radius: number }
  /** Follow Through: rushes to the chosen enemy the user pushed, hits it 1 tile on, and takes its tile. */
  | { type: 'pushed'; powerPercent: number }
  /**
   * Gives Block (D-157): `powerPercent` of the user's Power to each of its own team standing on the pattern's tiles (offsets
   * from the user, rotated to the action's direction; [0,0] is the user itself). Tile-locked, like a hit's.
   */
  /** `stance`: the user also takes this % less damage and can't be pushed until the turn ends (Grip Stance). */
  | { type: 'block'; powerPercent: number; pattern: Hex[]; stance?: number }
  /** Calls a new unit onto a free tile next to the user, fixed when it starts; at most `max` of its own alive (D-121). */
  | { type: 'summon'; unit: Omit<UnitSpec, 'id' | 'pos' | 'team'>; max: number }
  | {
      type: 'hit';
      /** Damage as a % of the user's Power (200 = twice Power). See stats.ts hitDamage. */
      powerPercent: number;
      /** Tiles hit, as offsets from the attacker facing direction 0 (right); rotated to the action's direction. */
      pattern: Hex[];
      /** Statuses put on each unit hit (that survives). */
      statuses?: StatusApplication[];
      /** Pushes each unit hit this many tiles along the hit's direction; stops at anything in the way. */
      knockback?: number;
      /** Travels in straight lines from the attacker: tiles behind a projectile-blocking obstacle are safe. */
      projectile?: boolean;
      /** Knockback stopped by something deals this % of Power, to the unit pushed and to a teammate it was pushed into. */
      collide?: number;
      /** Put on a unit knocked into a rock, a keg or the edge of the board (not into another unit). */
      wallStatuses?: StatusApplication[];
      /** A unit knocked back by this also hits its own team with the attack it lands this tick, for double. */
      turncoat?: boolean;
      /** Spreads out from the attacker, so back attacks go by where each victim stands. */
      radial?: boolean;
      // The rest is set by the engine, for attacks made of several hits or made outside the attacker's own action.
      /** The first and the last hit of its attack on a target (both, if missing). */
      first?: boolean;
      last?: boolean;
      /** How many hits its attack has (1 if missing; 0: not a skill, so no single-hit penalty). */
      of?: number;
      /** Doesn't use Vulnerable up. */
      keepsVulnerable?: boolean;
      /** Counts as from behind wherever it comes from. */
      back?: boolean;
      /** Ignores Defense. */
      noDefense?: boolean;
      /** This % more on a bleeding unit. */
      bleedBonus?: number;
      /** Each further unit this hit reaches takes this % more. */
      ramp?: number;
      /** This much more Power % for each tile the user moved this turn, up to 8 (Hard Stop). */
      perTile?: number;
      /** With a rock or the edge right behind the unit: double damage and Dazed. */
      pin?: boolean;
      /** A headshot, and whether it passes Block and one shield. */
      head?: boolean;
      through?: boolean;
      /** Grudge Blow: all the Grudge goes into it. */
      grudge?: boolean;
      /** See `execute` on a line attack. */
      execute?: number;
      /** Instead of the current action's nature and tags. */
      nature?: Nature;
      /** The last of its hits ignores Defense (Last Nail). */
      pierceLast?: boolean;
      tags?: AttackTag[];
    };

/** What a hit is made of (D-159). Every attack has one. It does nothing by itself; nodes and enemies react to it. */
export type Nature = 'sharp' | 'blunt' | 'internal';
const isNature = (t: AttackTag): t is Nature => t === 'sharp' || t === 'blunt' || t === 'internal';
/** Rules of the hero's that change how hits are worked out, by amount. Builds add them up. */
export type PerkId = 'chain' | 'sawFlat' | 'vitalPoint' | 'thrown' | 'burst' | 'burstUp' | 'storm' | 'needle' | 'needleUp' | 'landing' | 'retrieve' | 'singleHitPenalty' | 'noDefense'
  // Warrior (content/warrior.ts)
  | 'blockGain' | 'knockbackResist' | 'meleeUp' | 'plantFeet' | 'boneBreaker' | 'guillotine' | 'rangedTaken'
  | 'golden' | 'ironSkin' | 'defenseUp' | 'ironJaw' | 'bulwark' | 'bulwarkDef' | 'firmLine' | 'gateGuard' | 'provokeBlock' | 'zone' | 'thornsPlus' | 'offBalance' | 'exploit' | 'grudge' | 'boiling' | 'overwhelm' | 'echoHeal' | 'readyGuard' | 'readBody' | 'innerTrip' | 'heavyLanding'
  | 'collidePct' | 'hurlDown' | 'domino' | 'roar' | 'spreading' | 'resonance3' | 'quake' | 'collapse' | 'boneDefense' | 'armourCrush' | 'vitalBlow' | 'crushingBlow' | 'executeUp'
  | 'taken' | 'grip' | 'bearHug' | 'clinch' | 'clinchShred' | 'lever' | 'gather' | 'heavenly'
  | 'collideFlat' | 'steel' | 'shrapnel' | 'hold' | 'bankOff' | 'chasing' | 'disable' | 'breakthrough' | 'billiards'
  | 'chargeMomentum' | 'stride' | 'vanguard' | 'linePressure' | 'crushAdvance' | 'siege' | 'bull' | 'openStep' | 'doubleTap' | 'raging'
  // Rogue (content/rogue.ts)
  | 'taken' | 'drain' | 'weakness' | 'backCrit' | 'gold' | 'overbleed' | 'bleedPierce' | 'bloodTrail' | 'clot' | 'resonance' | 'doOrDie' | 'meridian' | 'backflow' | 'chainWound' | 'mist' | 'distrust' | 'contagion' | 'inciteBlood' | 'misfire' | 'incite' | 'betrayal' | 'bystander' | 'concentrate' | 'choke' | 'erosion' | 'aftermath' | 'embers' | 'choking' | 'footprints' | 'smokeRest' | 'veil' | 'ambushStep' | 'patience' | 'quiet' | 'markPrey' | 'fangs' | 'exposed' | 'unseen' | 'lucky' | 'openingSmoke' | 'goldShield' | 'bribe' | 'highRoller' | 'ricochet' | 'called' | 'trickster'
  | 'bluntHead' | 'impact' | 'counterweight' | 'splinters' | 'shotChill' | 'crush' | 'tactical' | 'nailed' | 'wallBreaker' | 'armourBow' | 'shoveAim' | 'barrel' | 'quickExit' | 'ambush' | 'barbed' | 'barbCap' | 'barbPierce' | 'sharpExtract' | 'lingeringBarb' | 'recallLeap' | 'bloodShield' | 'quiver' | 'quiverBlock' | 'painful' | 'bleedBarbs' | 'expose' | 'heavySteps' | 'heavyBarbs' | 'spread' | 'overload' | 'cushion'
  | 'weakCrit' | 'windReader' | 'leapShot' | 'moreSnares' | 'windFirst' | 'blessing' | 'net' | 'netMomentum' | 'toughNet' | 'entangle' | 'prey' | 'reuseSnare' | 'driving' | 'snarePush' | 'funnel' | 'rusty' | 'chainSnares' | 'killZone' | 'freshBait' | 'watchPower' | 'watchful' | 'weakWatch' | 'stopping' | 'lurk' | 'watchAmbush' | 'watchChill' | 'camouflage' | 'opening' | 'blindSpot' | 'shadowAmbush' | 'emergency' | 'galeSteps' | 'lightLanding' | 'windStep' | 'circling' | 'pursuit' | 'lightArmour' | 'elusive' | 'elusiveSteps'
  | 'spellUp' | 'lasting' | 'manaFlow' | 'catalyst' | 'carve' | 'quickScript' | 'drawingSeal' | 'fireSeal' | 'flash' | 'fierce' | 'backfire' | 'heatWall' | 'chainSeal' | 'residual' | 'blastPressure' | 'remote' | 'armourMelt' | 'gust' | 'sealCost' | 'samadhi' | 'chainMana' | 'emberKeep' | 'fanned' | 'scorched' | 'flare' | 'painfulFire' | 'wildfire' | 'seals' | 'frostSeal' | 'deepFreeze' | 'permafrost' | 'frostbite' | 'frostArmour' | 'coldSpread' | 'iceSplash' | 'coldReturn' | 'brittleHit' | 'frozenShards' | 'coldAir' | 'snowfield' | 'snowMomentum' | 'dryTinder'
  | 'doubleMirror' | 'phantomStep' | 'gleam' | 'kaleidoscope' | 'mirrorPower' | 'refraction' | 'wideRefraction' | 'piercingReflection' | 'mirrorChill' | 'dazzling' | 'refractedPower' | 'mirrorImage' | 'imageExpose' | 'shardBurst' | 'mirrorCopy' | 'weaver' | 'swapGuard' | 'riftMark' | 'dizzy' | 'mirrorWall' | 'spellGuard' | 'yinGuard' | 'clearMirror' | 'waterSkin' | 'prism' | 'glass' | 'rune' | 'runeMastery' | 'keenBlade' | 'erode' | 'fencing' | 'charged' | 'taiji' | 'ambushSwap' | 'phaseGuard' | 'demon'
  | 'spellCrit' | 'yinYang' | 'openMana' | 'quickened' | 'haste' | 'delayExpose' | 'ripple' | 'rift' | 'savedTime' | 'momentCheap' | 'borrow' | 'borrowPower' | 'prepaid' | 'debtForgiven' | 'hasty' | 'tuning' | 'repeating' | 'stored' | 'fineGears' | 'echoPercent' | 'sage' | 'bloodChant' | 'bloodShield' | 'bloodMomentum' | 'pain' | 'extraction' | 'cursed' | 'thirst' | 'frenzy' | 'frenzyBlock' | 'condense' | 'overloadSeal' | 'forbiddenRecoil' | 'empty' | 'surge' | 'refill' | 'zeroMomentum' | 'release' | 'recharge' | 'spark' | 'drained' | 'deepWell' | 'backlash' | 'backlashChill'
  | 'ascetic' | 'healBlock' | 'sacred' | 'swiftPrayer' | 'lingering' | 'cleanse' | 'wave' | 'holyImpact' | 'holyRing' | 'wideWave' | 'dazzlingWave' | 'overheal' | 'graceExpose' | 'graceCap' | 'graceCrit' | 'holyShield' | 'openGrace' | 'afterglow' | 'peace' | 'overload' | 'healSwing' | 'defer' | 'painMomentum' | 'endure' | 'chalice' | 'lastDrop' | 'chaliceBlessing' | 'focused' | 'cycle' | 'tears' | 'willing' | 'soulLink' | 'patient' | 'purgePain' | 'painShield' | 'radiance' | 'radianceMana' | 'keepGrace' | 'halo' | 'holySteps' | 'lightArmour' | 'wideCircle' | 'sanctuary' | 'refuse' | 'healCap'
  | 'atonement' | 'holyBrand' | 'silent' | 'resonance2' | 'resonanceBlock' | 'resonanceChill' | 'widerPain' | 'ironSpirit' | 'contagious' | 'holyPenance' | 'heavyCurse' | 'vessel' | 'vigour' | 'painfulPower' | 'flagellation' | 'karmaCap' | 'karmaCheap' | 'karmaShield' | 'weightOfSin' | 'sting' | 'openWound' | 'release2' | 'beamUp' | 'warmGuard' | 'doubleBrand' | 'afterGuard' | 'vowGuard' | 'vowMomentum' | 'guiding' | 'holyWind' | 'shining' | 'radiantShield' | 'judgeLight' | 'brightPath' | 'mandate' | 'mandateMana'
  | 'alms' | 'firmFaith' | 'holyStrike' | 'divine' | 'faithful' | 'mace' | 'shockwave' | 'tremor' | 'weight' | 'merciful' | 'mercyCrit' | 'savingHand' | 'penitent' | 'disabling' | 'heavyFall' | 'hammer' | 'breaker2' | 'counter' | 'shove' | 'carry' | 'bastion' | 'bastionCrit' | 'solid' | 'guardFocus' | 'judge' | 'judgeBlock' | 'fortify' | 'desperate' | 'desperateMastery' | 'berserk' | 'lastStand' | 'deathsDoor' | 'bloodJoy' | 'noRegrets' | 'martyr'
  | 'holdFast' | 'thickPlate' | 'scrapper' | 'demolition' | 'toolDamage' | 'toughBuild' | 'piston' | 'tuned' | 'longTemper' | 'hotWeld' | 'rack' | 'rackBlock' | 'alloy' | 'freeSwaps' | 'partingShot' | 'swapMomentum' | 'hotSwap' | 'readySaw' | 'cleanChange' | 'rhythm' | 'fastHands' | 'juggle' | 'vibeHeat' | 'heatSaw' | 'nailUp' | 'longNail' | 'lastNail' | 'nailWall' | 'sacredNail' | 'ripBleed' | 'lightNails' | 'storm4' | 'keenSaw' | 'practised' | 'highOutput' | 'hitTemper' | 'hitTemperBlock' | 'heatKeep' | 'temperedDef' | 'heatCoat' | 'preheat' | 'preheatBlock' | 'rapidHeat' | 'heatShield' | 'meltStrike' | 'incandescent' | 'bellows' | 'warning' | 'vent' | 'ventBurn' | 'reactive' | 'magnetic' | 'lodestone' | 'attractStrike' | 'polarity' | 'strongField' | 'widePull' | 'spare' | 'scrapCap'
  | 'moreBuilds' | 'upgrade' | 'fortress' | 'remoteMod' | 'lightBeacons' | 'nailedShut' | 'shieldGen' | 'upgradeBlock' | 'turretUp' | 'amplified' | 'gatling' | 'tracer' | 'longAim' | 'pierceShot' | 'heavyTurret' | 'pulseUp' | 'efficient' | 'hyper' | 'sensor' | 'grid' | 'interference' | 'synced' | 'fieldLines' | 'relay' | 'shockReturn' | 'levelScrap' | 'demolish' | 'demolishBurn' | 'salvage' | 'shrapnelSpray' | 'teardownBlock' | 'retreat' | 'cleanSignal' | 'wellOiled' | 'signalAmp' | 'backflowBlock' | 'swiftSignal' | 'comboSync' | 'beltMomentum' | 'relayBlock' | 'dugIn' | 'beltBlock' | 'maintenance' | 'cooling' | 'overcharge' | 'repair' | 'unstable' | 'proximity' | 'freeDeploy' | 'multitask' | 'gear' | 'slots'
  | 'sharpEdges' | 'deployer' | 'moreWalls' | 'moreMines' | 'scrapWall' | 'splinters' | 'crushing' | 'reinforced' | 'wallBarbs' | 'spiked' | 'spikeScrap' | 'ricochet' | 'chainBoom' | 'primer' | 'directed' | 'unstablePayload' | 'blastRadius' | 'longShove' | 'domino2' | 'wideBomb' | 'heavyCharge' | 'dazeBomb' | 'shortFuse' | 'sticky' | 'markedCarrier' | 'longSlide' | 'recovery' | 'overlap' | 'wallMend' | 'sturdy' | 'impactPlates' | 'cover' | 'rebar' | 'quickBuild' | 'mortar' | 'longMine' | 'shaped'
  | 'headshot' | 'headAdd' | 'headCrit' | 'armourPiercer' | 'ankles' | 'exposure' | 'breaker' | 'shatterHead' | 'longShaft' | 'pierceRamp' | 'headFourth' | 'hpBack' | 'manaBack' | 'maceBlade' | 'sensorScrap' | 'recoil' | 'through' | 'perfect' | 'stillSniper' | 'shockHead' | 'bounceAdd' | 'hiddenLine' | 'cornered' | 'angleRead' | 'thirdHead' | 'trick' | 'openAim' | 'focused' | 'spotVital' | 'lightBow' | 'quickPulls' | 'weakFlurry' | 'lightSteps' | 'volleyGuard' | 'gapShot' | 'retrieve2' | 'lethal' | 'building' | 'heavyRain' | 'gale' | 'impale' | 'lightQuiver' | 'broadheads'
  | 'sprint' | 'sprintDaze' | 'marks' | 'endless' | 'tauntDecoy' | 'fingers' | 'thrust' | 'deadlyExit' | 'quickStep' | 'rock' | 'lootMax' | 'fence' | 'heavyLoot' | 'thief' | 'evadeMax' | 'evadeAt' | 'doubleImage' | 'decoyBurst' | 'decoyBack';
export type Perks = Partial<Record<PerkId, number>>;
/** An action: timing in ticks, effect, keywords. Content data. */
export type AttackTag = 'melee' | 'projectile' | 'spell' | 'swift' | Nature;

export interface ActionDef {
  id: string;
  windup: number;
  active: number;
  recovery: number;
  effect?: Effect;
  /** A button outside the slots, shown only while usable. */
  extra?: boolean;
  keywords?: Keyword[];
  /** What kind of attack it is, its nature included. Nodes go by these. */
  tags?: AttackTag[];
  /** Ticks after it fires before it can be started again (0 = none). Shortened by Cooldown Reduction. */
  cooldown?: number;
  /** Times it can be used in one turn (1 if missing). Only a Swift skill can use more than one. */
  pp?: number;
  /** Stored uses: each use takes one, and one comes back every `recharge` turns. These, not PP or a cooldown, limit it. */
  charges?: number;
  recharge?: number;
  /** Cooldown Reduction never takes its cooldown below this. */
  minCooldown?: number;
  /** Momentum spent when it fires. */
  cost?: number;
  /** Mana spent when it fires (D-116). */
  mana?: number;
  /** Scrap it takes (the Engineer). */
  scrap?: number;
  /** Paid in HP instead (Blood Spear). */
  hpCost?: number;
  /** A step of a combo: [which step, of how many]. Only the unit's current step can be started (D-119). */
  combo?: [step: number, of: number];
}

export interface RunningAction {
  // A copy, so in-run modifiers (e.g. upgrades) can change the numbers per use.
  action: ActionDef;
  /** Ticks already spent in this action. */
  elapsed: number;
  dir: Direction;
  /** How many tiles a dash covers. */
  distance?: number;
  /** The tile a line attack is aimed at, when it's off the six straight lines: it hits just what's there (D-112). */
  target?: Hex;
  /** The tile of the enemy being thrown. */
  from?: Hex;
  /** Tiles a hit lands on, fixed when the action starts (tile-locked) unless the unit is knocked back. Empty for non-hits. */
  tiles: Hex[];
}

export interface Unit {
  id: string;
  team: Team;
  pos: Hex;
  hp: number;
  /** Max HP, Power, Defense, ... (see stats.ts), with modifiers already applied. */
  stats: Stats;
  /** Orders enemies within a tick (higher first). The player always resolves first. A fixed property, not a stat. */
  speed: number;
  /** Direction of the unit's last action. */
  facing: Direction;
  /** Actions this unit can use (AI picks from these; a 'move' skill is how it walks). */
  skills: ActionDef[];
  /** Lasting effects (dazed, rooted, ...). See statuses.ts. */
  /** The last spell cast, for Echo. */
  lastSpell?: string;
  /** Cleric: overheal kept, damage put off (next turn, the one after), and who Soul Link brands. */
  grace?: number;
  deferred?: number[];
  brand?: string;
  /** Cleric: Guarded until this tick; branded by Blessing and Brand until this tick; the debuffs last seen on the hero. */
  guard?: number;
  brandedUntil?: number;
  had?: string[];
  /** Engineer: Scrap held, Charge, and the modules fitted (each until its tick). */
  scrap?: number;
  charge?: number;
  modules?: { id: Module; until: number }[];
  /** Engineer: a turret, beacon or crate, its level, when it was built, and whether it goes off harder. */
  construct?: Construct;
  level?: number;
  born?: number;
  unstable?: boolean;
  statuses: Status[];
  /** null = idle, free to start an action. */
  current: RunningAction | null;
  /** Action id → the tick it can be started again. */
  cooldowns: Record<string, number>;
  /** Charges left by action id (missing = full), and the tick each one's next comes back. */
  charges?: Record<string, number>;
  refills?: Record<string, number>;
  /** Reversal this turn: the enemies chosen, those it still waits for, and whether it went off. */
  reversal?: { chosen: string[]; waiting: string[]; sprung?: boolean };
  /** Where it stood when this turn's first action began (Snap Back). */
  from?: Hex;
  /** The enemy Human Shield holds, and how many attacks it still takes for the hero. */
  holding?: { id: string; hits: number };
  /** The hero who last grabbed it: Lever's next push on it goes further. */
  grabbedBy?: string;
  /** The turn (tick) each hero last pushed it, by hero id. */
  pushedBy?: Record<string, number>;
  /** Grudge: damage taken and Blocked, waiting for the next melee hit. */
  grudge?: number;
  /** The turn (tick) of its last Step. */
  stepped?: number;
  /** Uses of each action this turn (PP). Missing = none. */
  used?: Record<string, number>;
  /** Earned by fighting (see triggers), spent on actions with a cost. */
  momentum: number;
  /** Refills 1 a turn up to stats.maxMana, spent on actions with a mana cost (D-116). */
  mana: number;
  /** Shield pips left: each blocks one whole hit, collision or blast, then breaks for good (D-118). */
  shield?: number;
  /** Block (D-157): soaks damage before HP, after shields. Missing = none. Enemies lose theirs when their team acts next; the hero's ends with the turn. */
  block?: number;
  /** The combo step it's on (0 = the first). A push sends it back to 0 (D-119). */
  combo?: number;
  perks?: Perks;
  /** Counts that last the turn (hits, refunds, extra PP) and the fight (Internal hits taken). See `bump`. */
  turn?: Record<string, number>;
  tally?: Record<string, number>;
  /** A boss: some rules hit it less. */
  boss?: boolean;
  /** A sentry (D-120): while ready, it hits whatever comes next to it, any side, then rests. */
  guards?: boolean;
  /** Who called it into the fight (D-121). */
  summonedBy?: string;
  /** Effects that fire when something happens to or because of this unit. See triggers.ts. */
  triggers: Trigger[];
  /** When nothing closer is free, it walks sideways around the crowd. */
  flanks: boolean;
  /** Gets next to its target before attacking, unless the way is taken. */
  closesIn: boolean;
  /** For the view, where it isn't clear from the skills. */
  kind?: string;
  /** Made to hit its own team this tick, and by whom (see `turncoat`). */
  /** `on`: Whisper's chosen target, the only one it hits. */
  turned?: { tick: number; by: string; on?: string };
  /** Evasion Charges left, and the tick the next one comes back. */
  evade?: number;
  evadeDue?: number;
  /** Weapons taken and not yet thrown, oldest first. */
  loot?: Loot[];
  /** Gold held, for Weight of Gold. */
  gold?: number;
  /** A Shadow Decoy, and the last tick it is there for. */
  decoy?: boolean;
  expires?: number;
}

export interface UnitSpec {
  id: string;
  team: Team;
  pos: Hex;
  /** Current HP. Lower than stats.maxHp = starts the fight hurt (HP carries over in a run). */
  hp: number;
  /** Anything not given uses BASE_STATS; maxHp defaults to hp. */
  stats?: Partial<Stats>;
  speed?: number;
  facing?: Direction;
  skills?: ActionDef[];
  momentum?: number;
  triggers?: Trigger[];
  flanks?: boolean;
  closesIn?: boolean;
  kind?: string;
  shield?: number;
  /** Starts with this much Block. */
  block?: number;
  guards?: boolean;
  perks?: Perks;
  boss?: boolean;
  evade?: number;
  loot?: Loot[];
  gold?: number;
}

/** Terrain on a tile. What it blocks is data, so new kinds need no code. */
export interface Obstacle {
  pos: Hex;
  /** A knife: the enemy it's stuck in, and the last turn (tick) it stays. */
  in?: string;
  expires?: number;
  /** For the view (rock, pond, ...). */
  kind: string;
  /** Nothing can step, stand or be knocked onto it. */
  blocksMovement: boolean;
  /** Projectile hits can't pass it. */
  blocksProjectiles: boolean;
  /** It explodes for this % of the Power of whoever set it off, within 1 tile: when hit, when something is knocked into it, when an explosion reaches it, or when an enemy stands on it. */
  blastPercent?: number;
  /** A cracked rock: a collision of the hero's breaks it. */
  breakable?: boolean;
  /** Its explosion hurts everyone in it, the hero too (a keg). Without it, only the foes of whoever set it off (a mine). */
  hurtsAll?: boolean;
}

export interface Battle {
  tick: number;
  /** Every tile of the arena, obstacle tiles included. */
  tiles: Hex[];
  obstacles: Obstacle[];
  /** Tiles of smoke and the last turn (tick) each stays. */
  /** The Mage's talismans and what blasts leave on the floor (talisman.ts). */
  talismans?: Talisman[];
  floor?: Floor[];
  /** The Archer's snares and bait (hunt.ts). */
  snares?: Snare[];
  bait?: { pos: Hex; expires: number };
  smoke?: { pos: Hex; until: number }[];
  /** Living units. Units are removed when their HP reaches 0. */
  /** Consecrated tiles, and the tick they fade. */
  holy?: { tiles: Hex[]; until: number };
  /** The Engineer's mines, and charges stuck on enemies. */
  mines?: Mine[];
  bombs?: Bomb[];
  units: Unit[];
  /** Steps toward node masteries made in this fight, by node id (D-125); the run collects them each turn. */
  progress?: Record<string, number>;
}

const arenas = new WeakMap<Hex[], Set<string>>();
export function inArena(battle: Battle, h: Hex): boolean {
  let keys = arenas.get(battle.tiles);
  if (!keys) arenas.set(battle.tiles, (keys = new Set(battle.tiles.map((t) => `${t.q},${t.r}`))));
  return keys.has(`${h.q},${h.r}`);
}

export function createBattle(tiles: Hex[], units: UnitSpec[], obstacles: Obstacle[] = []): Battle {
  const battle: Battle = { tick: 0, tiles: tiles.map((t) => ({ ...t })), obstacles: [], units: [] };
  for (const o of obstacles) {
    if (!inArena(battle, o.pos)) throw new Error(`Obstacle ${o.kind} is outside the arena`);
    if (obstacleAt(battle, o.pos)) throw new Error(`Two obstacles on one tile (${o.pos.q}, ${o.pos.r})`);
    battle.obstacles.push({ ...o, pos: { ...o.pos } });
  }
  for (const u of units) {
    if (battle.units.some((o) => o.id === u.id)) throw new Error(`Duplicate unit id: ${u.id}`);
    if (!inArena(battle, u.pos)) throw new Error(`Unit ${u.id} is outside the arena`);
    if (unitAt(battle, u.pos) || obstacleAt(battle, u.pos)?.blocksMovement) {
      throw new Error(`Unit ${u.id} is on an occupied tile`);
    }
    if (!Number.isInteger(u.hp) || u.hp < 1) throw new Error(`Unit ${u.id} needs positive integer HP`);
    battle.units.push(createUnit(u));
  }
  return battle;
}

/** A unit as it enters the fight. */
export function createUnit(u: UnitSpec): Unit {
    const stats: Stats = { ...BASE_STATS, maxHp: u.hp, ...u.stats };
    if (stats.maxHp < u.hp) throw new Error(`Unit ${u.id} has more HP than max HP`);
    return {
      id: u.id,
      team: u.team,
      pos: { ...u.pos },
      hp: u.hp,
      stats,
      speed: u.speed ?? 0,
      facing: u.facing ?? 0,
      skills: u.skills ?? [],
      statuses: [],
      current: null,
      cooldowns: {},
      momentum: u.momentum ?? 0,
      mana: stats.maxMana + (u.perks?.openMana ?? 0), // every fight starts full; Yin and Yang, one over
      triggers: u.triggers ?? [],
      flanks: u.flanks ?? false,
      closesIn: u.closesIn ?? false,
      ...(u.kind ? { kind: u.kind } : {}),
      ...(u.shield ? { shield: u.shield } : {}),
      ...(u.block ? { block: u.block } : {}),
      ...(u.guards ? { guards: true } : {}),
      ...(u.perks ? { perks: { ...u.perks } } : {}),
      ...(u.perks?.openGrace ? { grace: u.perks.openGrace } : {}),
      ...(u.perks?.scrapper ? { scrap: u.perks.scrapper } : {}),
      ...(u.perks?.readySaw ? { modules: [{ id: 'saw' as const, until: 3 }] } : {}),
      ...(u.boss ? { boss: true } : {}),
      ...(u.evade ? { evade: u.evade } : {}),
      ...(u.loot ? { loot: u.loot.map((l) => ({ ...l })) } : {}),
      ...(u.gold ? { gold: u.gold } : {}),
    };
}

export function getUnit(battle: Battle, id: string): Unit {
  const unit = battle.units.find((u) => u.id === id);
  if (!unit) throw new Error(`Unknown unit: ${id}`);
  return unit;
}

export function unitAt(battle: Battle, h: Hex): Unit | undefined {
  return battle.units.find((u) => hexEquals(u.pos, h));
}

export function obstacleAt(battle: Battle, h: Hex): Obstacle | undefined {
  return battle.obstacles.find((o) => hexEquals(o.pos, h));
}

/** On the board and no movement-blocking obstacle (units ignored). For pathfinding. */
export function isPassable(battle: Battle, h: Hex): boolean {
  return inArena(battle, h) && !obstacleAt(battle, h)?.blocksMovement;
}

function totalTicks(a: ActionDef): number {
  return a.windup + a.active + a.recovery;
}

/** The phase the unit is in during the current tick, or null if idle. */
export function phaseOf(unit: Unit): Phase | null {
  if (!unit.current) return null;
  const { action, elapsed } = unit.current;
  if (elapsed < action.windup) return 'windup';
  if (elapsed < action.windup + action.active) return 'active';
  return 'recovery';
}

/** Ticks until the unit's hit lands: 0 = this tick (the glint). Null if it has no hit coming. */
export function ticksToStrike(unit: Unit): number | null {
  if (unit.current?.action.effect?.type !== 'hit') return null;
  const left = unit.current.action.windup - unit.current.elapsed;
  return left >= 0 ? left : null;
}

/** Idle and not prevented by a status (e.g. dazed) from starting an action. */
export function isFreeToAct(unit: Unit): boolean {
  return !unit.current && !hasRule(unit.statuses, 'preventsActions');
}

function removeUnit(battle: Battle, unit: Unit): void {
  if (battle.units.includes(unit)) battle.units.splice(battle.units.indexOf(unit), 1);
}

export function isFree(battle: Battle, h: Hex): boolean {
  return isPassable(battle, h) && !unitAt(battle, h);
}

/** 'won' when no enemies are left, 'lost' when no player is left alive, otherwise null. */
export function battleResult(battle: Battle): 'won' | 'lost' | null {
  // At 0 HP counts: your own blast or burn can take you there without a hit removing you.
  if (!battle.units.some((u) => u.team === 'player' && !u.decoy && u.hp > 0)) return 'lost';
  if (!battle.units.some((u) => u.team === 'enemy')) return 'won';
  return null;
}

function blocksProjectile(battle: Battle, h: Hex): boolean {
  return obstacleAt(battle, h)?.blocksProjectiles ?? false;
}

/**
 * Board tiles a hit from `pos` in direction `dir` would land on. Empty for non-hits.
 * Projectiles skip blocking-obstacle tiles and anything whose straight line from `pos` crosses one.
 */
export function hitTiles(battle: Battle, pos: Hex, action: ActionDef, dir: Direction): Hex[] {
  const effect = action.effect;
  // A summon's tile: the free one that way, or the next free one around (D-121).
  if (effect?.type === 'summon') {
    const free = [0, 1, 5, 2, 4, 3].map((k) => hexAdd(pos, HEX_DIRECTIONS[(dir + k) % 6]!)).find((h) => isFree(battle, h));
    return free ? [free] : [];
  }
  if (effect?.type !== 'hit' && effect?.type !== 'block') return [];
  const tiles = effect.pattern.map((o) => hexAdd(pos, hexRotate(o, dir))).filter((h) => inArena(battle, h));
  if (effect.type !== 'hit' || !effect.projectile) return tiles;
  // A projectile stops at the first thing that blocks it: a rock is cover, a keg is hit and explodes (D-113).
  return tiles.filter((t) => {
    const path = hexLine(pos, t).slice(1, -1);
    return !path.some((h) => blocksProjectile(battle, h)) && (!blocksProjectile(battle, t) || !!kegAt(battle, t));
  });
}

/** What a shot aimed off the straight lines at `to` would hit: the first unit or keg on its way, or nothing past a rock. */
export function shotTarget(battle: Battle, from: Hex, to: Hex): Hex | null {
  for (const h of hexLine(from, to).slice(1)) {
    if (kegAt(battle, h) || unitAt(battle, h)) return h;
    if (blocksProjectile(battle, h)) return null;
  }
  return null;
}

/** Whether this hero pushed it, this turn or last: what Follow Through and Relentless Stride go after. */
export const pushedByMe = (battle: Battle, me: Unit, foe: Unit) => battle.tick - (foe.pushedBy?.[me.id] ?? -2) <= 1;
export const pushedFoes = (battle: Battle, unit: Unit) => battle.units.filter((u) => u.team !== unit.team && pushedByMe(battle, unit, u));

/**
 * Follow Through: the hero rushes to the enemy chosen, stops next to it (none free there: the nearest free tile), hits
 * it and pushes it 1 tile along the line from where the hero started, then takes the tile it left. Nothing stops the rush.
 */
function rush(battle: Battle, unit: Unit, powerPercent: number, target: Hex, out: TickEvent[]): void {
  if (!unitAt(battle, target)) return;
  const start = unit.pos;
  const dir = hexToward(start, target);
  // Never from the tile it's about to be pushed onto.
  const behind = hexAdd(target, HEX_DIRECTIONS[dir]!);
  const spot = battle.tiles
    .filter((h) => !hexEquals(h, behind) && (hexEquals(h, start) || isFree(battle, h)))
    .sort((a, b) => hexDistance(a, target) - hexDistance(b, target) || hexDistance(a, start) - hexDistance(b, start))[0];
  const go = (to: Hex) => {
    out.push({ type: 'move', unitId: unit.id, actionId: 'rush', from: unit.pos, to, moved: true });
    unit.pos = to;
  };
  if (spot && !hexEquals(spot, start)) go(spot);
  out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent, pattern: [], knockback: 1, collide: 100 }, [target], dir));
  if (unit.hp > 0 && isFree(battle, target)) go(target);
  if (!hexEquals(start, unit.pos)) guardReact(battle, unit, start, out);
}

/** The 3 tiles in front of a wide attack's user standing on `from`. */
const arc = (from: Hex, dir: Direction) => [0, 1, 5].map((k) => hexAdd(from, HEX_DIRECTIONS[(dir + k) % 6]!));

/** The tiles a wide attack covers. */
export const wideTiles = (battle: Battle, unit: Unit, dir: Direction): Hex[] => arc(unit.pos, dir).filter((t) => inArena(battle, t));

/** The tiles a line attack from here would strike: the first foe or keg in the line, or all of them if it pierces. */
export function lineTargets(battle: Battle, unit: Unit, effect: Extract<Effect, { type: 'line' }>, dir: Direction): Hex[] {
  if (effect.wide || hammers(unit, effect)) return arc(unit.pos, dir).filter((t) => kegAt(battle, t) || (unitAt(battle, t) && unitAt(battle, t)!.team !== unit.team));
  const out: Hex[] = [];
  let h = unit.pos;
  // Wind Reader: an arrow passes over the first rock in its way.
  let over = !!unit.perks?.windReader && !effect.wide;
  for (let n = 0; n < effect.range + (unit.perks?.mandate && isGuarded(battle, unit) && unit.skills.some((a) => (a.cooldown || a.mana) && a.effect?.type === 'line' && a.effect.range === effect.range && a.effect.powerPercent === effect.powerPercent) ? 2 : 0); n++) {
    h = hexAdd(h, HEX_DIRECTIONS[dir]!);
    const block = obstacleAt(battle, h);
    if (inArena(battle, h) && block?.blocksProjectiles && !block.blastPercent && over) {
      over = false;
      continue;
    }
    if (!inArena(battle, h) || (block?.blocksMovement && !block.blastPercent)) break;
    const foe = unitAt(battle, h);
    if (foe?.construct === 'barricade') {
      // Your own wall: a shot stops on it, and so hits it.
      out.push(h);
      break;
    }
    if (block?.blocksMovement || (foe && (foe.team !== unit.team || (unit.perks?.deployer && foe.construct === 'beacon')))) {
      out.push(h);
      if (!effect.pierce) break;
    }
  }
  return out;
}

/** A rock (cracked too) or the board's edge right behind the victim, seen along `dir`. A keg isn't solid. */
export function solidBehind(battle: Battle, victim: Unit, dir: Direction): boolean {
  const behindIt = hexAdd(victim.pos, HEX_DIRECTIONS[dir]!);
  const wall = obstacleAt(battle, behindIt);
  return !inArena(battle, behindIt) || (!!wall?.blocksMovement && !wall.blastPercent);
}

/** Ticks until the unit can start `action` again (0 = ready). */
export function cooldownLeft(battle: Battle, unit: Unit, action: ActionDef): number {
  return Math.max(0, (unit.cooldowns[action.id] ?? 0) - battle.tick);
}

/** Puts the action on cooldown, counted in tick ends after the current tick. */
function startCooldown(battle: Battle, unit: Unit, action: ActionDef): void {
  // Fine Gears: Mage skills come back a turn sooner, never under 2.
  if (unit.perks?.fineGears && (action.cooldown ?? 0) > 2 && action.tags?.includes('spell')) action = { ...action, cooldown: action.cooldown! - 1 };
  if (action.cooldown) unit.cooldowns[action.id] = battle.tick + 1 + Math.max(action.minCooldown ?? 0, reduceByPercent(action.cooldown, unit.stats.cooldownReduction));
}

/** A skill is ready again: off cooldown, with one more use this turn. */
export function readyAgain(unit: Unit, id: string): void {
  delete unit.cooldowns[id];
  if (unit.used?.[id]) bump(unit, 'turn', `pp:${id}`);
}

/** The enemy Human Shield holds, if it's still next to the hero. */
export function heldBy(battle: Battle, hero: Unit): Unit | undefined {
  return battle.units.find((u) => u.id === hero.holding?.id && hexDistance(u.pos, hero.pos) === 1 && u.statuses.some((s) => s.id === 'grabbed'));
}

/** Can't Step. Silent Practice: Chill lets the first one of a turn through. */
export const stuck = (unit: Unit) =>
  hasRule(unit.perks?.silent && !unit.turn?.moved ? unit.statuses.filter((s) => s.id !== 'chilled') : unit.statuses, 'preventsMoving');

/** A Swift action doesn't end the turn: the player acts again before time moves on. */
export const isSwift = (action: ActionDef) => !!action.tags?.includes('swift');
/** Mana it takes. The talisman: dearer under Great Mana Drain, cheaper the first time each turn with Quick Script. */
export const manaOf = (unit: Unit, action: ActionDef) =>
  judging(unit, action) ? 0 : Math.max(0, (action.mana ?? 0)
    + (action.id === 'talisman' ? (unit.perks?.sealCost ?? 0) - (unit.turn?.sealed ? 0 : (unit.perks?.quickScript ?? 0)) : 0)
    - (action.id === 'battle heal' && unit.perks?.swiftPrayer && !unit.tally?.mends ? 9 : 0)
    // Karma Ledger's mastery.
    - (unit.perks?.karmaCheap && (unit.tally?.karma ?? 0) >= 4 && !unit.turn?.cheapened && action.mana ? 1 : 0)
    - (unit.perks?.multitask && (unit.turn?.kinds ?? 0) >= 2 && !unit.turn?.multi && action.mana ? 1 : 0)
    - (action.id === 'water mirror' ? (unit.perks?.clearMirror ?? 0) : 0)
    // Saved Time and Clockwork Tuning's mastery.
    - (action.id === 'fleeting moment' ? (unit.perks?.savedTime && !unit.tally?.moments ? 9 : 0) + (!unit.turn?.moment ? (unit.perks?.momentCheap ?? 0) : 0) : 0)
    // Taiji Cycle: a spell after a melee hit.
    - (unit.turn?.meleeHit && !unit.turn.taiji && action.tags?.includes('spell') ? (unit.perks?.taiji ?? 0) : 0));
/** Momentum it takes. Pursuit Shot: a ranged skill right after a Step costs 1 less, once a turn. */
export const costOf = (battle: Battle, unit: Unit, action: ActionDef) =>
  Math.max(0, (action.cost ?? 0) - (unit.perks?.pursuit && action.tags?.includes('projectile') && unit.stepped === battle.tick && !unit.turn?.pursued ? 1 : 0));

export const chargesLeft = (unit: Unit, action: ActionDef) => unit.charges?.[action.id] ?? action.charges ?? 0;

/** Gives back (or takes, `n` -1) a stored use; full is stored as nothing. */
export function addCharge(unit: Unit, action: ActionDef, n: number): void {
  const left = Math.min(action.charges!, chargesLeft(unit, action) + n);
  if (left < action.charges!) (unit.charges ??= {})[action.id] = left;
  else {
    delete unit.charges?.[action.id];
    delete unit.refills?.[action.id];
  }
}

/** A turn has ended: charges whose time has come are back. */
function refill(battle: Battle, unit: Unit): void {
  for (const a of unit.skills) {
    if (!a.charges || chargesLeft(unit, a) >= a.charges) continue;
    const wait = reduceByPercent(a.recharge!, unit.stats.cooldownReduction);
    const due = ((unit.refills ??= {})[a.id] ??= battle.tick + wait);
    if (due > battle.tick) continue;
    unit.refills[a.id] = battle.tick + wait;
    addCharge(unit, a, 1);
  }
}

/** PP left this turn, and off cooldown: one that starts this turn doesn't stop the uses left in it. */
export function isReady(battle: Battle, unit: Unit, action: ActionDef): boolean {
  const used = unit.used?.[action.id] ?? 0;
  if (action.charges) return chargesLeft(unit, action) > 0;
  const free = isSwift(action) ? (unit.turn?.freeUse ?? 0) : 0;
  return used < (action.pp ?? 1) + (unit.turn?.[`pp:${action.id}`] ?? 0) + free && (used > 0 || cooldownLeft(battle, unit, action) === 0);
}

/** Adds to a unit's count for this turn or this fight; returns the new count. */
export function bump(unit: Unit, bag: 'turn' | 'tally', key: string, by = 1): number {
  const counts = (unit[bag] ??= {});
  return (counts[key] = (counts[key] ?? 0) + by);
}

/** True if a step from the unit's tile in `dir` is allowed right now. */
export function canStep(battle: Battle, unit: Unit, dir: Direction): boolean {
  return !stuck(unit) && canEnter(battle, unit, hexAdd(unit.pos, HEX_DIRECTIONS[dir]!));
}

/** A free tile, or for Siege Juggernaut a cracked rock it can break through. */
export const canEnter = (battle: Battle, unit: Unit, h: Hex) => isFree(battle, h) || (!!unit.perks?.siege && !!obstacleAt(battle, h)?.breakable);

/**
 * The action begins in the current tick, facing `dir` (default: current facing).
 * Its effect happens when its first active tick resolves.
 */
export function startAction(battle: Battle, unitId: string, action: ActionDef, dir?: Direction, distance?: number, target?: Hex, from?: Hex): void {
  const unit = getUnit(battle, unitId);
  if (unit.current) throw new Error(`Unit ${unitId} is busy`);
  if (hasRule(unit.statuses, 'preventsActions')) throw new Error(`Unit ${unitId} can't act (status)`);
  const phases = [action.windup, action.active, action.recovery];
  if (!phases.every((n) => Number.isInteger(n) && n >= 0) || action.active < 1) {
    throw new Error(`Invalid timing for action ${action.id}`);
  }
  if (!isReady(battle, unit, action)) throw new Error(`${action.id} is on cooldown or out of PP`);
  if (isSwift(action) && (action.windup > 0 || action.recovery > 0)) throw new Error(`A Swift action fires at once: ${action.id}`);
  if (costOf(battle, unit, action) > unit.momentum) throw new Error(`Not enough Momentum for ${action.id}`);
  if (scrapOf(unit, action) > (unit.scrap ?? 0)) throw new Error(`Not enough Scrap for ${action.id}`);
  if (!canPay(unit, action)) throw new Error(`Not enough Mana for ${action.id}`);
  const facing = dir ?? unit.facing;
  const effect = action.effect;
  // A Siege run may start into an enemy: it runs it over.
  const runOver = effect?.type === 'move' && !!unit.perks?.siege && !hasRule(unit.statuses, 'preventsMoving') && !!unitAt(battle, hexAdd(unit.pos, HEX_DIRECTIONS[facing]!));
  if (effect?.type === 'move' && !runOver && !canStep(battle, unit, facing)) {
    throw new Error(`Invalid move target for ${unitId}`);
  }
  unit.facing = facing;
  unit.current = { action, elapsed: 0, dir: facing, ...(distance ? { distance } : {}), ...(target ? { target: { ...target } } : {}), ...(from ? { from: { ...from } } : {}), tiles: hitTiles(battle, unit.pos, action, facing) };
}

/** Player first, then enemies by speed (higher first); ties keep unit order. */
function resolutionOrder(battle: Battle): Unit[] {
  const rank = (u: Unit) => (u.team === 'player' ? 0 : 1);
  return [...battle.units].sort((a, b) => rank(a) - rank(b) || b.speed - a.speed);
}

export interface HitResult {
  unitId: string;
  /** Where the unit stood when hit (it is gone from the board if killed). */
  pos: Hex;
  damage: number;
  /** The target was Vulnerable. */
  crit: boolean;
  /** A back attack: its own damage bonus, not a crit. */
  back: boolean;
  interrupted: boolean;
  killed: boolean;
  /** Statuses applied by this hit. */
  statuses: StatusId[];
  /** Where knockback pushed the unit, or null if it didn't move. */
  knockedTo: Hex | null;
  /** A shield pip took it: no damage (D-118). */
  blocked?: boolean;
  /** Damage Block soaked (D-157); `damage` is only what reached HP. */
  absorbed?: number;
  /** What the hit would have done with nothing in its way. */
  raw: number;
  /** An Evasion Charge took it: nothing happened, and the unit slipped away. */
  evaded?: boolean;
  nature?: Nature;
  side?: boolean;
  /** The unit was at half HP or less when hit. */
  low?: boolean;
  /** Before the hit, it was Dazed, or recently pushed. */
  dazed?: boolean;
  pushed?: boolean;
  /** It was Vulnerable as the hit came. */
  exposed?: boolean;
  /** Grudge went into it; Bone Breaker did. */
  grudge?: boolean;
  broke?: boolean;
  /** A guard of the victim's own took some of it. */
  stopped?: boolean;
}

/** One step of a tick, in order. Views play these one by one (later: animations). */
export type TickEvent =
  /** A push of the hero's Staggered it (`clash`: by running into an enemy), or would have if not unflinching (`held`). */
  | { type: 'stagger'; unitId: string; clash?: boolean; held?: boolean }
  /** A body that flew has come to rest: it's gone. */
  | { type: 'gone'; unitId: string }
  /** `bump`: the tile a push ran into. */
  | { type: 'move'; unitId: string; actionId: string; from: Hex; to: Hex; moved: boolean; bump?: Hex }
  /** `healed`: HP the attacker got back from Lifesteal. */
  | { type: 'hit'; unitId: string; actionId: string; tiles: Hex[]; hits: HitResult[]; healed: number }
  /** `unitId` called `newId` onto `pos` (D-121). */
  | { type: 'summon'; unitId: string; newId: string; pos: Hex }
  /** Damage from something other than the hit itself (a blast, a collision, ...), by `unitId`. `pos`: where it exploded. `statuses`: what a slam put on the unit pushed (shown at the impact). */
  | { type: 'strike'; unitId: string; kind: StrikeKind; tiles: Hex[]; hits: Struck[]; pos?: Hex; statuses?: StatusId[]; everyone?: boolean }
  /** HP a trigger gave `unitId`. */
  | { type: 'heal'; unitId: string; pos: Hex; amount: number }
  /** Block `unitId` gained (D-157). */
  | { type: 'block'; unitId: string; pos: Hex; amount: number }
  /** A keg `unitId` pushed, sliding from one tile to another (it may then explode there). */
  | { type: 'shove'; unitId: string; from: Hex; to: Hex };

type HitEffect = Extract<Effect, { type: 'hit' }>;

/**
 * The hit travels the way the victim faces (±1 direction), so it comes from the victim's back half.
 * `dir` is the swing's direction, or from the attacker to this victim for a wide hit (D-164).
 */
export function isBackAttack(victim: Unit, dir: Direction): boolean {
  const d = (dir - victim.facing + 6) % 6;
  return d === 0 || d === 1 || d === 5;
}

export const VULNERABLE: StatusApplication = { id: 'vulnerable', ticks: 999 }; // no timer

/** The next hit on this unit crits. Crits come only from this, never chance. */
export const isVulnerable = (victim: Unit) => hasRule(victim.statuses, 'critsAgainst');

export const natureOf = (tags: AttackTag[] | undefined) => tags?.find(isNature);

/** Turns a unit, and the attack it's showing with it. */
export function turnToward(battle: Battle, unit: Unit, dir: Direction): void {
  unit.facing = dir;
  if (!unit.current) return;
  unit.current.dir = dir;
  unit.current.tiles = hitTiles(battle, unit.pos, unit.current.action, dir);
}

/** Cancels the victim's action (it goes on no cooldown). */
export function cancelAction(unit: Unit): void {
  if (unit.combo) unit.combo = 0; // an interrupted combo starts over
  unit.current = null; // idle from the next tick
}

/** Puts statuses on a unit. */
export function afflict(battle: Battle, victim: Unit, apps: StatusApplication[]): StatusId[] {
  return apps.map((wanted) => {
    // Dazed never chains: still dazed, or just over it, a new Daze only leaves the unit Vulnerable.
    const app = wanted.id === 'dazed' && victim.statuses.some((s) => s.id === 'dazed' || s.id === 'steadied') ? VULNERABLE : wanted;
    // ponytail: every status today is a debuff, so Tenacity shortens all of them; mark debuffs once buffs exist.
    // Firm Faith: the hero's own debuffs wear off a turn sooner (two with Quick Atonement and Karma).
    const faith = victim.perks?.firmFaith ? 1 + ((victim.tally?.karma ?? 0) >= 3 ? (victim.perks.atonement ?? 0) : 0) : 0;
    applyStatus(victim.statuses, { ...app, ticks: Math.max(1, reduceByPercent(app.ticks, victim.stats.tenacity) - faith) }, battle.tick);
    if (STATUS_RULES[app.id].preventsActions && victim.current) cancelAction(victim); // e.g. dazed cancels any action, unflinching or not
    const also = STATUS_RULES[app.id].brings;
    if (also) applyStatus(victim.statuses, { id: also, ticks: 999 }, battle.tick); // ponytail: 999 = no timer; Infinity wouldn't survive JSON
    return app.id;
  });
}

function hit(battle: Battle, attacker: Unit, victim: Unit, effect: HitEffect, dir: Direction, out: TickEvent[]): HitResult {
  const from = effect.radial ? hexToward(attacker.pos, victim.pos) : dir;
  // A wide hit (D-164) judges "from behind" by where each victim stands; a single-tile one goes by its direction.
  const swing = effect.radial || effect.pattern.length > 1 ? hexToward(attacker.pos, victim.pos) : dir;
  let back = !!effect.back || (attacker.team === 'player' && isBackAttack(victim, swing));
  const side = !back && [2, 4].includes((swing - victim.facing + 6) % 6);
  const low = victim.hp * 2 <= victim.stats.maxHp;
  const tags = effect.tags ?? attacker.current?.action.tags ?? [];
  const skill = attacker.current?.action.id ?? '';
  const perk = (id: PerkId) => attacker.perks?.[id] ?? 0;
  let nature = effect.nature ?? tags.find(isNature);
  const melee = tags.includes('melee');
  const first = effect.first ?? true;
  const last = effect.last ?? true;
  // Sprint: having moved 3 tiles, the attack that ends the turn counts as from behind and pushes.
  const sprinting = !!perk('sprint') && attacker.team === 'player' && (attacker.turn?.moved ?? 0) >= 3 && !tags.includes('swift');
  if (sprinting && first) {
    back = true;
    (attacker.turn ??= {}).sprinted = 1;
    fire(battle, attacker, 'sprint', { pos: victim.pos, other: victim }, out);
  }
  // Smoke: Ambush Veil, and whoever is struck is Hidden no longer.
  const cloaked = attacker.team === 'player' && !!(perk('veil') || perk('fangs')) && (inSmoke(battle, attacker) || isHidden(attacker));
  if (cloaked && perk('veil') && inSmoke(battle, attacker)) back = true;
  // Piercing Slash: hitting a marked enemy sets the mark off just before.
  if (perk('marks') && first && victim.statuses.some((s) => s.id === 'afterimage')) setOffMark(battle, attacker, victim, out);
  let pct = (dealtPercent(attacker.statuses) * (back ? 100 + attacker.stats.backAttack : 100)) / 100;
  const up = (more: number) => (pct = (pct * (100 + more)) / 100);
  if (!melee) up(victim.perks?.rangedTaken ?? 0);
  const ranged = attacker.team === 'player' && tags.includes('projectile');
  if (attacker.team === 'player') up(8 * barbsOf(victim));
  else if (victim.perks?.heavyBarbs && barbsOf(attacker) >= 2) up(-victim.perks.heavyBarbs);
  const shoved = attacker.team === 'player' && pushedByMe(battle, attacker, victim);
  if (ranged && shoved && perk('shoveAim')) up(perk('shoveAim'));
  if (ranged && perk('crush') && victim.statuses.some((s) => s.id === 'dazed')) up(perk('crush'));
  if (ranged && attacker.turn?.quiver && hexDistance(attacker.pos, victim.pos) === 1) back = true;
  if (skill === 'short arrow' && perk('expose') && barbsOf(victim) >= 2) afflict(battle, victim, [VULNERABLE]);
  const hunter = attacker.team === 'player';
  const zone = hunter && !!perk('killZone') && nearSnare(battle, victim.pos);
  if (zone) {
    afflict(battle, victim, [VULNERABLE]);
    up(perk('killZone'));
  }
  if (ranged && perk('opening') && attacker.tally?.opening === battle.tick) {
    delete attacker.tally.opening;
    afflict(battle, victim, [VULNERABLE]);
  }
  if (hunter && nearBait(battle, victim.pos)) up(perk('freshBait'));
  const spell = tags.includes('spell');
  if (hunter && (spell || nature === 'internal')) up(perk('spellUp'));
  if (hunter && burnOf(victim)) {
    if (nature === 'internal') up(perk('painfulFire'));
    if (skill === 'fireball') up(40);
    if (perk('flare') && burnOf(victim) >= 2 && !attacker.turn?.[`flare:${victim.id}`]) {
      (attacker.turn ??= {})[`flare:${victim.id}`] = 1;
      afflict(battle, victim, [VULNERABLE]);
    }
  }
  if (!hunter && burnOf(attacker)) up(-(victim.perks?.scorched ?? 0));
  if (!hunter && icy(attacker)) up(-(victim.perks?.frostbite ?? 0));
  // The Mage's blade and spells.
  const blade = hunter && melee;
  const cast = hunter && spell;
  const turn = attacker.turn ?? {};
  if (cast) {
    const lost = Math.floor(((attacker.stats.maxHp - attacker.hp) * 10) / attacker.stats.maxHp);
    up(perk('pain') * lost);
    if (turn.actBlood) up(35);
    if (turn.actBorrow) up(perk('borrowPower'));
    if (turn.actZero) up(perk('surge'));
    up(turn.quick ?? 0);
    delete attacker.turn?.quick;
    if (attacker.tally?.storedAt === battle.tick) up(attacker.tally.stored ?? 0);
    if (turn.actBlood && perk('bloodChant')) afflict(battle, victim, [VULNERABLE]);
    if (turn.actBorrow && perk('hasty') && !turn.hastened) {
      (attacker.turn ??= {}).hastened = 1;
      afflict(battle, victim, [VULNERABLE]);
    }
  }
  if (hunter && turn.echo) up(turn.echo - 100);
  if (hunter && perk('yinYang') && (burnOf(victim) || victim.statuses.some((s) => s.id === 'frozen' || s.id === 'vulnerable'))) up(perk('yinYang'));
  if (!hunter && victim.turn?.mirrored) up(-(victim.perks?.waterSkin ?? 0));
  if (!hunter && !melee && victim.turn?.swapped) up(-(victim.perks?.phaseGuard ?? 0));
  if (skill === 'light ray' && (attacker.tally?.reflected ?? -9) >= battle.tick - 1) up(50);
  if (blade && attacker.mana >= 3) up(perk('runeMastery'));
  if (blade && perk('fencing') && battle.talismans?.some((t) => hexEquals(t.pos, attacker.pos))) up(perk('fencing'));
  if (blade && perk('charged') && attacker.turn?.manaSpent && !attacker.turn.charged) {
    attacker.turn.charged = 1;
    afflict(battle, victim, [VULNERABLE]);
  }
  // Demon-Slaying Sword: the swing drinks up to 3 Mana, once, and goes past armour.
  let sword = false;
  if (blade && perk('demon') && attacker.current) {
    const run = attacker.current as RunningAction & { sword?: number };
    if (run.sword === undefined) {
      run.sword = Math.min(3, attacker.mana);
      attacker.mana -= run.sword;
    }
    if (run.sword) {
      sword = true;
      up(perk('demon') * run.sword);
      if (victim.block || victim.stats.defense) nature = 'internal';
      afflict(battle, victim, [VULNERABLE]);
    }
  }
  // The Cleric: Grace spent on this hit, and what was put off coming back.
  const spend = hunter && !attacker.turn?.noGrace ? graceSpend(attacker) : 0;
  if (spend >= 20 && perk('graceExpose')) afflict(battle, victim, [VULNERABLE]);
  const kinds = debuffs(attacker).length;
  if (hunter) {
    if (perk('vessel') && kinds >= 3) afflict(battle, victim, [VULNERABLE]);
    if (skill === 'radiant beam' && perk('brightPath') && !attacker.turn?.bright) {
      (attacker.turn ??= {}).bright = 1;
      afflict(battle, victim, [VULNERABLE]);
    }
    if (isVulnerable(victim) && victim.shield && perk('judgeLight')) victim.shield--;
    if (attacker.turn?.penance) up(35);
    if (skill === 'bitter lash') up(20 * kinds);
    if (nature === 'internal') up(perk('painfulPower') * kinds);
    if (isGuarded(battle, attacker)) up(perk('shining') * (attacker.turn?.moved ?? 0));
  } else {
    // Vow of Protection covers a decoy or construct beside the Guarded hero too.
    const ward = isGuarded(battle, victim) ? victim : victim.decoy ? battle.units.find((h) => h.team === victim.team && !h.decoy && h.perks?.vowGuard && isGuarded(battle, h) && hexDistance(h.pos, victim.pos) === 1) : undefined;
    if (ward) {
      up(-20);
      if (ward.perks?.vowGuard) {
        afflict(battle, attacker, [{ id: 'vulnerable', ticks: 1 }]);
        if (ward.perks.vowMomentum && !ward.turn?.vowed) {
          (ward.turn ??= {}).vowed = 1;
          ward.momentum = Math.min(MAX_MOMENTUM, ward.momentum + 1);
        }
      }
    }
    up(victim.turn?.open ?? 0);
  }
  if (!hunter) {
    if (perk('ascetic') === 0 && victim.perks?.ascetic && victim.statuses.length) up(-victim.perks.ascetic);
    if (victim.grace) up(-(victim.perks?.radiance ?? 0));
    if ((victim.grace ?? 0) >= 20 && hexDistance(attacker.pos, victim.pos) === 1) up(-(victim.perks?.halo ?? 0));
    if (onHoly(battle, victim.pos)) up(-15);
  } else {
    if (onHoly(battle, victim.pos)) up(15);
    const basic = !attacker.current?.action.cooldown && !attacker.current?.action.mana && !attacker.current?.action.pp && !attacker.current?.action.cost;
    if (melee || basic) up(-perk('peace'));
    if (melee && attacker.turn?.healed && !attacker.turn.healSwung) up(perk('healSwing'));
    if (melee && attacker.deferred) up(perk('patient'));
    if (nature === 'internal' && perk('chalice')) up(10 * Math.min(5, Math.floor(counted(attacker) / 50)));
  }
  const mace = hunter ? smiteBefore(battle, attacker, victim, skill, melee, nature) : { more: 0, crit: 0, ignore: 0, flat: 0 };
  up(mace.more);
  const forge = hunter ? forgeBefore(battle, attacker, victim, attacker.current?.action, melee, back) : { more: 0, crit: 0, ignore: 0, flat: 0, nature: undefined };
  up(forge.more);
  if (forge.nature) nature = forge.nature;
  if (!hunter && victim.modules?.length) up(-(victim.perks?.hitTemper ?? 0));
  if (!hunter && !melee && battle.units.some((u) => u.construct === 'barricade' && hexDistance(u.pos, victim.pos) === 1)) up(-(victim.perks?.cover ?? 0));
  // Mobile Fortress: dug in beside your own work.
  if (!hunter && victim.perks?.fortress && battle.units.some((u) => u.construct && hexDistance(u.pos, victim.pos) === 1)) up(-25);
  const gear = hunter && attacker.perks?.gear ? attacker.skills.filter((a) => a.cooldown || a.pp || a.mana || a.scrap).length : 0;
  up(gear * perk('gear'));
  const frozen = victim.statuses.some((s) => s.id === 'frozen');
  if (skill === 'ice shatter' && icy(victim)) (attacker.turn ??= {}).coldMark = 1;
  const brittle = hunter && frozen && !!perk('brittleHit') && !attacker.turn?.[`brittle:${victim.id}`];
  if (brittle) (attacker.turn ??= {})[`brittle:${victim.id}`] = 1;
  if (ranged && perk('windReader')) up(10);
  if (ranged && perk('windStep') && attacker.turn?.snared && !attacker.turn.windShot) up(perk('windStep') + (back ? 25 : 0));
  if (!hunter && melee) up(victim.perks?.lightArmour ?? 0);
  if (!hunter && !melee && victim.turn?.ambush) up(-(victim.perks?.camouflage ?? 0));
  if (ranged && perk('gapShot') && isVulnerable(victim)) up(perk('gapShot'));
  if (ranged && perk('quickPulls') && (attacker.turn?.shots ?? 0) >= 2) up(perk('quickPulls'));
  if (skill === 'arrow rain' && perk('heavyRain') && victim.tally?.shotAt === battle.tick - 1) up(perk('heavyRain'));
  if (attacker.tally?.patience && perk('patience')) up(perk('patience') * attacker.tally.patience);
  if (victim.perks?.exposed && attacker.team !== 'player' && !inSmoke(battle, victim) && !isHidden(victim)) up(victim.perks.exposed);
  const dazed = victim.statuses.some((s) => s.id === 'dazed');
  const pushedBefore = victim.statuses.some((s) => s.id === 'pushed');
  const war = might(battle, attacker, victim, skill, melee, out);
  for (const more of war.more) up(more);
  if (!tags.includes('swift') && !(attacker.current?.action.effect as { chained?: boolean } | undefined)?.chained) up((perk('chain') ? chainOf(attacker, skill) : 0) * perk('chain'));
  const exposed = isVulnerable(victim);
  const pinned = !!effect.pin && solidBehind(battle, victim, from);
  if (pinned) up(100);
  if (isVulnerable(victim)) up(perk('weakness'));
  up(perk('fence') * (attacker.loot?.length ?? 0));
  // Endless Shadow: each dash after the first in a turn hits harder.
  if ((skill === 'shadow leap' || skill === 'snap back') && attacker.turn?.dashes) up(perk('endless'));
  if (melee || tags.includes('projectile')) up(perk('thrust') * (attacker.turn?.moved ?? 0));
  if (effect.bleedBonus && stacksOf(victim)) up(effect.bleedBonus);
  const breaks = melee && !!perk('boneBreaker') && isVulnerable(victim);
  // Finisher: each execution this turn raises the line (Champion's Guillotine).
  const line = effect.execute ? effect.execute + perk('executeUp') + (attacker.turn?.executions ?? 0) * perk('guillotine') : 0;
  // Vital Point: the last hit of every attack goes past Defense and Block.
  const pierce = !!perk('vitalPoint') && last;
  if (pierce) {
    nature = 'internal';
    up(perk('vitalPoint'));
  }
  if (breaks) nature = 'internal';
  if (tags.includes('projectile')) up(perk('thrown'));
  // Blood Resonance: more for each different skill already on it this turn.
  up(perk('resonance') * skillsOn(victim));
  // Do or Die: after a miss on it, its next attack is bigger.
  if (attacker.tally?.spite) {
    up(perk('doOrDie'));
    if (last) delete attacker.tally.spite;
  }
  if ((effect.of ?? 1) === 1) up(-perk('singleHitPenalty'));
  // Saw Blade: each hit already landed on it this turn makes the next one bigger.
  const sawn = attacker.turn?.[`hit:${victim.id}`] ?? 0;
  const brand = hunter && (victim.brandedUntil ?? 0) > battle.tick;
  const soft = !hunter && (victim.perks?.ironSpirit || victim.perks?.vessel) ? Math.round((attacker.stats.critDamage - 100) / 2) : 0;
  const critUp = gear * perk('gear') + (brand ? perk('holyBrand') : 0) - soft + mace.crit + forge.crit + (hunter ? 12 * karmaOf(attacker) : 0) + (brand && isGuarded(battle, attacker) && perk('mandate') ? 25 : 0) + (spend ? perk('graceCrit') : 0) + (hunter && nature === 'internal' && counted(attacker) >= 150 ? perk('focused') : 0) + (cast ? perk('spellCrit') : 0) + (cast ? (turn.actZero && perk('surge') ? 35 : 0) + (turn.spells === 2 ? perk('condense') : 0) : 0) + (blade ? perk('keenBlade') + (attacker.turn?.swapped && !attacker.turn.meleeHit ? perk('ambushSwap') : 0) : 0) + (frozen ? perk('snowfield') : 0) + war.critDamage + (breaks ? perk('boneBreaker') : 0) + (back ? perk('backCrit') : 0);
  const by = critUp ? { ...attacker.stats, critDamage: attacker.stats.critDamage + critUp } : attacker.stats;
  let defense = Math.max(0, victim.stats.defense - war.ignore);
  if (stacksOf(victim) >= 3) defense = Math.max(0, defense - perk('bleedPierce'));
  if (barbsOf(victim) >= 3) defense = Math.max(0, defense - perk('barbPierce'));
  if (skill === 'short arrow') defense = Math.max(0, defense - perk('barrel'));
  if (pierce || breaks || effect.noDefense || (perk('prey') && victim.statuses.some((s) => s.id === 'rooted'))) defense = 0;
  if (attacker.turn?.[`eroded:${victim.id}`]) defense = Math.max(0, defense - perk('erode'));
  if (!hunter) defense = Math.max(0, defense - (victim.perks?.glass ?? 0));
  if (sword && nature === 'internal') defense = 0;
  if (cast && perk('release') && attacker.mana <= 1) defense = 0;
  if (!hunter && victim.turn?.empty) defense = victim.turn.empty > 1 ? Math.floor(defense / 2) : 0;
  // Forbidden Chant: past half of Defense and Block.
  if (skill === 'forbidden chant') {
    defense = Math.floor(defense / 2);
    if (victim.block) victim.block = Math.floor(victim.block / 2);
  }
  if (hunter && nature === 'blunt') defense = Math.max(0, defense - perk('sacred'));
  if (!hunter && (victim.grace ?? 0) >= 10) defense += victim.perks?.lightArmour ?? 0;
  if (hunter) defense = Math.max(0, defense - perk('weightOfSin') * karmaOf(attacker));
  if (brand && perk('guiding') && isVulnerable(victim)) defense = 0;
  if (!hunter && debuffs(victim).length >= 2) defense += victim.perks?.holyPenance ?? 0;
  defense = Math.max(0, defense - mace.ignore);
  if (!hunter && victim.modules?.length) defense += victim.perks?.temperedDef ?? 0;
  if (hunter && last && effect.pierceLast) defense = 0;
  if (attacker.turn?.[`interfered:${victim.id}`]) defense = Math.max(0, defense - 20);
  const on = { ...victim.stats, defense };
  const gold = perk('gold') * Math.min(12, Math.floor((attacker.gold ?? 0) / 50));
  const sharper = cloaked && perk('fangs') ? { ...by, critDamage: by.critDamage + perk('fangs') } : by;
  const afar = ranged && perk('elusive') && attacker.stepped === battle.tick ? 12 * hexDistance(attacker.pos, victim.pos) : 0;
  const hunted = ranged ? (isVulnerable(victim) ? perk('weakCrit') : 0) + (skill === 'overwatch' && attacker.turn?.ambush ? perk('blindSpot') : 0) + afar : 0;
  const keen = hunted + (ranged ? (effect.head ? perk('headCrit') : 0) + perk('building') * (attacker.tally?.shots ?? 0) + (shoved ? perk('counterweight') : 0) + (back && skill === 'short arrow' ? perk('ambush') : 0) : 0)
    + (attacker.team === 'player' && barbsOf(victim) >= 4 ? perk('overload') : 0);
  const barbs = ranged ? perk('broadheads') * Math.min(12, Math.floor((attacker.gold ?? 0) / 50)) : 0;
  if (effect.through && victim.shield) victim.shield--;
  const damageOf = (crit: boolean) => hitDamage(effect.powerPercent, keen ? { ...sharper, critDamage: sharper.critDamage + keen } : sharper, on, crit, pct, sawn * perk('sawFlat') + war.flat + gold + barbs + (blade ? perk('rune') * attacker.mana : 0));
  // Only the hero crits. A crit that would be fully soaked isn't one, so Block can't be farmed for Momentum.
  const crit = by.critDamage > 100 && isVulnerable(victim) && !victim.shield && damageOf(true) > (pierce ? 0 : (victim.block ?? 0));
  // Collision Shrapnel: one that collided stays Vulnerable through the next turn.
  if (crit && !effect.keepsVulnerable && !victim.statuses.some((s) => s.id === 'held')) victim.statuses = victim.statuses.filter((s) => !STATUS_RULES[s.id].critsAgainst); // used up
  const guard = guarded(victim, attacker, damageOf(crit));
  const stopped = guard.stopped;
  // Grace and put-off pain ride on top: Block takes them, Defense doesn't.
  let full = guard.full + spend + mace.flat + forge.flat;
  if (hunter && skill === 'shield bash') full += attacker.block ?? 0;
  if (spend) {
    attacker.grace! -= spend;
    if (spend >= 25 && (attacker.tally?.holyShields ?? 0) < perk('holyShield')) {
      bump(attacker, 'tally', 'holyShields');
      attacker.shield = (attacker.shield ?? 0) + 1;
    }
  }
  if (hunter && melee) {
    // Flagellation: your own fire goes in with the blow.
    if (perk('flagellation') && burnOf(attacker) && !attacker.turn?.flogged) {
      (attacker.turn ??= {}).flogged = 1;
      full += burnDamage(attacker, attacker);
    }
    if (attacker.turn?.healed) attacker.turn.healSwung = 1;
    if (perk('defer') && attacker.tally?.vengeance) {
      full += attacker.tally.vengeance;
      delete attacker.tally.vengeance;
    }
  }
  const base = { unitId: victim.id, pos: { ...victim.pos }, raw: damageOf(crit), crit, back, ...(dazed && { dazed }), ...(pushedBefore && { pushed: true }), ...(war.grudge && { grudge: true }), ...(exposed && { exposed }), ...(breaks && { broke: true }), ...(stopped && { stopped }), ...(side && { side }), ...(low && { low }), ...(nature && { nature }), interrupted: false, statuses: [] as StatusId[], knockedTo: null };
  // Sidestep's miss, or a big enough hit on a unit with an Evasion Charge: nothing at all.
  const slipped = victim.tally?.dodge === battle.tick && attacker.team !== victim.team;
  if (slipped) delete victim.tally!.dodge;
  if (slipped || evade(battle, victim, full)) {
    if (victim.perks?.doOrDie) (victim.tally ??= {}).spite = 1;
    return { ...base, damage: 0, crit: false, killed: false, blocked: true, evaded: true };
  }
  const blocking = victim.block ?? 0;
  // Armour Crush: Bone Breaker takes the Block off twice as fast.
  if (breaks && perk('armourCrush') && victim.block) victim.block = Math.max(0, victim.block - Math.min(victim.block, full));
  if (victim.construct) full = sharedDamage(battle, victim, full, out);
  let { damage, ...soaked } = absorb(victim, full, pierce || brittle || (sword && nature === 'internal') || !!effect.through);
  if (!hunter && !victim.decoy && victim.team === 'player') damage -= painHurt(battle, victim, damage, out);
  if (hunter && victim.hp <= 0) cyclePrayer(attacker);
  if (hunter) smiteHit(battle, attacker, victim, skill, damage, crit, melee, out);
  if (perk('sacredNail') && skill === 'punch' && holds(attacker, 'nails') && victim.block) victim.block = Math.max(0, victim.block - Math.floor((blocking - victim.block) / 2));
  if (hunter) forgeHit(battle, attacker, victim, attacker.current?.action, crit, back, out);
  if (hunter && skill === 'scrap shot') {
    if (perk('sharpEdges') && victim.hp > 0) bleed(battle, attacker, victim, 1, out);
    if (victim.hp <= 0) gainScrap(attacker, 1);
  }
  if (!hunter && victim.construct && damage > 0) {
    constructHit(battle, victim, attacker, out);
    wallHit(battle, victim, attacker, out);
  }
  if (!hunter && victim.team === 'player' && !victim.decoy && damage > 0) forgeHurt(battle, victim, attacker, out);
  // Sacred Weight: a blunt hit takes half again as much off Block.
  if (perk('sacred') && nature === 'blunt' && victim.block) victim.block = Math.max(0, victim.block - Math.floor((blocking - victim.block) / 2));
  if (ranged && perk('windStep') && attacker.turn?.snared) attacker.turn.windShot = 1;
  if (blade && !soaked.blocked) {
    (attacker.turn ??= {}).meleeHit = 1;
    if (perk('erode') && perk('rune')) attacker.turn[`eroded:${victim.id}`] = 1;
  }
  if (cast && perk('forbiddenRecoil') && blocking && !victim.block && victim.hp > 0) afflict(battle, victim, [VULNERABLE]);
  if (cast && turn.actBlood && perk('cursed') && victim.hp > 0) bleed(battle, attacker, victim, perk('cursed'), out);
  if (hunter && victim.hp <= 0) {
    if (turn.actBorrow && perk('debtForgiven')) delete attacker.tally?.debt;
    if (turn.actBlood && perk('extraction')) gainBlock(attacker, Math.floor((victim.stats.maxHp * perk('extraction')) / 100), out);
    if (skill === 'blood spear' && perk('thirst')) gainBlock(attacker, perk('thirst'), out);
    if (perk('recharge') && attacker.mana === 0 && !turn.recharged) {
      (attacker.turn ??= {}).recharged = 1;
      attacker.mana = 1;
    }
  }
  if (skill === 'forbidden chant' && perk('overloadSeal') && !turn.overloaded && victim.hp > 0) {
    (attacker.turn ??= {}).overloaded = 1;
    mark(battle, attacker, victim.pos, out);
  }
  // Wildfire: a hit keeps it burning.
  if (hunter && perk('wildfire') && burnOf(victim) && !attacker.turn?.[`stoke:${victim.id}`]) {
    (attacker.turn ??= {})[`stoke:${victim.id}`] = 1;
    burn(attacker, victim, burnOf(victim) + 1 - (perk('lasting') ?? 0));
  }
  if (ranged && back && perk('circling') && victim.hp > 0) impale(battle, attacker, victim, perk('circling') - (perk('barbed') ? 1 : 0));
  if (((zone) || (perk('elusive') && (crit || effect.head))) && !attacker.turn?.[`zone:${victim.id}`]) {
    (attacker.turn ??= {})[`zone:${victim.id}`] = 1;
    attacker.momentum = Math.min(MAX_MOMENTUM, attacker.momentum + 1);
  }
  if (ranged && damage) {
    if (perk('impale')) impale(battle, attacker, victim);
    (victim.tally ??= {}).shotAt = battle.tick;
  }
  const executed = !!line && !soaked.blocked && victim.hp > 0 && victim.hp * 100 <= victim.stats.maxHp * (line / (victim.boss ? 2 : 1));
  if (executed) {
    damage += victim.hp;
    victim.hp = 0;
  }
  const landed = !soaked.blocked;
  if (landed && attacker.team === 'player') {
    bump(attacker, 'turn', 'hits');
    bump(attacker, 'turn', `hit:${victim.id}`);
  }
  const result: HitResult = { ...base, damage, killed: victim.hp === 0, ...soaked };
  // Nothing pushes Grip Stance.
  const anchored = !!victim.turn?.stance;
  const reach = anchored || pinned ? 0 : Math.max(0, (effect.knockback ?? 0) + (last ? forgeKnockback(attacker, attacker.current?.action) : 0) + (sprinting && last ? 1 : 0) - (victim.perks?.knockbackResist ?? 0) - (victim.perks?.fortress && battle.units.some((u) => u.construct && hexDistance(u.pos, victim.pos) === 1) ? 9 : 0) - (victim.perks?.holdFast && (victim.block ?? 0) >= 20 ? 9 : 0) - (attacker.perks?.nailWall && victim.statuses.some((s) => s.id === 'rooted') ? 9 : 0));
  const how = { collide: effect.collide, wallStatuses: effect.wallStatuses, skill: attacker.current?.action.id, daze: sprinting && !!perk('sprintDaze') };
  if (result.killed) {
    if (victim.decoy) decoyGone(battle, victim, out);
    else removeUnit(battle, victim);
    if (effect.execute && attacker.team === 'player') {
      // An execution (a plain kill by Finisher counts) keeps the turn and readies it again.
      bump(attacker, 'turn', 'executions');
      (attacker.turn ??= {}).again = 1;
      if (perk('guillotine')) attacker.turn.freeStep = 1;
      readyAgain(attacker, skill);
      fire(battle, attacker, 'execute', { pos: result.pos }, out);
    }
    // Its body still flies as far as it would have, collides the same way and is gone (it's off the board already).
    if (reach && !victim.decoy && attacker.team === 'player') push(battle, attacker, victim, from, reach, how, out);
    return result;
  }
  if (phaseOf(victim) === 'windup' && interrupts(attacker.current?.action.keywords, victim.current?.action.keywords)) {
    cancelAction(victim);
    result.interrupted = true;
  }
  const wasActing = !!victim.current;
  result.statuses.push(...afflict(battle, victim, effect.statuses ?? []));
  result.interrupted ||= wasActing && !victim.current;
  // Which different skills have hit it this turn: what the second and third one set off.
  let burstNow = false;
  if (landed && attacker.team === 'player' && !victim.turn?.[`by:${skill}`]) {
    (victim.turn ??= {})[`by:${skill}`] = 1;
    const n = skillsOn(victim);
    if (n === 2) {
      if (perk('chainWound')) result.statuses.push(...afflict(battle, victim, [VULNERABLE]));
      if (perk('backflow')) result.statuses.push(...afflict(battle, victim, [{ id: 'weakened', ticks: 1, potency: perk('backflow') }]));
      if (perk('meridian')) result.statuses.push(...afflict(battle, victim, [{ id: 'sealed', ticks: 2 }]));
    }
    burstNow = n === 3 && !!perk('burst');
  }
  // Clinch: the melee hit holds it where the push leaves it.
  if (melee && perk('clinch') && attacker.team === 'player') {
    result.statuses.push(...afflict(battle, victim, [{ id: 'rooted', ticks: 1 }]));
    fire(battle, attacker, 'clinch', { pos: victim.pos, other: victim }, out);
  }
  if (pinned) result.statuses.push(...afflict(battle, victim, [{ id: 'dazed', ticks: 1 }]));
  if (reach && victim.combo) victim.combo = 0; // pushed: its combo starts over (D-119)
  const before = victim.pos;
  // A radial hit (the upgraded flail) pushes away from the attacker; any other, along its own direction.
  result.statuses.push(...push(battle, attacker, victim, from, reach, how, out));
  result.interrupted ||= wasActing && !victim.current;
  if (effect.turncoat && victim.hp > 0) victim.turned = { tick: battle.tick, by: attacker.id };
  if (!hexEquals(before, victim.pos)) {
    result.knockedTo = { ...victim.pos };
    guardReact(battle, victim, result.pos, out);
  }
  // Last, so a unit that dies of it has already been pushed.
  if (burstNow && victim.hp > 0) burst(battle, attacker, victim, out);
  return result;
}

/** How many different skills have hit it this turn. */
const skillsOn = (u: Unit) => Object.keys(u.turn ?? {}).filter((k) => k.startsWith('by:')).length;

/** Moves and the free attacks: not skills, for Chain. */
const BASIC = ['step', 'stride', 'quick step', 'wait', 'punch', 'flurry', 'lift slam', 'siege run'];
/** Chain: the different skills used this turn, up to 3 (`not`: the attack it's growing). */
export function chainOf(unit: Unit, not?: string): number {
  if (!unit.perks?.chain) return 0;
  const skills = Object.keys(unit.used ?? {}).filter((id) => id !== not && id !== 'throw loot' && !BASIC.includes(id));
  // Each kind of thrown weapon is a skill of its own.
  const thrown = Object.keys(unit.turn ?? {}).filter((k) => k.startsWith('loot:'));
  return Math.min(3, skills.length + thrown.length);
}

/** Burst Vein: a share of its Max HP past Defense and Block; those next to it take half, and Bleed. */
function burst(battle: Battle, by: Unit, victim: Unit, out: TickEvent[]): void {
  const amount = Math.round((victim.stats.maxHp * ((by.perks!.burst! + (by.perks!.burstUp ?? 0)) / (victim.boss ? 2 : 1))) / 100);
  const near = battle.units.filter((u) => u.team !== by.team && u !== victim && hexDistance(u.pos, victim.pos) === 1);
  strike(battle, by, 'burst', [victim], () => amount, [], out, undefined, true);
  if (near.length) strike(battle, by, 'burst', near, () => Math.round(amount / 2), [], out, undefined, true);
  for (const u of near) bleed(battle, by, u, 2, out);
  fire(battle, by, 'burst', { pos: victim.pos }, out);
}

/** A unit put somewhere else at once: a dodge, a swap, a counter. */
export function relocate(battle: Battle, unit: Unit, to: Hex, actionId: string, out: TickEvent[]): void {
  const from = { ...unit.pos };
  if (hexEquals(from, to)) return;
  unit.pos = { ...to };
  out.push({ type: 'move', unitId: unit.id, actionId, from, to: { ...to }, moved: true });
  guardReact(battle, unit, from, out);
}

/**
 * Phantom Counter: the unit appears behind `foe` (straight behind, then the other two back tiles clockwise; none free:
 * nothing), its decoy beside it if it had none, and both hit the foe, made Vulnerable first. It happens in the enemy's turn.
 */
export function counter(battle: Battle, unit: Unit, foe: Unit, powerPercent: number, out: TickEvent[]): void {
  const to = [3, 2, 4].map((k) => hexAdd(foe.pos, HEX_DIRECTIONS[(foe.facing + k) % 6]!)).find((h) => hexEquals(h, unit.pos) || isFree(battle, h));
  if (!to) return;
  relocate(battle, unit, to, 'phantom counter', out);
  if (unit.hp <= 0 || foe.hp <= 0) return;
  const spot = !decoyOf(battle) && behind(battle, foe);
  if (spot) spawnDecoy(battle, unit, spot, out);
  const dir = hexToward(unit.pos, foe.pos);
  unit.facing = dir;
  afflict(battle, foe, [VULNERABLE]);
  out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent, pattern: [], of: 0, nature: 'sharp', tags: ['sharp'] }, [foe.pos], dir, 'phantom counter'));
  decoyStrike(battle, unit, foe, out, powerPercent);
}

/** A unit moved one tile by an effect, not by itself: no damage, and nothing happens if it can't. */
export function nudge(battle: Battle, unit: Unit, dir: Direction, out: TickEvent[]): boolean {
  const to = hexAdd(unit.pos, HEX_DIRECTIONS[dir]!);
  if (!isFree(battle, to)) return false;
  const from = { ...unit.pos };
  unit.pos = to;
  if (unit.combo) unit.combo = 0;
  if (unit.current) unit.current.tiles = hitTiles(battle, unit.pos, unit.current.action, unit.current.dir);
  out.push({ type: 'move', unitId: unit.id, actionId: 'push', from, to: { ...to }, moved: true });
  guardReact(battle, unit, from, out);
  return true;
}

/** What being hit sets off on the unit hit (still standing): a melee hit its Block or a shield stopped, then being hurt. */
function hurt(battle: Battle, victim: Unit, by: Unit, result: HitResult, melee: boolean, out: TickEvent[]): void {
  // Block, or a shield, that stopped all of it.
  const whole = !!result.blocked || (!result.damage && !!result.absorbed);
  const at = { pos: result.pos, other: by, raw: result.raw, hit: { melee, stance: !!victim.turn?.stance, whole } };
  if (by.team !== victim.team) {
    storeGrudge(victim, result.damage + (result.absorbed ?? 0));
    (victim.tally ??= {}).struckAt = battle.tick;
  }
  if (melee && (result.blocked || result.absorbed || result.stopped)) fire(battle, victim, 'blocked', at, out);
  if (melee && (result.blocked || result.absorbed)) mirrorGuard(battle, victim, by, !!result.blocked, out);
  if (melee && !result.damage && result.absorbed) shieldCounter(battle, victim, by, out);
  fire(battle, victim, 'hurt', at, out);
}

/** What a hit that didn't kill sets off on its target: a dodge, a stop, or being hurt. */
function struck(battle: Battle, by: Unit, victim: Unit, result: HitResult, melee: boolean, out: TickEvent[]): void {
  if (!result.blocked && isHidden(victim)) unhide(victim);
  if (result.evaded) slip(battle, victim, by, out);
  else if (result.blocked) fire(battle, victim, 'shielded', { pos: result.pos, other: by, hit: { melee } }, out);
  // Stopped whole, by a shield or a dodge.
  if (result.blocked) fire(battle, victim, 'avoided', { pos: result.pos, other: by, hit: { melee } }, out);
  if (!result.evaded && victim.hp > 0) hurt(battle, victim, by, result, melee, out);
}

/** A sentry is ready: idle and able to act. */
export const guardReady = (s: Unit) => !!s.guards && !s.current && !hasRule(s.statuses, 'preventsActions');

/**
 * Sentries (D-120): one rule, no exceptions. A ready sentry hits whatever comes next to it (a step, a dash, a push),
 * whichever side it's on, at once; then it rests through the next turn.
 */
function guardReact(battle: Battle, unit: Unit, from: Hex, out: TickEvent[]): void {
  for (const s of battle.units.filter(guardReady)) {
    if (s === unit || unit.hp <= 0 || hexDistance(s.pos, unit.pos) !== 1 || hexDistance(s.pos, from) <= 1) continue;
    const action = s.skills.find((a) => a.effect?.type === 'hit');
    if (!action) continue;
    const dir = hexToward(s.pos, unit.pos);
    s.facing = dir;
    const result = hit(battle, s, unit, { ...(action.effect as HitEffect), statuses: [] }, dir, out);
    out.push({ type: 'hit', unitId: s.id, actionId: 'guard', tiles: [{ ...result.pos }], hits: [result], healed: 0 });
    if (!result.killed) struck(battle, s, unit, result, !!action.tags?.includes('melee'), out);
    // Its recovery, then a turn's rest; an upgraded sentry with no recovery rests only the turn it reacted in.
    s.current = { action: { ...action, recovery: action.recovery + 1 }, elapsed: action.windup + action.active, dir, tiles: [] };
  }
}

/**
 * A line attack, in this order, so every mix of modifiers has one meaning: 1. everyone in its way takes the damage (and
 * marks on them go off), 2. kegs explode, 3. each foe hit bursts, nearest first (bursts add up), 4. its statuses go on
 * whoever was hit directly and is still standing.
 */
function lineAttack(battle: Battle, unit: Unit, effect: Extract<Effect, { type: 'line' }>, dir: Direction): TickEvent[] {
  // Aimed off the straight lines: just the first thing on its way, never piercing (D-112).
  const aimed = unit.current?.target;
  const off = aimed && (effect.seeks ? ((unitAt(battle, aimed) || kegAt(battle, aimed)) && aimed) : shotTarget(battle, unit.pos, aimed));
  let targets = aimed ? (off ? [off] : []) : lineTargets(battle, unit, effect, dir);
  // The Archer's arrows: counted, bounced, and a headshot through the line.
  const arrow = unit.team === 'player' && !effect.loot && unit.current!.action.tags?.includes('projectile') && !effect.knife;
  const bounce = arrow && aimed && (effect.bank || unit.perks?.trick) ? bounces(battle, unit, effect.range, effect.bank ? effect.bank + (unit.perks?.trick ?? 0) : 1).get(hexKey(aimed)) : undefined;
  if (bounce) targets = [bounce.target];
  const shot = arrow ? aim(battle, unit, isSwift(unit.current!.action) && !unit.current!.action.id.startsWith('snap')) : undefined;
  if (shot?.head && !bounce && (unit.perks?.armourPiercer || effect.pierce) && targets[0]) {
    if (unit.perks?.breaker) battle.obstacles = battle.obstacles.filter((o) => !(o.breakable && hexLine(unit.pos, o.pos).length === hexDistance(unit.pos, o.pos) + 1 && hexStraight(unit.pos, o.pos) && hexToward(unit.pos, o.pos) === dir));
    targets = lineTargets(battle, unit, { ...effect, pierce: true, range: 20 }, dir);
    // Terrain Breaker also breaks the first shield in the line, so that enemy takes the arrow.
    const shielded = unit.perks?.breaker ? targets.map((t) => unitAt(battle, t)).find((u) => u?.shield) : undefined;
    if (shielded) shielded.shield!--;
  }
  if (effect.split && targets[0]) {
    const most = effect.split + (unit.perks?.thirdHead ?? 0);
    targets = [targets[0], ...hexNeighbors(targets[0]).filter((h) => unitAt(battle, h) && unitAt(battle, h)!.team !== unit.team).slice(0, most)];
  }
  if (shot?.head) spot(battle, unit, targets[0] && unitAt(battle, targets[0]));
  // A thrown bow takes everyone on the way; a thrown magic goes off around its target.
  const kind = effect.loot ? unit.loot?.[0]?.kind : undefined;
  const mine = (h: Hex) => !!unitAt(battle, h) && unitAt(battle, h)!.team !== unit.team;
  if (kind === 'bow' && targets[0]) targets = [...hexLine(unit.pos, targets[0]).slice(1, -1).filter(mine), targets[0]];
  if (kind === 'magic' && targets[0]) targets = [targets[0], ...hexNeighbors(targets[0]).filter(mine)];
  // A knife thrown into your own construct stays in it, harmless.
  const struck = targets.map((t) => unitAt(battle, t)).filter((u) => u !== undefined && !(effect.knife && u.construct)) as Unit[];
  if (effect.knife) targets = targets.filter((t) => !unitAt(battle, t)?.construct);
  const spots = struck.map((u) => ({ ...u.pos }));
  const out: TickEvent[] = [];
  // Chain: the attack that ends the turn grows with the skills used before it.
  const chain = isSwift(unit.current!.action) ? 0 : chainOf(unit, unit.current!.action.id);
  const hits = (effect.hits ?? 1) + (effect.chained ? chain + (unit.turn?.rupture ?? 0) : 0);
  if (effect.chained) delete unit.turn?.rupture;
  const alive = () => struck.some((u) => u.hp > 0);
  const main = struck[0];
  const expose = () => main && main.hp > 0 && afflict(battle, main, [VULNERABLE]);
  // Thrown Loot: the weapon's own nature, and what it does.
  const loot = effect.loot ? unit.loot?.shift() : undefined;
  if (loot) (unit.turn ??= {})[`loot:${loot.kind}`] = 1;
  // Master Thief: thrown back at its owner it is Vulnerable first, and double.
  const owner = !!loot && !!unit.perks?.thief && struck[0]?.id === loot.from;
  if (owner) afflict(battle, struck[0]!, [VULNERABLE]);
  const thrown: Partial<HitEffect> = loot
    ? {
        nature: loot.nature,
        tags: ['projectile', loot.nature],
        ...(loot.nature === 'blunt' && { knockback: unit.perks?.heavyLoot ? 3 : 2, collide: 100 }),
        ...(owner && { powerPercent: effect.powerPercent * 2 }),
        ...(loot.nature === 'internal' && { noDefense: true }),
      }
    : {};
  if (main && effect.finisher && main.hp * 100 <= main.stats.maxHp * effect.finisher) expose();
  if (main && effect.vital && isBackAttack(main, dir)) expose();
  const pressed = !!effect.pressing && !!main && Object.keys(main.turn ?? {}).some((k) => k.startsWith('by:') && k !== `by:${unit.current!.action.id}`);
  const grudge = effect.grudge ? (unit.grudge ?? 0) : 0;
  const hpBefore = main?.hp ?? 0;
  // Saint's Hammer pushes what it sweeps.
  const hammer = hammers(unit, effect);
  const knockback = effect.knockback ?? (hammer ? 1 : undefined);
  const collide = effect.collide ?? (knockback ? 100 : undefined);
  const { wallStatuses } = effect;
  const power = (effect.powerPercent * (shot?.pct ?? 100) * (100 + (bounce ? bounce.bounces * ((unit.perks?.bounceAdd ?? 0) + (unit.perks?.trick ? 30 : 0)) : 0))) / 10000;
  const wall = bounce && unit.perks?.cornered ? wallBy(battle, bounce.target) : undefined;
  // Blunt Head: arrows push; Armour-Breaker Bow sends every arrow's push further and doubles what it runs into.
  const blunt = arrow && unit.perks?.bluntHead ? 1 + (unit.current!.action.id === 'short arrow' ? (unit.perks.impact ?? 0) : 0) : 0;
  const shove = arrow ? (knockback ?? 0) + blunt : (knockback ?? 0);
  const far = arrow && shove ? shove + (unit.perks?.armourBow ?? 0) : shove;
  const push_ = arrow && far ? { knockback: far, collide: (collide ?? 100) * (unit.perks?.armourBow ? 2 : 1) } : {};
  const more_: Partial<HitEffect> = { ...(shot?.head && { head: true, ...(unit.perks?.through && { through: true }) }), ...(effect.bank && { back: true }) };
  // Flying Slash: all the Mana goes into it.
  const poured = effect.perMana ? unit.mana : 0;
  if (poured) {
    unit.mana = 0;
    bump(unit, 'turn', 'manaSpent', poured);
  }
  const swing = (more: Partial<HitEffect>) => {
    const base: HitEffect = { type: 'hit', powerPercent: power + poured * (effect.perMana ?? 0), ...(unit.current!.action.id === 'light ray' && unit.perks?.prism && { ramp: unit.perks.prism }), ...(shot?.head && unit.perks?.pierceRamp && { ramp: unit.perks.pierceRamp }), pattern: [], of: hits, ...(effect.pin && { pin: true }), ...(effect.pierceLast && { pierceLast: true }), ...(effect.execute && { execute: effect.execute }), ...(knockback && { knockback, collide, wallStatuses }), ...(effect.bleedBonus && { bleedBonus: effect.bleedBonus }), ...push_, ...(wall !== undefined && { knockback: 1, collide: 100 }), ...thrown, ...more_, ...more };
    // Split Arrow's side arrows are weaker; Long Shaft's last enemy takes more.
    const tail = effect.split ? targets.slice(1) : unit.perks?.longShaft && unit.current!.action.id === 'piercing arrow' && targets.length > 1 ? targets.slice(-1) : [];
    const percent = effect.split ? effect.splitPercent! : 100 + (unit.perks?.longShaft ?? 0);
    out.push(...resolveHit(battle, unit, base, targets.filter((t) => !tail.includes(t)), wall ?? bounce?.dir));
    if (tail.length) out.push(...resolveHit(battle, unit, { ...base, powerPercent: (power * percent) / 100 }, tail, wall ?? bounce?.dir));
  };
  const landed = () => out.reduce((n, e) => n + (e.type === 'hit' ? e.hits.filter((h) => !h.blocked).length : 0), 0);
  for (let i = 0; i < hits && (i === 0 || alive()); i++) {
    if (effect.gap && i === hits - 1) expose();
    swing({ first: i === 0, last: i === hits - 1 });
  }
  fire(battle, unit, 'attack', { skill: unit.current!.action.id, pos: unit.pos, count: landed() }, out);
  if (loot && main) afterThrow(battle, unit, loot, main, out);
  if (shot) arrowLanded(battle, unit, shot, out.flatMap((e) => (e.type === 'hit' && e.unitId === unit.id ? e.hits : [])), unit.current!.action.id, out);
  if (effect.splash && spots[0]) {
    const near = battle.units.filter((u) => u.team !== unit.team && hexDistance(u.pos, spots[0]!) === 1);
    if (near.length) strike(battle, unit, 'blast', near, (v) => hitDamage(effect.splash!, unit.stats, { ...v.stats, defense: v.stats.defense / 2 }, false), hexNeighbors(spots[0]).filter((h) => inArena(battle, h)), out, spots[0]);
  }
  // Shatter: a chilled or frozen one breaks over those beside it.
  if (effect.shards) shardsOf(battle, unit, effect.shards, out);
  if (effect.hop && struck[0]) hopBack(battle, unit, struck[0].pos, out);
  if (arrow) {
    if (effect.impale) for (const u of struck) impale(battle, unit, u, effect.impale);
    barbLanded(battle, unit, unit.current!.action.id, [...out], out);
  }
  if (grudge && main && unit.perks?.echoHeal) echoGrudge(battle, unit, grudge, main.pos, hpBefore - Math.max(0, main.hp), out);
  if (effect.knife && (spots[0] ?? (aimed && !kegAt(battle, aimed)))) stick(battle, unit, spots[0] ?? aimed!, main);
  // Blood Storm: the other bleeding enemies next to the user take half the hits.
  if (unit.perks?.storm && unit.current!.action.id === 'flurry') {
    for (const next of battle.units.filter((u) => u.team !== unit.team && u !== main && stacksOf(u) && hexDistance(u.pos, unit.pos) === 1)) {
      for (let i = 0; i < Math.ceil((hits * unit.perks.storm) / 100) && next.hp > 0; i++) again(battle, unit, effect.powerPercent, unit.pos, next, { first: i === 0, last: false }, out);
    }
  }
  // Pressure Strike: on one another skill already hit, its cooldown isn't used.
  if (pressed && !unit.turn?.pressed) {
    bump(unit, 'turn', 'pressed');
    readyAgain(unit, unit.current!.action.id);
  }
  for (const t of targets) explodeAt(battle, unit, t, out);
  if (effect.burstPercent) {
    for (const spot of spots) {
      const around = battle.units.filter((u) => u.team !== unit.team && hexDistance(u.pos, spot) === 1);
      if (around.length) strike(battle, unit, 'blast', around, (v) => hitDamage(effect.burstPercent!, unit.stats, v.stats, false), hexNeighbors(spot).filter((h) => inArena(battle, h)), out, spot);
      for (const h of hexNeighbors(spot)) explodeAt(battle, unit, h, out);
    }
  }
  for (const u of struck) {
    if (u.hp <= 0 || !effect.statuses) continue;
    const put = afflict(battle, u, effect.statuses);
    for (const e of out) if (e.type === 'hit') e.hits.find((h) => h.unitId === u.id)?.statuses.push(...put);
  }
  return out;
}


/** One more hit of a line attack, on another enemy. */
function again(battle: Battle, unit: Unit, powerPercent: number, spot: Hex, next: Unit, more: Partial<HitEffect>, out: TickEvent[]): void {
  out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent, pattern: [], ...more }, [next.pos], hexToward(spot, next.pos)));
}

/** Passing, or hitting, a marked enemy: Vulnerable just before. */
function setOffMark(battle: Battle, unit: Unit, foe: Unit, out: TickEvent[], andBleed?: boolean): void {
  foe.statuses = foe.statuses.filter((s) => s.id !== 'afterimage');
  afflict(battle, foe, [VULNERABLE]);
  bump(unit, 'turn', 'setoffs');
  if (andBleed) bleed(battle, unit, foe, 1, out);
  fire(battle, unit, 'mark', { pos: foe.pos, other: foe }, out);
}

/** Steal: the weapon of an enemy, its attack with it; Quick Fingers cuts it too. */
function filch(battle: Battle, unit: Unit, at: Hex, out: TickEvent[]): void {
  const foe = unitAt(battle, at);
  if (!foe || !steal(battle, unit, foe)) return;
  fire(battle, unit, 'steal', { pos: foe.pos, other: foe }, out);
  if (unit.perks?.fingers) out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent: unit.perks.fingers, pattern: [], nature: 'sharp', tags: ['melee', 'sharp'] }, [foe.pos], hexToward(unit.pos, foe.pos)));
}

/** Where a knife is now: with the enemy it's stuck in, or where it fell. */
export const knifeAt = (battle: Battle, knife: Obstacle): Hex => battle.units.find((u) => u.id === knife.in)?.pos ?? knife.pos;
export const knivesOf = (battle: Battle) => battle.obstacles.filter((o) => o.kind === 'knife');

/** Retrieve: the knife under the hero goes back for 1 PP. */
function pickUp(battle: Battle, unit: Unit): void {
  if (!unit.perks?.retrieve) return;
  const knife = knivesOf(battle).find((k) => hexEquals(knifeAt(battle, k), unit.pos));
  if (!knife) return;
  battle.obstacles.splice(battle.obstacles.indexOf(knife), 1);
  bump(unit, 'turn', 'pp:throwing knife');
}

/** Rupture: all the Bleed left on it at once. Flurry hits once more for every 2 stacks. */
function rupture(battle: Battle, unit: Unit, at: Hex, out: TickEvent[]): void {
  const foe = unitAt(battle, at);
  if (!foe || !ticking(foe)) return;
  const bled = foe.statuses.find((s) => s.id === 'bleed');
  const [stacks, ticks] = [bled?.potency ?? 0, bled?.ticks ?? 0];
  // Other things that tick count at half: Poison as if it wore off from here, an arrow as a stack of Bleed.
  const [poisoned, arrows, burning] = [poisonOf(foe), barbsOf(foe), burnOf(foe)];
  foe.statuses = foe.statuses.filter((s) => s.id !== 'bleed' && s.id !== 'poison' && s.id !== 'impaled' && s.id !== 'burn');
  const from = out.length;
  const other = Math.round((poisoned * (poisoned + 1)) / 4 + (burnDamage(unit, foe) * burning) / 2);
  strike(battle, unit, 'bleed', [foe], (v) => other + hitDamage(BLEED_PERCENT * (stacks * ticks + arrows / 2), unit.stats, v.stats, false), [], out, undefined, true);
  bump(unit, 'turn', 'rupture', Math.floor(stacks / 2));
  const killed = out.slice(from).some((e) => e.type === 'strike' && e.hits.some((h) => h.killed));
  if (!killed) return;
  fire(battle, unit, 'kill', { skill: 'rupture', pos: at }, out);
  // Blood Storm: what it removed goes to the nearest.
  const next = nearestFoe(battle, unit, at);
  if (unit.perks?.storm && next && stacks) bleed(battle, unit, next, stacks, out);
}

/** What the hero's action leaves: the spell to Echo, Last Spark, and Mana Backlash. */
function afterSpell(battle: Battle, unit: Unit, action: ActionDef, out: TickEvent[]): void {
  const spell = !!action.tags?.includes('spell');
  if (spell && !unit.turn?.echo && action.effect?.type !== 'echo') unit.lastSpell = action.id;
  // Last Spark: the melee attack after running dry keeps the turn.
  if (unit.perks?.spark && action.tags?.includes('melee') && unit.turn?.spark && !unit.turn.sparked) unit.turn.sparked = unit.turn.again = 1;
  delete unit.turn?.echo;
  backlash(battle, unit, out);
}

/** Yin-Yang Strike: 1 Mana back, and a free talisman under a Vulnerable enemy it struck. */
function yinYang(battle: Battle, unit: Unit, out: TickEvent[]): void {
  unit.mana = Math.min(unit.stats.maxMana, unit.mana + 1);
  const hit = out.flatMap((e) => (e.type === 'hit' && e.unitId === unit.id && e.actionId === 'yin-yang strike' ? e.hits : []))[0];
  if (hit?.exposed && !hit.killed) mark(battle, unit, hit.pos, out);
}

/** Shatter's splash, and what else it does: from what its hit found chilled or frozen. */
function shardsOf(battle: Battle, unit: Unit, powerPercent: number, out: TickEvent[]): void {
  const perk = unit.perks ?? {};
  const hit = out.flatMap((e) => (e.type === 'hit' && e.unitId === unit.id && e.actionId === 'ice shatter' ? e.hits : []))[0];
  if (!hit) return;
  const target = battle.units.find((u) => u.id === hit.unitId);
  if (hit.killed && perk.coldReturn && !unit.turn?.coldReturn) {
    (unit.turn ??= {}).coldReturn = 1;
    unit.mana = Math.min(unit.stats.maxMana, unit.mana + 1);
  }
  if (target && perk.frozenShards) shred(target, perk.frozenShards);
  if (!unit.turn?.coldMark) return;
  delete unit.turn.coldMark;
  const near = battle.units.filter((u) => u.team !== unit.team && hexDistance(u.pos, hit.pos) === 1);
  if (near.length) strike(battle, unit, 'blast', near, (v) => hitDamage(powerPercent + (perk.iceSplash ?? 0), unit.stats, v.stats, false) + gilt(unit), [], out, hit.pos);
}

/** Backfire: a burning enemy that attacks takes a turn of its Burn there and then. */
function backfire(battle: Battle, unit: Unit, out: TickEvent[]): void {
  const hero = battle.units.find((u) => u.team !== unit.team && u.perks?.backfire);
  if (hero) burnTick(battle, unit, out);
}

/** Has anything Rupture can cash in. */
export const ticking = (unit: Unit) => unit.statuses.some((s) => s.id === 'bleed' || s.id === 'poison' || s.id === 'impaled' || s.id === 'burn');

const nearestFoe = (battle: Battle, unit: Unit, to: Hex) =>
  battle.units.filter((u) => u.team !== unit.team).sort((a, b) => hexDistance(a.pos, to) - hexDistance(b.pos, to))[0];

/** Blink: to a knife, cutting everyone next to it, and picking it up. */
function blink(battle: Battle, unit: Unit, powerPercent: number, at: Hex, out: TickEvent[]): void {
  const landing = (k: Obstacle) => blinkSpot(battle, unit, k);
  const knife = knivesOf(battle).find((k) => { const to = landing(k); return !!to && hexEquals(to, at); });
  if (!knife) return;
  battle.obstacles.splice(battle.obstacles.indexOf(knife), 1);
  relocate(battle, unit, at, 'blink', out);
  const near = battle.units.filter((u) => u.team !== unit.team && hexDistance(u.pos, unit.pos) === 1).map((u) => u.pos);
  if (near.length) out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent, pattern: [], nature: 'sharp', tags: ['melee', 'sharp'] }, near, hexToward(unit.pos, near[0]!)));
  if (near.length && unit.perks?.landing) gainBlock(unit, unit.perks.landing * near.length, out);
  // Shadow Needle: every other knife out flies at the nearest.
  if (!unit.perks?.needle) return;
  for (const other of knivesOf(battle)) {
    const next = nearestFoe(battle, unit, unit.pos);
    if (!next) return;
    battle.obstacles.splice(battle.obstacles.indexOf(other), 1);
    out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent: unit.perks.needle + (unit.perks.needleUp ?? 0), pattern: [], nature: 'sharp', tags: ['projectile', 'sharp'] }, [next.pos], hexToward(unit.pos, next.pos)));
  }
}

/** Where a Blink to this knife lands: on it, or next to the enemy it's in, on the side nearest the user. */
export function blinkSpot(battle: Battle, unit: Unit, knife: Obstacle): Hex | undefined {
  const at = knifeAt(battle, knife);
  if (isFree(battle, at)) return at;
  return HEX_DIRECTIONS.map((d) => hexAdd(at, d)).filter((h) => isFree(battle, h)).sort((a, b) => hexDistance(a, unit.pos) - hexDistance(b, unit.pos))[0];
}

/** The knife stays where it lands (in the enemy it hit) until the next turn ends. */
function stick(battle: Battle, unit: Unit, at: Hex, target: Unit | undefined): void {
  battle.obstacles.push({ pos: { ...at }, kind: 'knife', blocksMovement: false, blocksProjectiles: false, expires: battle.tick + 1, ...(target && { in: target.id }) });
}

/** What a thrown weapon does besides its damage (Pickpocket and Master Thief). */
function afterThrow(battle: Battle, unit: Unit, loot: Loot, target: Unit, out: TickEvent[]): void {
  if (loot.kind === 'blade') bleed(battle, unit, target, 2, out);
  if (!unit.perks?.thief) return;
  if (target.hp > 0) {
    return;
  }
  const foes = battle.units.filter((u) => u.team !== unit.team);
  if (!foes.length || unit.turn?.thief) return;
  const near = foes.reduce((a, b) => (hexDistance(target.pos, b.pos) < hexDistance(target.pos, a.pos) ? b : a));
  if (steal(battle, unit, near)) {
    bump(unit, 'turn', 'thief');
    fire(battle, unit, 'steal', { pos: near.pos, other: near }, out);
  }
}

/** A keg on this tile: something that explodes and blocks the way. */
export const kegAt = (battle: Battle, h: Hex) => battle.obstacles.find((o) => o.blastPercent && o.blocksMovement && hexEquals(o.pos, h));

/** The tiles a blast would cover if the kegs on `from` went off, following the chain to every keg and mine it reaches. */
export function blastArea(battle: Battle, from: Hex[]): Hex[] {
  const area = new Map<string, Hex>();
  const gone = new Set<Obstacle>();
  const queue = from.map((h) => kegAt(battle, h)).filter((o) => o !== undefined);
  for (let o = queue.pop(); o; o = queue.pop()) {
    if (gone.has(o)) continue;
    gone.add(o);
    for (const t of battle.tiles.filter((t) => hexDistance(t, o.pos) <= 1)) {
      area.set(`${t.q},${t.r}`, t);
      const next = battle.obstacles.find((x) => x.blastPercent && hexEquals(x.pos, t));
      if (next) queue.push(next);
    }
  }
  return [...area.values()];
}

/**
 * A pushed keg slides like a unit. Into a unit, it explodes on that unit's tile; into anything else (a rock, the
 * edge, another keg), where it is. If nothing stops it, it comes to rest, still a keg (D-108).
 */
function shoveKeg(battle: Battle, by: Unit, keg: Obstacle, dir: Direction, distance: number, out: TickEvent[]): void {
  const from = { ...keg.pos };
  for (let n = 0; n < distance; n++) {
    const next = hexAdd(keg.pos, HEX_DIRECTIONS[dir]!);
    if (!isFree(battle, next) || obstacleAt(battle, next)) {
      if (unitAt(battle, next)) keg.pos = next;
      out.push({ type: 'shove', unitId: by.id, from, to: { ...keg.pos } });
      explodeAt(battle, by, keg.pos, out);
      return;
    }
    keg.pos = next;
  }
  out.push({ type: 'shove', unitId: by.id, from, to: { ...keg.pos } });
}

/** A shield pip takes the hit instead, and breaks. True if it did. */
export function breakShield(unit: Unit): boolean {
  if (!unit.shield) return false;
  unit.shield--;
  return true;
}

/**
 * What `full` damage does to a unit (D-157), the one rule for every way of being hurt: a shield pip stops the whole thing
 * (Block untouched), else Block soaks first and the rest comes off HP. Spends them and takes the HP; `damage` is HP only.
 */
export function absorb(unit: Unit, full: number, pastBlock = false): { damage: number; blocked?: true; absorbed?: number } {
  if (breakShield(unit)) return { damage: 0, blocked: true };
  const cut = Math.round((full * (unit.turn?.stance ?? 0)) / 100);
  const absorbed = pastBlock ? 0 : Math.min(unit.block ?? 0, full - cut);
  if (absorbed) unit.block! -= absorbed;
  const damage = Math.min(unit.hp, full - cut - absorbed);
  unit.hp -= damage;
  if (damage) bump(unit, 'turn', 'lost', damage);
  return { damage, ...(absorbed ? { absorbed } : {}) };
}

/** Gives `unit` Block, with the event for the view. */
export function gainBlock(unit: Unit, gain: number, out: TickEvent[]): void {
  const more = Math.floor((gain * (100 + (unit.perks?.blockGain ?? 0))) / 100);
  const amount = hasRule(unit.statuses, 'halvesBlock') ? Math.floor(more / 2) : more;
  if (hasRule(unit.statuses, 'noBlock')) return;
  unit.block = (unit.block ?? 0) + amount;
  out.push({ type: 'block', unitId: unit.id, pos: { ...unit.pos }, amount });
}

/** A team's Block ends: enemies' when their team next acts, the hero's with the turn (D-157). */
function clearBlock(battle: Battle, team: Team): void {
  for (const u of battle.units) {
    if (u.team !== team) continue;
    const kept = u.perks?.carry ? carried(u) : 0;
    if (kept) u.block = kept;
    else delete u.block;
  }
}

/** Moves the unit if the tile is free and nothing holds it. Rooted stops steps, not dashes (D-118). */
function moveTo(battle: Battle, unit: Unit, to: Hex): TickEvent {
  const from = { ...unit.pos };
  // Blocked (or rooted since it started): stays put, time is still spent.
  const stepping = unit.current!.action.effect?.type === 'move';
  const moved = !(stepping && stuck(unit)) && isFree(battle, to);
  if (moved) unit.pos = to;
  return { type: 'move', unitId: unit.id, actionId: unit.current!.action.id, from, to, moved };
}

/** Hits every foe on `tiles`, then fires what that triggers on both sides. */
export function resolveHit(battle: Battle, unit: Unit, effect: HitEffect, tiles: Hex[], dir = unit.current!.dir, skill = unit.current!.action.id): TickEvent[] {
  const melee = !!(effect.tags ?? unit.current?.action.tags)?.includes('melee');
  const hits: HitResult[] = [];
  const lit: Hex[] = [];
  const after: TickEvent[] = [];
  const victims: Unit[] = [];
  const answered: TickEvent[] = [];
  for (const tile of tiles) {
    let victim = unitAt(battle, tile);
    // Human Shield: the first attack on the hero from another enemy hits the one it holds.
    const shield = victim?.holding?.hits && victim.team !== unit.team ? heldBy(battle, victim) : undefined;
    if (shield && shield !== unit) {
      victim!.holding!.hits--;
      if (!hits.some((h) => h.unitId === shield.id)) hits.push(hit(battle, unit, shield, effect, dir, after));
      continue;
    }
    // Reversal: the chosen enemy's attack does nothing, and it pays.
    if (victim?.turn?.mirror && victim.team !== unit.team && reflect(battle, victim, unit, effect.powerPercent, !!(effect.tags ?? unit.current?.action.tags)?.includes('melee'), answered)) continue;
    if (victim?.reversal && victim.team !== unit.team && answer(battle, victim, unit, !!(effect.tags ?? unit.current?.action.tags)?.includes('melee'), answered)) continue;
    // ponytail: hits only the opposing team; friendly fire is a later keyword if wanted.
    // Once each: a unit pushed onto another of the hit's tiles isn't hit again.
    if (victim && victim.team !== unit.team && !hits.some((h) => h.unitId === victim.id)) {
      if (takeMark(victim)) lit.push({ ...victim.pos });
      victims.push(victim);
      const power = (effect.powerPercent * (100 + (effect.ramp ?? 0) * hits.length)) / 100;
      hits.push(hit(battle, unit, victim, effect.ramp ? { ...effect, powerPercent: power } : effect, dir, after));
    }
  }
  const dealt = hits.reduce((sum, h) => sum + h.damage, 0);
  // Not if the attacker went down in its own hit (pushed someone into a keg next to it).
  const healed = battle.units.includes(unit) ? Math.min(unit.stats.maxHp - unit.hp, healing((dealt * unit.stats.lifesteal) / 100, unit.stats)) : 0;
  unit.hp += healed;
  for (const [i, h] of hits.entries()) {
    const at = { skill, pos: h.pos, other: victims[i], hit: { back: h.back, side: h.side, low: h.low, sharp: h.nature === 'sharp', melee, first: effect.first ?? true, last: effect.last ?? true, dazed: h.dazed, pushed: h.pushed, grudge: h.grudge, broke: h.broke, exposed: h.exposed } };
    if (!h.evaded) fire(battle, unit, 'hit', at, after);
    if (h.crit) fire(battle, unit, 'crit', at, after);
    if (h.killed) fire(battle, unit, 'kill', at, after);
    const victim = battle.units.find((u) => u.id === h.unitId);
    if (victim) struck(battle, unit, victim, h, melee, after);
  }
  setOffMarks(battle, unit, lit, after);
  return [{ type: 'hit', unitId: unit.id, actionId: skill, tiles: tiles.map((t) => ({ ...t })), hits, healed }, ...answered, ...after];
}

/** Echo becomes the last spell, at part strength, at no cost and Swift. */
function echoed(battle: Battle, unit: Unit): void {
  const run = unit.current!;
  const last = unit.skills.find((a) => a.id === unit.lastSpell);
  if (!last) return;
  startCooldown(battle, unit, run.action);
  (unit.turn ??= {}).echo = unit.perks?.echoPercent ?? 50;
  run.action = { ...last, mana: 0, hpCost: 0, cooldown: 0, cost: 0, tags: [...(last.tags ?? []).filter((t) => t !== 'swift'), 'swift'] };
}

function resolveEffect(battle: Battle, unit: Unit): TickEvent[] {
  const run = unit.current!;
  if (unit.team === 'player') delete unit.turn?.echo;
  const momentumBefore = unit.momentum;
  const before_ = forgeSnapshot(battle);
  // Which tiles a line attack is about to reach, for the beacons on them.
  const aimedAt = unit.team === 'player' && run.action.effect?.type === 'line' ? (run.target ? [run.target] : lineTargets(battle, unit, run.action.effect, run.dir)) : [];
  if (run.action.effect?.type === 'echo') echoed(battle, unit);
  const effect = run.action.effect;
  if (unit.team === 'player' && !unit.turn?.began) {
    unit.from = { ...unit.pos };
    (unit.turn ??= {}).began = 1;
  }
  // Gatekeeper: a ranged attack started next to the hero is stopped.
  if (unit.team === 'enemy' && effect?.type === 'hit' && !run.action.tags?.includes('melee')) {
    const stopped: TickEvent[] = [];
    if (zoneStops(battle, unit, stopped)) {
      unit.current = null;
      return stopped;
    }
  }
  // Overwatch: it is shot before it acts.
  const watched: TickEvent[] = [];
  const acts = unit.team === 'enemy' && (effect?.type === 'move' || effect?.type === 'hit');
  const shot = acts && overwatch(battle, unit, watched);
  if (shot && (unit.hp <= 0 || !unit.current)) return watched;
  const paid: TickEvent[] = [];
  startCooldown(battle, unit, run.action); // the action fires now
  if (run.action.charges) {
    addCharge(unit, run.action, -1);
    (unit.refills ??= {})[run.action.id] ??= battle.tick + 1 + reduceByPercent(run.action.recharge!, unit.stats.cooldownReduction);
  }
  (unit.used ??= {})[run.action.id] = (unit.used[run.action.id] ?? 0) + 1;
  const cost = costOf(battle, unit, run.action);
  if (cost < (run.action.cost ?? 0)) (unit.turn ??= {}).pursued = 1;
  unit.momentum -= cost;
  if (cost) bump(unit, 'turn', 'spent', cost);
  if (unit.turn?.freeUse && isSwift(run.action)) {
    delete unit.turn.freeUse;
    bump(unit, 'turn', `pp:${run.action.id}`);
  }
  if (run.action.tags?.includes('spell') && unit.team === 'player') {
    if (unit.turn?.meleeHit) unit.turn.taiji = 1;
    (unit.turn ??= {}).spellCast = 1;
  }
  if (unit.team === 'player') {
    pay(unit, run.action, paid);
    payScrap(unit, run.action, paid);
  }
  if (run.action.id === 'talisman') (unit.turn ??= {}).sealed = 1;
  if (run.action.combo) unit.combo = (run.action.combo[0] + 1) % run.action.combo[1];
  const ahead = (n: number) => ({ q: unit.pos.q + HEX_DIRECTIONS[run.dir]!.q * n, r: unit.pos.r + HEX_DIRECTIONS[run.dir]!.r * n });
  const out: TickEvent[] = [];
  fire(battle, unit, 'use', { skill: run.action.id, pos: unit.pos }, out);
  out.unshift(...watched, ...paid);
  if (effect?.type === 'snare' && run.target) snareLeap(battle, unit, run.from ?? run.target, run.from ? run.target : undefined, out);
  if (effect?.type === 'watch') watch(unit);
  if (effect?.type === 'talisman' && run.target) mark(battle, unit, run.target, out);
  if (effect?.type === 'detonate') detonate(battle, unit, (battle.talismans ?? []).map((t) => t.pos), out);
  if (effect?.type === 'gather' && run.target) gather(battle, unit, run.target, unit.perks?.gust ?? 0, out);
  if (effect?.type === 'flame' && run.target) spreadFlame(battle, unit, run.target);
  if (effect?.type === 'nova') nova(battle, unit, out);
  if (effect?.type === 'mirror') raise(battle, unit);
  if (effect) clericEffect(battle, unit, effect, (run.target && unitAt(battle, run.target)) || unit, out);
  if (effect?.type === 'penance') penance(battle, unit, out);
  if (effect?.type === 'leap' && run.target) leap(battle, unit, run.target, out);
  if (effect?.type === 'vow') vow(unit);
  if (effect) forgeEffect(battle, unit, effect, (run.target && unitAt(battle, run.target)) || unit, run.dir, out);
  if (effect) buildEffect(battle, unit, effect, run.target, run.from, out);
  if (effect) wallEffect(battle, unit, effect, run.target, run.from, out);
  if (effect?.type === 'blessing') blessing(battle, unit, (run.target && unitAt(battle, run.target)) || unit, out);

  if (effect?.type === 'moment') {
    moment(battle, unit, run.target ? unitAt(battle, run.target) : undefined, out);
    tune(unit);
  }
  if (effect?.type === 'manaSurge') {
    unit.mana = Math.min(unit.stats.maxMana, unit.mana + effect.gain);
    (unit.tally ??= {}).surge = 1;
    if (unit.perks?.deepWell) unit.momentum = Math.min(MAX_MOMENTUM, unit.momentum + 1);
  }
  if (effect?.type === 'phase' && run.target) {
    const a = unitAt(battle, run.from ?? run.target);
    const c = run.from ? unitAt(battle, run.target) : unit;
    if (a && c) swap(battle, unit, a, c, out);
  }
  if (effect?.type === 'banish' && run.from && run.target) {
    const foe = unitAt(battle, run.from);
    if (foe) banish(battle, unit, foe, run.target, out);
  }
  if (effect?.type === 'area' && run.target) {
    const tiles = [run.target, ...hexNeighbors(run.target)].filter((h) => inArena(battle, h));
    out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent: effect.powerPercent, pattern: [], of: 0, nature: 'internal', tags: ['spell', 'internal'] }, tiles));
    const middle = unitAt(battle, run.target);
    if (middle && middle.team !== unit.team && unit.perks?.dryTinder) burn(unit, middle, unit.perks.dryTinder);
    if (tiles.some((t) => smokeAt(battle, t))) ignite(battle, unit, 120, out);
  }
  if (effect?.type === 'bait' && run.target) placeBait(battle, unit, run.target);
  // Ending the turn having done nothing: Swift uses this turn are doing something.
  if (!effect && Object.keys(unit.used).length === 1) fire(battle, unit, 'pass', { pos: unit.pos }, out);
  // A run that goes through cracked rocks (Siege, Trample) breaks the one in its way.
  const crash = (tile: Hex) => {
    const rock = obstacleAt(battle, tile);
    if (rock?.breakable) breakRock(battle, unit, rock, out);
  };
  const go = (to: Hex) => {
    const stepping = run.action.effect?.type === 'move';
    // Gatekeeper: an enemy can't Step away from the hero.
    if (stepping && unit.team === 'enemy' && zoneStops(battle, unit, out)) return;
    const move = moveTo(battle, unit, to);
    out.push(move);
    if (move.type !== 'move' || !move.moved) return;
    // Human Shield: the one held comes along, into the tile just left.
    const held = battle.units.find((u) => u.id === unit.holding?.id && u.statuses.some((s) => s.id === 'grabbed'));
    if (held && hexDistance(held.pos, unit.pos) > 1 && isFree(battle, move.from)) relocate(battle, held, move.from, 'held', out);
    if (unit.team === 'player') pickUp(battle, unit);
    fire(battle, unit, 'move', { pos: move.from }, out);
    guardReact(battle, unit, move.from, out);
    // Blood Trail: stepping costs a bleeding enemy a stack's damage.
    if (unit.team === 'enemy' && battle.units.some((u) => u.perks?.bloodTrail) && run.action.effect?.type === 'move') setOffBleed(battle, unit, out);
    const foe = unit.team === 'enemy' && battle.units.find((u) => u.team === 'player' && !u.decoy);
    if (foe) explodeAt(battle, foe, unit.pos, out);
  };
  /** Tiles covered on its own feet: two in a turn arm Sprint. */
  const moved = (n: number) => {
    // Momentum of the Charge: tiles moved since the last attack.
    bump(unit, 'turn', 'charge', n);
    bump(unit, 'turn', 'moved', n);
  };
  /** One step of a run on its own feet. False if it couldn't. */
  const advance = (to: Hex) => {
    const from = unit.pos;
    go(to);
    if (unit.pos === from) return false;
    unit.stepped = battle.tick;
    moved(1);
    delete unit.tally?.armed;
    return true;
  };
  /** A run through everything (Trample, Siege's Step): each enemy is hit and pushed aside; with no room, it stops. */
  const trample = (distance: number, powerPercent: number, skill: string) => {
    for (let i = 0; i < distance && unit.hp > 0; i++) {
      const next = ahead(1);
      const foe = unitAt(battle, next);
      if (foe && foe.team !== unit.team) {
        // Vanguard Breach breaks half the Block first.
        if (unit.perks?.vanguard && foe.block) foe.block = Math.floor(foe.block / 2);
        out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent, pattern: [], of: 0, nature: 'blunt', tags: ['melee', 'blunt'] }, [next], run.dir, skill));
        bump(unit, 'turn', 'overrun');
        if (unit.hp > 0 && unitAt(battle, next) === foe) {
          if (unit.perks?.linePressure) afflict(battle, foe, [{ id: 'chilled', ticks: 1 }]);
          if (!foe.perks?.knockbackResist) [1, 5, 2, 4].some((k) => shoveOne(battle, unit, foe, ((run.dir + k) % 6) as Direction, out));
        }
        if (unit.hp <= 0 || unitAt(battle, next)) break;
      }
      crash(next);
      if (!advance(next)) break;
    }
  };
  if (effect?.type === 'move') {
    // A Siege run tramples; a stride goes straight on; any other Step is one tile.
    if (unit.perks?.siege) trample(run.distance ?? 1, 140, 'siege run');
    else for (let i = 0; i < (run.distance ?? 1) && unit.hp > 0; i++) if (!advance(ahead(1))) break;
    if (run.action.id === 'stride') (unit.tally ??= {}).strode = 1;
    if (run.action.id === 'quick step') delete unit.turn?.freeStep;
  }
  if (effect?.type === 'trample') trample(run.distance ?? effect.range, effect.powerPercent, run.action.id);
  if (effect?.type === 'charge') {
    let left = run.distance ?? effect.range;
    const enemyAhead = () => {
      const u = unitAt(battle, ahead(1));
      return u && u.team !== unit.team ? u : undefined;
    };
    while (left > 0 && unit.hp > 0 && !enemyAhead() && advance(ahead(1))) left--;
    const foe = enemyAhead();
    if (foe && left > 0 && unit.hp > 0) {
      const from = foe.pos;
      const reach = Math.max(0, left - (foe.perks?.knockbackResist ?? 0));
      if (foe.combo && reach) foe.combo = 0;
      if (reach) push(battle, unit, foe, run.dir, reach, { collide: 100, wallStatuses: [{ id: 'dazed', ticks: 1 }], skill: run.action.id }, out);
      // It follows as far as the enemy went.
      for (let i = hexDistance(from, foe.pos); i > 0 && left > 0 && unit.hp > 0 && !unitAt(battle, ahead(1)); i--, left--) if (!advance(ahead(1))) break;
    }
  }
  if (effect?.type === 'cry') {
    for (const u of battle.units) if (u.team !== unit.team && hexDistance(u.pos, unit.pos) <= effect.radius) afflict(battle, u, [{ id: 'vulnerable', ticks: 1 }]);
    unit.momentum = Math.min(MAX_MOMENTUM, unit.momentum + 1);
  }
  if (effect?.type === 'decoy' && run.target) {
    const old = decoyOf(battle);
    if (old) decoyGone(battle, old, out);
    if (isFree(battle, run.target)) spawnDecoy(battle, unit, run.target, out);
  }
  if (effect?.type === 'swap') swapDecoy(battle, unit, out);
  if (effect?.type === 'recall') recall(battle, unit, effect.radius, effect.powerPercent, out);
  if (effect?.type === 'rope' && run.target) rope(battle, unit, run.target, effect.tiles, out);
  if (effect?.type === 'draw') (unit.tally ??= {}).heavy = 1;
  if (effect?.type === 'rain' && run.target) {
    const shot = aim(battle, unit, false, 2);
    const tiles = [run.target, ...hexNeighbors(run.target)].filter((h) => inArena(battle, h));
    out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent: (effect.powerPercent * shot.pct) / 100, pattern: [], ...(shot.head && { head: true, ...(unit.perks?.through && { through: true }) }) }, tiles));
    arrowLanded(battle, unit, shot, out.flatMap((e) => (e.type === 'hit' && e.unitId === unit.id ? e.hits : [])), run.action.id, out);
  }
  if (effect?.type === 'smoke' && run.target) {
    bomb(battle, unit, run.target, effect.turns);
    if (unit.perks?.openingSmoke && !unit.tally?.smoked) readyAgain(unit, run.action.id);
    (unit.tally ??= {}).smoked = 1;
  }
  if (effect?.type === 'whisper' && run.from && run.target) whisper(battle, unit, run.from, run.target);
  if (effect?.type === 'venom') venom(battle, unit);
  if (effect?.type === 'ignite') ignite(battle, unit, effect.powerPercent, out);
  if (effect?.type === 'vanish') vanish(battle, unit, run.action.id);
  if (effect?.type === 'assassinate' && run.target) assassinate(battle, unit, effect.powerPercent, run.target, out);
  if (effect?.type === 'coin' && run.target) flip(battle, unit, run.target);
  if (effect?.type === 'filch' && run.target) filch(battle, unit, run.target, out);
  if (effect?.type === 'snap' && unit.from) {
    const start = unit.from;
    const way = hexStraight(unit.pos, start) ? hexLine(unit.pos, start).slice(1, -1) : [];
    const from = unit.pos;
    go(start);
    if (unit.pos !== from) moved(hexDistance(from, unit.pos));
    const cut = way.filter((h) => unitAt(battle, h) && unitAt(battle, h)!.team !== unit.team);
    if (cut.length) out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent: effect.powerPercent, pattern: [] }, cut, undefined, run.action.id));
    bump(unit, 'turn', 'dashes');
  }
  if (effect?.type === 'pushed' && run.target) {
    const from = unit.pos;
    rush(battle, unit, effect.powerPercent, run.target, out);
    if (unit.pos !== from) moved(hexDistance(from, unit.pos));
  }
  if (effect?.type === 'throw' && run.from && run.target) throwFoe(battle, unit, run.from, run.target, effect.powerPercent, out);
  if (effect?.type === 'toss' && run.from && run.target) toss(battle, unit, effect.powerPercent, run.from, run.target, out);
  if (effect?.type === 'stomp') stomp(battle, unit, effect.powerPercent, ahead(1), out);
  if (effect?.type === 'shatter') shatter(battle, unit, effect, out);
  if (effect?.type === 'grab') grab(battle, unit, ahead(1), out);
  if (effect?.type === 'rupture' && run.target) rupture(battle, unit, run.target, out);
  if (effect?.type === 'sidestep' && run.target) {
    relocate(battle, unit, run.target, 'sidestep', out);
    (unit.tally ??= {}).dodge = battle.tick;
  }
  if (effect?.type === 'blink' && run.target) blink(battle, unit, effect.powerPercent, run.target, out);
  if (effect?.type === 'provoke') provoke(battle, unit, effect.radius, out);
  if (effect?.type === 'reversal' && run.target) reverse(battle, unit, run.target, out);
  if (effect?.type === 'line') {
    if (unit.hp > 0) {
      const prey = effect.loot ? undefined : unitAt(battle, run.target ?? lineTargets(battle, unit, effect, run.dir)[0] ?? unit.pos);
      out.push(...lineAttack(battle, unit, effect, run.dir));
      if (run.action.tags?.includes('melee') && unit.team === 'player') {
        decoyStrike(battle, unit, prey, out);
        // Deadly Exit: after a Sprint hit, a step straight back.
        if (prey && unit.perks?.deadlyExit && !unit.turn?.exit && out.some((e) => e.type === 'hit' && e.unitId === unit.id) && unit.turn?.sprinted) {
          bump(unit, 'turn', 'exit');
          nudge(battle, unit, hexToward(prey.pos, unit.pos), out);
        }
      }
    }
  }
  if (effect?.type === 'block') {
    if (effect.stance) {
      (unit.turn ??= {}).stance = effect.stance;
    }
    const amount = Math.round((unit.stats.power * effect.powerPercent) / 100);
    for (const tile of run.tiles) {
      const ally = unitAt(battle, tile);
      if (ally?.team === unit.team) gainBlock(ally, amount, out);
    }
    fire(battle, unit, 'block', { skill: run.action.id, pos: unit.pos }, out);
  }
  if (effect?.type === 'summon') {
    const tile = run.tiles[0];
    const own = battle.units.filter((u) => u.summonedBy === unit.id).length;
    if (tile && isFree(battle, tile) && own < effect.max) {
      const id = `${effect.unit.kind ?? 'unit'} ${unit.id}·${battle.tick}`;
      battle.units.push({ ...createUnit({ ...effect.unit, id, team: unit.team, pos: tile, facing: unit.facing }), summonedBy: unit.id });
      out.push({ type: 'summon', unitId: unit.id, newId: id, pos: { ...tile } });
    }
  }
  if (effect?.type === 'dash') {
    const line = Array.from({ length: run.distance ?? effect.range }, (_, i) => ahead(i + 1));
    const from = unit.pos;
    go(line.pop()!);
    if (unit.pos !== from) moved(hexDistance(from, unit.pos));
    const passed = line.filter((h) => unitAt(battle, h));
    const foes = () => passed.map((h) => unitAt(battle, h)).filter((u): u is Unit => !!u && u.team !== unit.team);
    // Unmarked ones are marked once the cut has landed; the others go off just before it.
    const fresh = effect.marks ? foes().filter((f) => !f.statuses.some((s) => s.id === 'afterimage')) : [];
    for (const foe of effect.marks ? foes() : []) if (!fresh.includes(foe)) setOffMark(battle, unit, foe, out, effect.markBleed);
    // Quick Fingers reaches whoever was passed this turn.
    if (unit.perks?.fingers) for (const foe of foes()) (foe.turn ??= {}).passed = 1;
    if (passed.length && effect.powerPercent > 0) out.push(...resolveHit(battle, unit, { type: 'hit', powerPercent: effect.powerPercent, pattern: [], ...(effect.ramp && { ramp: effect.ramp }) }, passed));
    for (const foe of fresh) {
      if (foe.hp <= 0) continue;
      foe.statuses.push({ id: 'afterimage', ticks: 1, potency: 1, appliedTick: battle.tick - 1 }); // gone at this turn's end
      if (effect.markWeak) afflict(battle, foe, [{ id: 'weakened', ticks: 1, potency: effect.markWeak }]);
    }
    bump(unit, 'turn', 'dashes');
    if (effect.flash && passed.length >= 2 && !unit.turn?.flash && unit.cooldowns[run.action.id]) {
      bump(unit, 'turn', 'flash');
      unit.cooldowns[run.action.id]!--;
    }
    if (effect.wall && passed.length) gainBlock(unit, effect.wall * passed.length, out);
    for (const foe of foes()) {
      if (effect.behind && hexDistance(foe.pos, unit.pos) === 1 && isBackAttack(foe, hexToward(unit.pos, foe.pos))) afflict(battle, foe, [VULNERABLE]);
      // Feint: it faces away from where you land, its attack with it.
      if (effect.feint && foe.current?.action.effect?.type === 'hit') turnToward(battle, foe, hexToward(unit.pos, foe.pos));
    }
  }
  // Backflow: an enemy left brittle hurts itself as it attacks.
  if (effect?.type === 'hit' && unit.team === 'enemy' && unit.statuses.some((s) => s.id === 'brittle')) {
    const hero = battle.units.find((u) => u.perks?.backflow);
    if (hero) strike(battle, hero, 'burst', [unit], (v) => hitDamage(hero.perks!.backflow!, hero.stats, v.stats, false), [], out);
  }
  if (effect?.type === 'hit' && unit.hp > 0 && unit.turned?.tick === battle.tick && unit.turned.on) turnedStrike(battle, unit, effect.powerPercent, out);
  else if (effect?.type === 'hit' && unit.hp > 0) {
    // Hard Stop: harder for every tile run this turn, and Crushing Advance pushes further after 4.
    const ran = effect.perTile ? Math.min(8, unit.turn?.moved ?? 0) : 0;
    const full = effect.perTile ? { ...effect, powerPercent: effect.powerPercent + effect.perTile * ran, knockback: (effect.knockback ?? 0) + (ran >= 4 ? (unit.perks?.crushAdvance ?? 0) : 0) } : effect;
    out.push(...resolveHit(battle, unit, full, run.tiles));
    // Anyone's attack sets off a keg it reaches; one that pushes slides it instead (D-108).
    for (const t of run.tiles) {
      // A radial push (the upgraded flail) is aimed at units: kegs in its reach go off as before.
      const keg = effect.knockback && !effect.radial ? kegAt(battle, t) : undefined;
      if (keg) shoveKeg(battle, unit, keg, run.dir, effect.knockback!, out);
      else explodeAt(battle, unit, t, out, true);
    }
    const turner = unit.turned?.tick === battle.tick && battle.units.find((u) => u.id === unit.turned?.by);
    if (turner) {
      const allies = run.tiles.map((t) => unitAt(battle, t)).filter((u) => u !== undefined && u !== unit && u.team === unit.team) as Unit[];
      const damage = (v: Unit) => hitDamage(effect.powerPercent * 2, unit.stats, v.stats, false);
      if (allies.length) strike(battle, turner, 'turncoat', allies, damage, run.tiles, out);
    }
  }
  if (unit.team === 'enemy' && effect?.type === 'move' && out.some((e) => e.type === 'move' && e.unitId === unit.id && e.moved)) {
    painfulStep(battle, unit, out);
    if (unit.hp > 0) proximity(battle, unit, out);
    springMines(battle, out);
    // Moved into range: Overwatch catches it there.
    if (!shot && unit.hp > 0) overwatch(battle, unit, out);
  }
  if (battle.snares?.length) springSnares(battle, out);
  if (unit.team === 'enemy' && effect?.type === 'hit' && unit.hp > 0 && burnOf(unit)) backfire(battle, unit, out);
  talismanSweep(battle, [...out], out);
  if (run.action.id === 'yin-yang strike') yinYang(battle, unit, out);
  if (unit.team === 'player') {
    afterSpell(battle, unit, run.action, out);
    clericAfter(unit, run.action, out);
    karmaAfter(battle, unit, run.action, out);
    smiteAfter(battle, unit, run.action, momentumBefore, out);
    forgeAfter(battle, unit, run.action, before_, out);
    buildAfter(battle, unit, run.action, aimedAt, out);
    wallAfter(battle, unit, run.action, aimedAt, out);
  }
  if (unit.team === 'player') {
    burstBarbs(battle, unit, out);
    const landed = out.flatMap((e) => (e.type === 'hit' && e.unitId === unit.id && e.actionId !== 'coin' ? e.hits : []));
    if (landed.length) strikeCoins(battle, unit, landed, run.action, out);
    if (unit.perks?.lucky) unit.gold = (unit.gold ?? 0) + unit.perks.lucky * landed.filter((h) => h.crit && h.killed).length;
    // Attacking ends Hidden; so does any skill but a Step, unless Quiet Steps.
    if (isHidden(unit) && (landed.length || (!unit.perks?.quiet && !['move', 'vanish', 'block'].includes(effect?.type ?? 'move')))) unhide(unit);
    if (smokeAt(battle, unit.pos)) (unit.turn ??= {}).smoked = 1;
  }
  // Momentum of the Charge is spent on an attack.
  if (effect && ['line', 'hit', 'pushed', 'trample', 'toss', 'stomp', 'shatter', 'throw'].includes(effect.type)) delete unit.turn?.charge;
  return out;
}

/** Tick end for one unit's statuses: count down (skipping the tick they were applied in). */
function tickStatuses(battle: Battle, unit: Unit): void {
  const dazed = () => unit.statuses.some((s) => s.id === 'dazed');
  const was = dazed();
  for (const s of unit.statuses) if (s.appliedTick < battle.tick) s.ticks--;
  unit.statuses = unit.statuses.filter((s) => s.ticks > 0);
  // Lasts through the unit's next turn. Not through applyStatus: Tenacity shortens debuffs, and this isn't one.
  if (was && !dazed()) unit.statuses.push({ id: 'steadied', ticks: 1, potency: 1, appliedTick: battle.tick });
}

/**
 * Resolves and ends the current tick, one step at a time. Units go in resolution order; an
 * action's effect happens on its first active tick, and each effect is yielded as an event
 * with the battle already updated up to that point. Then statuses count down, and
 * every action advances one tick. The tick only completes when the generator is run to the end.
 */
export function* tickSteps(battle: Battle): Generator<TickEvent, void, void> {
  for (const events of teamSteps(battle, 'player')) yield* events;
  for (const events of teamSteps(battle, 'enemy')) yield* events;
  yield* endTick(battle);
}

/** The first two parts of a tick: what one team does, unit by unit. Players go first. */
export function* teamSteps(battle: Battle, team: Team): Generator<TickEvent[], void, void> {
  if (team === 'enemy') {
    clearBlock(battle, 'enemy'); // it lasted through the hero's tap
    // "When your action ends": the turn goes to the enemies.
    const out: TickEvent[] = [];
    for (const u of battle.units) {
      if (u.team !== 'player' || u.decoy) continue;
      armBulwark(battle, u, out);
      smokeEnd(battle, u, out);
      shotEnd(battle, u, out);
      barbEnd(u, out);
      huntEnd(battle, u, out);
      talismanEnd(battle, u, out);
      mirrorEnd(u, out);
      clericEnd(battle, u, out);
      karmaEnd(battle, u, out);
      smiteEnd(u, out);
      forgeEnd(u, out);
      buildEnd(battle, u, out);
      wallEnd(battle, u, out);
      timeEnd(battle, u, out);
      fire(battle, u, 'end', { pos: u.pos }, out);
    }
    if (out.length) yield out;
  }
  for (const unit of resolutionOrder(battle)) {
    // Skip units killed or interrupted earlier in this tick.
    if (unit.team === team && unit.hp > 0 && unit.current && unit.current.elapsed === unit.current.action.windup) {
      yield resolveEffect(battle, unit);
    }
  }
}

/** Frees whoever just did something Swift. */
export function endSwift(battle: Battle): void {
  for (const u of battle.units) {
    if (u.current && (isSwift(u.current.action) || u.turn?.again)) u.current = null;
    delete u.turn?.again;
  }
}

/** The last part of a tick: statuses, then time moves on. */
export function* endTick(battle: Battle): Generator<TickEvent, void, void> {
  clearBlock(battle, 'player'); // before the 'turn' triggers, so a new turn's Block stays
  yield* letGo(battle);
  settle(battle);
  for (const unit of resolutionOrder(battle)) {
    if (unit.hp <= 0) continue;
    const out: TickEvent[] = [];
    poisonTick(battle, unit, out);
    if (unit.hp > 0) burnTick(battle, unit, out);
    // Bleed ticks at the end of the enemies' turn.
    if (stacksOf(unit)) setOffBleed(battle, unit, out, stacksOf(unit));
    if (unit.hp <= 0) {
      yield* out;
      continue;
    }
    tickStatuses(battle, unit);
    // Clotting: still bleeding badly, it can't step next turn.
    if (stacksOf(unit) >= 3 && battle.units.some((u) => u.perks?.clot)) afflict(battle, unit, [{ id: 'chilled', ticks: 1 }]);
    fire(battle, unit, 'turn', { pos: unit.pos }, out);
    if (unit.team === 'player') {
      refillMana(unit);
      clericTurn(unit, out);
      karmaTurn(battle, unit, out);
      forgeTurn(battle, unit);
      buildTurn(battle, unit, out);
      wallTurn(battle, unit, out);
    } else if (unit.stats.maxMana) unit.mana = Math.min(unit.stats.maxMana, (unit.mana ?? 0) + 1);
    yield* out;
  }
  battle.obstacles = battle.obstacles.filter((o) => (o.kind !== 'knife' && o.kind !== 'coin') || battle.tick < o.expires!);
  const decoy = decoyOf(battle);
  if (decoy && battle.tick >= decoy.expires!) {
    const out: TickEvent[] = [];
    decoyGone(battle, decoy, out);
    yield* out;
  }
  for (const unit of battle.units) {
    delete unit.used; // PP refills
    delete unit.turn;
    if (!unit.current) continue;
    unit.current.elapsed++;
    if (unit.current.elapsed >= totalTicks(unit.current.action)) unit.current = null;
  }
  smokeTurn(battle);
  battle.tick++;
  huntTurn(battle);
  talismanTurn(battle);
  for (const unit of battle.units) {
    refill(battle, unit);
    if (unit.team === 'player') {
      shotTurn(unit);
      mirrorTurn(unit);
    }
    refillEvasion(battle, unit);
  }
}

/** Resolves and ends the current tick in one go. Returns what happened, in order. */
export function tick(battle: Battle): TickEvent[] {
  return [...tickSteps(battle)];
}
