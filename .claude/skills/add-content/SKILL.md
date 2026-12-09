---
name: add-content
description: Add game content to The Glint as data - an enemy, attack or power, status, obstacle or fight - with tests and doc updates. Use when the user asks for a new enemy, attack, status effect or fight.
argument-hint: "[what to add]"
effort: medium
---

Add this content: $ARGUMENTS

Content is data. If it can't be expressed with the existing data fields, it needs a new rule: stop and tell the user in plain language what rule is missing, rather than writing special-case code.

## Where things go

| Adding | Put it in | Also |
|---|---|---|
| Attack or power | `src/content/brawl.ts` (`BUILDS`, attacks via `lineAttack`) | A weapon adds an attack; modifiers go by tag (melee, projectile, spell). Its card text: `ATTACK_TEXT` / the build's `text`. |
| Enemy | `src/content/brawl.ts` (`Kind`, `ENEMIES`, `ENEMY_TEXT`) | Its look: `LOOK` in `src/render/brawlView.ts` (required: drawing an enemy without one crashes), its attack effect in `enemyStrike` (`src/render/brawlMotion.ts`). AI flags `flanks` / `closesIn` are set in `createBrawl`. Its attack should be a `hit` effect with a tile pattern: danger tiles, the badge and the enemy hover read those. Give it one clear answer (the player's counter) for the Enemies table in `combat.md`. |
| Fight | `FIGHTS` in `src/content/brawl.ts` | Its `tier` (fight, elite, boss) puts it on the run map; no tier = practice only. |
| Obstacle | `src/content/obstacles.ts` | Its look: `OBSTACLE_LOOK` in `src/render/board.ts`. |
| Status | `src/logic/statuses.ts` (`StatusId`, `STATUS_RULES`) | The one kind not in `src/content`. Its popup text: `STATUS_TEXT` in `src/render/popups.ts`. A status needing a new hook is a new rule (see above). |

## Steps

1. Read `docs/design/combat.md`, plus `keywords.md` and `stats.md` for skills and statuses, and the closest existing content as a model.
2. Missing numbers: choose sensible ones near the existing content and list them in the summary as guesses to tune. Ask only if the idea itself is unclear.
3. Add the data.
4. Add a `node:test` test for what's distinctive (the hit tiles, the interrupt, the status effect, that the fight sets up), next to the file it tests, e.g. `src/logic/brawl.test.ts`, `src/logic/statuses.test.ts`. Don't test that numbers equal themselves.
5. Update the docs that list content: fights in `docs/design/battle-ui.md`, powers and enemies in `combat.md`, statuses in `keywords.md` and `docs/glossary.md`. A new design rule or direction also needs the `record-decision` steps.
6. Run `npm test`, `npm run typecheck` and `npm run build`. For a new fight or enemy, also run the bots on it (`node .claude/skills/run-sim/brawl.ts 8 none naive,trader <fight name>`) to catch crashes.

Finish with what the player will notice and what to try in the game, and say that visuals weren't checked in a browser. Don't commit unless asked.
