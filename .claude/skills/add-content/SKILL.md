---
name: add-content
description: Add game content to The Glint as data - a unit (enemy), skill/attack, status, obstacle or encounter/fight - with tests and doc updates. Use when the user asks for a new enemy, attack, status effect or fight.
argument-hint: "[what to add]"
effort: medium
---

Add this content: $ARGUMENTS

Content is data. If it can't be expressed with the existing data fields, it needs a new rule: stop and tell the user in plain language what rule is missing, rather than writing special-case code.

## Where things go

| Adding | Put it in | Also |
|---|---|---|
| Skill | `src/content/actions.ts` | A **player** skill also goes in `HERO.skills` (`units.ts`) and gets a key and button in `SKILLS` in `src/main.ts`. |
| Unit | `src/content/units.ts` | Enemy skills are tried in listed order; include a step skill or it can't walk. Its attack needs a posture in `LOOKS` in `src/render/postures.ts`, or it keeps threat tiles. |
| Encounter | `src/content/encounters.ts` | Its `tier` puts it on the run map automatically. Hero bottom-left, enemies top-right; 1-3 enemies in a normal fight. |
| Obstacle | `src/content/obstacles.ts` | Its look: `OBSTACLE_LOOK` in `src/render/battleView.ts`. |
| Status | `src/logic/statuses.ts` (`StatusId`, `STATUS_RULES`) | The one kind not in `src/content`. Its popup text: `STATUS_TEXT` in `src/render/popups.ts`. A status needing a new hook is a new rule (see above). |

## Steps

1. Read `docs/design/combat.md`, plus `keywords.md` and `stats.md` for skills and statuses, and the closest existing content as a model.
2. Missing numbers: choose sensible ones near the existing content and list them in the summary as guesses to tune. Ask only if the idea itself is unclear.
3. Add the data.
4. Add a `node:test` test for what's distinctive (the hit tiles, the interrupt, the status effect, that the fight sets up), next to the file it tests, e.g. `src/content/units.test.ts`, `src/logic/statuses.test.ts`. Don't test that numbers equal themselves.
5. Update the docs that list content: encounters and skills in `docs/design/battle-ui.md`, statuses in `keywords.md` and `docs/glossary.md`, unit numbers in `stats.md`. A new design rule or direction also needs the `record-decision` steps.
6. Run `npm test`, `npm run typecheck` and `npm run build`. For a new fight or enemy, also run the simulation (`node .claude/skills/run-sim/sim.ts`) to catch crashes.

Finish with what the player will notice and what to try in the game, and say that visuals weren't checked in a browser. Don't commit unless asked.
