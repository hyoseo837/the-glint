# Archer tree (target)

Designed 2026-12-21 with the director. The node list and the shape replace `docs/design/tree.md` → 3. Archer; the shape is in `archer-tree.png`. **The basics at the top of that section and its "New systems" list still hold.** The rules for every direction, the push rule and the building notes are in `warrior-tree.md`.

**Prepares the next arrow.** Every 5th shot is a headshot: whom do you spend it on?

This is the earlier design with its builds and nodes, moved into the new tree shape, with a few simple new skills so that each build can fill its slots. Keep every skill as simple as its line says; the depth comes from combining them. 

- A skill node gives one skill for the loadout. A major gives a passive.
- Where a text gives a mastery, use it. New and changed nodes get the nearest simple one.
- Where an older text says Dazed for a collision between two units, the push rule wins (`warrior-tree.md`, rule 6).
- Cross-Hooks and hidden nodes are not part of this; leave them for later.

## Builds and the skills on their path

| Build | Skills |
|---|---|
| Hundred-Step Strike | Bow, Heavy Draw, Piercing Arrow |
| Trick Shot Master | Bow, Heavy Draw, Bank Shot, Split Arrow |
| Gale Volley | Bow, Snap Reload, Arrow Rain |
| Armour-Breaker Bow | Bow, Short Arrow, Pinning Shot, Rope Arrow |
| Bloody Quiver | Bow, Short Arrow, Feather Recall |
| Pin Cushion | Bow, Short Arrow, Lead Shaft |
| Shadow Ambush | Bow, Snare Leap, Overwatch |
| Kill Zone | Bow, Snare Leap, Bait |
| Elusive Hunter | Bow, Snare Leap, Parting Shot |

### Entry

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `a-1` | Minor | `t-4` | Keen Sight | kept | Ranged skills +1 range, Crit Damage +15%. Free. |
| `a-bow` | **Major, skill** | `a-1` | Bow | kept | The free attack becomes Arrow Shot: a ranged Sharp attack in straight lines, at about Punch's damage. |
| `a-barbed-heads` | Minor, on the way | `a-bow` | Barbed Heads | kept | Ranged hits add 1 impaled. |
| `a-light-quiver` | **Notable**, twig end | `a-barbed-heads` | Light Quiver | kept | Block 6 when your action ends with no enemy adjacent. |
| `a-gilded-broadheads` | Minor, on the way | `a-bow` | Gilded Broadheads | kept | +1 ranged damage per 50 gold held (max +12). |

