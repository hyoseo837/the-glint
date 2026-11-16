# Combat

## Core

- Turn-based, on a small **hex-grid arena**. Hex gives uniform distances, so ring-shaped areas are fair.
- One player = one character.
- Every action is **windup → active → recovery**, counted in ticks on one shared clock.
- Actions trade off: cancelable = weaker, uncancelable = stronger. Actions also differ in interruptibility and in being tile-locked or tracking.

## Clock and arena (built)

- The arena is a hexagon-shaped board with sides of 4, 4 and 6 tiles (51 tiles), the long sides stretching it diagonally (bottom-left to top-right). Arena shape is data: any side lengths work.
- **Obstacles:** some rooms will have obstacles on the board (not built yet). Enemy movement will then need real pathfinding.
- **Starting positions:** the player starts at the bottom-left end of the board and enemies at the top-right, for a Pokémon-battle framing.
- An action starts in the current tick. Its phase lengths are whole ticks: windup and recovery may be 0 (skipped), active is at least 1.
- Ending a tick first **resolves** units one at a time in resolution order (below): an action's effect happens on its first active tick. Then every action advances one tick. Idle units just wait.
- Example: windup 2, active 1, recovery 1, started at tick 0 → windup on ticks 0–1, active on tick 2, recovery on tick 3, idle again at tick 4.

## Movement (built)

- Moving is an action like any other: one **step** to an adjacent, free board tile.
- The unit changes tile when the step's first active tick resolves. If the tile is taken by then, the unit stays put (the time is still spent).
- Two units stepping into the same tile on the same tick: the one that resolves first gets it (see Resolution order).
- Placeholder step timing: windup 0, active 1, recovery 0 (one tick per tile).
- **Player input:** while the player is idle, the clock waits. The player taps a highlighted tile to step, or waits one tick. Keyboard: ←/→ step left/right; hold ↑ or ↓ first and press ←/→ for the diagonals (↑+← = up-left, ↓+→ = down-right, etc.). ↑/↓ alone do nothing. Space waits. Skills: press A (slash), S (bash) or D (rend), or tap the button, then pick a direction with an orange tile or the arrows; Esc cancels. Hovering a direction tile glows every tile the skill would hit that way. While the player is committed to an action, ticks advance on their own (0.3 s apart).
- **Playback:** each tick is shown one action at a time, in resolution order (player first, then enemies by speed): the acting unit is ringed and hit tiles flash. Damage / interrupted / KO / blocked / miss pop up as bold outlined text that lives on its own clock (not the tick's): it rises, holds, and fades out over 1 s. Input waits until playback ends. Placeholder visuals; sprite animations will play here.

## Resolution order

- Within a tick, units resolve **one at a time**: the **player always first**, then enemies in **speed** order (higher first).
- Same-tick conflicts (two steps into one tile, two hits on the same tick) are settled by this order. An enemy interrupted by the player's hit on that tick never gets to act.
- Speed is a unit stat.

## Facing

- Every unit faces one of the six hex directions: the **direction of its last action** (a step faces where it stepped; an attack faces where it struck).
- **Front** = the facing direction plus the one on each side (3 of 6 directions, 180°). The other half is the back.
- Skills can depend on facing (front-only arcs, back-attack bonuses, turning). Target tiles are defined relative to facing.

## Hits (built)

- Units have **HP**. A unit at 0 HP is removed; the battle is won when no enemies are left and lost when the player falls.
- A hit's **pattern** is a list of tiles relative to the attacker facing right, rotated to the action's direction.
- Hits are **tile-locked**: the tiles are fixed when the action starts, so stepping out during the windup dodges.
- A hit lands once, on its first active tick, and only hurts the opposing team.
- A unit killed or interrupted earlier in the tick doesn't act that tick.
- Hits can also apply **statuses** and **knockback**; see `keywords.md`. At tick end, after all actions, statuses tick (bleed damage, durations count down).

## Playtest fights (built)

- Three encounters as data (`src/content/encounters.ts`): **Lone goblin**, **Goblin and archer**, **Brute** (unflinching, 4-tick windup, hits all three front tiles for 5: dodge it or bash it).
- R restarts the current fight, N goes to the next; both also as buttons.

## Enemy AI (built)

- Each unit has a list of **skills** in its content data; walking is just a skill with a move effect.
- An idle enemy picks, in order: (1) the first skill that would hit the nearest foe from where it stands, turning to face it (current facing tried first); (2) otherwise a step that gets closer; (3) otherwise it waits.
- No randomness, so behavior can be read and learned. Enemies decide at the start of a tick, before the player, so the player always sees enemy windups before choosing.
- Placeholder: enemies walk at half the player's pace (2 ticks per tile). Approach is greedy (no pathfinding around blockers); replace with pathfinding when obstacles arrive.

## Interrupts and keywords

- A hit during windup interrupts the action, modified by keywords (unflinching, chip, breaker, and more planned). See `keywords.md`.

## Reading enemies

- Enemy intent is not shown directly. The player reads **postures**.
- Postures must be readable **visually, at a glance**. Text labels alone are too hard to read (lesson from the dropped v0.1 prototype).
- Interrupts, counters and openings should be clearly felt.
- *(idea)* A signature "glint" flash right before an action fires, tying the title to the core mechanic. A feint would show a false glint.
- **Feints** look identical to real attacks but punish interrupts. They must stay readable through clues, never a pure coin flip.

## Length and pacing

- Fights must be **short**: roughly 2–4 minutes for a normal fight.
- Levers: small arenas, few enemies (1–3 in normal fights), small HP/damage numbers, fast skipping of ticks the player is committed to.

## Stats

- Time-related stats are the game's signature knobs: windup speed, recovery, interrupt resistance, movement. They matter more than plain HP/attack.

## Open questions

- How much posture information to reveal by default, and how much to unlock through meta progression (e.g. a scouting branch)?
- What do back attacks do (bonus damage, guaranteed interrupt, ...)?
