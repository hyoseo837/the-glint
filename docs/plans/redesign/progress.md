# Progress on the ground (unattended, `prove/ground`)

## Step 1: the ground (done)

**Play it:** `?dev` → Menu → Test tools → The ground.

**Done:** the 179-tile board with 4-6 rocks; walk or act; Shove, Break Shot, Follow Through (the grown hero's pushes 4, any way), Billiards II; Club, Sling and Pot-lid with their rhythm; three fights; hover previews with paths, damage and HP lost; strength 0.7-2.5; bots.

**Calls made**
- The ground is its own rules and screen (`src/*/ground/`); the normal game and its saves are untouched.
- All enemies strike first, then each walks and shows. So what was shown is exactly what happens.
- A push hits the edge like a mirror (angle in, angle out); off a rock it goes straight back.
- A bounce costs 1 tile of the distance (so Smooth Cloth means something). At most 8 bounces.
- A flyer stops before the hero, with no crash.
- An enemy killed by a crash does not fly on.
- The pot lid stops damage from the front, not the push itself: you can still push him into things.
- A thrown stone lands even if its thrower dies first.
- A sling out of range only walks and keeps its beat. At the start only a sling in range shows anything.

**Unclear:** nothing blocking.

## Step 2: Push, whole (done)

**Play it:** The ground → Build your own → Push; the bough only, or one of the four builds, at three stages, with the forks.

**Done:** every Push node except Steamroll (needs knives: with Throw). Drawing your own walk for Weight and Trample kits. Tests and bots over every build, stage and fork.

**Calls made**
- A build holds everything before it: Siege II keeps the Block of I. A later skill stage replaces the earlier one.
- Further, Run-up, Iron Shoulder and Follow the Dust also work on the grown Ram (Break Shot).
- Stages: "stage 2" ends at the stage 2 skill. A first-half build (Billiards, Avalanche) goes through Break Shot; a second-half one also takes Iron Shoulder and Edge Work.
- Run-up and Long Legs need a straight walk of 2+. Planted counts from turn 2.
- Trample shoves to the side that crashes soonest, else left (two steps round). Walking through is hit once per enemy per walk.
- Wheel lets every straight-line bonus survive one turn (Long Legs, Run-up). Straight Line adds 3 more per enemy hit in a row.
- Follow Through before Cue Ball pushes straight away from where you rushed from.
- A ball moves as one block: anything that stops one stops all. It picks up whoever is in its way. Everyone in it can be pushed by Landslide from anywhere.
- Avalanche II turns straight back, keeping the distance left; III goes to the next wall each time it has picked someone up.
- A shock's "sides": the epicentre and every touching enemy reached no later. Earthquake II caps at three times.
- Pull Together moves each one a step toward the middle of the group.

**Unclear**
- Wheel says "the bonus": read as the straight-line bonus, since the other fork choice (Straight Line) can't be had with it.

## Step 3: Throw, whole (done; Push's Steamroll still waits for step 4)

**Play it:** Build your own → Throw.

**Calls made**
- A throw needs a clear line (no rock or enemy between). Curve allows one corner.
- One enemy holds at most 3 knives until Pincushion.
- A knife comes out of an enemy when it dies, or when you hit it with the basic attack (one a hit).
- A knife the pot lid stops falls next to it.
- Knife Fan may also be aimed at bare floor (one knife), so Blink has somewhere to go.
- Behind You: after blinking to a knife in an enemy, your attacks on it count as from behind for that turn.
- Cut the Thread cuts when you blink or walk away.
- Shadow Needle III picks the nearest knife with a safe tile next to it, by itself.
- Rip takes floor knives back too. Stings III drags each stuck enemy toward you.
- Coins: toss one a turn (two with Spare Change). They stay on the floor until hit. Tip gives back the gold in unhit coins, not the coin. Each fight starts with 100 gold.
- All In's "everyone within 2" gets the same doubled shot, and may keep a knife.
- Moon Blade goes 4 tiles (6 with Wide Orbit) through enemies, stopped by rocks. Low Orbit: the ring 2 tiles away. It comes back at the end of your next turn; caught if you stand where you threw it. Catch does that early, as a free action.
- Juggler: caught from within 2 tiles. Widening stops at 2 extra tiles.
- The path of the blade is drawn only with Moonlight.

**Unclear**
- Behind You seems to add nothing as written (Blink can already land behind).
- "Two coins" with All In's "three coins or more" only works if coins stay on the floor over turns.
- Good Arm does nothing for knives, and little for the moon (ready again is already after one turn).
- "No longer have a limit" (Pincushion) names a limit the files never give.

## Step 4: mixing (done)

**Play it:** Build your own → a second bough and its stage.

**Done:** Push and Throw each take the other at stage 1-3; Loose Blades; Steamroll.

**Calls made**
- The knot is yours once both skills are at stage 2 (a build counts as stage 3). No button: it just works.
- Loose Blades moves one knife from each crasher that has one to the nearest other enemy; the jump deals no damage.
- Steamroll: a floor knife rolled over hits everyone in the ball for 8 and stays in the one that found it.
- With three skills (bough, second, build) there is no fourth slot to fill.

## Step 5: act 1 enemies (done)

**Play it:** pick any fight by its floor, elite or boss. The 12 fights of the table, one per elite and boss, and step 1's third fight.

**Calls made**
- Wisp: shows its burst once next to you; bursting is how it attacks. Anyone's kill makes it burst at once.
- Drummer: stays near its friends. "Everyone within 4" is attackers within 4 when the blow lands, stones included.
- Taffy: stays 3 turns; a walk ends on entering it, and from it you move 1. The tray swings the 3 front tiles that have taffy.
- Pickpocket: the 4 turns start when he steals. Each fight starts with 100 gold.
- Champion: grabs the 6 tiles round him; the thrown hero stops at the first thing in the way; Clubs next to the landing tile swing at once. His slam is shown a turn ahead like any attack.
- Hat Brothers: hidden from the start. You may swing, shove or throw at bare tiles; hovering never tells what's unseen. They take turns.
- Market Band: they walk to four sides of you and swing the 3 tiles in front.
- Bulgasari: walking over iron removes it; Shove and the Rams also send it sliding. At half HP it spits half of what it ate three tiles out.
- King: the bet is taken with a button (free). Win: he takes 30 (45 below half). Lose: he heals as much. "Stand still" and "hit before two" last two turns. "Closer than three" is judged at the end of your next turn. Sweep is the front half, two tiles deep; the club flies 6 and he fetches it.
- Dokgakgwi: "22 there" is the landing tile and the 6 around; rings run at 2, 3 and 4 tiles, starting the turn after it lands.
- Daze on a boss costs its next breath.

**Unclear**
- "Win and he takes 30 ... Lose and he takes a sip and heals 30": read as damage to him when you win, which makes a taken bet fair both ways.
- "Raises his leg a full turn before" and "stomp, shown a turn before": every attack is already shown a turn before, so nothing extra.

## Step 6: the short act (done)

**Play it:** choose a character, then "Short act: six fights". HP and gold carry over; 30% back before the elite and the boss.

## What the bots saw (rough: one seed per cell, a bot that looks one turn ahead; nothing was tuned)
- **Too safe for careful play:** most fights end at 100/100 HP. The bot walks out of what is shown, then hits in the breath. Nothing punishes taking your time. Worst: Siege Juggernaut, Shadow Needle, Gilded Trickster and Earthquake at most stages; the Hat Brothers and the Dokkaebi King hardly ever landed a blow.
- **Hard or slow for the bot:** a bough at stage 1 (Shove alone, one knife) against five Clubs, the walls and the bosses; Dokgakgwi and Bulgasari are often unfinished in 40 turns. Some of that is the bot.
- Random bots die often; no crash, no endless turn, previews always came true.

**Known gaps**
- An unseen Hat Brother still leaves a hole in the blue walk tiles.
- No trunk nodes, augments, items or potions, as asked.

## After step 6: a last pass
- Fixed: Stampede walks took seconds to work out in a crowd (now instant); the gold toggle blanked other skills' targets.

**Rules that needed more than the text says** (the text is shown as written)
- Cue Ball, Twin Knives and the other later stages only make sense with the stage before; "Nodes" lists them all, the two step-1 heroes don't have the earlier ones.
- Not in any text: a bounce costs 1 tile; how far Moon Blade flies; 3 knives fit in one enemy; how a knife comes back out of an enemy.

**Next:** the director's verdict on whether walk or act, the finer board and the rhythms beat today's fights. Before more builds: something that makes waiting cost.

## Second prove round: Tempo Fast / Slow

**Question:** does another build feel as good at the released Rogue's tempo? Tested with Push.

**Play it:** The ground → Tempo: Fast (the default) → New hero or Grown hero → one of five fights. Slow is unchanged.

**Calls made**
- A "hit" is damage from your own attack (basic, Ram, Break Shot). Follow Through does none, so only its crashes pay.
- A crash into an enemy pays 2 (both crashed). Each enemy counts once per action as hit and once as crashed, as v0.3.0 counted per attack.
- A rush needs a clear line: an enemy behind a rock or another enemy can't be aimed at.
- The hit lands first, then the push. A Pot-lid's shield stops the 6 damage but not the push.
- "An action that kills doesn't end your turn" is the Grown hero's only; a kill by any action counts, the basic attack included.
- Grown hero has Follow Through (push 3), so no Cue Ball and no choosing its direction in Fast.
- Ten Clubs keeps 18 HP and normal damage whatever the enemy strength is set to.

**Answered:** the Dokkaebi King's "he takes 30" is damage to him when you win the bet.

**Careful bot** (plans each whole turn; 12 boards per cell, 40 turns at most; turns = median of won fights; "hurting" = share of turns in which you damaged an enemy)

| Hero | Fight | Turns F / S | Hurting F / S | HP lost F / S | Won F / S |
|---|---|---|---|---|---|
| New | Three Clubs | 11 / 14 | 69% / 42% | 13 / 8 | 12 / 12 |
| New | Clubs and Sling | 13 / 17 | 53% / 37% | 49 / 15 | 12 / 12 |
| New | Pot-lids and Slings | 19 / 39 | 53% / 14% | 100 / 54 | 4 / 2 |
| New | Five Clubs, Wisp | 14 / 23 | 74% / 44% | 37 / 25 | 12 / 12 |
| New | Ten Clubs | 22 / - | 82% / 53% | 113 / 100 | 2 / 0 |
| Grown | Three Clubs | 5 / 11 | 76% / 66% | 6 / 2 | 12 / 12 |
| Grown | Clubs and Sling | 6 / 16 | 72% / 44% | 21 / 5 | 12 / 12 |
| Grown | Pot-lids and Slings | 8 / 17 | 69% / 31% | 43 / 20 | 12 / 8 |
| Grown | Five Clubs, Wisp | 5 / 14 | 74% / 63% | 6 / 15 | 12 / 12 |
| Grown | Ten Clubs | 4 / 11 | 73% / 74% | 1 / 48 | 12 / 11 |

Ten Clubs, Grown hero: longest chain 10 actions in one turn, most kills in one turn 9 (Slow: 2 and 3). New hero: 1 and 2.
(HP lost can pass 100 because kills heal.)

**What happens, not tuned:** the Grown hero can empty Ten Clubs in a few turns and loses almost nothing doing it: kills keep the turn, and crashes pay back more Momentum than Break Shot costs.
