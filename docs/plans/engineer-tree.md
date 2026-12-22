# Engineer tree (target)

Designed 2026-12-21 with the director. The node list and the shape replace `docs/design/tree.md` → 6. Engineer; the shape is in `engineer-tree.png`. **The basics at the top of that section and its "New systems" list still hold.** The rules for every direction, the push rule and the building notes are in `warrior-tree.md`.

**Builds on the board and uses it up.** Scrap comes from what breaks.

This is the earlier design with its builds and nodes, moved into the new tree shape, with a few simple new skills so that each build can fill its slots. Keep every skill as simple as its line says; the depth comes from combining them. Scrap and Heat, Charge or modules: a build shows only the one it uses.

- A skill node gives one skill for the loadout. A major gives a passive.
- Where a text gives a mastery, use it. New and changed nodes get the nearest simple one.
- Where an older text says Dazed for a collision between two units, the push rule wins: Staggered and Vulnerable.
- Cross-Hooks and hidden nodes are not part of this; leave them for later.

## Builds and the skills on their path

| Build | Skills |
|---|---|
| Module Juggler | Field Tempering, Overdrive |
| Rivet Storm | Field Tempering, Nail Driver, Rip Out |
| Furnace Smith | Field Tempering, Stoke |
| Electromagnet | Field Tempering, Magnetic Core, Repulse |
| Chain Grid | Deploy, Remote Pulse |
| Resonant Gatling | Deploy, Focus Fire |
| Mobile Fortress | Deploy, Relocate |
| Demolition Expert | Deploy, Scrap Shot |
| Crushing Walls | Barricade, Slide |
| Detonation Network | Barricade, Mine Layer, Crate |
| Sticky Bomb | Barricade, Mine Layer, Satchel Charge, Launcher |

### Entry

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `e-1` | Minor | `t-4` | Scrap and Workbench | kept | Start fights with 2 Scrap; +1 per obstacle or enemy Block broken (once per target per turn); once a turn, an attack that breaks an obstacle is Swift. Free. |
| `e-demolition-sight` | Minor, on the way | `e-1` | Demolition Sight | kept | +40% against obstacles and Block. |
| `e-reinforced-tools` | Minor, twig | `e-demolition-sight` | Reinforced Tools | kept | Constructs +8 Max HP; +3 weapon damage while holding a module. |
| `e-piston-arm` | **Notable**, twig end | `e-reinforced-tools` | Piston Arm | changed | Collisions you cause deal 25% more. Pushing an enemy into your construct or a wall gives 1 Scrap, once per turn. |
| `e-circuit-tuning` | Minor, on the way | `e-1` | Circuit Tuning | kept | Your first Scrap skill each fight costs 1 less. |