### Axis 1: Hundred-Step Shot

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `a-aim-for-the-vitals` | **Major** | `a-barbed-heads` | Aim for the Vitals | kept | Turns on the headshot rule. *Mastery (25 headshot kills):* 250%. |
| `a-true-zero` | Minor, on the way | `a-aim-for-the-vitals` | True Zero | kept | +25% headshots. |
| `a-heavy-draw` | **Major, skill** | `a-true-zero` | Heavy Draw | changed | Swift, cooldown 3. Your next shot is a headshot, deals 50% more, and doesn't touch the counter. |
| `a-steel-string` | Minor, on the way | `a-heavy-draw` | Steel String | kept | +40% headshot Crit Damage. |
| `a-armour-piercer` | **Major** | `a-steel-string` | Armour Piercer | kept | Headshots go through every enemy in the line behind the first, making each Vulnerable for 1 turn. *Mastery (25):* +15% per enemy pierced, instead of falling off. |
| `a-pierced-ankles` | Minor, on the way | `a-armour-piercer` | Pierced Ankles | kept | Pierced enemies are Chilled next turn. |
| `a-chain-exposure` | Minor, twig | `a-pierced-ankles` | Chain Exposure | kept | Piercing 2+ gives 1 PP back to your next ranged skill, once per turn. |
| `a-terrain-breaker` | **Notable**, twig end | `a-chain-exposure` | Terrain Breaker | kept | Headshots break breakable obstacles and one shield in the line and keep going. |
| `a-shatter-warhead` | Minor, on the way | `a-pierced-ankles` | Shatter Warhead | kept | Pierced enemies lose 2 Defense for the fight. |
| `a-piercing-arrow` | **Major, skill** | `a-shatter-warhead` | Piercing Arrow | new | Cooldown 4. 130% Sharp to every enemy in a straight line, any distance. |
| `a-long-shaft` | Minor, on the way | `a-piercing-arrow` | Long Shaft | new | Piercing Arrow deals 20% more to the last enemy it hits. |
| `a-snipers-recoil` | Oath | `a-long-shaft` | Sniper's Recoil | kept | After a headshot, your Momentum drops to 0 at your next turn start. *Mastery (15 double kills):* it drops by 2 instead. |
| `a-hundred-step-strike` | **★ Capstone** | `a-snipers-recoil` | Hundred-Step Strike | changed | Headshots deal 130% more and pass through Block and one shield. *Mastery (15 double kills):* every 4th shot is a headshot. |
| `a-perfect-draw` | Minor, on the way | `a-heavy-draw` | Perfect Draw | kept | A Heavy Draw headshot kill starts the counter at 2. |
| `a-still-sniper` | Minor, twig | `a-perfect-draw` | Still Sniper | kept | +35% Heavy Draw headshots if you didn't Step last turn. |
| `a-shock-warhead` | **Notable**, twig end | `a-still-sniper` | Shock Warhead | kept | Headshots deal 45% Blunt to enemies adjacent to the target. |
| `a-bank-shot` | **Major, skill** | `a-perfect-draw` | Bank Shot | changed | Cooldown 2. Shoot an enemy you can't hit in a straight line: the arrow bounces once off a rock or the board's edge. The game finds the way and shows it. Arrow Shot's damage +30%, and it counts as a back attack. |
| `a-ricochet-spin` | Minor, on the way | `a-bank-shot` | Ricochet Spin | kept | +20% per bounce. |
| `a-hidden-line` | Minor, twig | `a-ricochet-spin` | Hidden Line | kept | Bounced shots ignore the first unit in their path. |
| `a-cornered` | **Notable**, twig end | `a-hidden-line` | Cornered | kept | A bounced shot at an enemy next to a wall pushes it into the wall: collision. |
| `a-angle-read` | Minor, on the way | `a-ricochet-spin` | Angle Read | kept | +1 range after a bounce. |
| `a-split-arrow` | **Major, skill** | `a-angle-read` | Split Arrow | new | Cooldown 3. Arrow Shot's damage to an enemy, and 60% to up to 2 enemies next to it. |
| `a-third-head` | Minor, on the way | `a-split-arrow` | Third Head | new | Split Arrow reaches 3 enemies. |
| `a-trick-shot-master` | **★ Capstone** | `a-third-head` | Trick Shot Master | changed | All your shots may bounce once, found by the game in the same way, and Bank Shot twice. Each bounce adds 30% damage. |
| `a-opening-aim` | Minor, on the way | `a-aim-for-the-vitals` | Opening Aim | kept | The counter starts each fight at 2. |
| `a-focused-breath` | Minor, twig | `a-opening-aim` | Focused Breath | kept | +1 Momentum on a headshot turn, once per turn. |
| `a-spot-the-vital` | **Notable**, twig end | `a-focused-breath` | Spot the Vital | kept | A headshot makes its target Vulnerable just before it hits, once per turn. |
| `a-light-bow` | **Major** | `a-opening-aim` | Light Bow | kept | Headshots every 3rd shot, and Swift shots count; headshots deal -50%. *Mastery (45):* -25%. |
| `a-quick-pulls` | Minor, on the way | `a-light-bow` | Quick Pulls | kept | From your second shot in a turn, +20%. |
| `a-weak-spot-flurry` | Minor, twig | `a-quick-pulls` | Weak-Spot Flurry | kept | A Light Bow headshot on a Vulnerable enemy adds 1 Bleed. |
| `a-light-steps` | **Notable**, twig end | `a-weak-spot-flurry` | Light Steps | kept | After a headshot, your next Step is Swift, once per turn. |
| `a-volley-guard` | Minor, on the way | `a-quick-pulls` | Volley Guard | kept | 3+ shots in a turn give Block 8 when your action ends. |
| `a-snap-reload` | **Major, skill** | `a-volley-guard` | Snap Reload | changed | Swift, cooldown 3. Fire an Arrow Shot that doesn't end your turn. It counts for the headshot. |
| `a-gap-shot` | Minor, on the way | `a-snap-reload` | Gap Shot | kept | +20% ranged damage to Vulnerable enemies. |
| `a-retrieve-round` | Minor, twig | `a-gap-shot` | Retrieve Round | kept | A headshot kill gives 1 PP back to its skill, once per turn. |
| `a-lethal-reload` | **Notable**, twig end | `a-retrieve-round` | Lethal Reload | kept | Every 2 ranged crits lower your other ranged skills' cooldowns by 1, once per turn. |
| `a-building-intent` | Minor, on the way | `a-gap-shot` | Building Intent | kept | +8% Crit Damage per counter step, reset on a headshot. |
| `a-arrow-rain` | **Major, skill** | `a-building-intent` | Arrow Rain | new | Cooldown 3. 50% Sharp to every enemy on a tile within 5 and next to it. Counts as 2 shots for the headshot. |
| `a-heavy-rain` | Minor, on the way | `a-arrow-rain` | Heavy Rain | new | Arrow Rain deals 20% more to enemies it hit last turn. |
| `a-light-shafts` | Oath | `a-heavy-rain` | Light Shafts | kept | Headshots deal -20% more. *Mastery (two headshots in one turn, 15 times):* the penalty goes. |
| `a-gale-volley` | **★ Capstone** | `a-light-shafts` | Gale Volley | kept | Headshots every 2nd shot. A headshot crit gives 1 Momentum and 1 PP back to its skill (once per enemy per turn). *Mastery (40):* headshots get +35% Crit Damage and add 1 Bleed. |

