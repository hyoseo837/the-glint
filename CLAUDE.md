# The Glint: A Turn-Based Roguelike (working title)

A hobby turn-based roguelike for the web. Stage: **v0.3.0, the Momentum brawl inside a one-act run, with the meta tree** (one-tap turns against a crowd, a branching map with fight/elite/rest/shop/boss rooms, a lobby with the tree and a loadout of skill cards, equipment, node mastery, augments as the run's engine, saving mid-fight, results shown only on request). Placeholder content throughout. Next: difficulty depths, then the tree's content and more enemy kinds. Art is postponed.

**Pillars, in priority order** (details: `docs/design/overview.md`):
1. A skill tree complex enough to build a character that's truly your own.
2. Roguelike runs.
3. Combat that works the same in solo and multiplayer.
4. Fast but never urgent: playable in a library or during a class. Time never moves without input.

Stack: TypeScript + PixiJS (see `docs/tech.md`).
Dev environment: WSL + nvm (`nvm use`), project on the WSL filesystem, dev server opened from the Windows browser via localhost (see `docs/tech.md`).

## Docs map: read what the task touches, not everything

| When you need... | Read |
|---|---|
| The pitch, pillars, and which design doc covers what | `docs/design/overview.md` |
| Combat rules: turns, the hero, powers, combos, enemies | `docs/design/combat.md` |
| Stats, damage, crits, cooldowns, effect system | `docs/design/stats.md` |
| Action keywords, statuses, interrupts | `docs/design/keywords.md` |
| Battle controls, playback, feedback, the fights | `docs/design/battle-ui.md` |
| Run map, rooms, levels, shop | `docs/design/run.md` |
| Meta tree, points, account identity | `docs/design/progression.md` |
| Co-op / world & art | `docs/design/coop.md`, `docs/design/world-art.md` |
| Stack, architecture rules, testing | `docs/tech.md` |
| Workflow and manager mode: the `planner` and `coder` subagents | `docs/tech.md` → Workflow, `.claude/agents/` |
| Term definitions | `docs/glossary.md` |
| Why something was decided, or what was rejected | `docs/decisions.md` (index) → one entry in `docs/decisions/` |
| What's still undecided | `docs/open-questions.md` |
| Approved plans waiting to be built | `docs/plans/` |

**Decisions:** never read the decision files whole. Find the number in the index `docs/decisions.md` (or grep `docs/decisions/`) and open only the entry you need. The current rules live in the design docs; the decision files are history.

## Resuming work

- Current state and the suggested next steps: `docs/open-questions.md` → Next topics.
- How to run, code map, workflow (feature branches, commit/merge only when asked), save keys, browser checks, preview addresses and releases: `docs/tech.md`.

## Working with the user

- The user is the director and playtester, not a technical expert. They decide what's fun, the design direction and priorities.
- Make technical decisions yourself (architecture, code structure, tests). Log significant ones in `docs/decisions.md` with the reason; don't ask for approval on them. The exception: always ask before adding a library.
- Ask the user only about design, game feel and priorities, in plain language with concrete options, not code.
- For larger features, propose a short plan first, using the `planner` subagent (what changes for the player, rough steps), then proceed after approval.
- After finishing work, summarize what changed from the player's point of view and what to try in the game. Skip code details unless asked.

## Make it fun

- Treat "make it fun" as the real goal of every feature, not just "make it work". Use your game design knowledge: you may adjust numbers, add feedback, or propose changes beyond the request if they make the game more fun, as long as they fit the pillars (`docs/design/overview.md`).
- Fun in this game means: builds that feel like your own and combat that shows them off; spending HP on good trades, not avoiding every hit; short, snappy fights where each input does a lot.
- You can't playtest feel, so for every change say what should feel fun, what to try, and what to watch for. The user judges the feel and gives feedback. **During the systems phase (D-167)** "what to try" is functional checks only, with no tuning; feel and balance wait for the real enemies and directions.
- Big deviations from the request still go through a short plan first.

## The design is a living draft

- Everything in `docs/` can change at any time. **The user's latest instruction always wins over the docs.**
- Don't argue against a new direction because a doc says otherwise, and don't steer work back toward the docs unprompted.
- Items marked *(idea)* are unconfirmed suggestions. Don't build on them as if they were decided.
- Installed skills give general advice. When a skill's guidance conflicts with this project's docs (e.g. deterministic enemy AI, turn-based clock, logic/rendering split), the project docs win, and the user's latest instruction wins over both.

## Keeping docs current (required)

Stale docs act as wrong instructions, so whenever a decision is made or changed, in conversation or through work:
1. Update the affected design doc so it describes the **current** state only.
2. Add an entry at the bottom of the latest file in `docs/decisions/` and its line to the index `docs/decisions.md`. Mark any replaced entry `Superseded by D-0xx` (in its file and its index line); never delete history.
3. Remove answered items from `docs/open-questions.md`; add new ones.
4. Keep each doc short and focused on one topic. Split a doc when it grows too long.

## Conventions

- Use the terms in `docs/glossary.md` (e.g. map stops are "rooms", meta tree points are "nodes").
- English everywhere: in-game text, logs, docs, code comments.
- Game logic is plain TypeScript with no PixiJS or DOM imports, testable in Node. Rendering never owns rules.
- Content (skills, units, nodes, rooms, encounters) is data, not special-case code.