### Axis 1: Field Forging

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `e-field-tempering` | **Major, skill** | `e-demolition-sight` | Field Tempering | kept | Swift, 1 Scrap. Fit or swap one module for 3 turns; it starts at par with the plain weapon and adds a trait. Saw: the free attack is Sharp, back attacks +25%. Vibration: Blunt, pushes 1. Heat: Internal, +1 Heat per hit (max 3). *Mastery (40):* 4 turns. |
| `e-hot-weld` | Minor, on the way | `e-field-tempering` | Hot Weld | kept | Heat: +3 Internal per Heat. |
| `e-module-rack` | **Major** | `e-hot-weld` | Module Rack | kept | You can hold two different modules at once; both traits apply. *Mastery (35):* Block 7 when your action ends while holding two. |
| `e-alloy-synergy` | Minor, on the way | `e-module-rack` | Alloy Synergy | kept | +20% free attack with two modules. |
| `e-quick-swap` | **Major** | `e-alloy-synergy` | Quick Swap | kept | The first module swap each turn costs no Scrap; swapping a module out fires its **parting shot** on your next hit (Saw: +1 Bleed; Vibration: push 1 more; Heat: +2 Heat). *Mastery (30):* +1 Momentum on a turn you swap twice (once per turn). |
| `e-hot-swap` | Minor, on the way | `e-quick-swap` | Hot Swap | kept | Swapping into Heat gives 2 Heat. |
| `e-ready-rack` | Minor, twig | `e-hot-swap` | Ready Rack | kept | Start fights with one module of your choice fitted. |
| `e-clean-change` | **Notable**, twig end | `e-ready-rack` | Clean Change | kept | A swap removes your most recent debuff, once per turn. |
| `e-rhythm` | Minor, on the way | `e-hot-swap` | Rhythm | kept | +15% per swap this turn, max +45%. |
| `e-overdrive` | **Major, skill** | `e-rhythm` | Overdrive | new | Swift, cooldown 3. Your next attack has the traits of every module you hold, and deals 30% more. |
| `e-fast-hands` | Minor, on the way | `e-overdrive` | Fast Hands | new | Overdrive also gives 1 Momentum. |
| `e-module-juggler` | **★ Capstone** | `e-fast-hands` | Module Juggler | kept | You can hold all three modules; each swap in a turn adds +20% to your next hit (stacking until you hit), and a hit right after swapping makes its target Vulnerable just before it lands (once per enemy per turn). Module pairs held together unlock their resonance (the minors below) for free. *Mastery (30):* swaps are Swift and cost nothing twice a turn. |
| `e-saw-vibration-resonance` | Minor, on the way | `e-module-rack` | Saw-Vibration Resonance | kept | A back-attack push into a wall Dazes. |
| `e-vibration-heat-resonance` | Minor, twig | `e-saw-vibration-resonance` | Vibration-Heat Resonance | kept | Pushed enemies release 50% Internal around them. |
| `e-heat-saw-resonance` | **Notable**, twig end | `e-vibration-heat-resonance` | Heat-Saw Resonance | kept | +40% Crit Damage on Bleeding or Burning enemies. |
| `e-nail-driver` | **Major, skill** | `e-saw-vibration-resonance` | Nail Driver | kept | +1 Scrap when tempering turns the free attack into a nail gun: 3 nails of 35% at range 2 in a straight line. A target with a wall, obstacle or unit behind it is **pinned** (rooted 1 turn). *Mastery (35):* +3 per nail. |
| `e-long-barrel` | Minor, on the way | `e-nail-driver` | Long Barrel | kept | Range 3. |
| `e-last-nail` | Minor, twig | `e-long-barrel` | Last Nail | kept | The last nail ignores Defense. |
| `e-nail-wall` | **Notable**, twig end | `e-last-nail` | Nail Wall | kept | Pinned enemies block movement and shots like a rock for 1 turn. |
| `e-armour-nails` | Minor, on the way | `e-long-barrel` | Armour Nails | kept | Nails break Block at 1.5×. |
| `e-rip-out` | **Major, skill** | `e-armour-nails` | Rip Out | new | Cooldown 2. Every Rooted or pinned enemy within 4 takes 100% Sharp and is pulled 1 tile toward you. |
| `e-barbs` | Minor, on the way | `e-rip-out` | Barbs | new | Rip Out adds 1 Bleed. |
| `e-heavy-magazine` | Oath | `e-barbs` | Heavy Magazine | kept | Nails deal -15% each. *Mastery (20 pins that kill):* -5%. |
| `e-rivet-storm` | **★ Capstone** | `e-heavy-magazine` | Rivet Storm | kept | The nail gun fires 4 nails; all 4 on one pinned target Daze it (so Vulnerable) and fix it in place (can't be pushed, can't move) for 1 turn; nails passing a pinned target continue to the next one in line. *Mastery (20):* +5 per nail. |
| `e-keen-saw` | Minor, on the way | `e-field-tempering` | Keen Saw | kept | Saw: +35% Crit Damage, crits add 1 Bleed. |
| `e-practised-tempering` | Minor, twig | `e-keen-saw` | Practised Tempering | kept | Each swap gives Block 6 when your action ends. |
| `e-high-output-vibration` | **Notable**, twig end | `e-practised-tempering` | High-Output Vibration | kept | Vibration pushes 1 further and Chills next turn. |
| `e-hit-tempering` | **Major** | `e-keen-saw` | Hit Tempering | kept | While holding a module, take 25% less damage, and each hit on you adds 2 Heat (once per enemy per turn). *Mastery (30):* each hit adds +4 to the Block you gain when your action ends. |
| `e-heat-keep` | Minor, on the way | `e-hit-tempering` | Heat Keep | kept | Heat doesn't vanish at turn end. |
| `e-tempered-body` | Minor, twig | `e-heat-keep` | Tempered Body | kept | Max HP +20, Defense +1 while holding a module. |
| `e-heat-coating` | **Notable**, twig end | `e-tempered-body` | Heat Coating | kept | Take 75% less Burn and gain 1 Heat each turn while Burning. |
| `e-preheat` | **Major** | `e-heat-keep` | Preheat | kept | At 3 Heat you Overheat: melee hits add 80% Internal ignoring defence and make their target Vulnerable just before they land (once per enemy per turn). *Mastery (30):* Overheating gives Block 10 when your action ends. |
| `e-rapid-preheat` | Minor, on the way | `e-preheat` | Rapid Preheat | kept | Tempering gives 2 Heat. |
| `e-heat-shield` | Minor, twig | `e-rapid-preheat` | Heat Shield | kept | Ending your action Overheated gives Block 9. |
| `e-melt-strike` | **Notable**, twig end | `e-heat-shield` | Melt Strike | kept | Overheated hits lower Defense by 2 for the fight. |
| `e-incandescent` | Minor, on the way | `e-rapid-preheat` | Incandescent | kept | +45% Crit Damage while Overheated. |
| `e-stoke` | **Major, skill** | `e-incandescent` | Stoke | new | Swift, cooldown 2. Gain 2 Heat and 5 Block. |
| `e-bellows` | Minor, on the way | `e-stoke` | Bellows | new | Stoke gives 1 more Heat. |
| `e-critical-warning` | Oath | `e-bellows` | Critical Warning | kept | Staying Overheated for more than 2 turns without venting deals 12% of Max HP as Burn at turn end and blocks tempering next turn. *Mastery (20 vent kills):* 6%. |
| `e-furnace-smith` | **★ Capstone** | `e-critical-warning` | Furnace Smith | kept | While Overheated, Field Tempering becomes **Vent** (Swift, no Scrap): spend all Heat to blast 3 tiles in a straight line for 260% Internal ignoring defence, melting obstacles and enemy Block. *Mastery (20):* 340%, and it Burns for 2 turns. |
| `e-reactive-armour` | Minor, on the way | `e-hit-tempering` | Reactive Armour | kept | Hits on you take 30% Internal back per Heat. |
| `e-magnetic-core` | **Major, skill** | `e-reactive-armour` | Magnetic Core | changed | Swift, cooldown 2. Pull an enemy within 3 up to 2 tiles toward you, or push it 2 away. Being hit while you hold a module, and breaking obstacles or Block, give 1 Charge (max 5). |
| `e-lodestone` | Minor, on the way | `e-magnetic-core` | Lodestone | kept | Pulled enemies are Chilled next turn. |
| `e-scrap-magnet` | Minor, twig | `e-lodestone` | Scrap Magnet | kept | Scrap within 2 comes to you at your turn start. |
| `e-attract-and-strike` | **Notable**, twig end | `e-scrap-magnet` | Attract and Strike | kept | +30% on your next hit against an enemy you pulled this turn. |
| `e-polarity` | Minor, on the way | `e-lodestone` | Polarity | kept | +1 Charge when an enemy collides with you. |
| `e-repulse` | **Major, skill** | `e-polarity` | Repulse | new | Swift, cooldown 3. Push everything next to you 2 tiles away. |
| `e-strong-field` | Minor, on the way | `e-repulse` | Strong Field | new | Repulse deals 40% Blunt. |
| `e-electromagnet` | **★ Capstone** | `e-strong-field` | Electromagnet | kept | At 5 Charge, once per turn you can spend it (Swift) to pull every enemy that has Block or a shield, and every Scrap on the board, 2 tiles toward you; pulled enemies that collide with each other or you take collision damage and lose their Block. *Mastery (20):* every enemy within 3 is pulled, not only armoured ones. |

