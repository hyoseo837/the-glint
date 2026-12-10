# Open questions & next topics

Collected from the design docs. When one is answered, update the relevant design doc, record it in the decision log (`decisions.md` index + `decisions/`), and remove it here.

## Next topics

**Where things stand (2026-12-09):**
- **Released:** v0.3.0 on https://glint.hyoseo.dev (`stable` = `main` = tag `v0.3.0`; `main` always matches the latest stable release, D-139). **In progress:** `feature/depths`, branched from `main`, nothing built yet.
- **The game is the Momentum brawl** (D-092): one tap per turn against a crowd. Step and Punch for everyone; Kick (a one-enemy push, played as kick, slide, impact: D-107) from the tree's trunk; Dash (Rogue), Brace (Warrior), Unleash and Arcane Bolt (Mage), the Bow (Archer); Momentum and Mana once the loadout uses them; combos (daze, kegs that hurt everyone and slide when kicked, marks); intent badges and danger tiles; one-at-a-time playback that a tap skips. Enemies walk toward where their own attack works (D-132). Counts are shown as one icon with a number (D-133). Details: `design/combat.md`, `design/battle-ui.md`.
- **The meta tree and the lobby:** start a run, the loadout as cards (a free attack and 4 skill slots, D-124, D-127, D-129, D-131), the tree, practice; a tree screen that pans and zooms; picking connected nodes with meta points, free take-backs until the next run; one character saved apart from the run. Six directions around a ring, the trunk in the middle (D-103, D-105). **Node mastery** (D-123, D-125, D-134): big nodes are the ones with mastery, placeholders on Kick, Arcane Bolt and Unleash. **Prices follow a target pace** (D-126, D-135): small nodes 4, a direction's first skill 6, big skills 10. Placeholder content only. Details: `design/progression.md`.
- **Run:** one act, 9 floors + boss, normal fights growing by floor, on a generated map (fight, elite with its name shown, rest, shop, boss), HP carried over, a death ends the run. XP and level-ups, each level-up an augment (about 2 an act); **augments are the run's engine** (slots, healing between fights, economy, resources at a fight's start, D-138); **equipment** gives stats in Head, Body and Trinket slots, dropped by elites and sold in shops (D-128, D-130, D-136); potions. A **stat panel** beside the board explains every stat's sources (D-137). Saved every turn and every room (`tech.md` → Persistence). Details: `design/run.md`.
- **Results only on request** (D-094): hover an enemy for its attack tiles and damage; hover (touch: hold) a tile for what that tap would do. HP costs on every tile are behind the lobby's learning aid, off by default.
- **Not built:** difficulty depths, acts 2-3, the tree's real content, real augments and items (placeholders only), character slots, real bosses; event rooms are postponed near the end *(idea)*; there's no upgrade room (D-128).
- **Working rules** (`tech.md` → Workflow, D-140): commit and push each finished step on feature branches; `main` moves only with a release; short sims for placeholder tuning. **Manager mode is on** (D-141): Claude manages, one background coding subagent at a time, Claude owns the docs; the backlog is the numbered list below.
- **Design direction:** reset on 2026-12-08 (D-078). The pillars, in order: the skill tree, roguelike runs, combat that's the same in solo and multiplayer, fast but never urgent (`design/overview.md`). Main references: Hades, Slay the Spire, Path of Exile (D-095). Main target: a desktop browser on Windows with a mouse; touch must keep working, without polish (D-094). Bosses will be Korean folklore monsters (D-065). Art is postponed (D-066).

