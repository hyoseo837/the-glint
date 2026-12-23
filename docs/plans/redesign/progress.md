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
