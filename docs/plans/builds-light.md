# All builds, light to play

A design change to `docs/design/tree.md`, from the director. It wins over the nodes it names; everything else stays. It replaces `warrior-redesign.md`. All numbers are stand-ins.

## The idea

About as much focus as Slay the Spire. Easy to read, real choices. Act 1 forgives careless play; act 2 asks you to combine skills; act 3 asks you to run your build well.

## Rules for every build

1. A build uses its 4 slots: 2-3 skills of its own (one sets up, one cashes in, maybe one more) and 1-2 from a second build or utility.
2. Every turn offers 2-3 sensible things to do, and the best one depends on the board. The choice may be hard, never the arithmetic: the screen shows the results. Follow-ups may be automatic; decisions may not.
3. **Good defaults.** Where something must be aimed or picked, the game already suggests the best plain choice (most enemies hit, then nearest, then clockwise). A tap accepts it; the player may pick another.
4. A poor choice costs something, but one mistake shouldn't lose an act 1 fight.
5. **One number at most.** A build shows at most one count of its own (Heat, Karma, impaled...), next to Momentum or Mana.
6. **An oath is one plain price** (less HP, more damage taken), never something to keep track of.
7. **No overlap:** the feel in one sentence must not fit another build.
8. **Not weak:** its big moment comes by about turn 3 of a normal fight without careful play, and is worth about two ordinary actions.

Still true: no chance, no extra turns, results shown on hover, paths only split, the 4 slots.

**Marks:** **Keep** = as designed. **Lighter** = same build, less to manage. **New** = same place in the tree, a new main effect.

---

## 1. Warrior

| Build                   | How it feels, and what you do                                                          | Mark    | What changes                                                                                                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Gatekeeper            | Sticky wall. Use Grip Stance, hit whoever is near; nobody gets away.                   | Lighter | Grip Stance also pulls enemies 2 tiles away 1 tile closer. An enemy next to you that leaves or shoots is hit and Rooted first (once each per turn).                         |
| 2 Inner Trip            | Judo. Use Grip Stance and wait; the first one to swing at you goes over your shoulder. | New     | The first melee hit on you during Grip Stance does nothing: its owner is thrown up to 2 tiles behind you, takes collision damage and is Dazed. Automatic, nobody to choose. |
| 3 Echoing Body          | Hit me. Walk into the crowd and punch; their own hits kill them.                       | Keep    | Added: releasing Grudge hits every enemy next to you.                                                                                                                       |
| 4 Earthquake            | Domino. Crit one and the whole pack falls over.                                        | New     | A melee crit runs through every enemy touching the target, and those touching them: 60% Internal ignoring defence, Dazed (just out of Dazed: only Vulnerable).              |
| 5 Champion's Guillotine | Next! Finish one, step, finish another.                                                | Lighter | An execution doesn't end the turn and makes your next Step Swift. A mark on the HP bar shows who can be executed.                                                           |
| 6 Heavenly Throw        | Human bomb. Grab the big one, drop it on the rest.                                     | New     | Everything on and next to the landing tile takes 25% of the thrown enemy's Max HP (at least 100% of your Power). The best landing tile is suggested.                        |
| 7 Billiards             | Bowling. Ram into a group and watch them fly.                                          | Lighter | Shoulder Ram hits the 3 tiles in front and pushes all the same way (for the whole axis). A unit that gets hit flies the full distance again, once each per chain.           |
| 8 Siege Juggernaut      | Freight train. Point somewhere and run through everything.                             | New     | Your Step is a straight run of up to 3 tiles, through cracked rocks and enemies. Each enemy run over takes 70% and is pushed aside; with no room, you stop there.           |
| 9 Bull Charge           | Again, again! Keep ramming the same one into the wall.                                 | Lighter | Each further Ram on the same enemy this turn deals 40% more. With something solid behind it, it isn't pushed but takes 50% more and is Dazed.                               |

Also: the minor Shockwave becomes Heavy Shoulder (a Ram hitting 2+ gives 6 Block). The oath Wide Open becomes: take 10% more damage.

## 2. Rogue

