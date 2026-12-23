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