**What playtests showed** (keep these in mind when designing):
- Builds that play differently are exactly the wanted style. Area damage and Wind felt great; walking freely felt more strategic than moving only by attacking and dashing (D-080).
- Seeing who does what matters: enemies act one at a time, chains go off link by link, and a tap skips (D-081).
- With results only on request, working out the damage yourself is fun and it's clear why you died (D-094). Difficulty comes from depths later, not from stronger enemies now.
- Sturdier enemies (D-114): the harder runs feel right and fights don't drag.
- The Bow nodes (Long Shot, Free Aim, Piercing) stay placeholders; the Archer direction gets designed properly later.
- Bots (`run-sim` skill, e.g. `node .claude/skills/run-sim/brawl.ts run 60 none,trunk,trunk+a-power+bow casual,trader`; trees are node ids), 2026-12-09, after sturdier enemies, arrows on kegs and the new Bow (D-112 to D-114), casual / careful, win rate and the usual room reached of 10: Step and Punch only 0% / 0%, room 2 / 4; free nodes and Kick 0% / 7%, room 3 / 6; the whole trunk 0% / 18%, room 3 / 7; trunk + Dash 18% / 98%; trunk + Brace 0% / 53%; trunk + Unleash 40% / 85%; trunk + Dash chain 23% / 100%; trunk + Bow 10% / 70%; + Long Shot 20% / 68%; + Long Shot + Free Aim 43% / 80%; trunk + Bow + Piercing 12% / 78%; all four Bow nodes 53% / 85%; trunk + Arcane Bolt 20% / 82%, + Max Mana 32% / 87% (Mana, D-116). With augments (D-117): the whole trunk 0% / 17%, + Dash 10% / 98%, + Bow 7% / 87%, + Arcane Bolt 22% / 88%: about the same, Bow a little stronger (the bots pick augments at random). With the Shieldbearer and Snarer fights (D-118): the whole trunk 0% / 23%, + Dash 15% / 97%, + Bow 13% / 78%, + Arcane Bolt 23% / 90%: no real change. With all six new enemies and three new elites (D-122): Step and Punch only 0% / 3%; the whole trunk 0% / 33%; + Dash 13% / 93%; + Bow 22% / 85%; + Arcane Bolt 35% / 97%; the Dash chain 32% / 97%. About as before; Arcane Bolt is the strongest placeholder. Runs take more turns (80-110 for the careful bot). Much harder than before the HP change (the whole trunk was 5% / 72%); a new character usually ends in room 2-4. Playtest: the difficulty feels right and fights don't drag; kept, no easing for early floors.
- Punch (20, or 30 on a crit) stays as it is (the user's call). Enemies are sturdy enough that small nodes never make one-hit kills (D-114): a goblin takes 3 Punches, 2 with crits; table in `design/combat.md` → Enemies.

**Next, in this order (the user's call, 2026-12-09):**

**1. Difficulty depths** (D-089, D-090, D-102; the rules are drafted in `design/run.md` → Difficulty, not built). *Status 2026-12-10: plan approved (D-144, `design/run.md` → Difficulty); coding starts after the old-combat code removal.* **Plan first** with the `planner` subagent and show the user before building: choosing a depth in the lobby, unlocking by winning, one rule per depth, deeper rooms paying more, a first-clear bonus.

**1b. No two heal or elite rooms in a row** (D-145; after depths step 1): a small map-generator change, `design/run.md` → Run map.

**Docs housekeeping** (the user, 2026-12-10; after the depths step or whenever a subagent is free, on the current feature branch):
- *Stale-content pass:* every doc describes only today's game; remove the old windup combat (Haste, windups, swift actions, interrupt keywords, postures, the old `battle.ts`) from all docs, glossary keeps only terms in use. Check `src` for old-combat code the game no longer uses: list it, remove it with a coding subagent; anything still used stays and gets documented as it works today. Report what changed and what was removed.

**2. Acts 2-3** (after depths): more acts from the same map generator, about 30 minutes each (`design/run.md`). Each act has its own theme and enemies (D-149): plan acts so an act holds its own enemies and look as data. Then re-apply the target pace to prices (D-126) and check about 2 augments per act (D-138).

**3. The Rogue direction** (D-148; after acts 2-3): the first direction designed properly in the content phase. It already has the Dash chain and Momentum, and it answers the fast-character and back-attack questions (below). Plan first.

**Waiting on content or a playtest** (not scheduled; each larger one is planned with the `planner` first):
- **The meta tree's content.** Open, to ask: the real content per direction, built from small nodes (each of the prototype's powers split into several); the final direction names *(idea: folklore names, D-103)*; whether Engineer and Summoner stay one direction; Unleash's redesign as a Momentum spender; whether the old wide kick comes back as a node *(idea)*; whether the first fight should teach each new skill when it's picked; whether a new character's first runs feel motivating or punishing; character slots (a New character button); a node cap *(idea)*; how a "fast character" is expressed now that Haste does nothing *(idea, for Rogue: occasionally skipping the enemies' turn, acting twice)*.
  - In the code: nodes are data in `src/content/tree.ts` (kind, parents (inward neighbours), direction (none: trunk), cost, modifiers or a build); keyword terms in `src/content/keywords.ts`; positions in `src/content/treeLayout.ts`; what a node does in a fight is a `Build` in `src/content/brawl.ts` (`weapon`, `adds`, `skills` patches with `add` for small steps, `modifies` by tag, `triggers`, `mastery`). Rules in `src/logic/tree.ts`; `treeProblems` checks a tree (a big node must have mastery). Run `npm test` after adding nodes.
