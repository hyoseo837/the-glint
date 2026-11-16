# Open questions & next topics

Collected from the design docs. When one is answered, update the relevant design doc, record it in `decisions.md`, and remove it here.

## Next topics

**Where things stand (2026-11-16):** a playable combat slice (69-tile hex board with obstacles, shared tick clock, movement, hits with facing-relative patterns, interrupts and keywords, statuses and knockback, deterministic enemy AI with pathfinding, one-by-one playback with popups) inside a one-act run: a generated branching map of fight, elite, heal and boss rooms, HP carrying over. Details: `design/combat.md`, `design/keywords.md`, `design/battle-ui.md`, `design/run.md`.

Suggested order (the user decides):
1. **Run, step 2: growth.** XP from fights, levels, augments every 3 levels (`design/run.md`).
2. **Run, step 3: other rooms.** Upgrade, shop (needs a currency), event.
3. **Run, step 4: mid-run save** between rooms.
4. **Random-play simulation in the repo** (e.g. `npm run sim`): every encounter × idle and random players, reporting wins/losses/ticks.
5. **More combat rules** as needed: back attacks, feints, tracking hits, frozen and other statuses, knockback collision damage, destructible obstacles (see the questions below).
6. Then the meta tree (`design/progression.md`).

Deferred until the theme, art style and sprites exist: **postures and the glint** (distinct windup visuals, a flash before a hit lands, playing without threat tiles). It's a visual problem and would have to be redone with real art.

## Open questions

- Combat: how much posture information to reveal by default, and how much to unlock through meta progression (e.g. a scouting branch)?
- Combat: what do back attacks do (bonus damage, guaranteed interrupt, ...)?
- Combat: should some hits track their target instead of being tile-locked? Should long active phases hit every tick?
- Combat: friendly fire (e.g. a keyword for hits that hurt everyone)?
- Combat: can obstacles be destroyed or created (e.g. an engineer's barricade)? Does knockback into a rock deal collision damage?
- Combat: should bleed stacks add up, and should weak/vulnerable be flat or percentages?
- Combat: movement timing and range: one tile per step, or multi-tile moves? What do movement stats change?
- Run: is HP the right pressure across 10 rooms (hero has 10 HP, heal rooms give 30%)? Other heal sources (after fights, potions)?
- Run: forbid two heal or two elite rooms in a row on a route (Slay the Spire does)?
- Run: keep a way to pick any encounter directly for playtesting (the old N key is gone)?
- Run: how many augments per run?
- Run: is equipment run-only or kept on the account?
- Progression: what do extra points do once a character is capped?
- Progression: how are bad builds recovered (paid node removal, undo window)?
