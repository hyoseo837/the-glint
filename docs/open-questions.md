# Open questions & next topics

Collected from the design docs. When one is answered, update the relevant design doc, record it in the decision log (`decisions.md` index + `decisions/`), and remove it here.

## Next topics

**Where things stand (2026-12-09):**
- **Released:** v0.3.0 on https://glint.hyoseo.dev (`stable` = `main` = tag `v0.3.0`; `main` always matches the latest stable release, D-139). **In progress:** `feature/depths`, branched from `main`: old-combat code and docs cleaned up (2026-12-10); all ten depths built (D-144, D-151), waiting for a playtest.
- **The game is the Momentum brawl** (D-092): one tap per turn against a crowd. Step and Punch for everyone; Kick (a one-enemy push, played as kick, slide, impact: D-107) from the tree's trunk; Dash (Rogue), Brace (Warrior), Unleash and Arcane Bolt (Mage), the Bow (Archer); Momentum and Mana once the loadout uses them; combos (daze, kegs that hurt everyone and slide when kicked, marks); intent badges and danger tiles; one-at-a-time playback that a tap skips. Enemies walk toward where their own attack works (D-132). Counts are shown as one icon with a number (D-133). Details: `design/combat.md`, `design/battle-ui.md`.
- **The meta tree and the lobby:** start a run, the loadout as cards (a free attack and 4 skill slots, D-124, D-127, D-129, D-131), the tree, practice; a tree screen that pans and zooms; picking connected nodes with meta points, free take-backs until the next run; one character saved apart from the run. Six directions around a ring, the trunk in the middle (D-103, D-105). **Node mastery** (D-123, D-125, D-134): big nodes are the ones with mastery, placeholders on Kick, Arcane Bolt and Unleash. **Prices follow a target pace** (D-126, D-135): small nodes 4, a direction's first skill 6, big skills 10. Placeholder content only. Details: `design/progression.md`.
- **Run:** one act, 9 floors + boss, normal fights growing by floor, on a generated map (fight, elite with its name shown, rest, shop, boss), HP carried over, a death ends the run. XP and level-ups, each level-up an augment (about 2 an act); **augments are the run's engine** (slots, healing between fights, economy, resources at a fight's start, D-138); **equipment** gives stats in Head, Body and Trinket slots, dropped by elites and sold in shops (D-128, D-130, D-136); potions. A **stat panel** beside the board explains every stat's sources (D-137). Saved every turn and every room (`tech.md` → Persistence). Details: `design/run.md`.
- **Results only on request** (D-094): hover an enemy for its attack tiles and damage; hover (touch: hold) a tile for what that tap would do. HP costs on every tile are behind the lobby's learning aid, off by default.
- **Not built:** acts 2-3, the tree's real content, real augments and items (placeholders only), character slots, real bosses; event rooms are postponed near the end *(idea)*; there's no upgrade room (D-128).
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

**1. Difficulty depths** (D-089, D-090, D-102; the rules are drafted in `design/run.md` → Difficulty, not built). *Status 2026-12-10: built (D-144, D-151, D-152); the user likes them. Being reworked: every rule felt in every run, enemy upgrades combined into one rule (D-154). Released together with acts as v0.4.0 once both are played.* **Plan first** with the `planner` subagent and show the user before building: choosing a depth in the lobby, unlocking by winning, one rule per depth, deeper rooms paying more, a first-clear bonus.

**2. Block** (D-157; plan with the `planner` first, the user decides the hero's placeholder and the depth 9 swap): a rule for both sides, enemy intent patterns beyond attacking, one hero placeholder.

**2b. End Turn and natures** (small, before acts): the End Turn button (D-158); a nature tag (Sharp, Blunt, Explosive) on every existing attack, as keywords (D-159).

**3. Acts 2-3** (approved, D-153; `design/run.md` → Run map → Three acts): on `feature/acts`, branched from `feature/depths`; three steps. Each act holds its own enemies and look as data (D-149). Then re-apply the target pace to prices (D-126) and check about 2 augments per act (D-138).

**4. The Rogue direction** (D-148; after acts 2-3): the first direction designed properly in the content phase. It already has the Dash chain and Momentum, and it answers the fast-character and back-attack questions (below). Plan first.

**Waiting on content or a playtest** (not scheduled; each larger one is planned with the `planner` first):
- **The meta tree's content.** Open, to ask: the real content per direction, built from small nodes (each of the prototype's powers split into several); the final direction names *(idea: folklore names, D-103)*; whether Engineer and Summoner stay one direction; Unleash's redesign as a Momentum spender; whether the old wide kick comes back as a node *(idea)*; whether the first fight should teach each new skill when it's picked; whether a new character's first runs feel motivating or punishing; character slots (a New character button); a spending cap, endless growth, or mutually exclusive strong nodes far from the root *(ideas, `progression.md` → Changing your mind; decide once the tree has content and the pace is known)*; how a "fast character" is expressed *(four ideas in `progression.md` → Ideas for the directions, prototyped during the Rogue work)*; buff skills like Slay the Spire's Powers *(idea, same place)*.
  - In the code: nodes are data in `src/content/tree.ts` (kind, parents (inward neighbours), direction (none: trunk), cost, modifiers or a build); keyword terms in `src/content/keywords.ts`; positions in `src/content/treeLayout.ts`; what a node does in a fight is a `Build` in `src/content/brawl.ts` (`weapon`, `adds`, `skills` patches with `add` for small steps, `modifies` by tag, `triggers`, `mastery`). Rules in `src/logic/tree.ts`; `treeProblems` checks a tree (a big node must have mastery). Run `npm test` after adding nodes.
