# Combat

## Core

- Turn-based, on a small **hex-grid arena**. Hex gives uniform distances, so ring-shaped areas are fair.
- One player = one character.
- Every action is **windup → active → recovery**, counted in ticks on one shared clock.
- Actions trade off: cancelable = weaker, uncancelable = stronger. Actions also differ in interruptibility and in being tile-locked or tracking.

## Clock and arena (built)

- The arena is a hexagon-shaped board with sides of 4, 4 and 6 tiles (51 tiles), the long sides stretching it diagonally (bottom-left to top-right). Arena shape is data: any side lengths work.
- **Starting positions:** the player starts at the bottom-left end of the board and enemies at the top-right, for a Pokémon-battle framing.
- An action starts in the current tick. Its phase lengths are whole ticks: windup and recovery may be 0 (skipped), active is at least 1.
- Ending a tick advances every unit at once. Idle units just wait.
- Example: windup 2, active 1, recovery 1, started at tick 0 → windup on ticks 0–1, active on tick 2, recovery on tick 3, idle again at tick 4.

## Movement (built)

- Moving is an action like any other: one **step** to an adjacent, free board tile.
- The unit changes tile when the step's active phase starts. If the tile is taken by then, the unit stays put (the time is still spent).
- Two units stepping into the same tile on the same tick: the first in unit order gets it (placeholder rule).
- Placeholder step timing: windup 0, active 1, recovery 0 (one tick per tile).
- **Player input:** while the player is idle, the clock waits. The player taps a highlighted tile to step, or waits one tick. Keyboard: ←/→ step left/right; hold ↑ or ↓ first and press ←/→ for the diagonals (↑+← = up-left, ↓+→ = down-right, etc.). ↑/↓ alone do nothing. Space waits. While the player is committed to an action, ticks advance on their own.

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
- Whether to add facing direction (back attacks, turning).
