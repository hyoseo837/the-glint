# Stats & effects

The one place for unit stats, damage, crits, cooldowns and how sources change stats. **Built** (`src/logic/stats.ts`, rules in `battle.ts`): every stat below, modifiers, Power/Defense damage, crits, Haste, cooldowns with committed, Tenacity, Lifesteal; attack tags and triggered effects (`src/logic/triggers.ts`). **Not built yet:** swift actions, enemy resistances.

## Built numbers and rounding

- Every unit starts from base stats: Power 10, Defense 0, Crit Damage 120%, everything else 0. Content sets only what differs: the hero has 100 HP and Crit Damage 150% (`HERO_STATS`), enemies 100% (no crits).
- **Skill damage is a % of Power:** a hit deals Power × skill% / 100 (Punch 200% of Power 10 = 20). The same rule will scale healing and summons.
- Damage pipeline: skill % of Power → weak (attacker) → crit → Defense; rounded to the nearest whole number once at the end. A hit that deals anything deals at least 1.
- Lifesteal and Healing Bonus round down. Healing Bonus applies to healing the unit does (Lifesteal now); heal rooms aren't the unit's healing.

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
| **Max Mana** | Mana the unit can hold; 0 = no Mana. Every fight starts full; refills 1 a turn (D-116). |

- Everything except Max HP, Power and Defense is a percentage.
- Reduction stats (Haste, Cooldown Reduction, Tenacity) cap at 100% and are deliberately hard to get, so in practice they stay well below the cap.

## Haste

- Effective windup = ceil(baseWindup × (100 − Haste) / 100), minimum 1 tick. Computed in integer math (no float rounding).
- Haste never removes a windup: 0-tick actions would blur into Swift actions. An action whose base windup is 0 (a step) stays 0.
- Stepwise on purpose. Breakpoints are a feature: players work them out per skill, and meta tree builds can aim for them. A 3-tick windup needs 34% Haste to become 2 ticks; 4 ticks need 25%; 5 ticks need 20%.
- Haste does not affect recovery.
- **In the brawl, Haste does almost nothing:** player actions have no windup. So it isn't offered as a reward (D-092). A "fast character" needs another way to be expressed (`open-questions.md`).
- Skill tooltips show the base and the effective windup (built: on the skill buttons, `windup 3→2`); the player works out breakpoints.

## Damage

- One damage type; no physical/magic split.
- Attacks carry **tags** (melee, projectile, spell, fire, ...). Tags are used only for synergies (e.g. nodes) and enemy mechanics.
- Enemy **resistances** are enemy specs (properties of specific enemies), not stats. They are conditional or temporary (e.g. resists spells only while its shield is up; melee or breaker breaks the shield), clearly visible, rare, and shown on the run map for elites. No hard counters to a whole build.

## Crits

- No crit chance, and no other random-chance stats.
- A crit deals Crit Damage % of the hit's damage (base 120%).
- Crits come only from guaranteed conditions or skill effects (one crit per hit; conditions don't stack):
  - hitting a **vulnerable** target (vulnerable = "hits against this target are crits"),
  - **back attacks**: the hit travels the way the victim faces (± one direction), i.e. it comes from the victim's back half,
  - hitting an enemy **mid-windup**,
  - skills that say they crit.

## Cooldowns

- Every skill has a cooldown, default 0 (none). Only strong skills get a real cooldown.
- The cooldown starts when the action fires (its first active tick) and counts tick ends after that tick: cooldown 3 fired on tick 2 is ready again on tick 6. Skill buttons show the ticks left.
- Built: **Kick** has cooldown 3.
- Cancelled or interrupted actions don't trigger the cooldown, unless the skill has the **committed** keyword: its cooldown starts when the action fires or, if it never gets that far, when it is interrupted or cancelled.
- Other timing changes come from tree nodes and augments (there's no upgrade room, D-128).

## Interrupt keywords (not stats)

Interrupts are decided by keywords, not stats: **chip** (hit never interrupts), **unflinching** (windup ignores normal hits), **breaker** (interrupts normal and unflinching windups). Rules: `keywords.md`.

## Movement

- No Move stat. Basic movement is always 1 tile per move action.
- Mobility comes from Swift steps and dash/leap skills, with charges and cooldowns set by skills and nodes.

## Swift actions

- Keyword **swift**. No windup and no recovery. A swift action resolves at once without advancing time; the player then acts again in the same tick.
- Limited by **charges**, and at most one swift action per tick.
- Players only; enemies never use Swift actions.
- Mainly utility (instant one-tile step, stance switch, marking), not damage.

## Effect system

How anything changes stats. Three layers, shared by meta nodes, augments, equipment and potions:

1. **Stats:** the list above, plus numeric effects reused by two or more sources.
2. **Modifiers:** one shared way for any source to change stats. Built: `{ stat, add }`, summed onto the unit's stats, reduction stats capped at 100; used by augments, equipment and potions.
3. **Triggered effects:** event → condition → effect (e.g. onInterrupt, onHit, onWindupStart, onKill, onCounter). A first version runs the tree's big nodes (`src/logic/triggers.ts`); the status rule hooks (`keywords.md`, `src/logic/statuses.ts`) are an early form of it.

- Rule: a number used by two or more sources becomes a stat; anything one-off or conditional is a triggered effect.