| Build              | How it feels, and what you do                                   | Mark    | What changes                                                                                                                                                                                                           |
| ------------------ | --------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Endless Shadow   | Pinball. Leap through them until nobody is left.                | Keep    | -                                                                                                                                                                                                                      |
| 2 Phantom Counter  | Can't touch this. Let them swing; you and your shadow answer.   | Keep    | -                                                                                                                                                                                                                      |
| 3 Master Thief     | Yoink. Steal the weapon, throw it back in their face.           | Lighter | While you hold Loot, tapping an enemy within 3 that you can't reach throws it. The button stays for the ones next to you.                                                                                              |
| 4 Fog of Betrayal  | Watch them fight. Throw smoke, step back, enjoy.                | Keep    | -                                                                                                                                                                                                                      |
| 5 Choking Cloud    | Living gas. Throw it once and it hunts by itself.               | New     | At the end of your action the cloud drifts 1 tile toward the most enemies, and a corroded enemy dying in it adds 1 turn to it. Your hits still set off its corrosion again.                                            |
| 6 Unseen           | Ghost. Stand in smoke, strike, vanish.                          | Lighter | Ending your action on smoke makes you Hidden from the start (it was the mastery). New mastery: a kill from Hidden gives 1 Momentum.                                                                                    |
| 7 Gilded Trickster | Rich and reckless. Attack, the coin flips; both sides are good. | New     | Loaded Coin flips when you **attack**, not when you move. Heads: that attack crits a Vulnerable-made target. Tails: Block, by gold held. Capstone: both sides at once, always, and +8% damage per 100 gold (max +40%). |
| 8 Blood Storm      | Blender. Stand next to one and keep stabbing.                   | Keep    | -                                                                                                                                                                                                                      |
| 9 Burst Vein       | Pop! Three hits and they burst.                                 | Lighter | The -35% cost on Sharp and Blunt goes. The count to the burst shows on the enemy.                                                                                                                                      |
| 10 Shadow Needle   | Knife rain. Throw, it splits, throw again.                      | Keep    | -                                                                                                                                                                                                                      |

## 3. Archer

| Build                 | How it feels, and what you do                                                     | Mark    | What changes                                                                                                                         |
| --------------------- | --------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 1 Hundred-Step Strike | Wait for it... BOOM. Shoot normally; every few shots one goes through everything. | Keep    | -                                                                                                                                    |
| 2 Trick Shot Master   | How did that hit? Tap anyone, even behind a rock.                                 | Lighter | You tap an **enemy**, not a wall: the game finds the bounce with the most hits. Aiming by hand stays possible.                       |
| 3 Gale Volley         | Machine gun. More arrows, all the time.                                           | New     | Light Bow: Arrow Shot fires 2 weaker arrows, each counts for the headshot. Capstone: 3 arrows, headshot every 2nd arrow.             |
| 4 Armour-Breaker Bow  | Shove from afar. Every arrow sends someone into something.                        | Lighter | The extra push and double collision damage always work, not only against Defense or Block. The rule about natures goes.              |
| 5 Bloody Quiver       | Rip them out. Fill one with arrows, run up, pull.                                 | Lighter | The oath becomes: Max HP -15.                                                                                                        |
| 6 Pin Cushion         | Hedgehog. The fifth arrow blows it up, and maybe the neighbours.                  | Keep    | -                                                                                                                                    |
| 7 Shadow Ambush       | My turn is your turn. Stand still; anything that moves gets shot.                 | Keep    | -                                                                                                                                    |
| 8 Kill Zone           | Home ground. Drop snares and fight around them.                                   | New     | No marks to place: every tile next to your snares **is** the kill zone. Driving Snare points at your nearest other snare by default. |
| 9 Elusive Hunter      | Hit and run. Step, shoot, step, shoot.                                            | Keep    | -                                                                                                                                    |

## 4. Mage

| Build                 | How it feels, and what you do                                      | Mark    | What changes                                                                                                                                                  |
| --------------------- | ------------------------------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Samadhi Fire        | Fireworks. Put down talismans, set one off.                        | Keep    | -                                                                                                                                                             |
| 2 Wildfire            | Let it burn. Light one, the rest catch fire by themselves.         | Keep    | -                                                                                                                                                             |
| 3 Endless Snowfield   | Freeze and smash. The floor turns to ice, they shatter in a row.   | Keep    | -                                                                                                                                                             |
| 4 Kaleidoscope        | No, you. Mirror up; everything comes back at them.                 | Keep    | -                                                                                                                                                             |
| 5 Demon-Slaying Sword | Charged blade. Every swing drinks your Mana and hits like a truck. | Lighter | Melee attacks always spend what you have, up to 3. The rule about natures goes.                                                                               |
| 6 Space Weaver        | Where did he go? Trade places; the spot you left blows up.         | New     | Each Phase Swap leaves a talisman under whoever took your place and sets it off at once. You are never hurt by it. Swapping two enemies with each other goes. |
| 7 Clockwork Sage      | Not yet. Stop a whole group's attack for a turn.                   | Lighter | Fleeting Moment also delays every enemy next to its target. Rewind stays once a fight, as a button for the big moment.                                        |
| 8 Blood Frenzy        | Burn myself up. Cast without limits; the lower the HP, the wilder. | Keep    | -                                                                                                                                                             |
| 9 Mana Backlash       | Empty the tank. Spend everything and the whole board goes off.     | Keep    | -                                                                                                                                                             |

