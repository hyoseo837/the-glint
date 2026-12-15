# Open questions & next topics

When one is answered, update the relevant design doc, record it in the decision log (`decisions.md` index + `decisions/`), and remove it here. Past playtest results and bot numbers: `history.md`.

## Next topics

**Where things stand (2026-12-14):**
- **Warrior built** on `feature/warrior` (from `feature/tree-rebuild`, D-188–D-195): all three axes (the third is melee: Shoulder Ram), Charges, and the no-chaining Daze. Awaiting playtest.
- **Tree rebuild built** on `feature/tree-rebuild` (from `feature/combat-core`, D-180–D-184): new trunk and Rogue's Shadow Leap and Flurry/Blood axes. Awaiting playtest.
- **Released:** v0.3.0 on https://glint.hyoseo.dev (`stable` = `main` = tag `v0.3.0`, D-139). **On `feature/acts`** (branched from `feature/depths`): all ten depths (D-144, D-154, D-160), End Turn (D-158), attack natures (D-159), Block (D-163, D-166) and three acts (D-170) built and pushed. **On `feature/combat-core`** (branched from `feature/acts`): Combat core (Swift, PP, crits only from Vulnerable, D-172–D-177) built and pushed, awaiting playtest. Depths and acts are released together as v0.4.0 (D-153).
- **The game:** the Momentum brawl (D-092) inside a three-act run (`design/run.md`), with the meta tree, the loadout, node mastery, equipment and augments as the run's engine (`design/progression.md`, D-138). Results only on request (D-094). Enemies, items and augments are placeholders.
- **Not built:** acts 2-3's own content, the tree beyond the trunk, Warrior and two Rogue axes, real augments and items, character slots, real bosses; event rooms are postponed near the end *(idea)*; no upgrade room (D-128).
- **How we work:** one spec at a time, one session, prove and build milestones ordered by risk (`process.md`, `workflow.md`, D-171).
- **Direction:** the pillars in `design/overview.md`; references Hades, Slay the Spire, Path of Exile (D-095); desktop browser with a mouse, touch kept working (D-094); folklore bosses (D-065); art postponed (D-066).

**Next:** the user playtests `feature/warrior` (it includes `feature/tree-rebuild`, `feature/combat-core` and `feature/acts`); depths and acts are still to be released together as v0.4.0.

**Next milestone:** to be specced in the design chat (the Rogue Smoke axis or another direction).

## Later

The parking lot (`process.md`): one line each.

### When content needs it
- Character slots.
- More sources of Vulnerable (with the directions).
- Created obstacles (e.g. a barricade) and other statuses or obstacles a direction needs; friendly fire for Engineer. Created obstacles also feed the Engineer's missing third axis, Barricades and Mines (candidate, `design/tree.md` → Engineer; to design before Engineer is built, D-200).
- Natures (D-159): should a reapplied status add up instead of refreshing, e.g. Bleed from Sharp?
- Enemy resistances (`design/stats.md`).
- Event rooms, or the user drops them.

### Content
- Punch switching to Sharp (Sturdy Legs); Shrapnel breaking on a wall with no enemy.
- Enemies with Defense (with the enemy redesign): until then, lowering or ignoring it does nothing.
- Rogue's Smoke axis (smoke tiles, turncoat, line of sight) and the Cross-Hooks `r-cross-1`, `r-cross-2`.
- Real content per direction, built from small nodes; direction names *(idea: folklore, D-103)*; Engineer and Summoner as one direction or two.
- Momentum has a single spender, Shadow Leap (balance or the next direction).
- Augments revisited per direction (D-138); once-per-run saves *(idea)*.
- Real items (D-128, D-130); loadout slots from nodes *(idea)*.
- More enemy kinds (`add-content` skill); a bomber that explodes on death *(idea)*; real bosses.
- Acts 2-3's own enemies, fights, elites, boss crews and names (D-149, D-153).

### Balance
- Warrior's Lift and Slam tree alone did much worse for careless bots than the other two axes (rough, small runs).
- Endless Shadow's mastery does nothing until enemies have Defense.
- The sim bots overrate Swift skills: their look-ahead sees no enemy reply after one.
- Re-price nodes for three-act runs (D-126); check about 2 augments per act (D-138); act 2-3 rewards and scaling.
- Is HP the right pressure across three acts (rests heal 30%, a full heal between acts)?
- Depth 9's 5 Block a turn: a fair tax on small hits? Is Shield wall too sturdy?
- Depths 5-10 after the rule rework (D-154).
- Runs got harder with equipment (D-128, D-130): more gold, cheaper items, or more drops? Are item sizes right (+4 Power against +15 Max HP)?
- Mastery goals' pace; whether first runs feel motivating or punishing.
- A spending cap, endless growth or exclusive strong nodes, and what points do once capped *(ideas, `progression.md` → Changing your mind)*.
- The learning aid stays off by default (D-094); does working out damage yourself stay fun?

### Polish
- A multi-hit's strikes play as one beat; play them one by one.
- A pop-up when the hero gains a shield; a lunge for Phantom Counter's hit.
- The stat panel shows gear Defense though Endless Shadow makes it 0 in fights.
- A "vulnerable!" pop-up or its own badge instead of the gold ring.
- Per-act board colour and map tint (D-153).
- Does the Brute's "Block 20" badge read clearly?
- Enemy markers are hard to read on an upright phone.
- Keg explosion position bug.
- Equipment drag and drop.
- Potion and augment display.
- Art (D-066).

- Enemy back attacks on the hero (none today).
- Co-op: the turn when one player chose Swift and another didn't (today it ends).

## Open questions

**Director, now:** none open.