### Axis 2: Short Arrow and Strong Bow

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `a-short-arrow` | **Major, skill** | `a-gilded-broadheads` | Short Arrow | kept | Swift, PP 2, cooldown 1. 70% Sharp to an enemy within 3; it becomes Vulnerable for 1 turn and gets 1 impaled. *Mastery (30):* PP 3. |
| `a-keen-short-arrow` | Minor, on the way | `a-short-arrow` | Keen Short Arrow | kept | +25% Short Arrow. |
| `a-blunt-head` | **Major** | `a-keen-short-arrow` | Blunt Head | kept | Ranged attacks also count as Blunt and push 1. *Mastery (30):* +20% ranged damage to recently pushed enemies. |
| `a-impact-arrow` | Minor, on the way | `a-blunt-head` | Impact Arrow | kept | Short Arrow pushes 2 with Blunt Head. |
| `a-counterweight` | Minor, twig | `a-impact-arrow` | Counterweight | kept | +35% ranged Crit Damage on recently pushed enemies. |
| `a-splinters` | **Notable**, twig end | `a-counterweight` | Splinters | kept | Shooting one enemy into another deals 45% Sharp to both. |
| `a-off-balance` | Minor, on the way | `a-impact-arrow` | Off Balance | kept | Enemies pushed by shots are Chilled next turn. |
| `a-pinning-shot` | **Major, skill** | `a-off-balance` | Pinning Shot | changed | Cooldown 3. Arrow Shot's damage, and pushes 2 by the push rule. An enemy that hits something solid also gets 2 impaled. |
| `a-crush-arrow` | Minor, on the way | `a-pinning-shot` | Crush Arrow | kept | +30% ranged damage to Dazed enemies. |
| `a-tactical-distance` | Minor, twig | `a-crush-arrow` | Tactical Distance | kept | A pin (your arrow’s push runs an enemy into something solid) gives Block 7 when your action ends. |
| `a-nailed` | **Notable**, twig end | `a-tactical-distance` | Nailed | kept | A pinned enemy is Chilled the turn after. |
| `a-wall-breaker` | Minor, on the way | `a-crush-arrow` | Wall Breaker | kept | A pin lowers Defense by 3 for the fight. |
| `a-rope-arrow` | **Major, skill** | `a-wall-breaker` | Rope Arrow | new | Swift, cooldown 3. Pull an enemy in range 2 tiles toward you. |
| `a-strong-rope` | Minor, on the way | `a-rope-arrow` | Strong Rope | new | Rope Arrow pulls 3 tiles. |
| `a-armour-breaker-bow` | **★ Capstone** | `a-strong-rope` | Armour-Breaker Bow | changed | Your ranged pushes go 1 tile further, and their collisions deal double damage. |
| `a-barrel-boost` | Minor, on the way | `a-short-arrow` | Barrel Boost | kept | Short Arrow range 4 and ignores 2 Defense. |
| `a-quick-exit` | Minor, twig | `a-barrel-boost` | Quick Exit | kept | After Short Arrow, a free Swift Step backward, once per turn. |
| `a-ambush-arrow` | **Notable**, twig end | `a-quick-exit` | Ambush Arrow | kept | A Short Arrow from behind gets +35% Crit Damage and gives 1 Momentum, once per enemy per turn. |
| `a-barbed-arrow` | **Major** | `a-barrel-boost` | Barbed Arrow | kept | Ranged hits add 1 more impaled, and impaled lasts 4 turns. *Mastery (50 stacks):* attacks on enemies with 3+ impaled ignore 3 Defense. |
| `a-deep-barbs` | Minor, on the way | `a-barbed-arrow` | Deep Barbs | kept | Impaled cap 7. |
| `a-reckless-archer` | Oath | `a-deep-barbs` | Reckless Archer | changed | Max HP -15. |
| `a-feather-recall` | **Major, skill** | `a-reckless-archer` | Feather Recall | kept | Swift, PP 1, cooldown 2. Pull every arrow out of enemies within 2: 65% Internal per stack, 1 Momentum (once per enemy per turn). *Mastery (30 stacks):* range 3. |
| `a-sharp-extraction` | Minor, on the way | `a-feather-recall` | Sharp Extraction | kept | 85% per stack. |
| `a-lingering-barb` | Minor, twig | `a-sharp-extraction` | Lingering Barb | kept | Pulling 2+ leaves 1 stack behind. |
| `a-recall-leap` | **Notable**, twig end | `a-lingering-barb` | Recall Leap | kept | After Recall, a free Swift Step backward, once per turn. |
| `a-blood-shield` | Minor, on the way | `a-sharp-extraction` | Blood Shield | kept | Block 3 per stack pulled. |
| `a-bloody-quiver` | **★ Capstone** | `a-blood-shield` | Bloody Quiver | kept | Pulling 3+ stacks from one enemy gives back all PP spent on ranged skills this turn (once per enemy per turn) and makes it Vulnerable just before the damage; that turn's point-blank shots count as back attacks. *Mastery (20):* Block 4 per stack pulled when your action ends. |
| `a-painful-steps` | Minor, on the way | `a-barbed-arrow` | Painful Steps | kept | An impaled enemy takes 15% Internal per stack when it moves. |
| `a-bleeding-barbs` | Minor, twig | `a-painful-steps` | Bleeding Barbs | kept | Hitting an enemy with 3+ impaled adds 1 Bleed, once per enemy per turn. |
| `a-expose` | **Notable**, twig end | `a-bleeding-barbs` | Expose | kept | Short Arrow on an enemy with 2+ impaled makes it Vulnerable just before it hits. |
| `a-lead-shaft` | **Major, skill** | `a-painful-steps` | Lead Shaft | changed | Cooldown 3. 120% Sharp to an enemy in range and 2 impaled. An enemy with 3 or more impaled is Chilled. |
| `a-heavy-steps` | Minor, on the way | `a-lead-shaft` | Heavy Steps | kept | Chilled enemies get 1 more impaled per hit. |
| `a-heavy-barbs` | Minor, twig | `a-heavy-steps` | Heavy Barbs | kept | Enemies with 2+ impaled deal -20% next attack. |
| `a-splinter-spread` | **Notable**, twig end | `a-heavy-barbs` | Splinter Spread | kept | An impaled enemy dying gives half its stacks, rounded up, to adjacent enemies. |
| `a-overload` | Minor, on the way | `a-heavy-steps` | Overload | kept | +40% Crit Damage on enemies with 4+ impaled. |
| `a-pin-cushion` | **★ Capstone** | `a-overload` | Pin Cushion | kept | Reaching 5 impaled bursts all stacks for 250% Internal ignoring defence, and every adjacent enemy gets 2 impaled and becomes Vulnerable for 1 turn. Stacks passed on by a burst can set off another burst at once (each enemy bursts at most once per turn), so a crowd goes up in a chain. *Mastery (15):* bursts at 4. |

