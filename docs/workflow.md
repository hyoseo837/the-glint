# Workflow

How Claude and the user work. Code map, commands, testing, hosting and releases: `tech.md`.

## Sessions

- Start a fresh session (or `/clear`) after each milestone and after each report to the user.
- At the start of a session, read `CLAUDE.md` and `open-questions.md` → Where things stand only, then only what the task needs.

## Branches and commits

- One feature branch per step (`feature/<name>`), branched from `main`. **On feature branches, commit and push after each finished step without asking** (the user's standing rule, 2026-12-09). `main` matches the latest stable release (D-139): it's fast-forwarded with each release, not merged into between releases.
- The usual loop: build a step, check it, then commit and push the branch so the user can play its preview (`tech.md` → Hosting). They play, send notes, and the next round starts. `main` and `stable` move only through a release the user asks for (`tech.md` → Versioning).
- Every commit that changes a rule or the state of the game updates the docs in the same commit (`CLAUDE.md` → Keeping docs current), including `open-questions.md` → Where things stand.
- Ask the user about design rules before building them (offer a recommended default); record answers in the docs as part of the same change.
- After a change, tell the user what changed for the player, what to try and what to watch for, plus any call you made on your own that they may want to change.

## The systems phase (D-167)

- A feature is checked only for whether it works: no bugs, nothing missing, behaves as described. Feel and balance are judged later, once enemies and directions are really designed: no effort on tuning.
- "What to try" lists are functional checks (e.g. "Block appears, absorbs damage, and expires when it should"), not feel questions.

## Milestones (D-165)

Waterfall-style, one milestone at a time:
1. **The user settles the milestone's content.**
2. **Claude plans it** (the `planner` for anything big) and **the user approves once.**
3. **Claude builds it through without step reports**, in manager mode (one `coder` at a time, bundled tasks, commit and push each finished step on the feature branch). Claude decides placeholder and technical details itself and stops only for questions that change the game's direction; other questions are collected for the end.
4. **One report at the end** with the preview link: what changed for the player, what to try, the calls Claude made, the collected questions.
5. **The user playtests and sends feedback as one batch**, which starts the next round.
- New ideas that come up during a build go to the next milestone, unless the user marks them "urgent".

## Manager mode (active since 2026-12-10, D-140, D-141)

- Claude acts as the manager and **doesn't write code itself**. Claude owns the docs and `decisions.md`.
- Claude keeps the backlog in `open-questions.md` → Next topics, and hands **one item at a time** to **a single coding subagent** running in the background (never two at once). Bundle related small items into one task.
- The coding subagent is always **`coder`** (`.claude/agents/coder.md`, D-142). It changes only code, tests and content data; never the docs, never git. It runs the checks before reporting, returns design questions with a recommended default instead of deciding them, and ends with a short report. No new libraries: Claude asks the user.
- **When the coder finishes,** Claude trusts the checks it reported and only reads the diff, then commits and pushes the feature branch and starts the next item unless it needs the user's answer.
- **If the coder fails the same task twice,** retry once with effort high; if that fails too, escalate to the `planner`.
- Claude stays available for the user's messages the whole time.
- Anything big still goes through the `planner` subagent and the user's approval before it's handed out.
- **Plans waiting to be built** live in `docs/plans/` (one file per feature, deleted once built), so a new session can pick them up.
- **Placeholder details are Claude's call** (D-161): enemies, enemy upgrades and depth rules stay placeholders until the real themes and enemies are designed; Claude (or the coder) picks the recommended option and lists it in the report. Only questions that change the game's direction or how it feels to play go to the user.

## Keeping usage down (D-162, D-168)

- **Models:** the manager runs on Sonnet (`.claude/settings.json`); the `planner` on Opus, effort high; the `coder` on Sonnet, effort medium.
- **No re-checks:** the manager doesn't re-run tests, typecheck, build or a browser check the coder reported.
- **Browser checks** (coder and manager): only when the step changed what's on screen, at most 3 screenshots per check, never re-run just to confirm.
- **Bot runs** (`run-sim`): crash and sanity checks only (D-167). Short runs; report summary lines only, never the full output.
- **Reports to the user** stay short: what changed for the player, what to try, decisions made; no process details.
