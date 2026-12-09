# Open questions & next topics

Collected from the design docs. When one is answered, update the relevant design doc, record it in `decisions.md`, and remove it here.

## Next topics

**Where things stand (2026-12-09):**
- **Released:** v0.2.0 on https://glint.hyoseo.dev (`stable` = tag `v0.2.0`). `main` holds it plus later docs; `feature/brawl-run` is merged and finished. Start the next step on a new branch from `main` (`tech.md` → Workflow).
- **The game is the Momentum brawl** (D-092): one tap per turn against a crowd. Punch and Kick, dash, brace, Unleash; Momentum; 12 powers in 4 directions picked before a run (stand-ins for the tree); combos (daze, kegs, marks, mines); intent badges and danger tiles; one-at-a-time playback that a tap skips. Details: `design/combat.md`, `design/battle-ui.md`.
- **Results only on request** (D-094): hover an enemy for its attack tiles and damage; hover (touch: hold) a tile for what that tap would do, as white on enemy HP bars. HP costs on every tile are behind the menu's learning aid, off by default.
- **Run:** one act, 9 floors + boss, on a generated map (fight, elite, rest, shop, boss), HP carried over, a death ends the run, XP and level-ups (pick 1 of 3: +15 Max HP, +4 Power, +15 Defense, +8% Lifesteal), gold, two potions. 7 fights, 2 elites, a stand-in boss (Warband, with a 200 HP chief). Practice fights in the menu. Saved every turn and every room (one browser-storage key, `tech.md` → Persistence). Details: `design/run.md`.
- **Not built:** the lobby, the meta tree, meta points, augments, difficulty depths, upgrade and event rooms, equipment, real bosses, more enemy kinds.
- **Design direction:** reset on 2026-12-08 (D-078). The pillars, in order: the skill tree, roguelike runs, combat that's the same in solo and multiplayer, fast but never urgent (`design/overview.md`). Main target: a desktop browser on Windows with a mouse; touch must keep working, without polish (D-094). Bosses will be Korean folklore monsters (D-065). Art is postponed (D-066).
- **Shelved:** a git stash ("feature/commitment", D-075, D-076) holds work on the old combat, which is now deleted. It's obsolete; leave it until the user says to drop it.

**What playtests showed** (keep these in mind when designing):
- Builds that play differently are exactly the wanted style. Area damage and Wind felt great; walking freely felt more strategic than moving only by attacking and dashing (D-080).
- Seeing who does what matters: enemies act one at a time, chains go off link by link, and a tap skips (D-081).
- A no-powers run to the boss was fun but a little too easy while every result was shown. With results only on request, working out the damage yourself is fun and it's clear why you died (D-094). Difficulty comes from depths later, not from stronger enemies now.
- Bots (`run-sim` skill, `node .claude/skills/run-sim/brawl.ts run 60 0,1,3 casual,trader`): a careful bot wins every run, even with no powers; a casual one wins 43% with none, 67% with one, 98% with three. Previews don't change bots.

**Next, in the order the user named: the meta tree, augments, more enemy kinds.** Each is a larger feature: plan it with the `planner` subagent, show the user the plan, and settle the design questions below with them (recommended defaults) before building.