### Axis 2: Turrets and Beacons

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `e-deploy` | **Major, skill** | `e-circuit-tuning` | Deploy | kept | Swift, 1 Scrap. Place on an empty tile within 2 (up to 2 of each): a **turret** (20 HP; when a beacon within 3 pulses, fires 85% Sharp or Blunt at the nearest enemy within 4, ties clockwise from its front) or a **beacon** (15 HP; pulses when your attack or an explosion hits it, up to 3 times a turn). *Mastery (50 volleys):* 105%. |
| `e-long-barrel-2` | Minor, on the way | `e-deploy` | Long Barrel | kept | Turret range 5, +25% Crit Damage. |
| `e-signal-amp` | **Major** | `e-long-barrel-2` | Signal Amp | kept | Pulse radius 4; hitting a beacon with a moduled weapon gives every turret answering it that module's nature and trait. *Mastery (30):* that hit is Swift (once per turn). |
| `e-wide-broadcast` | Minor, on the way | `e-signal-amp` | Wide Broadcast | kept | Pulse radius 5. |
| `e-relay` | **Major** | `e-wide-broadcast` | Relay | kept | A beacon in another's pulse pulses too (once per chain). *Mastery (30):* each relay gives Block 6 when your action ends. |
| `e-overcharge` | Minor, on the way | `e-relay` | Overcharge | kept | 2+ relays in a turn: +1 Scrap next turn. |
| `e-field-lines` | Minor, twig | `e-overcharge` | Field Lines | kept | Enemies on the straight line between two beacons take 60% Internal per pulse. |
| `e-synced-aim` | **Notable**, twig end | `e-field-lines` | Synced Aim | kept | A relay makes turrets aim at the lowest-HP enemy and make it Vulnerable, once per turn. |
| `e-efficient-relay` | Minor, on the way | `e-overcharge` | Efficient Relay | kept | Relayed pulses don't count toward a beacon's limit. |
| `e-remote-pulse` | **Major, skill** | `e-efficient-relay` | Remote Pulse | new | Swift, cooldown 2. Set off one of your beacons, wherever it is. |
| `e-clean-signal` | Minor, on the way | `e-remote-pulse` | Clean Signal | new | Turrets answering Remote Pulse deal 20% more. |
| `e-chain-grid` | **★ Capstone** | `e-clean-signal` | Chain Grid | kept | Relayed pulses make turrets fire twice; with 2+ beacons, the oldest pulses once at your turn start; enemies inside a pulse are Vulnerable for 1 turn (once per enemy per turn). *Mastery (30):* 3 beacons and 3 turrets. |
| `e-amplified-fire` | Minor, on the way | `e-signal-amp` | Amplified Fire | kept | +25% pulse shots. |
| `e-interference` | Minor, twig | `e-amplified-fire` | Interference | kept | Enemies in a pulse lose 2 Defense for 1 turn. |
| `e-backflow` | **Notable**, twig end | `e-interference` | Backflow | kept | Pulsing a beacon by hitting it gives Block 6 when your action ends, once per turn. |
| `e-impact-sensor` | **Major** | `e-amplified-fire` | Impact Sensor | kept | Beacons also pulse when hit by enemy area attacks, colliding units or any multi-hit (each hit counts; up to 4 per beacon per turn). *Mastery (40):* every 3rd sensor pulse gives 1 Scrap (once per turn). |
| `e-hypersensitive` | Minor, on the way | `e-impact-sensor` | Hypersensitive | kept | 6 pulses per beacon per turn. |
| `e-shock-return` | Minor, twig | `e-hypersensitive` | Shock Return | kept | An enemy hitting your construct takes 70% Blunt back and the nearest beacon pulses. |
| `e-combo-sync` | **Notable**, twig end | `e-shock-return` | Combo Sync | kept | Landing 3+ hits on one enemy makes the nearest beacon pulse once more, once per turn. |
| `e-cooling` | Minor, on the way | `e-hypersensitive` | Cooling | kept | A turret firing 3+ times in a turn gives it and you Block 7 when your action ends. |
| `e-focus-fire` | **Major, skill** | `e-cooling` | Focus Fire | new | Swift, cooldown 2. Choose an enemy: your turrets shoot at it this turn if they can, each once more. |
| `e-tracer` | Minor, on the way | `e-focus-fire` | Tracer | new | The chosen enemy is Vulnerable to your turrets. |
| `e-light-beacons` | Oath | `e-tracer` | Light Beacons | kept | Beacons have 8 HP. *Mastery (20 triple volleys):* 12. |
| `e-resonant-gatling` | **★ Capstone** | `e-light-beacons` | Resonant Gatling | kept | A turret firing 2+ times in one turn deals +25% per shot, compounding; its hits make targets Vulnerable just before they land (once per enemy per turn). *Mastery (20):* turret shots pierce 30% of Defense and get +35% Crit Damage. |
| `e-emergency-drop` | Minor, on the way | `e-deploy` | Emergency Drop | kept | The first Deploy each fight is free. |
| `e-dug-in` | Minor, twig | `e-emergency-drop` | Dug In | kept | Block 4 per adjacent construct when your action ends. |
| `e-proximity-pulse` | **Notable**, twig end | `e-dug-in` | Proximity Pulse | kept | An enemy ending its move next to a beacon makes it pulse, once per turn. |
| `e-field-upgrade` | **Major** | `e-emergency-drop` | Field Upgrade | kept | Deploy next to your construct upgrades it to level 2 (Swift, 1 Scrap): +15 Max HP and full repair; turrets +35%; beacons also discharge 40% Internal on pulse. *Mastery (25):* a level-2 construct destroyed drops 1 Scrap. |
| `e-remote-mod` | Minor, on the way | `e-field-upgrade` | Remote Mod | kept | Upgrade constructs within 3. |
| `e-heavy-turret` | Minor, twig | `e-remote-mod` | Heavy Turret | kept | Level 2+ turrets deal 40% to units next to their target. |
| `e-shield-generator` | **Notable**, twig end | `e-heavy-turret` | Shield Generator | kept | Upgrading to level 2+ gives that construct and you 1 shield, twice per fight. |
| `e-mana-rewiring` | Oath | `e-remote-mod` | Mana Rewiring | kept | Max Mana -1. *Mastery (20 fights won with 5 skills brought):* the penalty goes. |
| `e-tool-belt` | **Major** | `e-mana-rewiring` | Tool Belt | kept | **+1 skill slot.** Using 2+ different active skills in a turn gives Block 7 when your action ends. *Mastery (30):* using 3+ gives 1 Momentum (once per turn). |
| `e-tactical-belt` | Minor, on the way | `e-tool-belt` | Tactical Belt | kept | Your first Step on a fight's first turn is Swift. |
| `e-mobile-maintenance` | Minor, twig | `e-tactical-belt` | Mobile Maintenance | kept | Each active skill used adds +3 to the Block you gain when your action ends. |
| `e-multitask` | **Notable**, twig end | `e-mobile-maintenance` | Multitask | kept | Using 2+ different skills makes your next skill cost 1 less Scrap or Mana, once per turn. |
| `e-gear-mastery` | Minor, on the way | `e-tactical-belt` | Gear Mastery | kept | +6% damage and +6% Crit Damage per skill brought. |
| `e-relocate` | **Major, skill** | `e-gear-mastery` | Relocate | new | Swift, cooldown 1. Move one of your constructs up to 3 tiles. |
| `e-well-oiled` | Minor, on the way | `e-relocate` | Well Oiled | new | A relocated construct regains 5 HP. |
| `e-heavy-frame` | Oath | `e-well-oiled` | Heavy Frame | kept | Step cooldown +1. *Mastery (15 level-3 constructs):* the penalty goes. |
| `e-mobile-fortress` | **★ Capstone** | `e-heavy-frame` | Mobile Fortress | kept | **+1 more skill slot** (+2 total); constructs reach level 3 (+30 HP; turrets fire twice; beacon radius 5). Next to your construct, take 25% less damage and can't be pushed. *Mastery (20):* each upgrade adds +6 to the Block you gain when your action ends, for the fight. |
| `e-repair-drone` | Minor, on the way | `e-field-upgrade` | Repair Drone | kept | Constructs repair 5 at turn end. |
| `e-teardown` | **Major** | `e-repair-drone` | Teardown | kept | Field Tempering aimed at your construct tears it down (Swift, no Scrap): all its Scrap back, 80% Blunt shrapnel and push 1 to adjacent enemies. *Mastery (25):* Block 8 when your action ends. |
| `e-shrapnel-spray` | Minor, on the way | `e-teardown` | Shrapnel Spray | kept | 120% and 2 Bleed. |
| `e-tactical-retreat` | Minor, twig | `e-shrapnel-spray` | Tactical Retreat | kept | A free Swift Step backward after a teardown, once per turn. |
| `e-unstable-core` | **Notable**, twig end | `e-tactical-retreat` | Unstable Core | kept | Constructs at half HP or less when your action ends deal double damage when destroyed. |
| `e-salvage` | Minor, on the way | `e-shrapnel-spray` | Salvage | kept | +1 extra Scrap per teardown, once per turn. |
| `e-scrap-shot` | **Major, skill** | `e-salvage` | Scrap Shot | new | Cooldown 1. Spend 1 Scrap: 120% Blunt to an enemy within 3. A kill gives the Scrap back. |
| `e-sharp-edges` | Minor, on the way | `e-scrap-shot` | Sharp Edges | new | Scrap Shot adds 1 Bleed. |
| `e-demolition-expert` | **★ Capstone** | `e-sharp-edges` | Demolition Expert | kept | A construct destroyed or torn down explodes in radius 2 for 180% Internal ignoring defence and makes enemies Vulnerable for 1 turn; its Scrap is collected and your next Deploy is free. *Mastery (25):* radius 3, and Burn 2 turns. |

