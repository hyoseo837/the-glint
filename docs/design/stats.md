# Stats & effects

The one place for unit stats, damage, crits, cooldowns and how sources change stats. **Design only, not built yet:** the code still uses small placeholder numbers (hero 10 HP, flat damage per skill) and has no stats beyond HP and speed.

## Stat list

Start with few stats; add a new one only when two or more sources need it. Speed (enemy resolution order, `combat.md`) is a fixed unit property, not a stat.

| Stat | Effect |
|---|---|
| **Max HP** | Baseline around 100. |
| **Power** | The single damage stat for all attacks. Also scales healing and summons, so mixed builds aren't penalized. |
| **Defense** | Damage taken × 100 / (100 + Defense). Never makes a unit invulnerable. |
| **Haste** | % that shortens windups (below). Max 100%. |
| **Cooldown Reduction** | % that shortens cooldowns (rounded up). Max 100%. Mainly for builds whose skills have cooldowns. |
| **Lifesteal** | Heals for this % of damage dealt. No cap. |
| **Tenacity** | % that shortens debuffs on the unit (rounded up). Max 100%. Not related to interrupts. |
| **Crit Damage** | A crit deals this % of the hit's damage. Base 120%. |
| **Healing Bonus** | % added to healing done. No cap. |

- Everything except Max HP, Power and Defense is a percentage.
- Reduction stats (Haste, Cooldown Reduction, Tenacity) cap at 100% and are deliberately hard to get, so in practice they stay well below the cap.

## Haste

- Effective windup = ceil(baseWindup × (100 − Haste) / 100). Computed in integer math (no float rounding).
- Windup can reach 0 (with round-up, only at 100% Haste). That doesn't make the action Swift: it still spends its active tick, so it can't be used again in the same tick.
- Stepwise on purpose. Breakpoints are a feature: players work them out per skill, and meta tree builds can aim for them. A 3-tick windup needs 34% Haste to become 2 ticks; 4 ticks need 25%; 5 ticks need 20%.
- Haste does not affect recovery.
- Skill tooltips show the base and the effective windup; the player works out breakpoints.

## Damage

- One damage type; no physical/magic split.
- Attacks carry **tags** (melee, ranged, spell, fire, ...). Tags are used only for synergies (augments, nodes) and enemy mechanics.
- Enemy **resistances** are enemy specs (properties of specific enemies), not stats. They are conditional or temporary (e.g. resists spells only while its shield is up; melee or breaker breaks the shield), clearly visible, rare, and shown on the run map for elites. No hard counters to a whole build.

## Crits

- No crit chance, and no other random-chance stats.
- A crit deals Crit Damage % of the hit's damage (base 120%).
- Crits come only from guaranteed conditions or skill effects:
  - hitting a **vulnerable** target (vulnerable = "hits against this target are crits"),
  - **back attacks**,
  - hitting an enemy **mid-windup**,
  - skills that say they crit.

## Cooldowns

- Every skill has a cooldown, default 0 (none). Only strong skills get a real cooldown.
- The cooldown starts when the action fires (its first active tick).
- Cancelled or interrupted actions don't trigger the cooldown, unless the skill has the **committed** keyword: its cooldown starts even when the action is interrupted.
- Other timing changes come from upgrade rooms (per-skill windup/recovery numbers) and augments.

## Interrupt keywords (not stats)

Interrupts are decided by keywords, not stats: **chip** (hit never interrupts), **unflinching** (windup ignores normal hits), **breaker** (interrupts normal and unflinching windups). Rules: `keywords.md`.

## Movement

- No Move stat. Basic movement is always 1 tile per move action.
- Mobility comes from Swift steps and dash/leap skills, with charges and cooldowns set by skills, nodes and augments.

## Swift actions

- Keyword **swift**. No windup and no recovery. A swift action resolves at once without advancing time; the player then acts again in the same tick.
- Limited by **charges**, and at most one swift action per tick.
- Players only; enemies never use Swift actions.
- Mainly utility (instant one-tile step, stance switch, marking), not damage.

## Effect system

How anything changes stats. Three layers, shared by augments, nodes, equipment and potions:

1. **Stats:** the list above, plus numeric effects reused by two or more sources.
2. **Modifiers:** one shared way for any source to change stats.
3. **Triggered effects:** event → condition → effect (e.g. onInterrupt, onHit, onWindupStart, onKill, onCounter).

- Rule: a number used by two or more sources becomes a stat; anything one-off or conditional is a triggered effect.
- An augment is data made of modifiers plus triggered effects. Common augments mostly use modifiers; rare and legendary ones use triggers.
