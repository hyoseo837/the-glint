# Open questions & next topics

Collected from the design docs. When one is answered, update the relevant design doc, record it in `decisions.md`, and remove it here.

## Next topics

**Where things stand (2026-11-15):** a playable combat slice on `main`: 69-tile hex board with obstacles, shared tick clock, movement, hits with facing-relative patterns, interrupts and keywords, statuses and knockback, deterministic enemy AI with pathfinding, one-by-one playback with popups, five playtest fights. Details: `design/combat.md`, `design/keywords.md`, `design/battle-ui.md`. Nothing outside combat is built yet.

Suggested order (the user decides):
1. **Showing threats: postures and the glint.** The core pillar. Today threat tiles are drawn plainly (`battle-ui.md`). Try distinct windup visuals per action and a "glint" on the tick before a hit lands, then test whether players can read enemies without the tiles.
2. **Random-play simulation in the repo** (e.g. `npm run sim`): every encounter × idle and random players, reporting wins/losses/ticks. So far it was a throwaway script.
3. **More combat rules** as needed: back attacks, feints, tracking hits, frozen and other statuses, knockback collision damage, destructible obstacles (see the questions below).
4. **Beyond one fight:** run map and rooms, in-run levels and augments, mid-run save between rooms, then the meta tree (`design/run.md`, `design/progression.md`).

## Open questions

- Combat: how much posture information to reveal by default, and how much to unlock through meta progression (e.g. a scouting branch)?
- Combat: what do back attacks do (bonus damage, guaranteed interrupt, ...)?
- Combat: should some hits track their target instead of being tile-locked? Should long active phases hit every tick?
- Combat: friendly fire (e.g. a keyword for hits that hurt everyone)?
- Combat: can obstacles be destroyed or created (e.g. an engineer's barricade)? Does knockback into a rock deal collision damage?
- Combat: should bleed stacks add up, and should weak/vulnerable be flat or percentages?
- Combat: movement timing and range: one tile per step, or multi-tile moves? What do movement stats change?
- Run: how many augments per run?
- Run: is equipment run-only or kept on the account?
- Progression: what do extra points do once a character is capped?
- Progression: how are bad builds recovered (paid node removal, undo window)?
