# Combat

How the combat built so far works. Its goals are in `overview.md` (Combat's job, Fast but never urgent); it predates them and is being reworked, starting with a prototype.

## Core

- Turn-based, on a small **hex-grid arena**. Hex gives uniform distances, so ring-shaped areas are fair.
- One player = one character.
- Every action is **windup → active → recovery**, counted in ticks on one shared clock.
- **The clock waits while the player is idle.** The game stays turn-based: no real-time or auto-ticking clock, so it can be put down at any moment.
- Actions trade off: cancelable = weaker, uncancelable = stronger. Actions also differ in interruptibility and in being tile-locked or tracking.

## Clock and arena (built)

- The arena is a hexagon-shaped board with sides of 6, 4 and 6 tiles (69 tiles): two short sides of 4 cap the bottom-left and top-right ends, so it stretches diagonally (bottom-left to top-right). Arena shape is data: any side lengths work.
- **Obstacles (built):** some rooms place obstacles on tiles. Each kind is data with two flags: blocks movement, blocks projectiles.
  - **Rock:** blocks both. Cover from arrows. **Pond:** blocks movement only; arrows fly over it.
  - Hits marked **projectile** (e.g. the archer's shot) skip any tile whose straight line from the attacker crosses a projectile-blocking obstacle. Other hits (melee, lobbed like the mortar) ignore obstacles.
  - Nothing can stand on, step onto or be knocked onto a movement-blocking obstacle.
- **Starting positions:** the player starts at the bottom-left end of the board and enemies at the top-right, for a Pokémon-battle framing.
- An action starts in the current tick. Its phase lengths are whole ticks: windup and recovery may be 0 (skipped), active is at least 1.
- Ending a tick first **resolves** units one at a time in resolution order (below): an action's effect happens on its first active tick. Then every action advances one tick. Idle units just wait.
- Example: windup 2, active 1, recovery 1, started at tick 0 → windup on ticks 0–1, active on tick 2, recovery on tick 3, idle again at tick 4.

## Movement (built)

- Moving is an action like any other: one **step** to an adjacent, free board tile.
- The unit changes tile when the step's first active tick resolves. If the tile is taken by then, the unit stays put (the time is still spent).
- Two units stepping into the same tile on the same tick: the one that resolves first gets it (see Resolution order).
- Placeholder step timing: windup 0, active 1, recovery 0 (one tick per tile).
- No Move stat: a move action is always one tile. Extra mobility comes from Swift steps and dash/leap skills (`stats.md`).
- Controls, playback and on-screen feedback: see `battle-ui.md`.

## Resolution order

- Within a tick, units resolve **one at a time**: the **player always first**, then enemies in **speed** order (higher first).
- Same-tick conflicts (two steps into one tile, two hits on the same tick) are settled by this order. An enemy interrupted by the player's hit on that tick never gets to act.
- Speed is a fixed unit property used only for this order. There is no Speed stat.

## Facing

- Every unit faces one of the six hex directions: the **direction of its last action** (a step faces where it stepped; an attack faces where it struck).
- **Front** = the facing direction plus the one on each side (3 of 6 directions, 180°). The other half is the back.
- Skills can depend on facing (front-only arcs, back-attack bonuses, turning). Target tiles are defined relative to facing.

## Hits (built)

- Units have **HP**. A unit at 0 HP is removed; the battle is won when no enemies are left and lost when the player falls.
- A hit's **pattern** is a list of tiles relative to the attacker facing right, rotated to the action's direction.
- Hits are **tile-locked**: the tiles are fixed when the action starts, so stepping out during the windup dodges. Only knocking the attacker back moves them (`keywords.md`).
- A hit lands once, on its first active tick, and only hurts the opposing team.
- A unit killed or interrupted earlier in the tick doesn't act that tick.
- Damage, Defense, crits and cooldowns: `stats.md`.
- Hits can also apply **statuses** and **knockback**; see `keywords.md`. At tick end, after all actions, statuses tick (bleed damage, durations count down).

## Enemy AI (built)

- Each unit has a list of **skills** in its content data; walking is just a skill with a move effect.
- An idle enemy picks, in order: (1) the first skill that would hit the nearest foe from where it stands, turning to face it (current facing tried first); (2) otherwise a step along the shortest walking path around obstacles; (3) otherwise it waits (e.g. an ally is ahead of it in a corridor).
- No randomness, so behavior can be read and learned. Enemies decide at the start of a tick, before the player, so the player always sees enemy windups before choosing.
- Placeholder: enemies walk at half the player's pace (2 ticks per tile). Pathfinding ignores other units, so enemies queue behind each other instead of taking long detours.

## Interrupts and keywords

- A hit during windup interrupts the action, modified by keywords (unflinching, chip, breaker, and more planned). See `keywords.md`.

## Reading enemies

- One option we tried, not a pillar (`overview.md`). In this version, enemy intent is not shown directly: the player reads **postures**.
- Postures must be readable **visually, at a glance**. Text labels alone are too hard to read (lesson from the dropped v0.1 prototype).
- Interrupts, counters and openings should be clearly felt.
- **The glint:** a bright star on the weapon during the tick its hit lands: too late to interrupt, but a step still dodges. It stays lit while the player thinks, so it's never a reflex test.
- **Built so far: the goblin only**, with placeholder shapes. Its club goes back over the shoulder (first windup tick: a slash still lands in time to interrupt), then overhead (too late for a slash: get out), then glints, slams the front tile, and lies on the ground while the goblin recovers (the opening). Interrupted, it staggers.
- **Help switch:** threat tiles and enemy action text will be off by default, with a switch to bring them back as a learning aid. Built, but still on by default until every enemy has a posture; with it off, enemies without one keep their tiles and text.
- Where a pose can't show distance (the mortar), a shadow marks the middle tile of the blast. Not built yet.
- *(idea)* A feint shows a false glint.
- **Feints** look identical to real attacks but punish interrupts. They must stay readable through clues, never a pure coin flip.

## Length and pacing

- Fights must be **short**: roughly 2–4 minutes for a normal fight.
- Levers: small arenas, few enemies (1–3 in normal fights), fast skipping of ticks the player is committed to.

## Stats

- All unit stats (Max HP, Power, Defense, Haste, ...), damage, crits, cooldowns, Swift actions and the effect system: `stats.md`.

## Open questions

- How much extra posture information to unlock through meta progression (e.g. a scouting branch)?
