# The Glint: A Turn-Based Roguelike (working title)

A hobby turn-based roguelike for the web. Stage: **early combat slice + first run map** (arena, clock, movement, hits, interrupts, facing, statuses, obstacles, enemy AI, stat system, one-act branching map with fight/elite/heal/shop/boss rooms, XP/levels/gold/potions built).
Stack: TypeScript + PixiJS (see `docs/tech.md`).
Dev environment: WSL + nvm (`nvm use`), project on the WSL filesystem, dev server opened from the Windows browser via localhost (see `docs/tech.md`).

## Docs map: read what the task touches, not everything

| When you need... | Read |
|---|---|
| The pitch, pillars, and which design doc covers what | `docs/design/overview.md` |
| Combat rules | `docs/design/combat.md` |
| Stats, damage, crits, cooldowns, Haste, effect system | `docs/design/stats.md` |
| Action keywords, statuses, interrupts | `docs/design/keywords.md` |
| Battle controls, playback, feedback, encounters | `docs/design/battle-ui.md` |
| Run map, rooms, levels, augments, shop | `docs/design/run.md` |
| Meta tree, points, account identity | `docs/design/progression.md` |
| Co-op / world & art | `docs/design/coop.md`, `docs/design/world-art.md` |
| Stack, architecture rules, testing | `docs/tech.md` |
| Term definitions | `docs/glossary.md` |
| Why something was decided, or what was rejected | `docs/decisions.md` |
| What's still undecided | `docs/open-questions.md` |

## Resuming work

- Current state and the suggested next steps: `docs/open-questions.md` → Next topics.
- How to run, code map, workflow (feature branches, commit/merge only when asked): `docs/tech.md`.

## The design is a living draft

- Everything in `docs/` can change at any time. **The user's latest instruction always wins over the docs.**
- Don't argue against a new direction because a doc says otherwise, and don't steer work back toward the docs unprompted.
- Items marked *(idea)* are unconfirmed suggestions. Don't build on them as if they were decided.

## Keeping docs current (required)

Stale docs act as wrong instructions, so whenever a decision is made or changed, in conversation or through work:
1. Update the affected design doc so it describes the **current** state only.
2. Add an entry to `docs/decisions.md`. Mark any replaced entry `Superseded by D-0xx`; never delete history.
3. Remove answered items from `docs/open-questions.md`; add new ones.
4. Keep each doc short and focused on one topic. Split a doc when it grows too long.

## Conventions

- Use the terms in `docs/glossary.md` (e.g. map stops are "rooms", meta tree points are "nodes").
- English everywhere: in-game text, logs, docs, code comments.
- Game logic is plain TypeScript with no PixiJS or DOM imports, testable in Node. Rendering never owns rules.
- Content (skills, units, augments, nodes, rooms, encounters) is data, not special-case code.
