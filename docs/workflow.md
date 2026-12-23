# Workflow

How Claude and the user work. Order, milestone types and the spec format: `process.md`. Code map, commands, testing, hosting and releases: `tech.md`.

The scarcest resource is the weekly token limit, then the user's playtest time.

## The loop

1. The user sends one spec (`process.md`), designed in their design chat.
2. For a build milestone that touches several systems, Claude calls the `planner`; otherwise it plans itself. The plan is shown once; the user approves.
3. Claude builds it through in this session, without step reports. Stand-in details and technical calls are Claude's. It stops only for a question that changes the game's direction and collects the rest for the report.
4. One report at the end. The user then clears the session and sends the next spec.

The user doesn't send requests mid-build. If one arrives, park it in `open-questions.md` → Later and continue; switch tasks only if it says "urgent".

## One session

One main session (Sonnet, effort medium; `.claude/settings.json`) implements directly. The only subagent in the loop is the `planner` (Opus, effort high), for build milestones that touch several systems.

## Checks

- After each finished step: `npm test`, `npm run typecheck`, `npm run build`.
- While working only on the new fights, `npm run test:ground` (only `tests/logic/ground`) stands in for `npm test`. Run all tests before merging into `main`, or when shared code changed.
- Don't write a test for every node: test the rules, and let the bots over every build catch the rest.
- Browser check only when the screen changed, at most 3 screenshots, never re-run just to confirm.
- Bot runs (`run-sim`) are short crash checks, unless the milestone is about balance. Report summary lines only.
- No new libraries without the user's yes.

## Branches and commits

- **`stable`** is the live site: it moves only with a release the user asks for (`tech.md` → Versioning).
- **`main`** is the newest working game: finished work goes there (D-210).
- One short-lived branch per milestone, from `main`: `feature/<name>` (build) or `prove/<name>` (prove). When its checks pass and the user says keep, merge it into `main` and delete it, local and remote. A dropped prove branch is deleted once the user confirms.
- An urgent fix for the live site branches from `stable` (`tech.md` → Versioning).
- **Commit and push each finished step without asking** (the user's standing rule, 2026-12-09). The user playtests locally with `npm run dev` in WSL, not on branch previews (2026-12-14): don't spend effort on deploying or checking them unless asked.

## Docs: once per milestone

- During a milestone, commits carry code and tests only.
- **End of a build milestone:** one docs pass: design docs, decisions, `open-questions.md` → Where things stand.
- **End of a prove milestone:** only Where things stand.
- Decisions (`decisions.md`) are for build milestones, direction calls and dropped prove experiments: a line or two each.

## The report

At most about 15 lines, no process details:

- What changed for the player, the branch to check out and what to try. No preview link.
- What to try: functional checks, or for a prove milestone the fun question to judge.
- Calls Claude made.
- Collected questions.
- What was parked.

## Sessions

At the start, read `CLAUDE.md` and `open-questions.md` → Where things stand only, then only what the task needs.