**1. The meta tree (with the lobby it lives in).**
- Decided: one large free-roaming tree, no class lock; minor nodes (mostly stats) and major nodes (rules, identity); ~6 directions with hybrids; changed only between runs (D-084); weapon nodes add attacks, modifier nodes go by tag (D-087); Kick is a node near the root; a major node with its minors is worth about one depth (D-090); points per room, paid only for won runs except at depth 1 (D-090). Details: `design/progression.md`, `design/run.md` → Difficulty.
- Open, to ask: what the lobby holds in the first slice (start a run, the tree, depth choice?); how many nodes and which directions first (today's 4 power directions are the obvious seed); node costs (draft: minor 2, major 5) and starting points; how big the tree looks (a hex-around-directions layout is an *(idea)*); respec (paid removal or an undo window); a cap on active nodes; how a "fast character" is expressed now that Haste does nothing.
- In the code: the menu's power picker (`src/ui/menu.ts`, `picked` saved under `glint-powers`) is where the tree goes; `Run.powers` (ids) is what a run carries. Powers are `Build` data in `src/content/brawl.ts` (`weapon`, `modifies` by tag, `triggers` from `src/logic/triggers.ts`, `skills` overrides, `noAttack`), applied by `createBrawl`. Nodes can reuse that shape, plus stat modifiers (`src/logic/stats.ts`, `withModifiers`). The tree and points must persist apart from the run save, with their own version (`tech.md` → Persistence). Rule: content is data; logic has no DOM or Pixi.

**2. Augments.**
- Decided: they last one run, amplify the tree (offers weighted to invested directions, like Hades boons), are smaller than nodes, sometimes one comes from an uninvested direction (about one offer in three); pick 1 of 3 at the run's start, after every elite, and after each act's boss but the last (D-085, D-086). Details: `design/run.md` → Augments.
- Open, to ask: the first augment list per direction; whether level-ups stay once augments exist; how "invested" is measured before the tree exists (until then, weight by the picked powers' directions).
- In the code: the level-up flow is the template: `Run.offer` and `pendingLevels`, `state: 'levelUp'`, `pickLevelUp` in `src/logic/run.ts`, drawn by `drawChoice` in `src/ui/menu.ts`, shown by `show()` in `src/main.ts`. Offers must stay seeded so a reload can't reroll them: level-ups use `createRng(run.seed + 1 + bonuses.length)`; give augments their own stream (e.g. a different offset). Bump `SAVE_VERSION` in `src/main.ts` when the run's shape changes.

**3. More enemy kinds.**
- Today: goblin, flailer, archer, brute, and the chief (stand-in boss), in `design/combat.md` → Enemies. Each has one attack, a look and an answer (the player's counter). Depths will need enemy traits and new behavior before bigger numbers (`design/run.md` → Difficulty), and real bosses are Korean folklore monsters (D-065, `design/world-art.md`).
- Open, to ask: which enemies first and what each asks of the player (one clear answer each: e.g. a shielded front that needs flanking, a healer to kill first, a bomber whose death explodes); elite traits; when the first real boss comes.
- In the code: the `add-content` skill lists every place a new enemy touches (`Kind`, `ENEMIES`, `ENEMY_TEXT` in `src/content/brawl.ts`; `LOOK` in `src/render/brawlView.ts`; `enemyStrike` in `src/render/brawlMotion.ts`; AI flags `flanks`/`closesIn` in `src/logic/ai.ts`). Enemy attacks are `hit` effects with a tile pattern, which is what the danger tiles, badges and enemy hover show; anything else needs those views extended. New fights go in `FIGHTS` with a `tier`; check them with the bots (`run-sim`).

After those (the user decides): difficulty depths (D-089, D-090); upgrade and event rooms; equipment in the shop; the rest of the stat design (swift actions, enemy resistances, `design/stats.md`); more combat rules (frozen and other statuses, obstacles that can be created).

## Open questions

- Battle UI: should the learning aid (HP costs on every tile) stay off by default? Revisit after more playtests (D-094). Playtest 2026-12-09: with results hidden until asked for, working out the damage yourself is fun, and it's clear why you died. Off stays the default for now.

- Combat: friendly fire (e.g. a keyword for hits that hurt everyone)?
- Combat: can obstacles be created (e.g. an engineer's barricade)? Kegs can already be destroyed.
- Combat: should bleed stacks add up?
- Run: is HP the right pressure across 10 rooms (hero has 100 HP, heal rooms give 30%)? Other heal sources (after fights, potions)?
- Run: forbid two heal or two elite rooms in a row on a route (Slay the Spire does)?
- Run: once augments are built, do level-ups stay, or do augments replace them?
- Run: is equipment run-only or kept on the account?
- Progression: what do extra points do once a character is capped?
- Progression: how are bad builds recovered (paid node removal, undo window)?
- Stats: swift actions need a rule change, since every action currently requires at least 1 active tick. What should the rule become?
- Stats: Haste and other speed stats do almost nothing in the brawl, so they're out of the rewards. When the tree is designed, how is a "fast character" expressed (e.g. sometimes acting twice in a turn)?
- Stats: should Healing Bonus also boost heal rooms (today it only boosts the unit's own healing, i.e. Lifesteal)?
- Stats: back attacks use the action's direction; should wide or sideways patterns judge each tile instead?
- Run: should potions stack (two Strengths = +6 Power) instead of refreshing?
- Run: are level-up bonus sizes right (+4 Power is +40% damage at Power 10, against +15 Max HP)?
