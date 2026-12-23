# Open questions & next topics

When one is answered, update the relevant design doc, record it in the decision log (`decisions.md` index + `decisions/`), and remove it here. Past playtest results and bot numbers: `history.md`.

## Next topics

**Where things stand (2026-12-23):**
- **Redesign filed** (D-211, `plans/redesign/`): it replaces the six directions, their trees and the placeholder enemies. A plan, not played yet. Its first prove milestone is built on `prove/ground` and awaits the director's verdict: `?dev` → Menu → Test tools → The ground (the new board, walk or act, Push, Throw, mixing, act 1's enemies, a six-fight act; a second round adds Tempo: Fast, Push at the released Rogue's pace). Notes: `plans/redesign/progress.md`. The entries below describe the game as built.
- **Light Warrior axis 3** (D-208, D-209), now on `main`: Billiards is kept (the director's verdict, `plans/overnight-task.md`). Siege Juggernaut and Bull Charge were rebuilt in the new tree and are judged there, on `main`.
- **Warrior rework built** on `feature/warrior-rework` (from `feature/rogue-rework-a`, D-206, D-207): all three axes as designed, replacing the built Warrior. Awaiting playtest.
- **Rogue rework A built** on `feature/rogue-rework-a` (from `feature/warrior`, D-203–D-205): the Shadow Leap and Flurry axes as designed, replacing the built Rogue. Awaiting playtest.
- **Tree rebuild built** on `feature/tree-rebuild` (from `feature/combat-core`, D-180–D-184): new trunk and Rogue's Shadow Leap and Flurry/Blood axes. Awaiting playtest.
- **Released:** v0.3.0 on https://glint.hyoseo.dev (`stable` = tag `v0.3.0`; `main` is the newest working game, D-210). **On `feature/acts`** (branched from `feature/depths`): all ten depths (D-144, D-154, D-160), End Turn (D-158), attack natures (D-159), Block (D-163, D-166) and three acts (D-170) built and pushed. **On `feature/combat-core`** (branched from `feature/acts`): Combat core (Swift, PP, crits only from Vulnerable, D-172–D-177) built and pushed, awaiting playtest. Depths and acts are released together as v0.4.0 (D-153).
- **The game:** the Momentum brawl (D-092) inside a three-act run (`design/run.md`), with the meta tree, the loadout, node mastery, equipment and augments as the run's engine (`design/progression.md`, D-138). Results only on request (D-094). Enemies, items and augments are placeholders.
- **Not built:** acts 2-3's own content, the tree beyond the trunk, Warrior and two Rogue axes, real augments and items, character slots, real bosses; event rooms are postponed near the end *(idea)*; no upgrade room (D-128).
- **How we work:** one spec at a time, one session, prove and build milestones ordered by risk (`process.md`, `workflow.md`, D-171).
- **Direction:** the pillars in `design/overview.md`; references Hades, Slay the Spire, Path of Exile (D-095); desktop browser with a mouse, touch kept working (D-094); folklore bosses (D-065); art postponed (D-066).

**Next:** the user plays `prove/ground`, and judges the glint look on `prove/glint-look`.

**Next milestone:** `plans/redesign/15-order.md`.

## Later

The parking lot (`process.md`): one line each.

### When content needs it
- Character slots.
- More sources of Vulnerable (with the directions).
- Statuses or obstacles a direction needs; friendly fire for Engineer. (Created obstacles are designed: Engineer's axis 3, `design/tree.md`, D-202.)
- Chilled as "moves only every other turn" (with Mage); today it's one turn.
- Poisoned Edge against Burn (with Mage).
- Meridian Block on timed shields and buffs, once enemies have them.
- Pickpocket against real bosses.
- Enemy resistances (`design/stats.md`).
- Event rooms, or the user drops them.

### Content
- Punch switching to Sharp (Sturdy Legs); Shrapnel breaking on a wall with no enemy.
- Enemies with Defense (with the enemy redesign): until then, lowering or ignoring it does nothing, and Breakthrough is always on.
- Enemy redesign: the cracked rock is a stand-in in the shared layouts; revisit where breakable obstacles come from and how they look.
- Warrior Cross-Hooks (w-cross-1..6), as side branches.
- Waiting on enemies that Daze the hero or ignore Defense: Stone Body's shorter Daze, Iron Skin's mastery against Defense-ignoring hits.
- Bank Off showing the slide while aiming.
- Rogue rework B: the Smoke axis (smoke tiles, turncoat, line of sight, Loaded Coin). The six Rogue Cross-Hooks, as side branches.
- Throw Loot choosing which Loot (today the oldest goes first).
- Real content per direction, built from small nodes; direction names *(idea: folklore, D-103)*; Engineer and Summoner as one direction or two.
- Augments revisited per direction (D-138); once-per-run saves *(idea)*.
- Real items (D-128, D-130); loadout slots from nodes *(idea)*.
- More enemy kinds (`add-content` skill); a bomber that explodes on death *(idea)*; real bosses.
- Acts 2-3's own enemies, fights, elites, boss crews and names (D-149, D-153).

### Balance
- Warrior's Lift and Slam tree alone did much worse for careless bots than the other two axes (rough, small runs; again after the rework).
- Endless Shadow's and Serrated Edge's Defense effects do nothing until enemies have Defense.
- The Rogue's numbers, all stand-ins: oaths cost 0, Evasion's threshold, Loot and Decoy damage.
- The sim bots don't use the Decoy's place or Loot well.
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
- Real looks for the Decoy, afterimage marks, Bleed, Loot, Evasion Charges, cracked rocks, the Grudge count and Gatekeeper's hits.
- A "vulnerable!" pop-up or its own badge instead of the gold ring.
- Per-act board colour and map tint (D-153).
- Does the Brute's "Block 20" badge read clearly?
- Enemy markers are hard to read on an upright phone.
- Equipment drag and drop.
- Potion and augment display.
- Art (D-066).

- Enemy back attacks on the hero (none today).
- Co-op: the turn when one player chose Swift and another didn't (today it ends).

## Open questions

**Director, now:** none open.