### Axis 3: Barricades and Mines

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `e-gilded-tinker` | Minor, on the way | `e-circuit-tuning` | Gilded Tinker | kept | +1 weapon and turret damage per 50 gold held (max +12). |
| `e-spare-parts` | **Notable**, twig end | `e-gilded-tinker` | Spare Parts | kept | Scrap cap 10; each Scrap spent gives Block 3 when your action ends. |
| `e-barricade` | **Major, skill** | `e-gilded-tinker` | Barricade | kept | Swift, 1 Scrap. Build a barricade (12 HP) on an empty tile within 2. It blocks movement and shots like a rock, counts as a wall for collisions, and can be broken (it gives its Scrap back when you break it, not when enemies do). Up to 3. *Mastery (40 built):* 4 at once. |
| `e-sturdy-frame` | Minor, on the way | `e-barricade` | Sturdy Frame | kept | +6 HP. |
| `e-reinforced-walls` | **Major** | `e-sturdy-frame` | Reinforced Walls | kept | Barricades have +10 HP; two of your barricades side by side share damage taken. Enemies attacking a barricade instead of you lose 1 Defense for the fight (once per enemy). *Mastery (30):* barricades regain 3 HP at your turn start. |
| `e-fast-mortar` | Minor, on the way | `e-reinforced-walls` | Fast Mortar | kept | Barricade's range 3. |
| `e-taunt-post` | Minor, twig | `e-fast-mortar` | Taunt Post | kept | Enemies adjacent to a barricade attack it if they can't reach you. |
| `e-overlapping-plates` | **Notable**, twig end | `e-taunt-post` | Overlapping Plates | kept | Barricades side by side give you Block 3 each when your action ends. |
| `e-rebar` | Minor, on the way | `e-fast-mortar` | Rebar | kept | Barricades can't be pushed. |
| `e-spiked-walls` | **Major** | `e-rebar` | Spiked Walls | kept | An enemy that collides with your barricade takes double collision damage and is Dazed (so Vulnerable); the barricade loses 4 HP. *Mastery (30):* +1 Scrap per such collision (once per turn). |
| `e-impact-plates` | Minor, on the way | `e-spiked-walls` | Impact Plates | kept | +50% collision damage into your barricades. |
| `e-ricochet-wall` | Minor, twig | `e-impact-plates` | Ricochet Wall | kept | A unit that collides with your barricade bounces 1 tile back. |
| `e-barbs-2` | **Notable**, twig end | `e-ricochet-wall` | Barbs | kept | Enemies attacking a barricade take 30% Sharp back and 1 Bleed. |
| `e-splinters` | Minor, on the way | `e-impact-plates` | Splinters | kept | A broken barricade deals 60% Sharp to adjacent enemies. |
| `e-slide` | **Major, skill** | `e-splinters` | Slide | new | Swift, cooldown 2. Push one of your barricades within 3 up to 2 tiles in a straight line. |
| `e-greased-rails` | Minor, on the way | `e-slide` | Greased Rails | new | Slide goes 3 tiles. |
| `e-crushing-walls` | **★ Capstone** | `e-greased-rails` | Crushing Walls | kept | Hitting your own barricade (any attack or Kick) slides it 1 tile away from you; anything in its way is pushed with it and collides at the end. A barricade slid into an enemy against a wall or another barricade crushes it for 200% Blunt. *Mastery (20 crushes):* slides go 2 tiles. |
| `e-quick-build` | Minor, on the way | `e-barricade` | Quick Build | kept | The first Barricade each fight is free. |
| `e-cover` | Minor, twig | `e-quick-build` | Cover | kept | Standing next to your barricade: -25% damage from ranged hits. |
| `e-scrap-wall` | **Notable**, twig end | `e-cover` | Scrap Wall | kept | Breaking your own barricade gives Block 6 when your action ends. |
| `e-mine-layer` | **Major, skill** | `e-quick-build` | Mine Layer | changed | Swift, 1 Scrap, cooldown 1. Place a mine on a free tile within 2, up to 3 at once. An enemy that steps or is pushed onto it takes 100% Blunt, and every unit next to it is pushed 1 outward. |
| `e-blast-radius` | Minor, on the way | `e-mine-layer` | Blast Radius | kept | +1 radius push, damage unchanged. |
| `e-shaped-charges` | **Major** | `e-blast-radius` | Shaped Charges | kept | You pick a mine's blast direction when placing it: it pushes along that line 2 tiles instead of outward. Units pushed onto another mine set it off at once. *Mastery (25 chains):* +25% per mine in a chain. |
| `e-long-shove` | Minor, on the way | `e-shaped-charges` | Long Shove | kept | Pushes 3. |
| `e-domino-primer` | Minor, twig | `e-long-shove` | Domino Primer | kept | A mine set off by a chain is +1 tile push. |
| `e-guide-lines` | **Notable**, twig end | `e-domino-primer` | Guide Lines | kept | Shows every chain's result when you hover a mine. |
| `e-directed-shrapnel` | Minor, on the way | `e-long-shove` | Directed Shrapnel | kept | +30% to the first unit hit. |
| `e-crate` | **Major, skill** | `e-directed-shrapnel` | Crate | new | Swift, 1 Scrap, cooldown 3. Put a crate (15 HP) on a free tile within 2. Enemies next to it attack it instead of you. |
| `e-nailed-shut` | Minor, on the way | `e-crate` | Nailed Shut | new | The crate has 10 more HP. |
| `e-unstable-payload` | Oath | `e-nailed-shut` | Unstable Payload | kept | Your mines also hurt you (half damage) if you're next to them. *Mastery (20 chains of 3+):* they no longer hurt you. |
| `e-detonation-network` | **★ Capstone** | `e-unstable-payload` | Detonation Network | kept | Once per turn, a Swift **Detonate** sets off all your mines at once, in an order you see beforehand (nearest to you first); each mine set off adds +20% to the next. Mines can be placed up to range 3. *Mastery (20):* 5 mines. |
| `e-primer` | Minor, on the way | `e-mine-layer` | Primer | changed | An enemy pushed onto a mine sets it off for 50% more. |
| `e-lure` | Minor, twig | `e-primer` | Lure | kept | An enemy whose shortest path crosses a mine walks over it. |
| `e-recovery` | **Notable**, twig end | `e-lure` | Recovery | kept | Stepping onto your own mine picks it up and returns its Scrap. |
| `e-satchel-charge` | **Major, skill** | `e-primer` | Satchel Charge | changed | Swift, 1 Scrap, cooldown 2. Stick a charge on an enemy next to you. It goes off at the end of the next enemy turn: 150% Blunt to it and everything next to it. It moves with its carrier. |
| `e-heavy-charge` | Minor, on the way | `e-satchel-charge` | Heavy Charge | kept | +50% blast. |
| `e-quick-stick` | Minor, twig | `e-heavy-charge` | Quick Stick | kept | Satchel is Swift once per turn. |
| `e-marked-carrier` | **Notable**, twig end | `e-quick-stick` | Marked Carrier | kept | The carrier is Vulnerable until it blows. |
| `e-wide-blast` | Minor, on the way | `e-heavy-charge` | Wide Blast | kept | Radius 2, -25% damage. |
| `e-launcher` | **Major, skill** | `e-wide-blast` | Launcher | new | Cooldown 2. 80% Blunt to an enemy next to you, pushed 3; a charge on it deals 50% more. |
| `e-spring-load` | Minor, on the way | `e-launcher` | Spring Load | new | Launcher pushes 4. |
| `e-short-fuse` | Oath | `e-spring-load` | Short Fuse | kept | If a charge goes off next to you, you take its full damage. *Mastery (20 multi-kills):* half. |
| `e-sticky-bomb` | **★ Capstone** | `e-short-fuse` | Sticky Bomb | kept | Charges stack on one enemy (each adds +100% to the blast); a carrier killed early drops its charges on its tile to go off on time; you can hold up to 3 charges at once. *Mastery (20):* charges also Daze (so Vulnerable) everything they hit. |
