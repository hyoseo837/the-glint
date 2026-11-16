# Open questions & next topics

Collected from the design docs. When one is answered, update the relevant design doc, record it in `decisions.md`, and remove it here.

## Next topics

- Combat slice: hex arena, tick clock and player movement are built. Next: hits and interrupts, one enemy AI.

## Open questions

- Combat: how much posture information to reveal by default, and how much to unlock through meta progression (e.g. a scouting branch)?
- Combat: add facing direction (back attacks, turning)?
- Combat: how are actions that land on the same tick resolved (order, simultaneous hits)? Placeholder: unit order.
- Combat: movement timing and range: one tile per step, or multi-tile moves? What do movement stats change?
- Run: how many augments per run?
- Run: is equipment run-only or kept on the account?
- Progression: what do extra points do once a character is capped?
- Progression: how are bad builds recovered (paid node removal, undo window)?
