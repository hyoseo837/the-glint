# Process: milestones

How The Glint is built, in what order. Read this before planning or starting any work. The user's latest instruction still wins. Who does what, branches and the report: `workflow.md`.

## Order by risk

The biggest unknown goes first. Don't build around something that hasn't been shown to be fun.

| Order | Milestone | Type |
|---|---|---|
| 1 | Acts 2-3 (done) | build |
| 2 | Combat core: Swift, PP, the crit rework (done) | build |
| 3 | Tree rebuild toward the master design (D-178) | build |
| 4 | Each direction, Rogue first (D-148) | short prove, then build |
| 5 | Balance: numbers, prices, pacing, difficulty | build |
| 6 | Polish: art, animation, sound, feel, text | build |
| 7 | Co-op | later |

The user can change the order.

**Build order of the directions (2026-12-14):** Rogue rework A → Warrior rework → enemy redesign → v0.4.0 release → Rogue rework B → Archer → Mage → Cleric → Engineer.

## Systems are pulled by content

A new rule or structure is built only when a designed piece of content needs it. Ideas without such content wait in `open-questions.md` → Later, under "When content needs it".

**Numbers and looks stay last** (balance, polish). Until then, stand-ins reuse existing content and visuals, and any number that runs will do.

## Two milestone types

| | Prove | Build |
|---|---|---|
| Question | "Is X fun?" (one question) | Make a kept thing properly |
| Judged on | Feel and fun | Only "does it work" |
| Code | Fast, allowed to be thrown away | Kept |
| Branch | `prove/<name>` | `feature/<name>` |
| Tests | Only to catch crashes | Rules and structure |
| Docs | Where things stand only; notes in the plan file | One pass at the end |

**Tests never pin a stand-in number.** Test "depth 9 gives enemies Block every turn", not "exactly 5". Loosen old tests only when touching them anyway.

**A prove milestone ends with the user's verdict:**
- **Keep:** it becomes a build milestone.
- **Change:** another prove round.
- **Drop:** one decision line (what was tried, why dropped). The branch is deleted once the user confirms.

## The parking lot

Anything this milestone doesn't need goes to `open-questions.md` → **Later**, as one line, and the work continues without it. This includes the user's own ideas during a build, unless they write **urgent**. Before a balance or polish milestone, the user goes through its list.

## A milestone, step by step

1. **Spec** (the user, from a separate design chat), in the format below. Implement it; don't redesign it.
2. **Plan:** Claude, or the `planner` for a build milestone that touches several systems. Reads the spec, the docs it needs and the code; returns tasks, each with its check; cuts and parks what the milestone doesn't need.
3. **Approve** (the user, once). The approved plan is saved in `docs/plans/<name>.md`.
4. **Build:** all the way through, no reports in between. Stand-in details (enemies, upgrades, depth rules, D-161) and technical calls are Claude's. Stop only for a question that changes the game's direction; collect the rest.
5. **Report** (once, `workflow.md`). A build milestone's plan file is deleted; a prove milestone's stays until the verdict.
6. **Playtest** (the user): one batch of feedback or a verdict, then the next spec.

## Spec format (what the design chat hands over)

```
## Milestone: <name>   Type: <prove | build>
**Goal:** 1-2 sentences, for the player. Prove: the question to answer.
**Rules:** what happens, step by step, using glossary terms.
**Decided:** design calls made in the design chat → log each as a decision (build only).
**Stand-ins:** what may stay placeholder, and how little is enough.
**Saves:** does an old save still load? What happens to a run in progress?
**Done when:** functional checks the user will try, or what to judge.
**Out of scope:** what not to touch, and what to park.
**For the planner:** questions to check in the code before planning.
```

If a request arrives without a spec, write it in this format first (a few lines) and show it with the plan.
