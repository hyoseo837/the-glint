# Keywords & interrupts

Keywords are tags on actions (data, not special-case code). Each keyword's effect is a rule here; new keywords are added as data plus a rule.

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

## Planned keywords

To be defined: **knockback**, **weaken**, **vulnerable**, **bleed**, **stun**. Actions and hits must be able to carry any number of keywords, and status effects (weaken, vulnerable, bleed, stun) need to last on a unit over ticks.
