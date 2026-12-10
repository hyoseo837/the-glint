---
name: add-content
description: Add game content to The Glint as data - a tree node, an enemy, attack, status, obstacle or fight - with tests and doc updates. Use when the user asks for a new node, enemy, attack, status effect or fight.
argument-hint: "[what to add]"
effort: medium
---

Add this content: $ARGUMENTS

Content is data. If it can't be expressed with the existing data fields, it needs a new rule: stop and tell the user in plain language what rule is missing, rather than writing special-case code.

## Where things go

| Adding | Put it in | Also |
|---|---|---|
| Tree node | `NODES` in `src/content/tree.ts`, its spot in `LAYOUT` (`src/content/treeLayout.ts`) | Kind (small: stats or a small change to one skill; big: changes a rule), parents (its inward neighbours, in the same direction or the trunk: nothing links two directions, D-105), `direction` (none: trunk), cost, keywords. Stats go in `modifiers`; anything else is a build (next row) named by `build`. Rule: a node never makes another node useless (D-097). `treeProblems` (tested) catches broken links. |
| What a node does in a fight (a build), or an attack | `BUILDS` in `src/content/brawl.ts` (attacks via `lineAttack`) | `weapon` adds an attack; `adds` a skill; `skills` patches one skill (`add` numbers so small steps stack); `modifies` goes by tag (melee, projectile, spell); `triggers`. Its card text: `ATTACK_TEXT` / the build's `text`. Write keyword terms exactly as listed in `src/content/keywords.ts` (a test checks), so the node links to the others that use them. |
| Enemy | `src/content/brawl.ts` (`Kind`, `ENEMIES`, `ENEMY_TEXT`) | Its look: `LOOK` in `src/render/brawlView.ts` (required: drawing an enemy without one crashes), its attack effect in `enemyStrike` (`src/render/brawlMotion.ts`). AI flags `flanks` / `closesIn` are set in `createBrawl`. Its attack should be a `hit` effect with a tile pattern: danger tiles, the badge and the enemy hover read those. Give it one clear answer (the player's counter) for the Enemies table in `combat.md`. |
| Fight | `FIGHTS` in `src/content/brawl.ts` | Its `tier` (fight, elite, boss) puts it on the run map; no tier = practice only. |
| Obstacle | `src/content/obstacles.ts` | Its look: `OBSTACLE_LOOK` in `src/render/board.ts`. |
| Status | `src/logic/statuses.ts` (`StatusId`, `STATUS_RULES`) | The one kind not in `src/content`. Its popup text: `STATUS_TEXT` in `src/render/popups.ts`. A status needing a new hook is a new rule (see above). |

## Steps

1. Read `docs/design/combat.md`, plus `keywords.md` and `stats.md` for skills and statuses, and the closest existing content as a model.
2. Missing numbers: choose sensible ones near the existing content and list them in the summary as guesses to tune. Ask only if the idea itself is unclear.
3. Add the data.
4. Add a `node:test` test for what's distinctive (the hit tiles, the interrupt, the status effect, that the fight sets up), in `tests/`, which mirrors `src/`: e.g. `tests/logic/brawl.test.ts`, `tests/logic/statuses.test.ts`. Don't test that numbers equal themselves.
5. Update the docs that list content (inside a milestone: in its one docs pass at the end, `docs/workflow.md`): fights in `docs/design/battle-ui.md`, nodes in `progression.md`, builds and enemies in `combat.md`, statuses in `keywords.md` and `docs/glossary.md`. A new design rule or direction also needs the `record-decision` steps.
6. Run `npm test`, `npm run typecheck` and `npm run build`. For a new fight or enemy, also run the bots on it (`node .claude/skills/run-sim/brawl.ts 8 none naive,trader <fight name>`) to catch crashes.

Finish with what the player will notice and what to try in the game, and say that visuals weren't checked in a browser. Don't commit unless asked.
