# Open questions & next topics

Collected from the design docs. When one is answered, update the relevant design doc, record it in `decisions.md`, and remove it here.

## Next topics

**Where things stand (2026-12-09):**
- **Released:** v0.2.0 on https://glint.hyoseo.dev (`stable` = tag `v0.2.0`). **In progress:** `feature/meta-tree`, branched from `main`: the meta tree's structure, the lobby and characters (D-096 to D-104). Not merged, no version bump.
- **The game is the Momentum brawl** (D-092): one tap per turn against a crowd. Step and Punch for everyone; Kick (a one-enemy push) from the tree's trunk; Dash, Unleash and Brace from border zones; Momentum once the tree uses it; combos (daze, kegs, marks); intent badges and danger tiles; one-at-a-time playback that a tap skips. Details: `design/combat.md`, `design/battle-ui.md`.
- **The meta tree (first slice):** the lobby (start a run, the tree, practice), a tree screen that pans and zooms, picking connected nodes with meta points, free take-backs until the next run, one character saved apart from the run. The tree is a ring of six directions with border zones between neighbours; links only point outward (D-103). Placeholder content only: a short trunk (two free stat nodes, Kick for 1 point, two stat nodes), stat stubs, Dash, Unleash and the Dash chain (Rogue/Archer border), Brace (Engineer/Warrior border), Bow and Piercing (Archer), Reaper (Mage). Runs pay 1 point per room fought in, the one you fall in too, and 10 for a win (depth 1's numbers). No easing: first runs are hard (D-104). Details: `design/progression.md`.
- **Results only on request** (D-094): hover an enemy for its attack tiles and damage; hover (touch: hold) a tile for what that tap would do. HP costs on every tile are behind the lobby's learning aid, off by default.
- **Run:** one act, 9 floors + boss, on a generated map (fight, elite, rest, shop, boss), HP carried over, a death ends the run, XP and level-ups, gold, two potions. Saved every turn and every room (`tech.md` → Persistence). Details: `design/run.md`.
- **Not built:** the tree's real content, character slots, augments, difficulty depths, upgrade and event rooms, equipment, real bosses, more enemy kinds.
- **Design direction:** reset on 2026-12-08 (D-078). The pillars, in order: the skill tree, roguelike runs, combat that's the same in solo and multiplayer, fast but never urgent (`design/overview.md`). Main references: Hades, Slay the Spire, Path of Exile (D-095). Main target: a desktop browser on Windows with a mouse; touch must keep working, without polish (D-094). Bosses will be Korean folklore monsters (D-065). Art is postponed (D-066).

**What playtests showed** (keep these in mind when designing):
- Builds that play differently are exactly the wanted style. Area damage and Wind felt great; walking freely felt more strategic than moving only by attacking and dashing (D-080).
- Seeing who does what matters: enemies act one at a time, chains go off link by link, and a tap skips (D-081).
- With results only on request, working out the damage yourself is fun and it's clear why you died (D-094). Difficulty comes from depths later, not from stronger enemies now.
- Bots (`run-sim` skill, e.g. `node .claude/skills/run-sim/brawl.ts run 60 none,t-hp+t-power+kick,trunk,trunk+r-power+dash casual,trader`; trees are node ids), 2026-12-09, casual / careful: Step and Punch only 0% / 0% (1.6 / 1.9 points a run, never under 1); free nodes and Kick 2% / 27%; the whole trunk 2% / 40%; trunk + Dash 47% / 100%; trunk + Dash + Unleash 98% / 100%; trunk + Brace 0% / 53%; trunk + Dash chain 60% / 100%; trunk + Bow + Piercing 58% / 98% (D-104). Unleash looks far stronger than anything else, and Brace weak. Not tuned; the user judges by playing.
- Punch (20, or 30 on a crit) kills a goblin in 2 hits, a brute in 4 (3 with crits), the Chief in 10. The user's call: Punch stays as it is.

**Next, in the order the user named: the meta tree (in progress), augments, more enemy kinds.** Each is a larger feature: plan it with the `planner` subagent, show the user the plan, and settle the design questions with them (recommended defaults) before building.

**1. The meta tree.** The structure is built (D-096 to D-104); next is the user's playtest of it, then content.
- Open, to ask: the real content per direction and per border zone, built from small nodes (each of the prototype's powers split into several); the final direction names *(idea: folklore names, D-103)*; whether Engineer and Summoner stay one direction; Unleash's redesign as a Momentum spender; whether the old wide kick comes back as a node *(idea)*; whether the first fight should teach each new skill when it's picked; whether a new character's first runs (0% for the bots before Dash) feel motivating or punishing; node costs and how stingy points are; character slots (a New character button); paid removal and a node cap *(ideas)*; how a "fast character" is expressed now that Haste does nothing.
- In the code: nodes are data in `src/content/tree.ts` (kind, parents (inward neighbours), directions (none: trunk; one; two neighbours: a border zone), cost, modifiers or a build); keyword terms and their definitions in `src/content/keywords.ts` (a node's keywords are the terms its description uses); positions in `src/content/treeLayout.ts`; what a node does in a fight is a `Build` in `src/content/brawl.ts` (`weapon`, `adds`, `skills` patches with `add` for small steps, `modifies` by tag, `triggers`). Rules in `src/logic/tree.ts`; `treeProblems` checks a tree. Run `npm test` after adding nodes.

**2. Augments.**
- Decided: they last one run, amplify the tree (offers weighted to invested directions, like Hades boons), are smaller than nodes, sometimes one comes from an uninvested direction (about one offer in three); pick 1 of 3 at the run's start, after every elite, and after each act's boss but the last (D-085, D-086). Details: `design/run.md` → Augments.
- Open, to ask: the first augment list per direction; whether level-ups stay once augments exist; how "invested" is measured (nodes carry their directions, so e.g. points spent per direction; a border node counts for both?).
- In the code: the level-up flow is the template: `Run.offer` and `pendingLevels`, `state: 'levelUp'`, `pickLevelUp` in `src/logic/run.ts`, drawn by `drawChoice` in `src/ui/menu.ts`, shown by `show()` in `src/main.ts`. Offers must stay seeded so a reload can't reroll them: level-ups use `createRng(run.seed + 1 + bonuses.length)`; give augments their own stream (e.g. a different offset). Bump `SAVE_VERSION` in `src/main.ts` when the run's shape changes.

**3. More enemy kinds.**
- Today: goblin, flailer, archer, brute, and the chief (stand-in boss), in `design/combat.md` → Enemies. Each has one attack, a look and an answer (the player's counter). Depths will need enemy traits and new behavior before bigger numbers (`design/run.md` → Difficulty), and real bosses are Korean folklore monsters (D-065, `design/world-art.md`).
- Open, to ask: which enemies first and what each asks of the player (one clear answer each: e.g. a shielded front that needs flanking, a healer to kill first, a bomber whose death explodes); elite traits; when the first real boss comes.
- In the code: the `add-content` skill lists every place a new enemy touches (`Kind`, `ENEMIES`, `ENEMY_TEXT` in `src/content/brawl.ts`; `LOOK` in `src/render/brawlView.ts`; `enemyStrike` in `src/render/brawlMotion.ts`; AI flags `flanks`/`closesIn` in `src/logic/ai.ts`). Enemy attacks are `hit` effects with a tile pattern, which is what the danger tiles, badges and enemy hover show; anything else needs those views extended. New fights go in `FIGHTS` with a `tier`; check them with the bots (`run-sim`).

After those (the user decides): difficulty depths (D-089, D-090, D-102); upgrade and event rooms; equipment in the shop; the rest of the stat design (swift actions, enemy resistances, `design/stats.md`); more combat rules (frozen and other statuses, obstacles that can be created).

## Open questions

- Battle UI: should the learning aid (HP costs on every tile) stay off by default? Revisit after more playtests (D-094). Playtest 2026-12-09: with results hidden until asked for, working out the damage yourself is fun, and it's clear why you died. Off stays the default for now.

- Combat: friendly fire (e.g. a keyword for hits that hurt everyone)?
- Combat: can obstacles be created (e.g. an engineer's barricade)? Kegs can already be destroyed.
- Combat: should bleed stacks add up?
- Run: is HP the right pressure across 10 rooms (hero has 100 HP, heal rooms give 30%)? Other heal sources (after fights, potions)?
- Run: forbid two heal or two elite rooms in a row on a route (Slay the Spire does)?
- Run: once augments are built, do level-ups stay, or do augments replace them?
- *(idea)* A second resource that feels different from Momentum, possibly from Mage or Cleric nodes.
- *(idea)* Ten depths for now; with a large tree there may be more later.
- Run: is equipment run-only or kept on the account?
- Progression: what do extra points do once a character is capped?
- Progression: besides free take-backs until the next run and starting a new character, should there be paid removal *(idea)*?
- Stats: swift actions need a rule change, since every action currently requires at least 1 active tick. What should the rule become?
- Stats: Haste and other speed stats do almost nothing in the brawl, so they're out of the rewards. When the tree is designed, how is a "fast character" expressed (e.g. sometimes acting twice in a turn)?
- Stats: should Healing Bonus also boost heal rooms (today it only boosts the unit's own healing, i.e. Lifesteal)?
- Stats: back attacks use the action's direction; should wide or sideways patterns judge each tile instead?
- Stats, for when the tree's content is filled in: crits still use the old rules (back attacks and hits during a windup crit). Planned redesign: back attacks become a separate bonus, and crits come from a status such as Vulnerable or Dazed. Code unchanged until then.
- Run: should potions stack (two Strengths = +6 Power) instead of refreshing?
- Run: are level-up bonus sizes right (+4 Power is +40% damage at Power 10, against +15 Max HP)?