### Axis 3: Hunting Ground

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `a-weakness-sight` | Minor, on the way | `a-gilded-broadheads` | Weakness Sight | kept | +20% ranged Crit Damage on Vulnerable enemies. |
| `a-wind-reader` | **Notable**, twig end | `a-weakness-sight` | Wind Reader | kept | Your shots pass over the first rock in their way and deal +10%. |
| `a-snare-leap` | **Major, skill** | `a-weakness-sight` | Snare Leap | kept | Swift, PP 1, cooldown 3, 1 Momentum. Leave a snare (2 turns) on your tile and leap 2 tiles back. An enemy stepping on it stops, is rooted 1 turn and becomes Vulnerable. *Mastery (20):* cooldown 2. |
| `a-flexible-landing` | Minor, on the way | `a-snare-leap` | Flexible Landing | kept | Leap 2 or 3 tiles. |
| `a-overwatch` | **Major, skill** | `a-flexible-landing` | Overwatch | changed | Cooldown 3. Until your next turn, you shoot the first 2 enemies that move or attack within your range, for 110% Sharp each, before they act. |
| `a-precise-watch` | Minor, on the way | `a-overwatch` | Precise Watch | kept | 140%. |
| `a-watchful` | Minor, twig | `a-precise-watch` | Watchful | kept | +1 Momentum on an Overwatch shot, once per turn. |
| `a-weak-point-watch` | **Notable**, twig end | `a-watchful` | Weak-Point Watch | kept | Overwatch hits make the target Vulnerable for 1 turn. |
| `a-stopping-shot` | Minor, on the way | `a-precise-watch` | Stopping Shot | kept | An Overwatch hit roots its target 1 turn. |
| `a-ambush-sights` | **Major** | `a-stopping-shot` | Ambush Sights | kept | Ending a turn without a Step puts you in ambush: Block 8 when your action ends, and Overwatch deals +35% this enemy turn. *Mastery (20):* ambush Overwatch hits Chill their target next turn. |
| `a-concealment` | Minor, on the way | `a-ambush-sights` | Concealment | kept | +6 ambush Block. |
| `a-camouflage` | Minor, twig | `a-concealment` | Camouflage | kept | -35% damage from ranged hits while in ambush. |
| `a-opening-shot` | **Notable**, twig end | `a-camouflage` | Opening Shot | kept | Your first shot after a turn in ambush makes its target Vulnerable just before it hits. |
| `a-blind-spot` | Minor, on the way | `a-concealment` | Blind Spot | kept | +45% Crit Damage on ambush Overwatch. |
| `a-fixed-position` | Oath | `a-blind-spot` | Fixed Position | kept | Ranged attacks reach 1 less. *Mastery (20 Overwatch kills):* the penalty goes. |
| `a-shadow-ambush` | **★ Capstone** | `a-fixed-position` | Shadow Ambush | changed | Overwatch shoots a third time, and a shot at a Rooted or Vulnerable enemy is always a headshot. |
| `a-emergency-dodge` | Minor, on the way | `a-snare-leap` | Emergency Dodge | kept | Snare Leap gives Block 7 when your action ends. |
| `a-double-snare` | Minor, twig | `a-emergency-dodge` | Double Snare | kept | Also a second snare on the first empty adjacent tile, clockwise. |
| `a-leaping-shot` | **Notable**, twig end | `a-double-snare` | Leaping Shot | kept | After the leap, an automatic 50% Sharp shot at the nearest enemy. |
| `a-net-snare` | **Major** | `a-emergency-dodge` | Net Snare | kept | A snare going off also roots every enemy next to it for 1 turn and gives each 1 impaled. *Mastery (20):* rooting 2+ at once gives 1 Momentum (once per turn). |
| `a-tough-net` | Minor, on the way | `a-net-snare` | Tough Net | kept | Root lasts 2 turns, 1 on bosses. |
| `a-prey-spotted` | Minor, twig | `a-tough-net` | Prey Spotted | kept | Attacks on rooted enemies ignore Defense. |
| `a-reuse-snare` | **Notable**, twig end | `a-prey-spotted` | Reuse Snare | kept | A snare rooting an enemy lowers Snare Leap's cooldown by 1, once per turn. |
| `a-driving-snare` | **Major** | `a-tough-net` | Driving Snare | kept | When you place a snare you pick a direction (shown as an arrow). An enemy setting it off is pushed 2 tiles that way instead of being rooted (Net Snare's neighbours are still rooted). A pushed enemy landing on another snare sets it off too. *Mastery (30 pushes):* push 3. |
| `a-funnel` | Minor, on the way | `a-driving-snare` | Funnel | kept | Enemies pushed by snares are Chilled next turn. |
| `a-rusty-teeth` | Minor, twig | `a-funnel` | Rusty Teeth | kept | Snare pushes deal 60% Internal and lower Defense by 3 for the fight. |
| `a-spare-snares` | **Notable**, twig end | `a-rusty-teeth` | Spare Snares | kept | Snare Leap places 2 snares, the second on the first empty adjacent tile clockwise. |
| `a-chain-snares` | Minor, on the way | `a-funnel` | Chain Snares | kept | A snare set off by a pushed enemy pushes it 1 further. |
| `a-bait` | **Major, skill** | `a-chain-snares` | Bait | new | Swift, cooldown 4. Put bait on a free tile within 4. On their next move, enemies within 3 tiles of it go toward it. |
| `a-fresh-bait` | Minor, on the way | `a-bait` | Fresh Bait | new | Enemies next to the bait take 15% more damage. |
| `a-kill-zone` | **★ Capstone** | `a-fresh-bait` | Kill Zone | changed | Every tile next to your snares is your kill zone: enemies there are Vulnerable and take 50% more from you. Hitting one there gives 1 Momentum, once per enemy per turn. |
| `a-entangle` | Minor, on the way | `a-net-snare` | Entangle | kept | Netted enemies deal -25% next attack. |
| `a-wind-step` | **Major** | `a-entangle` | Wind Step | kept | On a turn you use Snare Leap, your next shot deals +35%, and +25% more from behind. *Mastery (25):* your first Step right after Snare Leap is Swift. |
| `a-circling-shot` | Minor, on the way | `a-wind-step` | Circling Shot | kept | Ranged back attacks add 1 more impaled. |
| `a-gale-steps` | Minor, twig | `a-circling-shot` | Gale Steps | kept | Moving 2+ tiles this turn gives Block 7 when your action ends. |
| `a-pursuit-shot` | **Notable**, twig end | `a-gale-steps` | Pursuit Shot | kept | A ranged skill right after a Step costs 1 less Momentum, min 0, once per turn. |
| `a-winds-blessing` | Minor, on the way | `a-circling-shot` | Wind's Blessing | kept | Snare Leap gives 1 shield, twice per fight. |
| `a-parting-shot` | **Major, skill** | `a-winds-blessing` | Parting Shot | new | Swift, cooldown 2. 80% Sharp to an enemy in range, and you jump back 1 tile. |
| `a-light-landing` | Minor, on the way | `a-parting-shot` | Light Landing | new | 6 Block after a Parting Shot. |
| `a-light-armour` | Oath | `a-light-landing` | Light Armour | kept | Take +20% damage from melee hits. *Mastery (30 turns without being hit):* +10%. |
| `a-elusive-hunter` | **★ Capstone** | `a-light-armour` | Elusive Hunter | kept | A crit or headshot gives 1 Momentum (once per enemy per turn); your first Step each turn is Swift; after a Step this turn, your shots get +12% Crit Damage per tile of distance to the target. *Mastery (25):* your first two Steps each turn are Swift. |
