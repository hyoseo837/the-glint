# Keywords, statuses & interrupts

Three kinds of tags, all data:
- **Keywords** are flags on an action (unflinching, chip, breaker) with a rule attached.
- **Statuses** are lasting conditions a hit puts on a unit (bleed, weak, vulnerable, stun, rooted).
- **Effect parameters** are one-off extras on a hit (knockback).

## Interrupts (built)

A hit on a unit that is in its **windup** interrupts (disturbs) that action, depending on the keywords of both sides:

| Caster's action (winding up) | Attacker's hit | Interrupted? |
|---|---|---|
| no keyword | no keyword | yes |
| **unflinching** | no keyword | no |
| any | **chip** | no |
| **unflinching** | **breaker** | yes |

- Only the **windup** can be interrupted; an action already active or recovering finishes.
- An interrupted action is **cancelled**; the unit is idle from the next tick.
- A hit can't be both chip and breaker (rejected as invalid data).

- **unflinching** (on the action being wound up): ordinary hits don't disturb it.
- **chip** (on the hit): deals damage but never interrupts.
- **breaker** (on the hit): interrupts even an unflinching windup.

## Statuses (built)

A hit can apply any number of statuses, each with a duration in ticks and a potency. Each status is a rule made of optional hooks, so new ones (frozen, ...) are one entry in `src/logic/statuses.ts`.

| Status | Effect |
|---|---|
| **bleed** | lose *potency* HP at each tick end |
| **weak** | deals *potency* less damage per hit |
| **vulnerable** | hits against it are **crits** (120% damage by default, `stats.md`). *Built as a placeholder: takes potency more damage per hit.* |
| **stun** | can't act; applying it cancels the current action (even unflinching) |
| **rooted** | can't step (forced movement still works); a step already under way is blocked |

- **Duration:** counts tick ends, starting after the tick it was applied in. Stun 1 = the unit loses its next tick.
- **Reapplying** refreshes to the longest duration and the highest potency (placeholder).
- Statuses are debuffs, not stats. Bleed is flat damage per tick. Weak reduces the damage the unit deals by a percentage (Power stays the same); the built placeholder is still flat −potency. Vulnerable changes to the crit rule when stats are built.
- Windup and recovery are phases of an action, not statuses, but statuses act on them: stun cancels the action, rooted blocks a step.

## Knockback (built)

- `knockback: n` on a hit pushes each surviving unit hit up to *n* tiles along the hit's direction, stopping at a unit or the board edge. No collision damage yet.
- A pushed unit's own tile-locked attack still lands on its original tiles.

## Planned

- **frozen** and more statuses; collision damage for knockback; Tenacity shortening debuffs (`stats.md`).
- **swift**: actions with no windup or recovery that don't advance time; limited by charges; players only (`stats.md`).
- **committed**: the skill's cooldown starts even when the action is interrupted (`stats.md` → Cooldowns).
