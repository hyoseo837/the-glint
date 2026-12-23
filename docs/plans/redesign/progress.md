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