- **Mastery:** a mastery for every other skill node (Dash, Brace, Bow, Pierce, Bow aim, Reaper), drawn small until then; do the goals fill at a good pace?
- **Augments** (D-138): **revisit the list, especially the direction augments, after each direction's tree is designed:** a direction's augments should help that direction's engine; today's are placeholders that only prove the system. Also open: once-per-run saves *(idea)*.
- **Equipment** (D-128, D-130): real items, and whether runs got too hard (below).
- **More enemy kinds** (D-118 to D-122 built, placeholder looks). Open: on a phone held upright the board is small and enemy markers are hard to read; when the first real boss comes; a bomber that explodes on death *(idea)*.
  - In the code: the `add-content` skill lists every place a new enemy touches (`Kind`, `ENEMIES`, `ENEMY_TEXT` in `src/content/brawl.ts`; `LOOK` in `src/render/brawlView.ts`; `enemyStrike` in `src/render/brawlMotion.ts`; AI flags `flanks`/`closesIn` in `src/logic/ai.ts`). Enemy attacks are `hit` effects with a tile pattern, which is what the danger tiles, badges and enemy hover show. New fights go in `FIGHTS` with a `tier`; check them with the bots (`run-sim`).
- **Loadout** *(idea)*: nodes that add slots (every build would take them, the same worry as a node cap).
- Later (the user decides): event rooms (postponed near the end); the rest of the stat design (enemy resistances, `design/stats.md`); more combat rules (frozen and other statuses, obstacles that can be created).

## Open questions

Each is tagged: **director, now** (the user can answer today; a recommended answer is given), **when building X** (decided as part of that work), or **playtest** (the user's play decides).

**Director, now:**
- Stats: should Healing Bonus also boost rests? *Recommended: no.* It stays the unit's own healing (Lifesteal, heal triggers); healing outside fights belongs to augments (D-138) and rests are part of the run's economy, which depth 2 already tunes.
- Stats: back attacks judge a hit by its direction; radial hits (Unleash, the Sentry) already judge each victim by where it stands. Should cones and arcs judge each victim too? *Recommended: yes,* one rule for every wide pattern, so a sweep that reaches around an enemy's back crits it.
- Tree screen: the faint coloured slice behind each direction (D-111), which you're not fond of. *Recommended: remove it now* and let each direction's node colour carry it until the tree gets art.

**When building X:**
- Block (D-157): the hero's placeholder (Brace or a separate skill) and whether a Block depth rule replaces depth 9: from the Block plan.
- Rogue: crits are back attacks, dazed targets and targets winding up (`stats.md`); planned redesign: back attacks become a separate bonus, crits come only from statuses such as Dazed (or a new Vulnerable). The fast character (`progression.md` → Ideas for the directions).
- Directions (natures, D-159): should a status add up when reapplied instead of refreshing (today the longest duration and highest potency win), e.g. Bleed from Sharp attacks?
- Directions (Engineer, explosives): friendly fire, e.g. a keyword for hits that hurt everyone; obstacles that can be created (a barricade). Kegs can already be destroyed.
- The tree's content and pace: what extra points do once a character is capped, if there's a cap (the spending-cap and endless-growth ideas in `progression.md`).
- Real items: are item sizes right (+4 Power is +40% damage at Power 10, against +15 Max HP)?

**Playtest:**
- Depths: after the rule rework (D-154), how do depths 5-10 feel? Bots: a careful player's strong Dash tree wins 33% at depth 10 (93% at depth 1); casual bots die by room 3 from depth 5.
- Acts: is HP the right pressure across three acts (100 HP, rests heal 30%, a full heal between acts)?
- Runs got harder when equipment replaced the level-up stat bonuses (D-128, D-130); bots fill about 1 of 3 gear slots a run. Not balanced yet: more gold, cheaper items, or more drops?
- The learning aid (HP costs on every tile) stays off by default (D-094); keep watching that working out the damage yourself stays fun.
