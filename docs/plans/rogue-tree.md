# Rogue tree (target)

Designed 2026-12-21 with the director. Replaces `docs/design/tree.md` → 2. Rogue, and the Rogue section of `builds-light.md`. Shape: `rogue-tree.png`. All numbers and costs are stand-ins. The rules for every direction, the push rule and the building notes are in `warrior-tree.md`; they apply here too.

## What makes it the Rogue

**The Warrior lands one or two heavy hits. The Rogue strings three or four light ones.**

**Chain:** most Rogue skills are weak and Swift. Each *different* skill used in a turn gives 1 Chain, up to 3, and the attack that ends the turn grows with it. Repeating a skill gives nothing. Skills from **any** direction count, and so do Throw Loot and Shadow Swap, which take no slot. Kick counts too: it's a fair filler early on.

**Keeping turns short:** most skills work once a turn, Chain stops at 3, and Momentum pays for the strongest. A normal turn is 3-4 taps.

The Rogue rarely stops an enemy for good. It takes, turns, dodges or hides instead: Steal removes one attack, Smoke stops ranged ones, Whisper points one elsewhere, Sidestep and Evasion avoid one, Hidden avoids being aimed at. Nothing here Dazes.

## The ten builds

| Build | The combo | The choice each turn |
|---|---|---|
| Endless Shadow | Shadow Leap → Snap Back → finish | go back, or stay out there? |
| Phantom Counter | Decoy → Shadow Swap → hit from both sides | where does the Decoy stand? |
| Master Thief | Steal → Throw Loot, with that weapon's trick | whose weapon do I need? |
| Fog of Betrayal | Smoke → Whisper → finish the weaker one | who hits whom? |
| Choking Cloud | Smoke → Venom → Ignite | burn it now, or let it build? |
| Unseen | Smoke → Vanish → Assassinate | strike, or wait one more turn? |
| Gilded Trickster | Coin Toss → hit it with any other skill | where to float it, and is it worth the gold? |
| Blood Storm | Flurry → Rupture → a longer Flurry | cash the Bleed in now? |
| Burst Vein | three different skills on one enemy | in which order, and on whom? |
| Shadow Needle | Throwing Knife → Blink to it → cut | where do I want to land? |

## Mixing with a second direction

Mixing works because skills react to **what is true on the board, never to whose skill did it.** Every direction should be written in this shared language:

- **States on an enemy:** Vulnerable, Staggered, recently pushed, Chilled, Rooted, and anything that ticks (Bleed, Poison, Burn, impaled).
- **Things on tiles:** smoke, talismans, snares, turrets, beacons, barricades, knives, coins, a Decoy.
- **Things you hold:** Momentum, Block, Mana, gold, Chain.

So these already work with no extra node, once both sides exist:

| Build | Good partner | What happens |
|---|---|---|
| Endless Shadow | Warrior: Charge, War Cry | more tiles moved, everyone Vulnerable before the dash back |
| Phantom Counter | Cleric: Blessing and Brand | the Decoy is an ally, so it can be guarded |
| Master Thief | Warrior: Throw, Human Shield | rob the big one, then grab it |
| Fog of Betrayal | Archer: snares | hold them in the smoke while they fight |
| Choking Cloud | Mage: Fire talismans | a fire blast sets the smoke off, as Ignite does |
| Unseen | Archer: headshots | a counted shot from Hidden |
| Gilded Trickster | Archer or Warrior: Shoulder Ram | one wide or piercing hit takes several coins |
| Blood Storm | Mage: Burn, Archer: impaled | Rupture also counts other things that tick, at half value |
| Burst Vein | anyone with a cheap Swift skill | the third different hit can come from any direction |
| Shadow Needle | Engineer: turrets, barricades | knives in constructs are safe places to Blink to |

**Leave room, don't build yet:** each path keeps one free side spot, on a minor, for a Cross-Hook. The six old Rogue Cross-Hooks wait there. They are designed once their partner direction exists.

