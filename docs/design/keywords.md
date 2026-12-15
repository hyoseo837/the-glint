# Keywords, statuses & interrupts

Three kinds of tags, all data:
- **Keywords** are flags on an action (unflinching, chip) with a rule attached.
- **Statuses** are lasting conditions a hit puts on a unit (rooted, dazed, vulnerable, marked, rage).
- **Effect parameters** are one-off extras on a hit (knockback).

## Telegraphs and interrupts (built)

Every action has a windup, an active and a recovery part, counted in turns (ticks). The hero's actions land the turn they're tapped (0/1/0). Most enemy attacks land at once too (0/1/1). A few big ones are **telegraphed one turn ahead** (windup 1): the Brute's and the chief's stomp, the Glutton's bite, the Duelist's lunge, the Summoner's call. Their intent badge and danger tiles turn orange the turn before they land, red the turn they land (`battle-ui.md`).

A hit on an enemy that's still winding up **interrupts** it: the attack is cancelled, goes on no cooldown, a combo starts over, and "interrupted!" pops up. Two keywords stop that:

| Winding-up action | Hit | Interrupted? |
|---|---|---|
| no keyword | no keyword | yes |
| **unflinching** | no keyword | no |
| any | **chip** | no |

- **chip** (on the hit): deals damage but never interrupts. All the hero's line attacks and dashes are chip, so in practice **Kick and a Sentry's reaction** are what interrupt.
- **unflinching** (on the action being wound up): ordinary hits don't disturb it. The chief's stomp, and from depth 6 every wound-up attack in elite fights.
- Dazed cancels any action, unflinching or not.

## Statuses (built)

A hit can apply any number of statuses, each with a duration in turns and a potency. Each status is a rule made of optional hooks, so a new one is one entry in `src/logic/statuses.ts`. These hooks are an early form of triggered effects (`stats.md` → Effect system).

| Status | Effect |
|---|---|
| **rooted** | can't step (forced movement and Dash still work); a step already under way is blocked. On the hero it's "netted": a net at your feet and a line in the top bar. With nothing else to do, you can **Wait** (tap yourself) so the turn passes (D-118). |
| **dazed** | can't act. Applying it cancels the current action, and also makes the unit **Vulnerable**, after the hit or collision that dazed it (that hit doesn't crit). Kicking an enemy into a rock, a keg or the edge dazes it; Stunning Blow's melee hits daze. |
| **steadied** | just over Dazed: a Daze on it (or on a unit still Dazed) only makes it Vulnerable (D-189). Lasts its next turn. White chevrons. |
| **tripped** | made Vulnerable by a trip: Exploit and Off Balance count it. 1 turn. |
| **floored** | tripped by Inner Trip: the hero's next melee hit on it makes it Vulnerable again, with 50% more Crit Damage. 1 turn. |
| **pushed** | recently pushed: from the push until the end of the hero's next turn. |
| **weakened** | its next turn's attack deals *potency* % less (Glare, Shock Absorb, Disable); the strongest wins. |
| **vulnerable** | the next hit on the unit crits, which uses it up (`stats.md` → Crits). No timer, no stacking. Sources: Dazed, back attacks with Weak Spot, and several Rogue and Warrior nodes. |
| **marked** | explodes the next time it's hurt (Arcane Mark, off the tree). |
| **brittle** | Block it gains is halved (Pressure Point: 2 turns). |
| **rage** | deals *potency* % more damage; the Glutton's grows every turn it lives (D-119). |
| **bleed** | stacks (potency). As the enemies' turn ends, each deals 5 (at Power 10), past Block and shields; no hit, so no crit and not an Internal hit. 3 turns, adding stacks starts them over, up to 5 (Overbleed: no limit, 1 turn more). The unit that added it last lends its Power. |
| **chilled** | can't step on its next turn. |
| **sealed** | gains no Block (Meridian Block). |
| **afterimage** | passed by Shadow Leap with Piercing Slash: passing again the same turn makes it Vulnerable. Gone at turn end. |

- **Duration:** counts turn ends, starting after the turn it was applied in. Dazed 1 = the unit loses its next turn.
- **Reapplying** refreshes to the longest duration and the highest potency (placeholder).
- **Tenacity** shortens every status applied to the unit (rounded up), since all of them are debuffs today.
- **Guard** (D-120): a sentry's reaction, outside the turn order. While it's idle and able to act, anything that ends a step, a dash or a push next to it (coming from farther away) is hit at once, whichever side it's on; the sentry then rests through the next turn.

## Knockback (built)

- `knockback: n` on a hit pushes each surviving unit hit up to *n* tiles along the hit's direction, stopping at a unit, an obstacle or the board edge. Stopped by something, it takes `collide` % of the attacker's Power (so does a teammate it was pushed into), and a rock, keg or edge can daze it (`combat.md` → Combos).
- A hit with knockback on a keg pushes the keg instead: it slides and explodes where it's stopped (`combat.md` → Combos).
- A pushed unit's own attack **moves with it**: same direction, from its new tile. Pushed out of reach, it misses and is left recovering; a long-reach attack can still hit.
- Knockback alone never cancels an attack. Only interrupts and dazed do.

## Planned

- *(idea)* **frozen** and more statuses.