## 5. Cleric

| Build                   | How it feels, and what you do                                | Mark    | What changes                                                                                                                                                                                  |
| ----------------------- | ------------------------------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Life Overload         | Death by healing. Heal yourself, or heal **them**.           | Keep    | -                                                                                                                                                                                             |
| 2 Soul Link             | Voodoo. Brand one; what hurts you hurts it.                  | Lighter | The Chalice's count goes; it gives +10% Internal per 10% HP you're missing instead.                                                                                                           |
| 3 Sanctuary             | Holy ground. Just stand among them.                          | Keep    | -                                                                                                                                                                                             |
| 4 Vessel of Calamity    | Cursed and loving it. The more curses on you, the stronger.  | Keep    | -                                                                                                                                                                                             |
| 5 Karma Release         | Return to sender. Collect curses, then fire them all.        | Keep    | The button lights up when Judgement is ready.                                                                                                                                                 |
| 6 High Priest's Mandate | Everything I touch glows. Bless yourself; every hit spreads. | Lighter | While Guarded, **every** attack and heal also reaches all units next to its target at 60%. The extra reach and Crit Damage go.                                                                |
| 7 Saint's Hammer        | Judgement from above. Point, and a giant hammer falls.       | New     | Smite can target an enemy within 3: a hammer drops on it and pushes everyone next to it 1 outward; collisions Daze. The HP condition goes. Healing still makes it heavier (Consecrated Mace). |
| 8 Unbreakable Judge     | My shield is the weapon. Stack Block, hit everyone around.   | Keep    | -                                                                                                                                                                                             |
| 9 Mad Martyr            | All in. Pay blood, hit absurdly hard.                        | Keep    | -                                                                                                                                                                                             |

## 6. Engineer

| Build                 | How it feels, and what you do                                | Mark    | What changes                                                                                                                                |
| --------------------- | ------------------------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Module Juggler      | Swiss army hammer. Just attack; the tool changes every time. | New     | Modules turn by themselves: each attack uses the next one (Saw, Vibration, Heat). Every third attack uses all three. No swapping to manage. |
| 2 Rivet Storm         | Nail gun. Pin them to the wall.                              | Keep    | -                                                                                                                                           |
| 3 Furnace Smith       | Overheat and let go. Hit until it glows, then vent.          | Lighter | The oath becomes: Overheated at turn end burns you a little. It no longer blocks tempering.                                                 |
| 4 Electromagnet       | Come here. All of you. Everyone flies in and crashes.        | Lighter | Pulls every enemy within 3 from the start, not only those with Block (it was the mastery). New mastery: within 4.                           |
| 5 Chain Grid          | Light show. Hit one beacon, everything fires.                | Lighter | Links form by themselves and are drawn as lines. Deploy suggests a tile that joins the grid.                                                |
| 6 Resonant Gatling    | My one big gun. Feed it and it spins faster.                 | New     | Only one turret, and each further Deploy adds a barrel (max 4). It fires one shot per barrel, each 25% stronger than the last.              |
| 7 Mobile Fortress     | A buddy that walks with me.                                  | New     | Your level 3 turret follows you at the end of your action, onto a free tile next to you. The extra skill slots stay.                        |
| 8 Demolition Expert   | Build it to break it.                                        | Keep    | -                                                                                                                                           |
| 9 Crushing Walls      | The walls are closing in. Hit your own wall, squash them.    | Keep    | -                                                                                                                                           |
| 10 Detonation Network | One button. Leave mines around, press, enjoy.                | Lighter | Mines push outward by default; choosing a direction is optional.                                                                            |
| 11 Sticky Bomb        | Tag, you're it. Stick it on one, kick it into its friends.   | Keep    | -                                                                                                                                           |

