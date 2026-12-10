# Open questions & next topics

When one is answered, update the relevant design doc, record it in the decision log (`decisions.md` index + `decisions/`), and remove it here. Past playtest results and bot numbers: `history.md`.

## Next topics

**Where things stand (2026-12-10):**
- **Released:** v0.3.0 on https://glint.hyoseo.dev (`stable` = `main` = tag `v0.3.0`, D-139). **On `feature/depths`:** all ten depths (D-144, D-154, D-160), End Turn (D-158), attack natures (D-159) and Block (D-163, D-166) built and pushed; nothing in progress. Depths and acts are released together as v0.4.0 (D-153).
- **The game:** the Momentum brawl (D-092) inside a one-act run (`design/run.md`), with the meta tree, the loadout, node mastery, equipment and augments as the run's engine (`design/progression.md`, D-138). Results only on request (D-094). Placeholder content throughout.
- **Not built:** acts 2-3, the tree's real content, real augments and items, character slots, real bosses; event rooms are postponed near the end *(idea)*; no upgrade room (D-128).
- **How we work:** milestones in manager mode, the systems phase (check that it works, not how it feels): `workflow.md` (D-165, D-167, D-168).
- **Direction:** the pillars in `design/overview.md`; references Hades, Slay the Spire, Path of Exile (D-095); desktop browser with a mouse, touch kept working (D-094); folklore bosses (D-065); art postponed (D-066).

**Next milestone: the rest of v0.4.0** (content settled by the user; plan, approve once, build through, one report):
- **Acts 2-3** (approved, D-153; `design/run.md` → Run map → Three acts; implementer notes in `plans/acts.md`): on `feature/acts`, branched from `feature/depths`. Each act holds its own enemies and look as data (D-149).
- **Re-pricing for three-act runs:** re-apply the target pace to node prices (D-126) and check about 2 augments per act (D-138).
- Then the user playtests; depths and acts are released together as v0.4.0.

**After v0.4.0: the Rogue direction** (D-148): the first direction designed properly. It already has the Dash chain and Momentum, and answers the fast-character and back-attack questions (below). Plan first.

**Waiting on content or a playtest** (not scheduled; larger ones planned with the `planner` first):
- **The meta tree's content:** the real content per direction, built from small nodes; final direction names *(idea: folklore names, D-103)*; whether Engineer and Summoner stay one direction; Unleash as a Momentum spender; the old wide kick as a node *(idea)*; teaching each new skill in the first fight; whether first runs feel motivating or punishing; character slots; a spending cap, endless growth or exclusive strong nodes *(ideas, `progression.md` → Changing your mind)*; the fast character and buff skills *(ideas, `progression.md` → Ideas for the directions)*.
- **Mastery** for the other skill nodes (Dash, Brace, Bow, Pierce, Bow aim, Reaper); do the goals fill at a good pace?
- **Augments** (D-138): revisit the list, especially direction augments, once each direction's tree is designed. Once-per-run saves *(idea)*.
- **Equipment** (D-128, D-130): real items, and whether runs got too hard.
- **More enemy kinds** (`add-content` skill lists where an enemy goes). Open: enemy markers are hard to read on an upright phone; when the first real boss comes; a bomber that explodes on death *(idea)*.
- **Loadout** *(idea)*: nodes that add slots.
- Later (the user decides): event rooms; the rest of the stat design (enemy resistances, `design/stats.md`); more statuses and obstacles that can be created.

## Open questions

Feel and balance wait for the real enemies and directions (D-167). Tagged **director, now** (with a recommended answer), **when building X**, or **playtest**.

**Director, now:** none open.

**When building X:**
- Rogue: crits are back attacks, dazed targets and targets winding up (`stats.md`); planned: back attacks become a separate bonus, crits come only from statuses such as Dazed (or a new Vulnerable). The fast character (`progression.md`).
- Directions (natures, D-159): should a reapplied status add up instead of refreshing, e.g. Bleed from Sharp attacks?
- Directions (Engineer): friendly fire (a keyword for hits that hurt everyone); obstacles that can be created (a barricade).
- The tree's content and pace: what extra points do once a character is capped, if there's a cap.
- Real items: are item sizes right (+4 Power is +40% damage at Power 10, against +15 Max HP)?

**Playtest:**
- Block: is depth 9's 5 Block a turn a fair tax on small hits? Does the Brute's "Block 20" badge read clearly? Is Shield wall too sturdy?
- Depths 5-10 after the rule rework (D-154).
- Acts: is HP the right pressure across three acts (100 HP, rests heal 30%, a full heal between acts)?
- Runs got harder when equipment replaced level-up stat bonuses (D-128, D-130): more gold, cheaper items, or more drops?
- The learning aid stays off by default (D-094); keep watching that working out the damage yourself stays fun.
