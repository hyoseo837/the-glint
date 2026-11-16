# Combat

## Core

- Turn-based, on a small **hex-grid arena**. Hex gives uniform distances, so ring-shaped areas are fair.
- One player = one character.
- Every action is **windup → active → recovery**, counted in ticks on one shared clock.
- Actions trade off: cancelable = weaker, uncancelable = stronger. Actions also differ in interruptibility and in being tile-locked or tracking.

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
