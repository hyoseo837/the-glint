# History

Past playtest results and bot numbers, kept for reference. Read only when a task needs them; the current state is in `open-questions.md`, what was decided in `decisions.md`.

## What playtests showed

Keep these in mind when designing.

- Builds that play differently are exactly the wanted style. Area damage and Wind felt great; walking freely felt more strategic than moving only by attacking and dashing (D-080).
- Seeing who does what matters: enemies act one at a time, chains go off link by link, and a tap skips (D-081).
- With results only on request, working out the damage yourself is fun and it's clear why you died (D-094). Difficulty comes from depths later, not from stronger enemies now.
- Sturdier enemies (D-114): the harder runs feel right and fights don't drag.
- The Bow nodes (Long Shot, Free Aim, Piercing) stay placeholders; the Archer direction gets designed properly later.
- Bots (`run-sim` skill, e.g. `node .claude/skills/run-sim/brawl.ts run 60 none,trunk,trunk+a-power+bow casual,trader`; trees are node ids), 2026-12-09, after sturdier enemies, arrows on kegs and the new Bow (D-112 to D-114), casual / careful, win rate and the usual room reached of 10: Step and Punch only 0% / 0%, room 2 / 4; free nodes and Kick 0% / 7%, room 3 / 6; the whole trunk 0% / 18%, room 3 / 7; trunk + Dash 18% / 98%; trunk + Brace 0% / 53%; trunk + Unleash 40% / 85%; trunk + Dash chain 23% / 100%; trunk + Bow 10% / 70%; + Long Shot 20% / 68%; + Long Shot + Free Aim 43% / 80%; trunk + Bow + Piercing 12% / 78%; all four Bow nodes 53% / 85%; trunk + Arcane Bolt 20% / 82%, + Max Mana 32% / 87% (Mana, D-116). With augments (D-117): the whole trunk 0% / 17%, + Dash 10% / 98%, + Bow 7% / 87%, + Arcane Bolt 22% / 88%: about the same, Bow a little stronger (the bots pick augments at random). With the Shieldbearer and Snarer fights (D-118): the whole trunk 0% / 23%, + Dash 15% / 97%, + Bow 13% / 78%, + Arcane Bolt 23% / 90%: no real change. With all six new enemies and three new elites (D-122): Step and Punch only 0% / 3%; the whole trunk 0% / 33%; + Dash 13% / 93%; + Bow 22% / 85%; + Arcane Bolt 35% / 97%; the Dash chain 32% / 97%. About as before; Arcane Bolt is the strongest placeholder. Runs take more turns (80-110 for the careful bot). Much harder than before the HP change (the whole trunk was 5% / 72%); a new character usually ends in room 2-4. Playtest: the difficulty feels right and fights don't drag; kept, no easing for early floors.
- Punch (20, or 30 on a crit) stays as it is (the user's call). Enemies are sturdy enough that small nodes never make one-hit kills (D-114): a goblin takes 3 Punches, 2 with crits; table in `design/combat.md` → Enemies.
- Depths, after the rule rework (D-154), bots: a careful player's strong Dash tree wins 33% at depth 10 (93% at depth 1); casual bots die by room 3 from depth 5.
