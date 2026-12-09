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
- **committed** (on a skill with a cooldown): its cooldown starts when the action fires, or at the moment it is interrupted or cancelled (built; no content uses it yet).
- In the fights today: the hero's attacks are chip, so only Kick interrupts (the brute's stomp); the chief's stomp is unflinching.

## Statuses (built)

A hit can apply any number of statuses, each with a duration in ticks and a potency. Each status is a rule made of optional hooks, so new ones (frozen, ...) are one entry in `src/logic/statuses.ts`. These hooks are an early form of triggered effects (`stats.md` → Effect system).

| Status | Effect |
|---|---|
| **bleed** | lose *potency* HP at each tick end |
| **weak** | deals *potency* % less damage per hit |
| **vulnerable** | hits against it are **crits** (120% damage by default, `stats.md`) |
| **stun** | can't act; applying it cancels the current action (even unflinching) |
| **rooted** | can't step (forced movement and Dash still work); a step already under way is blocked. On the hero it's "netted": a net at your feet and a line in the top bar. With nothing else to do, you can **Wait** (tap yourself) so the turn passes (D-118). |

- **Duration:** counts tick ends, starting after the tick it was applied in. Stun 1 = the unit loses its next tick.
- **Reapplying** refreshes to the longest duration and the highest potency (placeholder).
- Statuses are debuffs, not stats. Bleed is flat damage per tick. Weak reduces the damage the unit deals by a percentage (Power stays the same).
- **Tenacity** shortens every status applied to the unit (rounded up), since all of them are debuffs today.
- **Guard** (D-120): a sentry's reaction, outside the turn order. While it's idle and able to act, anything that ends a step, a dash or a push next to it (coming from farther away) is hit at once, whichever side it's on; the sentry then rests through the next turn.
- Windup and recovery are phases of an action, not statuses, but statuses act on them: stun cancels the action, rooted blocks a step.

## Knockback (built)

- `knockback: n` on a hit pushes each surviving unit hit up to *n* tiles along the hit's direction, stopping at a unit, an obstacle or the board edge. Stopped by something, it takes `collide` % of the attacker's Power (so does a teammate it was pushed into), and a rock, keg or edge can daze it (`combat.md` → Combos).
- A hit with knockback on a keg pushes the keg instead: it slides and explodes where it's stopped (`combat.md` → Combos).
- A pushed unit's own attack **moves with it**: same direction, from its new tile. Pushed out of reach, it misses and is left recovering; a long-reach attack can still hit.
- Knockback alone never cancels an attack. Only interrupts and stun do.

## Planned

- **frozen** and more statuses.
- **swift**: actions with no windup or recovery that don't advance time; limited by charges; players only (`stats.md`).

