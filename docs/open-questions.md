# Open questions & next topics

Collected from the design docs. When one is answered, update the relevant design doc, record it in `decisions.md`, and remove it here.

## Next topics

- Combat slice: arena, clock, movement, hits, interrupts, facing, statuses and a basic enemy AI are built. Next: obstacles and pathfinding, then showing threats (postures, glint).

## Open questions

- Combat: how much posture information to reveal by default, and how much to unlock through meta progression (e.g. a scouting branch)?
- Combat: what do back attacks do (bonus damage, guaranteed interrupt, ...)?
- Combat: should some hits track their target instead of being tile-locked? Should long active phases hit every tick?
- Combat: friendly fire (e.g. a keyword for hits that hurt everyone)?
- Combat: what do obstacles do: block movement only, or also block hits and projectiles? Can they be destroyed?
- Combat: should bleed stacks add up, and should weak/vulnerable be flat or percentages?
- Combat: movement timing and range: one tile per step, or multi-tile moves? What do movement stats change?
- Run: how many augments per run?
- Run: is equipment run-only or kept on the account?
- Progression: what do extra points do once a character is capped?
- Progression: how are bad builds recovered (paid node removal, undo window)?