### Entry

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `r-1` | Minor | `t-4` | Light Feet | changed | Back attacks +15%, Crit Damage +15%. **Chain:** each different skill you use in a turn gives 1 Chain, up to 3; the attack that ends your turn deals 20% more per Chain. Chain ends with the turn. Free. |
| `r-3` | Minor, on the way | `r-1` | Shadow Cloak | kept | If you Stepped or dashed this turn, 5 Block when your action ends. |
| `r-2` | **Notable**, twig end | `r-3` | Weak Spot | changed | Back attacks make the enemy Vulnerable. (Its Kick bonus goes.) |

### Axis 1: Shadows

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `r-dash` | **Major, skill** | `r-3` | Shadow Leap | changed | Swift, cooldown 2, 1 Momentum. Dash 2-3 tiles in a straight line through enemies: 70% Sharp to each one passed. |
| `r-swift-step` | Minor, on the way | `r-dash` | Instant Footwork | changed | Shadow Leap reaches 4 tiles. |
| `r-feint` | **Notable**, twig end | `r-swift-step` | Feint | kept | Enemies you pass turn away from where you land, and their attack with them. |
| `r-snap` | **Major, skill** | `r-swift-step` | Snap Back | new | Only on a turn you moved. Swift, once a turn, no Momentum. Return to the tile where you started your turn, cutting everyone on the straight way for 70% Sharp. If the way isn't straight, you just appear there. |
| `r-flash-chain` | Minor, on the way | `r-snap` | Flash Chain | kept | Passing 2 or more enemies in one dash takes 1 turn off Shadow Leap's cooldown, once a turn. |
| `r-cutting-arc` | Minor, twig | `r-flash-chain` | Cutting Arc | changed | Each further enemy passed in one dash takes 20% more. |
| `r-harvest` | **Notable**, twig end | `r-cutting-arc` | Mark Harvest | kept | Each afterimage mark you set off gives 4 Block when your action ends. |
| `r-pierce` | **Major** | `r-flash-chain` | Piercing Slash | changed | Enemies you pass get an afterimage mark for the turn. Passing or hitting a marked one makes it Vulnerable just before the hit. |
| `r-wind-cut` | Minor, on the way | `r-pierce` | Wind Cut | changed | Marked enemies deal 15% less with their next attack. |
| `r-sprint` | **Major** | `r-wind-cut` | Sprint | changed | Having moved 3 or more tiles this turn, the attack that ends your turn pushes 1 and counts as a back attack. |
| `r-thrust` | Minor, on the way | `r-sprint` | Momentum Thrust | kept | +12% to your attacks per tile moved this turn. |
| `r-deadly-exit` | **Notable**, twig end | `r-thrust` | Deadly Exit | kept | After a Sprint hit, you step straight back, once a turn. |
| `r-pact` | Oath | `r-thrust` | Shadow Pact | kept | Oath: hits on you deal 20% more. |
| `r-endless` | **★ Capstone** | `r-pact` | Endless Shadow | changed | A kill with Shadow Leap or Snap Back makes the other one ready again, and each dash after the first in a turn deals 30% more. |
| `r-shadow-wall` | Minor, on the way | `r-dash` | Shadow Wall | kept | 4 Block for every enemy Shadow Leap passes. |
| `r-backstab-flow` | **Notable**, twig end | `r-shadow-wall` | Behind the Lines | kept | Stopping behind an enemy you passed makes it Vulnerable. |
| `r-mirage` | **Major** | `r-shadow-wall` | Mirage | kept | Start each fight with 1 of 2 Evasion Charges; one comes back every 3 turns. A hit of 8 or more spends one: it does nothing, and you move behind the attacker. |
| `r-lingering` | Minor, on the way | `r-mirage` | Lingering Image | kept | You can hold 1 more Evasion Charge. |
| `r-decoy` | **Major, skill** | `r-lingering` | Phantom Decoy | changed | Swift, cooldown 3, 1 Momentum. Put a Decoy (1 HP, 2 turns) on a free tile within 2. Whenever you attack in melee, it also hits an enemy next to it for 50% Sharp. |
| `r-double` | Minor, on the way | `r-decoy` | Double Image | kept | A new Decoy gives you and it 1 shield each. |
| `r-taunt` | Minor, twig | `r-double` | Taunting Feet | changed | A new Decoy turns the attacks of enemies next to it toward it. |
| `r-decoy-burst` | **Notable**, twig end | `r-taunt` | Decoy Burst | kept | A Decoy destroyed or running out deals 70% Sharp to enemies next to it and makes them Vulnerable. |
| `r-swap` | **Major, skill** | `r-double` | Shadow Swap | changed | While your Decoy stands: Swift, once a turn. Trade places with it. An enemy standing between the two of you, or next to both, is attacked by both: 60% Sharp each, as back attacks. (Takes no slot; it appears with the Decoy.) |
| `r-quick-reset` | Minor, on the way | `r-swap` | Quick Reset | changed | A Shadow Swap that hits brings your next Evasion Charge back 1 turn sooner. |
| `r-counter` | **★ Capstone** | `r-quick-reset` | Phantom Counter | kept | When a shield or an Evasion Charge stops a hit, a Decoy appears behind the attacker and you both counter: it is Vulnerable first, 120% Sharp each. |
| `r-keen` | Minor, on the way | `r-mirage` | Keen Sense | kept | Evasion Charges answer hits of 5 or more. |
| `r-pickpocket` | **Major, skill** | `r-keen` | Steal | changed | Swift, cooldown 2. Take the weapon of an enemy next to you: its attack this turn is gone, and you hold it as Loot (up to 2). (Was Pickpocket.) |
| `r-fingers` | Minor, on the way | `r-pickpocket` | Quick Fingers | changed | Steal also deals 50% Sharp, and reaches an enemy you passed this turn. |
| `r-fence` | Minor, twig | `r-fingers` | Fence | kept | 5% more damage for each Loot you hold. |
| `r-heavy-loot` | **Notable**, twig end | `r-fence` | Heavy Loot | changed | Blunt Loot pushes 3, not 2. |
| `r-second-hand` | **Major** | `r-fingers` | Throw Loot | changed | While you hold Loot: Swift. Throw it at an enemy within 3 for 120%, with the weapon's own trick. Blade: 2 Bleed. Club: pushes 2. Bow: hits everyone in the line. Magic: goes off around the target. Each kind counts as a different skill for Chain. (Takes no slot.) |
| `r-long-arm` | Minor, on the way | `r-second-hand` | Long Arm | kept | Throw Loot reaches 4 tiles. |
| `r-thief` | **★ Capstone** | `r-long-arm` | Master Thief | changed | A weapon thrown back at its owner makes it Vulnerable first and deals double. A kill with Loot steals from the nearest enemy, once a turn. |
| `r-4` | Minor, on the way | `r-1` | Read Weakness | kept | 12% more damage to Vulnerable enemies. |
| `r-powder` | Minor, on the way | `r-4` | Loose Powder | new | Max HP +10. |
| `r-6` | **Notable**, twig end | `r-powder` | Weight of Gold | kept | 1 more damage for every 50 gold you hold, up to 12. |

