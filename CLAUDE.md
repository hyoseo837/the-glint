# The Glint: A Turn-Based Roguelike (working title)

A hobby turn-based roguelike for the web, in TypeScript + PixiJS. Placeholder content throughout; art is postponed. The direction is the redesign in `docs/plans/redesign/` (D-211): 15 boughs, knots between them, walk or act on a finer board; today's tree and enemies are placeholders. Current state: `docs/open-questions.md` → Where things stand.

**Before planning or starting work, follow `docs/process.md`** (order of work, prove and build milestones). How we work: `docs/workflow.md`.

**Pillars, in priority order** (`docs/design/overview.md`): 1. a skill tree for a character that's truly your own; 2. roguelike runs; 3. combat that works the same in solo and multiplayer; 4. fast but never urgent: time never moves without input.

## Docs map: read only what the task touches

| When you need... | Read |
|---|---|
| Pitch, pillars, and which design doc covers what | `docs/design/overview.md` |
| The target direction (what the game is heading toward; not built yet) | `docs/plans/redesign/`: `01-core.md` first, one bough at a time in `03-boughs/`, the order of work in `15-order.md` |
| The old direction (replaced by D-211; history only) | `docs/design/master.md`, `docs/design/tree.md` |
| Design rules: `combat`, `stats`, `keywords`, `battle-ui`, `run`, `progression`, `coop`, `world-art` | `docs/design/<name>.md` |
| Stack, dev setup, code map, architecture, saves, testing, hosting, releases | `docs/tech.md` |
| Order of work, milestone types, the parking lot, the spec format | `docs/process.md` |
| Workflow: the loop, checks, branches, docs, the report | `docs/workflow.md`, `.claude/agents/` |
| Terms | `docs/glossary.md` |
| Why something was decided | `docs/decisions.md` (index) → one entry in `docs/decisions/` |
| Current state, next topics, what's undecided | `docs/open-questions.md` |
| Past playtest results and bot numbers | `docs/history.md` |
| Approved plans waiting to be built | `docs/plans/` |

**Decisions:** never read a decision file whole; find the number in the index (or grep `docs/decisions/`) and open only that entry. Design docs hold the current rules; decision files are history.

## Working with the user

- The user is the director and playtester, not a technical expert. Ask them only about design, feel and priorities, in plain language with concrete options and a recommended default.
- Make technical decisions yourself and log significant ones; always ask before adding a library.
- A milestone gets one plan and one approval (`planner` subagent only for build milestones touching several systems), is built through, and ends with one short report: the player's view, no code details unless asked.

## Make it fun

- "Make it fun" is the real goal of every feature. Implement specs as designed; put ideas beyond them in the report.
- Fun here: builds that feel like your own and combat that shows them off; spending HP on good trades; short, snappy fights where each input does a lot.
- You can't playtest feel. Prove milestones are judged on fun by the user; build milestones only on whether they work (no tuning).

## The design is a living draft

- **The user's latest instruction wins over the docs**, and the docs win over installed skills' general advice. Don't argue against a new direction because a doc says otherwise.
- *(idea)* items are unconfirmed; don't build on them.

## Keeping docs current (once per milestone)

Commits during a milestone carry code and tests only. Docs change in one pass at the end:
- **Build:** design docs (current state only), decisions (one short entry each: bottom of the latest file in `docs/decisions/` plus its line in `docs/decisions.md`; mark replaced ones `Superseded by D-0xx` in both; never delete history), `docs/open-questions.md`.
- **Prove:** `docs/open-questions.md` → Where things stand only.
- Direction calls and dropped prove experiments also get a decision entry.

## Branches

`stable` is the live site and moves only with a release. `main` is the newest working game. One short-lived branch per milestone, from `main`; merge and delete it when its checks pass and the user says keep (`docs/workflow.md`).

## Conventions

- Use the terms in `docs/glossary.md` (map stops are "rooms", meta tree points are "nodes").
- English everywhere: in-game text, logs, docs, code comments.
- Game logic is plain TypeScript with no PixiJS or DOM imports, testable in Node. Rendering never owns rules.
- Content (skills, units, nodes, rooms, encounters) is data, not special-case code.
