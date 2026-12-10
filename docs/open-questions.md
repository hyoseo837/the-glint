# Open questions & next topics

Collected from the design docs. When one is answered, update the relevant design doc, record it in `decisions.md`, and remove it here.

## Next topics

**Where things stand (2026-12-09):**
- **Released:** v0.2.0 on https://glint.hyoseo.dev (`stable` = tag `v0.2.0`). **In progress:** `feature/meta-tree`, branched from `main`: the meta tree's structure, the lobby and characters (D-096 to D-133). Not merged, no version bump.
- **The game is the Momentum brawl** (D-092): one tap per turn against a crowd. Step and Punch for everyone; Kick (a one-enemy push, played as kick, slide, impact: D-107) from the tree's trunk; Dash (Rogue), Brace (Warrior) and Unleash (Mage); Momentum once the tree uses it; combos (daze, kegs that hurt everyone and slide when kicked, marks); intent badges and danger tiles; one-at-a-time playback that a tap skips. Details: `design/combat.md`, `design/battle-ui.md`.
- **The meta tree (first slice):** the lobby (start a run, the loadout: a free attack and 4 skill slots (D-127), the tree, practice), a tree screen that pans and zooms, picking connected nodes with meta points, free take-backs until the next run, one character saved apart from the run. The tree is six directions drawn around a ring, the trunk in the middle; each direction gives its own skills, nothing links two directions, links only point outward (D-103, D-105). Placeholder content only: a short trunk (two free stat nodes, Kick for 1 point, two stat nodes), stat stubs, Dash and the Dash chain (Rogue), Brace (Warrior), Unleash and Reaper (Mage), Bow, Long Shot, Free Aim and Piercing (Archer), the trunk's Mana node, Arcane Bolt and +1 Max Mana (Mage). Runs pay 1 point per room fought in, the one you fall in too, and 10 for a win (depth 1's numbers). No easing (D-104); instead every run's normal fights and elites ramp up by floor (D-106, D-109). Details: `design/progression.md`.
- **Results only on request** (D-094): hover an enemy for its attack tiles and damage; hover (touch: hold) a tile for what that tap would do. HP costs on every tile are behind the lobby's learning aid, off by default.
- **Run:** one act, 9 floors + boss, normal fights growing by floor, on a generated map (fight, elite, rest, shop, boss), HP carried over, a death ends the run, XP and level-ups, gold, two potions. Saved every turn and every room (`tech.md` → Persistence). Details: `design/run.md`.
- **Not built:** the tree's real content and augments' (placeholders only), character slots, difficulty depths, equipment, real bosses; event rooms are postponed near the end *(idea)*; there's no upgrade room (D-128).
- **Design direction:** reset on 2026-12-08 (D-078). The pillars, in order: the skill tree, roguelike runs, combat that's the same in solo and multiplayer, fast but never urgent (`design/overview.md`). Main references: Hades, Slay the Spire, Path of Exile (D-095). Main target: a desktop browser on Windows with a mouse; touch must keep working, without polish (D-094). Bosses will be Korean folklore monsters (D-065). Art is postponed (D-066).

