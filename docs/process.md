# Process: phases and milestones

How The Glint is built, in order. Read this before planning or starting any milestone. The user's latest instruction still wins.

## The rule

**Build each thing once, in its phase.** Work that a later phase will redo (numbers, looks, placeholder variety) is waste. If a task needs something from a later phase, use the cheapest stand-in and move on.

## Phases

| #   | Phase             | Goal                                                                          | Done when                                                                            |
| --- | ----------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 1   | **Systems** (now) | Every rule and structure the full game needs works end to end, with stand-ins | The systems list below is built and the user has played a full run through all of it |
| 2   | **Content**       | Real directions, enemies, augments, items, bosses                             | Every direction and act has its real content                                         |
| 3   | **Balance**       | Numbers, prices, pacing, difficulty                                           | Bots and playtests hit the targets in `progression.md`                               |
| 4   | **Polish**        | Art, animation, sound, feel, text                                             | The user signs off                                                                   |

The user decides when a phase ends. Phases don't overlap, with one exception: the first direction of the content phase (Rogue, D-148) is a **content slice** that proves how a direction is made; the others follow its template.

### Systems phase list (the user can change it)

Built: the brawl, the run (one act), the meta tree, loadout, mastery, equipment, augments, depths, Block, saving.
Left: acts 2-3; character slots; back attacks as their own bonus (crits from statuses only); any statuses and obstacles a direction will need (Vulnerable, created obstacles); enemy resistances if kept; event rooms (or the user drops them).
Not in this phase: co-op (postponed).

### What each phase does and doesn't do

|                              | Systems                                  | Content                                               | Balance                     | Polish      |
| ---------------------------- | ---------------------------------------- | ----------------------------------------------------- | --------------------------- | ----------- |
| New rules and structures     | yes                                      | only if content can't work without one; ask first     | no                          | no          |
| Content                      | one stand-in per kind; reuse what exists | yes                                                   | no                          | no          |
| Numbers                      | any number that runs                     | first guesses                                         | **yes**                     | small fixes |
| Looks (colours, art, motion) | reuse existing; text labels are fine     | reuse; a new look only when the old one can't show it | no                          | **yes**     |
| Bot runs                     | crash checks, short                      | crash checks                                          | **yes, full**               | spot checks |
| Tests                        | rules and structure                      | each content piece loads and works                    | targets as tests, if useful | none new    |
| Browser check                | only when the screen changed             | same                                                  | no                          | yes         |
| Docs                         | the rule, one line per stand-in          | the content                                           | the numbers                 | none        |

**Tests never pin a stand-in number.** Test "depth 9 gives enemies Block every turn", not "exactly 5". Loosen old tests only when touching them anyway.

## The parking lot

Anything that belongs to a later phase goes to `open-questions.md` → **Later**, under its phase, as one line. Then the work continues without it. This includes the user's own ideas during a build, unless they mark them **urgent**. At the start of each phase the user goes through its parking lot.

## A milestone, step by step

1. **Design** (the user, in a separate design chat): settles what the milestone does and hands over a **spec** in the format below.
2. **Plan** (`planner`, for anything bigger than a small fix): reads the spec, the docs it needs and the code; returns tasks, each with its check. Checks the plan against this file: anything outside the current phase is cut and parked.
3. **Approve** (the user, once). The approved plan is saved in `docs/plans/<name>.md`.
4. **Build** (manager + `coder`, `workflow.md`): no reports in between. Stand-in details and technical calls are Claude's. Stop only for a question that changes the game's direction; collect the rest.
5. **Report** (once): what changed for the player, the functional checks to try, the calls Claude made, the collected questions, what was parked. Then the plan file is deleted and the session is cleared.
6. **Playtest** (the user): one batch of feedback, which starts the next milestone.

## Spec format (what the design chat hands over)

```
## Milestone: <name>   Phase: <systems | content | balance | polish>
**Goal:** 1-2 sentences, for the player.
**Rules:** what happens, step by step, using glossary terms.
**Decided:** design calls made in the design chat → log each as a decision.
**Stand-ins:** what may stay placeholder, and how little is enough.
**Saves:** does an old save still load? What happens to a run in progress?
**Done when:** functional checks the user will try.
**Out of scope:** what not to touch, and what to park.
**For the planner:** questions to check in the code before planning.
```

If a request arrives without a spec, the manager writes it in this format first (a few lines) and shows it with the plan.