- **Mastery:** a mastery for every other skill node (Dash, Brace, Bow, Pierce, Bow aim, Reaper), drawn small until then; do the goals fill at a good pace?
- **Augments** (D-138): **revisit the list, especially the direction augments, after each direction's tree is designed:** a direction's augments should help that direction's engine; today's are placeholders that only prove the system. Also open: once-per-run saves *(idea)*.
- **Equipment** (D-128, D-130): real items, and whether runs got too hard (below).
- **More enemy kinds** (D-118 to D-122 built, placeholder looks). Open: on a phone held upright the board is small and enemy markers are hard to read; elite traits for depths; when the first real boss comes; a bomber that explodes on death *(idea)*.
  - In the code: the `add-content` skill lists every place a new enemy touches (`Kind`, `ENEMIES`, `ENEMY_TEXT` in `src/content/brawl.ts`; `LOOK` in `src/render/brawlView.ts`; `enemyStrike` in `src/render/brawlMotion.ts`; AI flags `flanks`/`closesIn` in `src/logic/ai.ts`). Enemy attacks are `hit` effects with a tile pattern, which is what the danger tiles, badges and enemy hover show. New fights go in `FIGHTS` with a `tier`; check them with the bots (`run-sim`).
- **Loadout** *(idea)*: nodes that add slots (every build would take them, the same worry as a node cap).
- Later (the user decides): event rooms (postponed near the end); the rest of the stat design (swift actions, enemy resistances, `design/stats.md`); more combat rules (frozen and other statuses, obstacles that can be created).

## Open questions

- Battle UI: should the learning aid (HP costs on every tile) stay off by default? Revisit after more playtests (D-094). Playtest 2026-12-09: with results hidden until asked for, working out the damage yourself is fun, and it's clear why you died. Off stays the default for now.

- Depths: depth rules shouldn't copy one enemy's signature trait. Depth 8 (goblins grow stronger each turn) overlaps the Glutton's whole identity; it stays as a placeholder, to replace when real depth rules are designed.

- Combat: friendly fire (e.g. a keyword for hits that hurt everyone)?
- Combat: can obstacles be created (e.g. an engineer's barricade)? Kegs can already be destroyed.
- Combat: should bleed stacks add up?
- Tree screen, visual design for later: the faint coloured slice behind each direction stays for now, but the user isn't fond of it (D-111).
- *(idea, tried and removed, D-105)* Border zones between neighbouring directions; removed because they push everyone to the same blends. May fit once the tree has many more nodes.
- Run: is HP the right pressure across 10 rooms (hero has 100 HP, heal rooms give 30%)? Other heal sources (after fights, potions)?
- *(idea)* Ten depths for now; with a large tree there may be more later.
- Progression: what do extra points do once a character is capped?
- Stats: swift actions need a rule change, since every action currently requires at least 1 active tick. What should the rule become?
- Stats: Haste and other speed stats do almost nothing in the brawl, so they're out of the rewards. When the tree is designed, how is a "fast character" expressed? *(idea)* For Rogue: occasionally skip the enemies' turn (act twice), as the way to express a fast character.
- Stats: should Healing Bonus also boost heal rooms (today it only boosts the unit's own healing, i.e. Lifesteal)?
- Stats: back attacks use the action's direction; should wide or sideways patterns judge each tile instead?
- Stats, for when the tree's content is filled in: crits still use the old rules (back attacks and hits during a windup crit). Planned redesign: back attacks become a separate bonus, and crits come from a status such as Vulnerable or Dazed. Code unchanged until then.
- Run: are item sizes right (+4 Power is +40% damage at Power 10, against +15 Max HP)?
- Run: harder since equipment replaced the level-up stat bonuses (D-128, D-130). Bots, 60 runs, casual / careful: trunk 2% / 18% (was 0% / 33% before D-128), + Dash 3% / 88% (13% / 93%), + Bow 10% / 75% (22% / 85%), + Arcane Bolt 13% / 90% (35% / 97%). Bots fill about 1 of 3 gear slots a run (casual bots under 1). The user said not to balance placeholders yet: their playtest decides (e.g. more gold, cheaper items, or a drop from every elite and the boss path).