---

## What it means for the build

- Nodes named here change; ids stay where the node stays, so old characters load. Minors that name a removed rule get the nearest simple effect.
- **Built today:** the Warrior, and the Rogue without its smoke axis. Changing those is a small milestone per direction. The rest is only design: use this file when each direction's turn comes.
- Update `docs/design/tree.md` one direction at a time, when that direction is built, not all at once.
- Rules 1-8 go into the Shared rules of `tree.md`, and in one line into the pillars' notes in `overview.md`.

## Open, for the planner to answer when it gets there

- Bosses: one simple rule for the throw, the judo throw, Root, pulls and damage from Max HP.
- Can Earthquake or Clockwork Sage lock a fight for good? Limit only if so.
- Can Guillotine or Bull Charge make one turn very long? Limit only if so.
- Does the game's suggested target (rule 3) stay cheap to work out in a full fight?

## To judge, per build

Did I weigh two options in most turns, and did I use at least three of my slots?

## Prove notes: Warrior axis 3 (2026-12-21, awaiting the verdict)

- **Answers:** Siege keeps the turn through Unstoppable Stride, and it ends by itself when nothing is in reach. Only rocks and the board edge pin a Bull Charge Ram.
- **Calls:** a wide Ram is tapped by direction; a Siege run onto an adjacent enemy gives way to Punch on that tile; an enemy with no room still takes the hit; a keg in reach counts as something to use, so the turn doesn't end; the dev builds have every node on the path, no masteries, Shoulder Ram and Kick.
- **Before playing (director):** the Bull Charge run-up reaches as far as the Ram pushes, and hovering a Ram outlines its 3 tiles.
- **Verdict, Billiards (director):** promising, change it. Siege Juggernaut and Bull Charge not judged yet.

## Prove round 2: Billiards and pushes (awaiting the verdict)

- **Director:** one push rule (2 or more loses a shown attack; any collision Dazes; enemy into enemy hurts and Dazes both); no splash from pushes; the whole push previewed and played in order; new major Follow Through before Billiards. A collision stops an unflinching wind-up too.
- **Replacements for nodes the rule broke:** Shrapnel +50% Ram and Kick collisions; Shattered Bones -2 Defense on a collision; Impact Stun and Footlock keep it from Stepping after it wakes; Disable lasts a turn longer; Billiards mastery gives a Ram Charge for a chain of 3; Sprint mastery pushes 1 further; Hurl Down mastery adds its damage to the pushed; the retired Breaker just collides for 40.
- **Not changed:** Tremor and Earthquake still hit neighbours.

## Before playing round 2: too much Daze (director)

- **Every push by the hero, three steps:** 2 or more tiles Staggers (the attack about to be made is lost, a wind-up too); into another enemy, both take the damage and are Staggered and Vulnerable; into a rock, a keg or the edge, Dazed. Unflinching ignores Stagger, not Daze.
- **Nodes:** Footlock, Disable and the Sprint mastery are as before round 2; Impact Stun Chills a collided enemy; Repeat Slam pays for any Lift Slam collision; Billiards' mastery still gives a Ram Charge, Shattered Bones still lowers Defense.
- **Playback:** everyone one hit struck flies together, what follows comes one after another, 0.9 s at most.

## Before playing round 2: bodies, shorter pushes, a rush (director)

- **Bodies:** an enemy killed by a pushing hit of the hero's still flies as far as it would have, collides the same way, then is gone.
- **Shorter:** Shoulder Ram pushes 2, 3 mastered. A Billiards chain flies on for the tiles left, at least 1. Bull Charge's run-up follows (3 tiles).
- **Follow Through:** tap a pushed enemy; rush past every one, nearest first, each hurt as it's reached; end next to the chosen one. Nothing stops the rush.
- **For co-op later:** each enemy remembers which hero pushed it. Follow Through and Relentless Stride only go after this hero's pushes of this turn or last; "recently pushed" bonuses still count anyone's.

## Follow Through was too strong (director)

- One tap on one enemy this hero pushed this turn or last: rush to it, stop next to it, only it takes 60% Blunt (it is mainly a way to move), even if that kills it. PP 1, no cooldown, still Swift. Replaces the rush past every enemy. Mastery (its cooldown one is gone): 4 more damage.
