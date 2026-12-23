# Warrior tree (target)

Designed 2026-12-21 with the director. Replaces `docs/design/tree.md` → 1. Warrior, and the Warrior section of `builds-light.md`. Shape: `warrior-tree.png`. All numbers and costs are stand-ins.

## Rules used here, for every direction

1. **Focus of Slay the Spire:** easy to read, real choices, 2-3 sensible options a turn.
2. **Skills don't overlap.** Within a build, no two skills share a role (main damage, move or defence, utility) and a shape (one target, cone, line, around you, chain, chosen tile).
3. **Builds run differently.** At most two builds in a direction work the same way.
4. **Shared skills get no upgrades.** Kick stays as it is: a plain push for early characters and for builds without one. No Warrior node improves it, so players drop it by themselves once they have better skills.
5. **Shape:** 1-2 minors between majors; twigs grow from minors, are 1-2 long and end in a notable; a node leads on to at most 2 others; gentle curves, no crossings. A notable is drawn larger with a double outline in its direction's colour. The gold in the pictures is only for the drawing: in the game, gold rings are for mastery only. **Mastery ring:** an owned node with mastery has a thin dim ring that fills with gold clockwise from the top as its progress grows; full means mastered, as today.
6. **Stopping an enemy is limited,** and nothing is immune: a skill that says it stuns, stuns.

   | What happened | Result |
   |---|---|
   | pushed, however far | nothing: its attack moves with it |
   | collided with another enemy | both take the damage and are Vulnerable |
   | collided with something solid (rock, keg, the board's edge, a barricade) | damage and Vulnerable; **Dazed** too if the skill says its push Dazes: Shoulder Ram, Charge, Hard Stop, Trample, Kick, Pinning Shot, Launcher, Repulse, Vent, Electromagnet |
   | a skill whose text says Stagger or Daze | exactly that |

   **Staggered:** it loses the attack it was about to make; unflinching wind-ups ignore it. **Dazed:** it also loses its next turn, and is Vulnerable. A Daze on a Dazed enemy starts it over and doesn't add up; there is no immunity afterwards.

   An enemy killed by a hit that pushes still flies: its body moves exactly as far as it would have alive and collides the same way (damage, chains, kegs), then vanishes where it stops. It never blocks a tile.

7. **Co-op:** bonuses against an enemy's state (recently pushed, Vulnerable, Bleed...) work whoever caused it. Skills that move you follow only what you did yourself, so nobody is dragged across the board by a friend's push. The game remembers who pushed whom.

## The nine builds

| Build | How it runs | Its skills | The choice each turn |
|---|---|---|---|
| Gatekeeper | zone, no main skill | Provoke, Grip Stance | pull now, or wait for more? |
| Inner Trip | counter; damage comes in the enemy turn | Reversal, Grip Stance | whose attack do I turn around? |
| Echoing Body | store and release | Grudge Blow, Grip Stance | release now, or take one more hit? |
| Earthquake | two-skill combo | Stomp, Shatter, Hip Toss | gather them closer first? |
| Champion's Guillotine | free attack and finisher | Finisher, Hip Toss | whom do I bring down to the line? |
| Heavenly Throw | grab and throw | Human Shield, Throw | who is my shield, and where do I drop it? |
| Billiards | two-skill combo | Shoulder Ram, Follow Through, Charge | which one do I chase, and is that a good place to stand? |
| Siege Juggernaut | moving is the damage | Trample, Hard Stop, Charge | stop here, or keep running? |
| Bull Charge | three-step combo on one target | Charge, War Cry, Pile Driver | hit now, or get it to the wall first? |

The free slots are for another direction or another Warrior skill. Builds with two skills mix easily; Bull Charge is nearly pure.

## Building it

- Costs (stand-ins): on the way 1, twig 2, notable 4, major 4, oath 0, capstone 10. Every capstone costs 31-32 points with everything on its path.
- Ids stay where a node stays, even if its name or effect changed. Masteries: keep a kept node's mastery; for changed and new nodes use the nearest simple one ("30 uses: a bit stronger").
- Nodes of today's tree not listed here go. Old characters get back points for nodes that changed or no longer connect.
- Positions: follow the picture's shape; exact spots are free as long as rule 5 holds. Tests check rule 5, not positions.
- Build one axis at a time. Axis 3 first, reusing what `prove/warrior-axis-3` already has.

**For the planner:** one boss rule for grabbing, throwing, Reversal, Root and damage from Max HP; whether Finisher or Bull Charge can make one turn very long.

### Entry

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `w-1` | Minor | `t-4` | Wrestler's Build | kept | Max HP +15, Crit Damage +15%. Free. |
| `w-2` | Minor, on the way | `w-1` | Sturdy Legs | changed | Defense +1 and Block gained +10%. |
| `w-4` | **Notable**, twig end | `w-2` | Battle Breath | kept | If you were hit or blocked this turn, heal 15% of the HP lost this turn. |
| `w-5` | Minor, on the way | `w-1` | Fighting Stance | changed | +10% melee damage. |
| `w-3` | Minor, on the way | `w-5` | Strong Legs | changed | Collisions you cause deal 25% more. (Was Iron Shins, a Kick upgrade.) |
| `w-6` | **Notable**, twig end | `w-3` | Golden Armour | kept | Per 50 gold held: Max HP +3 and Block +1, up to +30 and +6. |

### Axis 1: Hold the Line

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `w-stance` | **Major, skill** | `w-2` | Grip Stance | kept | Swift, cooldown 3. Take 35% less damage this turn, can't be pushed, Block 10 when your action ends. |
| `w-practised` | Minor, on the way | `w-stance` | Practised Stance | kept | Grip Stance gives 6 more Block. |
| `w-steel-muscle` | **Notable**, twig end | `w-practised` | Steel Muscle | kept | Grip Stance also gives Block equal to 6% of Max HP, 3 times a fight. |
| `w-provoke` | **Major, skill** | `w-practised` | Provoke | new | Swift, cooldown 4. Every enemy within 2 tiles is pulled 1 tile toward you, then the telegraphed attacks of enemies next to you turn toward you. |
| `w-firm-line` | Minor, on the way | `w-provoke` | Firm Line | changed | +15% melee damage with 2 or more enemies next to you. |
| `w-raise-shields` | Minor, twig | `w-firm-line` | Raise Shields | changed | Provoke gives 3 Block per enemy pulled. |
| `w-unmoving` | **Notable**, twig end | `w-raise-shields` | Unmoving | changed | Enemies that hit you in melee are Chilled, once each per turn. |
| `w-iron-skin` | **Major** | `w-firm-line` | Iron Skin | kept | Max HP +20, Defense +2; 3% less damage per point of Defense, up to 24%. |
| `w-stone-body` | Minor, on the way | `w-iron-skin` | Stone Body | changed | Defense +2. |
| `w-heavy-armour` | Minor, twig | `w-stone-body` | Heavy Armour | kept | Max HP +25. |
| `w-iron-jaw` | **Notable**, twig end | `w-heavy-armour` | Iron Jaw | kept | No single hit takes more than 25% of your Max HP. |
| `w-bulwark` | **Major** | `w-stone-body` | Bulwark Guard | kept | A turn without a Step: Block 8 when your action ends, and the first hit on you deals 30% less. |
| `w-hold-gate` | Minor, on the way | `w-bulwark` | Hold the Gate | changed | Melee damage +10%; enemies next to you deal 10% less. |
| `w-oath-still` | Oath | `w-hold-gate` | Oath of Stillness | kept | Oath: Step cooldown +1. |
| `w-gatekeeper` | **★ Capstone** | `w-oath-still` | Gatekeeper | changed | An enemy next to you that moves or starts a ranged attack first takes 100% Blunt, is stopped and Rooted for a turn (once each per turn). Works at all times, no skill needed. |
| `w-low-centre` | Minor, on the way | `w-stance` | Low Centre | changed | 1 Momentum the first time you are hit each enemy turn. |
| `w-glare` | **Notable**, twig end | `w-low-centre` | Glare | kept | After Grip Stance, enemies next to you deal 15% less with their next attack. |
| `w-thorns` | **Major** | `w-low-centre` | Thorns | kept | A melee attacker takes Blunt equal to 150% of your Defense, even through Block. Defense +2. |
| `w-shock-absorb` | Minor, on the way | `w-thorns` | Shock Absorb | kept | Enemies hurt by Thorns deal 15% less with their next attack. |
| `w-counter-trip` | **Major, skill** | `w-shock-absorb` | Reversal | changed | Swift, cooldown 2. Choose an enemy next to you. Its next melee attack on you before your next turn does nothing; it takes 150% Blunt and is thrown to the other side of you, up to 2 tiles. (Replaces Outer Trip.) |
| `w-ready-guard` | Minor, on the way | `w-counter-trip` | Ready Guard | changed | The enemies you didn't choose deal 15% less to you on a Reversal turn. |
| `w-off-balance` | Minor, twig | `w-ready-guard` | Off Balance | changed | A thrown enemy that hits something loses 2 Defense for the fight. |
| `w-exploit` | **Notable**, twig end | `w-off-balance` | Exploit | changed | +35% Crit Damage on enemies you threw, until your next turn ends. |
| `w-read` | **Major** | `w-ready-guard` | Read the Body | new | If Reversal isn't set off, its cooldown is over at once and you gain 1 Momentum. If it is, your next attack on that enemy makes it Vulnerable just before it hits. |
| `w-gap-kick` | Minor, on the way | `w-read` | Heavy Landing | changed | A thrown enemy deals 50% Blunt to the enemies next to where it lands. (Was Gap Kick.) |
| `w-reversal` | **★ Capstone** | `w-gap-kick` | Inner Trip | changed | Reversal covers two enemies, and also answers a ranged attack: that enemy is dragged next to you and Staggered. |
| `w-sharp-studs` | Minor, on the way | `w-thorns` | Sharp Studs | changed | Thorns deals 50% more. |
| `w-grudge` | **Major** | `w-sharp-studs` | Grudge | changed | Damage you take or block in the enemy turn is stored as Grudge, up to 50% of Max HP. While you hold any, melee damage +10%. |
| `w-boiling-blood` | Minor, on the way | `w-grudge` | Boiling Blood | kept | +30% Crit Damage with 15 or more Grudge. |
| `w-price-pain` | Minor, twig | `w-boiling-blood` | Price of Pain | kept | At your turn start, heal 25% of the HP that built Grudge last turn. |
| `w-unyielding` | **Notable**, twig end | `w-price-pain` | Unyielding | kept | A Grudge Blow kill gives Block equal to 8% of Max HP. |
| `w-grudge-blow` | **Major, skill** | `w-boiling-blood` | Grudge Blow | new | Cooldown 2. 100% Blunt to an enemy next to you, plus all your Grudge. Empties it. |
| `w-overwhelming` | Minor, on the way | `w-grudge-blow` | Overwhelming Spirit | kept | With 20 or more Grudge, Grudge Blow makes its target Vulnerable just before it hits. |
| `w-oath-reckless` | Oath | `w-overwhelming` | Reckless Spirit | kept | Oath: Block gained -40%. |
| `w-shockwave-body` | **★ Capstone** | `w-oath-reckless` | Echoing Body | changed | Grudge has no limit, and Grudge Blow also deals the Grudge part to every enemy next to you. At half HP or less, it heals you for 15% of the damage dealt. |

### Axis 2: Lift and Slam

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `w-slam` | **Major, skill** | `w-5` | Lift Slam | kept | Replaces Punch. 100% Blunt, pushes 1. Collisions follow the push rule. |
| `w-strong-back` | Minor, on the way | `w-slam` | Strong Back | kept | Lift Slam deals 25% more. |
| `w-crushing-impact` | **Notable**, twig end | `w-strong-back` | Crushing Impact | changed | Collisions you cause deal 50% more. |
| `w-hip-toss` | **Major, skill** | `w-strong-back` | Hip Toss | new | Swift, cooldown 3. Put an enemy next to you on any free tile next to you; 60% Blunt. It keeps its telegraphed attack, but from its new place and facing. |
| `w-domino` | Minor, on the way | `w-hip-toss` | Domino | changed | Hip Toss also deals 60% to one enemy next to where it lands (nearest, then clockwise). |
| `w-stomp` | **Major, skill** | `w-domino` | Stomp | new | Cooldown 4. 60% Blunt to an enemy next to you and every enemy connected to it (touching it, or touching one it reached). All are Staggered and Vulnerable. |
| `w-spreading` | Minor, on the way | `w-stomp` | Spreading Crack | changed | Stomp deals 5% more per enemy it reaches. |
| `w-resonance-tremor` | Minor, twig | `w-spreading` | Resonance | changed | A Stomp that reaches 3 or more gives 1 Momentum. |
| `w-roar` | **Notable**, twig end | `w-resonance-tremor` | Earth's Roar | changed | Stomp also jumps gaps of 1 tile. |
| `w-aftershock` | **Major, skill** | `w-spreading` | Shatter | changed | Cooldown 4, 1 Momentum. 120% Blunt to every Vulnerable enemy within 3 tiles. (Replaces Tremor.) |
| `w-collapse` | Minor, on the way | `w-aftershock` | Collapse | changed | +20% damage to Vulnerable enemies. |
| `w-earthquake` | **★ Capstone** | `w-collapse` | Earthquake | changed | Each enemy Shatter hits sends 40% Internal to every enemy touching it. If Shatter kills, Stomp is ready again (once a turn). |
| `w-battle-surge` | Minor, on the way | `w-hip-toss` | Battle Surge | kept | Pushing an enemy into something solid gives 6 Block. |
| `w-heavy-slam` | **Notable**, twig end | `w-battle-surge` | Hurl Down | changed | An enemy pushed into something solid loses 2 Defense for the fight. (Was a major.) |
| `w-bone-breaker` | **Major** | `w-battle-surge` | Bone Breaker | kept | Melee attacks on Vulnerable enemies are Internal, ignore Defense, and have 40% more Crit Damage. |
| `w-vital-blow` | Minor, on the way | `w-bone-breaker` | Vital Blow | kept | +20% Crit Damage. |
| `w-armour-crush` | Minor, twig | `w-vital-blow` | Armour Crush | kept | Bone Breaker strips Block twice as fast. |
| `w-bloodlust` | **Notable**, twig end | `w-armour-crush` | Bloodlust | kept | A Bone Breaker kill gives Block equal to 10% of Max HP. |
| `w-finisher` | **Major, skill** | `w-vital-blow` | Finisher | new | Cooldown 2. 120% Blunt to an enemy next to you. If that leaves it at 30% HP or less, it dies (a boss: 15%). An execution keeps your turn and makes Finisher ready again. Who can be executed is marked on the HP bars. |
| `w-crushing-blow` | Minor, on the way | `w-finisher` | Crushing Blow | changed | Lift Slam deals 25% more to enemies above half HP. |
| `w-execution-slam` | **★ Capstone** | `w-crushing-blow` | Champion's Guillotine | changed | After an execution, your next Step this turn is Swift, and each execution raises the line by 5% until the turn ends. |
| `w-big-throw` | Minor, on the way | `w-slam` | Big Throw | changed | Lift Slam pushes 2. |
| `w-repeat-slam` | **Notable**, twig end | `w-big-throw` | Repeat Slam | kept | 1 Momentum when Lift Slam causes a collision, once per enemy per turn. |
| `w-shield` | **Major, skill** | `w-big-throw` | Human Shield | new | Swift, cooldown 4. Grab an enemy next to you until your next turn starts. It can't act, moves with you, and the first attack on you from another enemy hits it instead. A boss can't be grabbed: it deals 30% less to you instead. |
| `w-bear-hug` | Minor, on the way | `w-shield` | Bear Hug | changed | A grabbed enemy takes 40% Blunt when your turn starts. |
| `w-tight-grip` | Minor, twig | `w-bear-hug` | Tight Grip | changed | A grabbed enemy blocks two attacks instead of one. |
| `w-lever` | **Notable**, twig end | `w-tight-grip` | Lever | changed | Your next push on an enemy you grabbed goes 2 tiles further. |
| `w-clinch` | **Major** | `w-bear-hug` | Clinch | kept | Melee hits Root their target for a turn. You take 20% less damage from Rooted enemies. |
| `w-brace-against` | Minor, on the way | `w-clinch` | Brace Against | kept | Block 6 when your action ends if a Rooted or grabbed enemy is next to you. |
| `w-plant-feet` | **Notable**, twig end | `w-brace-against` | Plant Feet | changed | If you didn't Step last turn, melee attacks deal 25% more. (Was a major.) |
| `w-throw` | **Major, skill** | `w-brace-against` | Throw | new | Cooldown 3, 2 Momentum; free if you are grabbing the enemy. Throw an enemy next to you onto a tile within 3, over others. Landing on a unit: both take 200%, and are Staggered and Vulnerable. |
| `w-gather` | Minor, on the way | `w-throw` | Gather Strength | changed | +20% throw damage. After a Throw, your next Step is Swift. |
| `w-oath-open` | Oath | `w-gather` | Wide Open | changed | Oath: take 10% more damage. |
| `w-heavenly` | **★ Capstone** | `w-oath-open` | Heavenly Throw | changed | A Throw deals 25% of the thrown enemy's Max HP (at least 200%) to everything on and next to the landing tile. The thrown enemy is Dazed, the others Staggered. |

### Axis 3: Ram and Charge

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `w-charge` | **Major, skill** | `w-3` | Charge | new | Swift, cooldown 4. Run up to 4 tiles in a straight line. The first enemy you meet is pushed along in front of you for the tiles left, by the push rule. |
| `w-steel-shoulder` | Minor, on the way | `w-charge` | Steel Shoulder | changed | Charge and Ram deal 20% more. |
| `w-ram` | **Major, skill** | `w-steel-shoulder` | Shoulder Ram | changed | Cooldown 3. 100% Blunt to the 3 tiles in front; all are pushed 2 the same way. |
| `w-accelerated` | Minor, on the way | `w-ram` | Accelerated Impact | changed | Collisions you cause deal 5 more. |
| `w-bank-off` | Minor, twig | `w-accelerated` | Bank Off | kept | An enemy pushed into the board's edge slides 1 tile along it. |
| `w-impact-stun` | **Notable**, twig end | `w-bank-off` | Against the Wall | changed | Shoulder Ram deals 40% more to an enemy with something solid right behind it. |
| `w-shatter-rock` | **Major** | `w-accelerated` | Collision Shrapnel | changed | Collisions deal 50% more, and enemies that collide stay Vulnerable a turn longer. |
| `w-chasing` | Minor, on the way | `w-shatter-rock` | Chasing Blow | kept | +25% damage to recently pushed enemies. |
| `w-disable` | Minor, twig | `w-chasing` | Disable | kept | Enemies you push deal 25% less with their next attack. |
| `w-rubble` | **Notable**, twig end | `w-disable` | Heavy Shoulder | changed | A Ram that hits 2 or more gives 6 Block. (Replaces Rubble and Shockwave.) |
| `w-breaker-lines` | **Major, skill** | `w-chasing` | Follow Through | changed | Swift, PP 1. Choose one enemy **you** pushed this turn or last turn that is 2 or more tiles away. You rush to it, deal 20% Blunt, push it 1 tile along the straight direction closest to the line from where you started, and take the tile it was on (not free: you stop next to it). The push follows the normal push rule; its own push counts. No cooldown. (Replaces Breaker of Lines.) |
| `w-breakthrough` | Minor, on the way | `w-breaker-lines` | Breakthrough | changed | +25% Crit Damage on recently pushed enemies. |
| `w-billiards` | **★ Capstone** | `w-breakthrough` | Billiards | changed | A unit hit by a pushed one flies on for the tiles left, at least 1, once each per chain, and counts as pushed. A chain that kills makes Shoulder Ram ready again (once a turn); mastered, a chain of 3 or more does too. |
| `w-charge-momentum` | Minor, on the way | `w-charge` | Momentum of the Charge | changed | +8% to your next attack this turn per tile moved. |
| `w-advance` | **Notable**, twig end | `w-charge-momentum` | Advance | changed | Moving 3 or more tiles in a turn gives 6 Block when your action ends. |
| `w-bulldoze` | **Major** | `w-charge-momentum` | Relentless Stride | changed | After **you** push an enemy, your next Step toward it is Swift and runs up to 3 tiles to it. With several, you choose which. |
| `w-unstoppable-stride` | Minor, on the way | `w-bulldoze` | Unstoppable Stride | kept | Your first Step each turn is Swift. |
| `w-trample` | **Major, skill** | `w-unstoppable-stride` | Trample | new | Swift, PP 2, cooldown 2. Run up to 3 tiles in a straight line through enemies and cracked rocks. Each enemy takes 70% Blunt and is pushed aside; with no room, you stop there. |
| `w-impact-armour` | Minor, on the way | `w-trample` | Impact Armour | changed | 2 Block per enemy run over, when your action ends. |
| `w-line-pressure` | Minor, twig | `w-impact-armour` | Line Pressure | changed | Enemies run over are Chilled. |
| `w-vanguard` | **Notable**, twig end | `w-line-pressure` | Vanguard Breach | changed | Trample breaks half the Block of everyone it runs over. (Was a major.) |
| `w-hard-stop` | **Major, skill** | `w-impact-armour` | Hard Stop | new | Cooldown 2. 60% Blunt to every enemy next to you, plus 20% per tile you ran this turn (up to 8), and pushes them 1. |
| `w-crushing-advance` | Minor, on the way | `w-hard-stop` | Crushing Advance | changed | Hard Stop pushes 2 after 4 or more tiles. |
| `w-siege` | **★ Capstone** | `w-crushing-advance` | Siege Juggernaut | changed | Your Steps are runs like Trample, up to 3 tiles. The first enemy killed by running each turn gives Trample 1 PP back. |
| `w-kick-follow` | Minor, on the way | `w-bulldoze` | Hot Pursuit | changed | After Charge pushes an enemy into something solid, 1 Momentum. (Was Kick Follow-up.) |
| `w-frenzied` | **Major, skill** | `w-kick-follow` | War Cry | changed | Swift, cooldown 4. Every enemy within 2 tiles is Vulnerable for a turn, and you gain 1 Momentum. (Replaces Frenzied Charge.) |
| `w-raging` | Minor, on the way | `w-frenzied` | Raging Power | changed | +20% Crit Damage on Vulnerable enemies with something solid behind them. |
| `w-bloody-charge` | Minor, twig | `w-raging` | Bloody Charge | changed | Hurting 2 or more enemies this turn gives 8 Block when your action ends. |
| `w-endless-drive` | **Notable**, twig end | `w-bloody-charge` | Endless Drive | changed | Using three different skills in one turn gives 2 Momentum next turn. |
| `w-pile-driver` | **Major, skill** | `w-raging` | Pile Driver | new | Cooldown 3. 180% Blunt to an enemy next to you. With a rock or the board's edge right behind it, double damage and Dazed. |
| `w-double-ram` | Minor, on the way | `w-pile-driver` | Double Tap | changed | Hitting the same enemy a second time in a turn deals 15% more. (Was Double Ram.) |
| `w-oath-charge` | Oath | `w-double-ram` | Reckless Charge | kept | Oath: ranged hits on you deal 20% more. |
| `w-bull-charge` | **★ Capstone** | `w-oath-charge` | Bull Charge | changed | Charge has 2 uses per turn, and each further hit on the same enemy in a turn deals 40% more than the last. A Pile Driver kill makes Charge ready again. |
