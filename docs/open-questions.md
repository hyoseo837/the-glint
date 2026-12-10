# Open questions & next topics

When one is answered, update the relevant design doc, record it in the decision log (`decisions.md` index + `decisions/`), and remove it here. Past playtest results and bot numbers: `history.md`.

## Next topics

**Where things stand (2026-12-10):**
- **Released:** v0.3.0 on https://glint.hyoseo.dev (`stable` = `main` = tag `v0.3.0`, D-139). **On `feature/depths`:** all ten depths (D-144, D-154, D-160), End Turn (D-158), attack natures (D-159) and Block (D-163, D-166) built and pushed; nothing in progress. Depths and acts are released together as v0.4.0 (D-153).
- **The game:** the Momentum brawl (D-092) inside a one-act run (`design/run.md`), with the meta tree, the loadout, node mastery, equipment and augments as the run's engine (`design/progression.md`, D-138). Results only on request (D-094). Placeholder content throughout.
- **Not built:** acts 2-3, the tree's real content, real augments and items, character slots, real bosses; event rooms are postponed near the end *(idea)*; no upgrade room (D-128).
- **How we work:** phases and milestones (`process.md`; now the systems phase), in manager mode (`workflow.md`) (D-165, D-167 to D-169).
- **Direction:** the pillars in `design/overview.md`; references Hades, Slay the Spire, Path of Exile (D-095); desktop browser with a mouse, touch kept working (D-094); folklore bosses (D-065); art postponed (D-066).

**Next milestone: the rest of v0.4.0** (plan, approve once, build through, one report):
- **Acts 2-3**, systems only (D-153, D-169; `design/run.md` → Run map → Three acts; implementer notes in `plans/acts.md`): on `feature/acts`, branched from `feature/depths`. Acts 2-3 reuse act 1's fights.
- Then the user playtests; depths and acts are released together as v0.4.0.

**After v0.4.0: the Rogue direction** (D-148), the content slice (`process.md`). Plan first.

## Later

The parking lot (`process.md`): one line each; the user goes through a phase's list when it starts.

### Systems (this phase, not in the current milestone)
- Character slots.
- Back attacks as their own bonus; crits only from statuses such as Dazed or a new Vulnerable (`stats.md`).
- Statuses and obstacles a direction will need (created obstacles, e.g. a barricade; friendly fire for Engineer).
- Natures (D-159): should a reapplied status add up instead of refreshing, e.g. Bleed from Sharp?
- Enemy resistances, if kept (`design/stats.md`).
- Event rooms, or the user drops them.

### Content
- The Rogue direction first (D-148): Dash chain, Momentum, the fast character, buff skills *(ideas, `progression.md` → Ideas for the directions)*.
- Real content per direction, built from small nodes; direction names *(idea: folklore, D-103)*; Engineer and Summoner as one direction or two.
- Unleash as a Momentum spender; the old wide kick as a node *(idea)*; teaching each new skill in the first fight.
- Mastery for the other skill nodes (Dash, Brace, Bow, Pierce, Bow aim, Reaper).
- Augments revisited per direction (D-138); once-per-run saves *(idea)*.
- Real items (D-128, D-130); loadout slots from nodes *(idea)*.
- More enemy kinds (`add-content` skill); a bomber that explodes on death *(idea)*; real bosses.
- Acts 2-3's own enemies, fights, elites, boss crews and names (D-149, D-153).

### Balance
- Re-price nodes for three-act runs (D-126); check about 2 augments per act (D-138); act 2-3 rewards and scaling.
- Is HP the right pressure across three acts (rests heal 30%, a full heal between acts)?
- Depth 9's 5 Block a turn: a fair tax on small hits? Is Shield wall too sturdy?
- Depths 5-10 after the rule rework (D-154).
- Runs got harder with equipment (D-128, D-130): more gold, cheaper items, or more drops? Are item sizes right (+4 Power against +15 Max HP)?
- Mastery goals' pace; whether first runs feel motivating or punishing.
- A spending cap, endless growth or exclusive strong nodes, and what points do once capped *(ideas, `progression.md` → Changing your mind)*.
- The learning aid stays off by default (D-094); does working out damage yourself stay fun?

### Polish
- Per-act board colour and map tint (D-153).
- Does the Brute's "Block 20" badge read clearly?
- Enemy markers are hard to read on an upright phone.
- Art (D-066).

## Open questions

**Director, now:** none open.
