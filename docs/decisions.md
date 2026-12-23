# Decisions

What still holds, for the new game (D-211) or for how we work. A new decision is added here, in one or two lines, with the next number; a replaced one is removed.

The full log (D-001 to D-210, with reasons and everything since replaced) is in git history: `git show ffb8f18:docs/decisions.md`, entries in `docs/decisions/` at the same commit. Old numbers in code comments point there.

## The game

- D-002 Combat is on a hex grid.
- D-004 One large tree for everybody; no class lock.
- D-007 English everywhere: in-game text, logs, docs, code comments.
- D-009 The run map is a branching room map, fully visible.
- D-010 Map stops are "rooms"; tree points are "nodes".
- D-015 A run is 3 acts, about an hour and a half; fights are short; a run can be saved mid-way.
- D-018 Co-op is postponed.
- D-023 Name: The Glint: A Turn-Based Roguelike (working title).
- D-044 No fog of war: the whole board is always visible.
- D-064 Turn-based: time never moves without input.
- D-065 Bosses are Korean folklore monsters.
- D-066 Art waits; later, AI pixel art as working art, replaced by hand.
- D-074 Pushing an enemy moves its shown attack with it.
- D-078 Hits are trades; fast but never urgent (the pillars, `design/overview.md`).
- D-084 The tree changes only between runs.
- D-089 The player chooses each run's depth; enemies don't scale with the character.
- D-090 Ten depths.
- D-094 Desktop browser with a mouse comes first; touch keeps working.
- D-095 Reference games: Hades, Slay the Spire, Path of Exile.
- D-102 Each depth is unlocked by winning the one before.
- D-127 A character brings 4 skills besides a free basic attack.
- D-133 Counts are numbers on an icon, never repeated pips.
- D-145 Never two rests or two elites in a row on a route.
- D-158 An End Turn button.
- D-196 The tree only splits, never merges.
- D-211 Direction: the redesign in `plans/redesign/` (boughs, walk or act on a finer board, enemies with a rhythm) replaces the six directions, their trees and the placeholder enemies.

## Tech

- D-020 A web game in TypeScript + PixiJS.
- D-024 npm, Vite, tsc, `node:test`.
- D-025 Developed in WSL, Node through nvm.
- D-026 SemVer: MAJOR breaks saves, MINOR adds, PATCH fixes; 0.x while in development.
- D-047 Public repo, MIT license.
- D-072 Project skills `pixijs` and `webapp-testing`; Playwright for browser checks, outside `package.json`.
- D-091 https://glint.hyoseo.dev is Cloudflare Pages from the `stable` branch.
- D-099 Tests live in `tests/`.

## How we work

- D-067 The user directs and playtests; Claude makes the technical calls.
- D-069 Ask before adding a library.
- D-071 "Make it fun" is the goal of every feature.
- D-161 Placeholder details are Claude's call; ask only about direction and feel.
- D-168 Save tokens: at most 3 screenshots, no re-runs just to confirm, short docs.
- D-171 One session; prove and build milestones ordered by risk; docs once per milestone (`process.md`, `workflow.md`).
- D-210 `stable` is the live site; `main` is the newest working game; one short-lived branch per milestone.
- D-212 The decision log is this one short list; the old index and files are gone.