### Axis 2: Smoke

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `r-smoke` | **Major, skill** | `r-powder` | Smoke Bomb | changed | Swift, cooldown 3. A tile within 3 and its 6 neighbours are smoke for 2 turns. Enemies in it can't use ranged attacks. |
| `r-opening` | Minor, on the way | `r-smoke` | Opening Smoke | changed | The first Smoke Bomb of a fight has no cooldown. |
| `r-thick` | **Notable**, twig end | `r-opening` | Thick Veil | changed | Smoke lasts 3 turns. |
| `r-mist` | **Major** | `r-opening` | Strange Mist | new | Enemies in smoke are Vulnerable, and deal 15% less. (Joins Hallucinogen and Corrosive Mist's starts.) |
| `r-distrust` | Minor, on the way | `r-mist` | Distrust | changed | With 2 or more enemies in smoke, they all lose 1 Defense for the fight. |
| `r-whisper` | **Major, skill** | `r-distrust` | Whisper | new | Swift, cooldown 2. Choose an enemy in smoke, then any enemy its attack can reach: this turn it attacks that one instead of you. |
| `r-contagion` | Minor, on the way | `r-whisper` | Contagion | changed | Both the turned enemy and the one it hit are Vulnerable. |
| `r-incite-blood` | Minor, twig | `r-contagion` | Blood Incitement | changed | A turned enemy's attack adds 2 Bleed. |
| `r-misfire` | **Notable**, twig end | `r-incite-blood` | Misfire | changed | Whisper also turns ranged and area attacks, though smoke would stop them. |
| `r-incite` | **Major** | `r-contagion` | Incite Fog | changed | A turned enemy deals 40% more, and its attack gives you 1 Momentum. |
| `r-bystander` | Minor, on the way | `r-incite` | Bystander | kept | On a turn an enemy is turned, 6 Block when your action ends. |
| `r-betrayal` | **★ Capstone** | `r-bystander` | Fog of Betrayal | changed | An enemy hit by a turned one strikes back at it at once. If either dies, Whisper is ready again (once a turn). |
| `r-concentrate` | Minor, on the way | `r-mist` | Concentrate | changed | Poison deals 25% more. |
| `r-venom` | **Major, skill** | `r-concentrate` | Venom | new | Swift, cooldown 2. Every enemy in smoke gets 3 Poison; one next to you gets it without smoke. Poison: Internal damage equal to its stacks at the end of the enemy turn; it doesn't run out while the enemy stands in smoke. |
| `r-choke` | Minor, on the way | `r-venom` | Choke | changed | Enemies with 5 or more Poison are Chilled. |
| `r-erosion` | Minor, twig | `r-choke` | Erosion | changed | Poison also strips that much Block. |
| `r-aftermath` | **Notable**, twig end | `r-erosion` | Aftermath | changed | A poisoned enemy that dies passes half its Poison to the nearest one. |
| `r-ignite` | **Major, skill** | `r-choke` | Ignite | new | Cooldown 3. Set the smoke on fire: every enemy in it takes 60% Internal plus 3 times its Poison. Uses up the smoke and the Poison. A fire blast from any direction does the same. |
| `r-embers` | Minor, on the way | `r-ignite` | Embers | new | Enemies hit by Ignite keep 2 Poison. |
| `r-choking` | **★ Capstone** | `r-embers` | Choking Cloud | changed | Smoke drifts 1 tile toward the most enemies when your action ends, and gives 1 Poison to everyone in it. Ignite also spreads 1 tile beyond the smoke. |
| `r-footprints` | Minor, on the way | `r-smoke` | No Footprints | kept | After leaving smoke, you still count as standing in it that turn. |
| `r-smoke-rest` | **Notable**, twig end | `r-footprints` | Smoke Rest | changed | Ending your action in smoke gives 6 Block. |
| `r-veil` | **Major** | `r-footprints` | Ambush Veil | kept | Your attacks from smoke count as back attacks. |
| `r-ambush-step` | Minor, on the way | `r-veil` | Ambush Step | kept | Your first Step starting in smoke is Swift. |
| `r-vanish` | **Major, skill** | `r-ambush-step` | Vanish | new | Swift, cooldown 3; no cooldown in smoke. You are Hidden until you attack or are hit: enemies don't start attacks on you, and those already aimed at you hit the empty air if you then Step away. |
| `r-patience` | Minor, on the way | `r-vanish` | Patience | changed | +20% to your next attack for each turn you started Hidden, up to 3. |
| `r-quiet` | Minor, twig | `r-patience` | Quiet Steps | changed | Skills that don't deal damage don't end Hidden. |
| `r-mark-prey` | **Notable**, twig end | `r-quiet` | Mark Prey | changed | The enemy nearest to you when you become Hidden is Vulnerable until you attack. |
| `r-assassinate` | **Major, skill** | `r-patience` | Assassinate | new | Cooldown 2. Appear behind an enemy within 3 and strike for 150% Sharp. From Hidden, double. |
| `r-fangs` | Minor, on the way | `r-assassinate` | Fangs in the Dark | kept | +35% Crit Damage when attacking from smoke or Hidden. |
| `r-exposed` | Oath | `r-fangs` | Exposed | kept | Oath: hits on you deal 20% more while you aren't Hidden or in smoke. |
| `r-unseen` | **★ Capstone** | `r-exposed` | Unseen | changed | A kill with Assassinate keeps your turn, leaves smoke on that tile and its neighbours, and makes Vanish ready again. |
| `r-lucky` | Minor, on the way | `r-veil` | Lucky Find | new | A crit that kills gives 3 gold. |
| `r-coin` | **Major, skill** | `r-lucky` | Coin Toss | new | Swift, PP 2. Spend 10 gold to float a coin over a tile within 3 until your next turn ends. Your next attack that hits an enemy next to it, or passes through it, also hits the coin: it flies to the nearest other enemy within 4 for 120% Internal. If a coin kills, its gold comes back. |
| `r-gold-shield` | Minor, on the way | `r-coin` | Gold Shield | changed | A coin that hits gives 3 Block. |
| `r-bribe` | Minor, twig | `r-gold-shield` | Bribe | changed | A coin that hits an enemy about to attack makes it deal 25% less. |
| `r-high-roller` | **Notable**, twig end | `r-bribe` | High Roller | new | With 200 or more gold, coins are free. |
| `r-ricochet` | **Major** | `r-gold-shield` | Ricochet | new | A coin flies on to another floating coin first, and gains 50% for each coin it passes. |
| `r-called` | Minor, on the way | `r-ricochet` | Called Shot | changed | You choose which enemy within reach a coin flies to. |
| `r-trickster` | **★ Capstone** | `r-called` | Gilded Trickster | changed | Coins take on what hit them: Bleed, a push, going through a line, a crit. They deal 5% more per 50 gold you hold, up to 50%. |
| `r-5` | Minor, on the way | `r-4` | Nimble Body | changed | 15% more Crit Damage from behind. |

### Axis 3: Blood

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `r-flurry` | **Major, skill** | `r-5` | Flurry | changed | Replaces Punch. 2 hits of 50% Sharp, and **1 more hit per Chain**, instead of Chain's 20%. |
| `r-cuts` | Minor, on the way | `r-flurry` | Continuous Cuts | kept | Each Flurry hit deals 1 more. |
| `r-gale` | **Notable**, twig end | `r-cuts` | Gale Dance | kept | Flurry hits once more. |
| `r-serrated` | **Major** | `r-cuts` | Serrated Edge | changed | Each Flurry hit on a Vulnerable enemy adds 1 Bleed: 3 turns, 5 damage each at the end of the enemy turn, past Block, up to 5. |
| `r-bleed-edge` | Minor, on the way | `r-serrated` | Saw Blade | changed | Each further hit on the same enemy in a turn deals 2 more. |
| `r-trail` | Minor, twig | `r-bleed-edge` | Blood Trail | kept | A Step costs an enemy one Bleed's damage at once. |
| `r-overbleed` | **Notable**, twig end | `r-trail` | Overbleed | kept | Bleed has no limit and lasts 1 turn more. |
| `r-rupture` | **Major, skill** | `r-bleed-edge` | Rupture | new | Swift, cooldown 2. Deal all the Bleed left on an enemy within 2 at once, and remove it. Other things that tick (Poison, Burn, impaled) count at half value. Your next Flurry this turn hits once more per 2 Bleed removed. |
| `r-clot` | Minor, on the way | `r-rupture` | Clotting | kept | Enemies with 3 or more Bleed are Chilled. |
| `r-flow` | **Major** | `r-clot` | Killing Flow | changed | The 4th hit on the same enemy in a turn gives 1 Momentum and 4 Block. |
| `r-adrenaline` | Minor, on the way | `r-flow` | Adrenaline | kept | Each Momentum you spend gives 3 Block when your action ends. |
| `r-battle-rhythm` | **Notable**, twig end | `r-adrenaline` | Battle Rhythm | changed | At 3 Chain, start your next turn with 1 more Momentum. |
| `r-seal` | Oath | `r-adrenaline` | Single-Strike Seal | kept | Oath: attacks with a single hit deal 35% less. |
| `r-storm` | **★ Capstone** | `r-seal` | Blood Storm | changed | Flurry also hits every other bleeding enemy next to you, with half its hits. A Rupture kill passes the Bleed it removed to the nearest enemy. |
| `r-gap` | Minor, on the way | `r-flurry` | Find the Gap | kept | Flurry makes its target Vulnerable just before the last hit. |
| `r-rhythm` | **Notable**, twig end | `r-gap` | Rhythm Step | kept | On the turn after a Flurry, your first Step is Swift. |
| `r-sidestep` | **Major, skill** | `r-gap` | Sidestep | new | Swift, cooldown 3. Step to a free tile next to you. The next hit on you before your next turn misses. |
| `r-do-or-die` | Minor, on the way | `r-sidestep` | Do or Die | changed | After a hit misses you, your next attack deals 25% more. |
| `r-vital` | **Major** | `r-do-or-die` | Vital Point | changed | The last hit of every attack is Internal, ignores Defense and Block, and deals 25% more. |
| `r-resonance` | Minor, on the way | `r-vital` | Resonance | changed | 10% more damage to an enemy for each different skill that hit it this turn. |
| `r-backflow` | Minor, twig | `r-resonance` | Backflow | changed | An enemy hit by 2 different skills this turn deals 20% less with its next attack. |
| `r-meridian` | **Notable**, twig end | `r-backflow` | Meridian Block | changed | An enemy hit by 2 different skills this turn gains no Block until your next turn ends. |
| `r-pressure` | **Major, skill** | `r-resonance` | Pressure Strike | changed | Swift, cooldown 1. 60% Internal to an enemy next to you. On one already hit by another skill this turn, it doesn't use its cooldown (once a turn). (Was Pressure Point.) |
| `r-chain-wound` | Minor, on the way | `r-pressure` | Chain Wound | changed | The second different skill to hit an enemy in a turn makes it Vulnerable. |
| `r-selfharm` | Oath | `r-chain-wound` | Price of Self-Harm | kept | Oath: at each turn start you lose 6% of your HP. |
| `r-burst` | **★ Capstone** | `r-selfharm` | Burst Vein | changed | The third different skill to hit the same enemy in a turn bursts it: 16% of its Max HP (8% for a boss), past Defense and Block. Enemies next to it take half and 2 Bleed. |
| `r-poisoned` | Minor, on the way | `r-sidestep` | Balanced Blades | changed | Thrown weapons deal 15% more. |
| `r-knife` | **Major, skill** | `r-poisoned` | Throwing Knife | changed | Swift, PP 2. 60% Sharp to an enemy within 4, or throw it at a free tile. The knife stays where it lands until your next turn ends. |
| `r-extra-knife` | Minor, on the way | `r-knife` | Extra Knife | kept | Throwing Knife has 3 PP. |
| `r-retrieve` | Minor, twig | `r-extra-knife` | Retrieve | changed | Picking up a knife by stepping or landing on it gives 1 PP back. |
| `r-vital-knife` | **Notable**, twig end | `r-retrieve` | Vital Knife | kept | A knife from behind makes its target Vulnerable just before it hits. |
| `r-blink` | **Major, skill** | `r-extra-knife` | Blink | new | Swift, cooldown 1. Appear at one of your knives (next to the enemy it's in) and cut everyone next to you for 60% Sharp. Picks up the knife. |
| `r-landing` | Minor, on the way | `r-blink` | Clean Landing | new | 4 Block per enemy Blink cuts. |
| `r-needle` | **★ Capstone** | `r-landing` | Shadow Needle | changed | Blink throws every knife you had out at the nearest enemies as you land, 60% each. A kill with a knife or Blink makes Blink ready again (once a turn). |