**What playtests showed** (keep these in mind when designing):
- Builds that play differently are exactly the wanted style. Area damage and Wind felt great; walking freely felt more strategic than moving only by attacking and dashing (D-080).
- Seeing who does what matters: enemies act one at a time, chains go off link by link, and a tap skips (D-081).
- With results only on request, working out the damage yourself is fun and it's clear why you died (D-094). Difficulty comes from depths later, not from stronger enemies now.
- Sturdier enemies (D-114): the harder runs feel right and fights don't drag.
- The Bow nodes (Long Shot, Free Aim, Piercing) stay placeholders; the Archer direction gets designed properly later.
- Bots (`run-sim` skill, e.g. `node .claude/skills/run-sim/brawl.ts run 60 none,trunk,trunk+a-power+bow casual,trader`; trees are node ids), 2026-12-09, after sturdier enemies, arrows on kegs and the new Bow (D-112 to D-114), casual / careful, win rate and the usual room reached of 10: Step and Punch only 0% / 0%, room 2 / 4; free nodes and Kick 0% / 7%, room 3 / 6; the whole trunk 0% / 18%, room 3 / 7; trunk + Dash 18% / 98%; trunk + Brace 0% / 53%; trunk + Unleash 40% / 85%; trunk + Dash chain 23% / 100%; trunk + Bow 10% / 70%; + Long Shot 20% / 68%; + Long Shot + Free Aim 43% / 80%; trunk + Bow + Piercing 12% / 78%; all four Bow nodes 53% / 85%; trunk + Arcane Bolt 20% / 82%, + Max Mana 32% / 87% (Mana, D-116). With augments (D-117): the whole trunk 0% / 17%, + Dash 10% / 98%, + Bow 7% / 87%, + Arcane Bolt 22% / 88%: about the same, Bow a little stronger (the bots pick augments at random). With the Shieldbearer and Snarer fights (D-118): the whole trunk 0% / 23%, + Dash 15% / 97%, + Bow 13% / 78%, + Arcane Bolt 23% / 90%: no real change. With all six new enemies and three new elites (D-122): Step and Punch only 0% / 3%; the whole trunk 0% / 33%; + Dash 13% / 93%; + Bow 22% / 85%; + Arcane Bolt 35% / 97%; the Dash chain 32% / 97%. About as before; Arcane Bolt is the strongest placeholder. Runs take more turns (80-110 for the careful bot). Much harder than before the HP change (the whole trunk was 5% / 72%); a new character usually ends in room 2-4. Playtest: the difficulty feels right and fights don't drag; kept, no easing for early floors.
- Punch (20, or 30 on a crit) stays as it is (the user's call). Enemies are sturdy enough that small nodes never make one-hit kills (D-114): a goblin takes 3 Punches, 2 with crits; table in `design/combat.md` → Enemies.

**Next, in the order the user named: the meta tree (in progress), augments, more enemy kinds.** Each is a larger feature: plan it with the `planner` subagent, show the user the plan, and settle the design questions with them (recommended defaults) before building.

**1. The meta tree.** The structure is built (D-096 to D-104); next is the user's playtest of it, then content.
- Open, to ask: the real content per direction, built from small nodes (each of the prototype's powers split into several); the final direction names *(idea: folklore names, D-103)*; whether Engineer and Summoner stay one direction; Unleash's redesign as a Momentum spender; whether the old wide kick comes back as a node *(idea)*; whether the first fight should teach each new skill when it's picked; whether a new character's first runs (about halfway through the act, a few % wins, D-106) feel motivating or punishing; node costs and how stingy points are; character slots (a New character button); paid removal and a node cap *(ideas)*; how a "fast character" is expressed now that Haste does nothing.
- In the code: nodes are data in `src/content/tree.ts` (kind, parents (inward neighbours), direction (none: trunk), cost, modifiers or a build); keyword terms and their definitions in `src/content/keywords.ts` (a node's keywords are the terms its description uses); positions in `src/content/treeLayout.ts`; what a node does in a fight is a `Build` in `src/content/brawl.ts` (`weapon`, `adds`, `skills` patches with `add` for small steps, `modifies` by tag, `triggers`). Rules in `src/logic/tree.ts`; `treeProblems` checks a tree. Run `npm test` after adding nodes.

**2. Augments.** Built with placeholder content (D-117); since D-128 one comes at the start and one per level-up (3–4 a typical run). Open: the real augment list per direction (with the directions' content).

**2b. Equipment** (D-128, D-130): built with placeholder items (elite drops, 2 items per shop). Open: real items, and whether runs got too hard (below).

**3. More enemy kinds.** In progress (D-118), in this order: Shieldbearer and Snarer (built); Duelist and Glutton (built, D-119); Sentry (built, D-120); Summoner (built, D-121); the elites Shield wall, Gatehouse and Feast (built, D-122). All placeholder looks. The plan's details are in D-118.
- Open: on a phone held upright the board is small, and enemy markers are hard to read (true before these enemies too); elite traits for depths; when the first real boss comes; whether a bomber (explodes on death) comes later *(idea)*.
- In the code: the `add-content` skill lists every place a new enemy touches (`Kind`, `ENEMIES`, `ENEMY_TEXT` in `src/content/brawl.ts`; `LOOK` in `src/render/brawlView.ts`; `enemyStrike` in `src/render/brawlMotion.ts`; AI flags `flanks`/`closesIn` in `src/logic/ai.ts`). Enemy attacks are `hit` effects with a tile pattern, which is what the danger tiles, badges and enemy hover show; anything else needs those views extended. New fights go in `FIGHTS` with a `tier`; check them with the bots (`run-sim`).

**4. A limited skill loadout** (D-124, D-127, D-129): built. Choosing it in the lobby as cards dragged into slots, Punch or a weapon as the free attack, elite names on the run map. Next: the user's playtest. *(idea)* Nodes that add slots: every build would take them, the same worry as a node cap.

**5. Node mastery** (D-123, D-125), after the loadout and the in-run growth work (augments vs level-ups, equipment): decided, not built. Each major node gets its own condition as data on the trigger layer; the planner's first plan (counting uses) needs redoing for that. Pick two or three placeholder majors with different kinds of conditions.

**6. Node prices by a target pace** (D-126), after mastery: Claude proposes the target pace, sets prices to match, and reports from the bots the runs to finish the trunk, get a first big node and finish one route. Real economy tuning comes after acts 2-3, depths and real tree content: re-apply the same target pace then.



**7. UI backlog** (the user's requests, in this order after mastery and prices):
- **Equipment as slots:** Head, Body and Trinket shown as slots with the worn item in each, like the loadout's slots and cards, wherever gear is shown (map, drop screen, shop). Empty slots look empty.
- **A stat panel** on the side of the game screen (battle and map), always showing every stat (Max HP, Power, Defense, Lifesteal, Crit Damage, Max Mana, the rest). Hovering a stat explains where each part comes from (base, tree, augments, gear, potions), e.g. "Defense 30 = base 0 + tree 10 + Iron Helm 20", and for stats with a formula what it means in play ("you take 23% less damage"). Compact, so the board stays the focus; mouse first, touch hold-to-inspect.
- **Counts as numbers** (D-133): replace today's repeated pips and dots (shields, combo, Momentum and Mana over the hero, status stacks and durations) with one icon and a number.

After those (the user decides): difficulty depths (D-089, D-090, D-102); event rooms (postponed near the end); the rest of the stat design (swift actions, enemy resistances, `design/stats.md`); more combat rules (frozen and other statuses, obstacles that can be created).

## Open questions

- Battle UI: should the learning aid (HP costs on every tile) stay off by default? Revisit after more playtests (D-094). Playtest 2026-12-09: with results hidden until asked for, working out the damage yourself is fun, and it's clear why you died. Off stays the default for now.

- Combat: friendly fire (e.g. a keyword for hits that hurt everyone)?
- Combat: can obstacles be created (e.g. an engineer's barricade)? Kegs can already be destroyed.
- Combat: should bleed stacks add up?
- Tree screen, visual design for later: the faint coloured slice behind each direction stays for now, but the user isn't fond of it (D-111).
- *(idea, tried and removed, D-105)* Border zones between neighbouring directions; removed because they push everyone to the same blends. May fit once the tree has many more nodes.
- Run: is HP the right pressure across 10 rooms (hero has 100 HP, heal rooms give 30%)? Other heal sources (after fights, potions)?
- Run: forbid two heal or two elite rooms in a row on a route (Slay the Spire does)?
- *(idea)* Ten depths for now; with a large tree there may be more later.
- Progression: what do extra points do once a character is capped?
- Progression: besides free take-backs until the next run and starting a new character, should there be paid removal *(idea)*?
- Stats: swift actions need a rule change, since every action currently requires at least 1 active tick. What should the rule become?
- Stats: Haste and other speed stats do almost nothing in the brawl, so they're out of the rewards. When the tree is designed, how is a "fast character" expressed (e.g. sometimes acting twice in a turn)?
- Stats: should Healing Bonus also boost heal rooms (today it only boosts the unit's own healing, i.e. Lifesteal)?
- Stats: back attacks use the action's direction; should wide or sideways patterns judge each tile instead?
- Stats, for when the tree's content is filled in: crits still use the old rules (back attacks and hits during a windup crit). Planned redesign: back attacks become a separate bonus, and crits come from a status such as Vulnerable or Dazed. Code unchanged until then.
- Run: should potions stack (two Strengths = +6 Power) instead of refreshing?
- Run: are item sizes right (+4 Power is +40% damage at Power 10, against +15 Max HP)?
- Run: harder since equipment replaced the level-up stat bonuses (D-128, D-130). Bots, 60 runs, casual / careful: trunk 2% / 18% (was 0% / 33% before D-128), + Dash 3% / 88% (13% / 93%), + Bow 10% / 75% (22% / 85%), + Arcane Bolt 13% / 90% (35% / 97%). Bots fill about 1 of 3 gear slots a run (casual bots under 1); runs give 3–4 augments. The user said not to balance placeholders yet: their playtest decides (e.g. more gold, cheaper items, or a drop from every elite and the boss path).
- Augments: with the stat augments gone, a character with few skills has only about 5 placeholder augments to be offered, so late offers can shrink to 1–2 cards.
