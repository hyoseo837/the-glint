# Stats & effects

The one place for unit stats, damage, crits, cooldowns and how sources change stats. **Built** (`src/logic/stats.ts`, rules in `battle.ts`): every stat below, modifiers, Power/Defense damage, crits, cooldowns, Tenacity, Lifesteal; attack tags and triggered effects (`src/logic/triggers.ts`). **Not built yet:** enemy resistances.

## Built numbers and rounding

- Every unit starts from base stats: Power 10, Defense 0, Crit Damage 120%, everything else 0. Content sets only what differs: the hero has 100 HP and Crit Damage 150% (`HERO_STATS`), enemies 100% (no crits).
- **Skill damage is a % of Power:** a hit deals Power × skill% / 100 (Punch 200% of Power 10 = 20). The same rule will scale healing and summons.
- Damage pipeline: skill % of Power → rage, back attack and perks (attacker; Saw Blade adds flat damage first) → crit → Defense → Damage Taken; rounded to the nearest whole number once at the end. A hit that deals anything deals at least 1. Then a shield stops the whole hit, or Grip Stance cuts it and Block soaks what it can, and the rest is HP (`combat.md` → Block).
- Lifesteal and Healing Bonus round down. Healing Bonus applies to healing the unit does (Lifesteal now); it never boosts rests, which belong to the run's economy (D-164).

## Stat list

Start with few stats; add a new one only when two or more sources need it. Speed (enemy resolution order, `combat.md`) is a fixed unit property, not a stat.

| Stat | Effect |
|---|---|
| **Max HP** | Baseline around 100. |
| **Power** | The single damage stat for all attacks. Also scales healing and summons, so mixed builds aren't penalized. |
| **Defense** | Damage taken × 100 / (100 + Defense). Never makes a unit invulnerable. |
| **Cooldown Reduction** | % that shortens cooldowns (rounded up). Max 100%. Mainly for builds whose skills have cooldowns. |
| **Lifesteal** | Heals for this % of damage dealt. No cap. |
| **Tenacity** | % that shortens debuffs on the unit (rounded up). Max 100%. Not related to interrupts. |
| **Crit Damage** | A crit deals this % of the hit's damage. Base 120%. |
| **Healing Bonus** | % added to healing done. No cap. |
| **Max Mana** | Mana the unit can hold; 0 = no Mana. The hero has 3 (D-180). Every fight starts full; refills 1 a turn (D-116). |
| **Back Attack** | How much more a back attack deals. Base 50%. |
| **Damage Taken** | How much more damage the unit takes. Base 0% (the Shadow Pact oath adds 20%). |

- Everything except Max HP, Power and Defense is a percentage.
- Reduction stats (Cooldown Reduction, Tenacity) cap at 100% and are deliberately hard to get, so in practice they stay well below the cap.

## Damage

- One damage type; no physical/magic split.
- Attacks carry **tags** (melee, projectile, spell, fire, ...). Tags are used only for synergies (e.g. nodes) and enemy mechanics.
- **Natures** (D-159): every attack also carries one damage nature, such as **Sharp**, **Blunt** or **Internal** (D-179), as a tag and a keyword. Like the other tags, a nature does nothing by itself and never changes damage; only nodes and enemies react to it (e.g. *(idea)* "Sharp attacks apply Bleed", a shield that breaks on Blunt hits). Enemy reactions follow the resistance rule below: visible, never a hard counter to a whole build. Placeholder picks: Blunt for Punch, Kick, Unleash, Arcane Bolt, clubs, flails, stomps, nets, pokes and the Sentry; Sharp for Sword, arrows, Dash, spears, the Duelist and the Glutton's bite; Explosive for Fire Blast. Explosions, collisions, mines, marks and strike-backs are triggered effects, not attacks, so they carry no nature yet. Shown in an attack button's small text ("melee, blunt") and on weapon cards; Sharp, Blunt and Explosive are node keywords.
- Enemy **resistances** are enemy specs (properties of specific enemies), not stats. They are conditional or temporary (e.g. resists spells only while its shield is up), clearly visible, rare, and shown on the run map for elites. No hard counters to a whole build.

## Crits

- No crit chance, and no other random-chance stats.
- A crit deals Crit Damage % of the hit's damage (base 120%).
- A hit crits only if its target is **Vulnerable** (`keywords.md`, D-174). Nothing else crits: not back attacks, not wind-ups.
- A crit uses Vulnerable up. A hit that a shield or Block would stop completely is **not** a crit: no extra damage or Momentum, and the target stays Vulnerable, so Block can't be farmed for Momentum.
- Only hits crit (attacks, Dash cuts, Unleash, a Sentry's strike). Collisions, blasts, marks and strike-backs never do, and don't use Vulnerable up.
- Only the hero crits (Crit Damage 150%); enemies are set to 100%, so they never do.

## Back attacks

- A hit from the victim's back half (it travels the way the victim faces, ± one direction) deals +Back Attack %, base 50 (D-176). Every wide hit, any pattern of more than one tile or a radial one, judges each victim by where it stands (D-164); single-tile hits, lines and dashes use their own direction. A unit faces the way of its last action.
- It's a damage bonus, not a crit; on a Vulnerable target the two multiply. Only the hero's side gets it.

## Cooldowns

- Every skill has a cooldown, default 0 (none). Only strong skills get a real cooldown.
- The cooldown starts when the action fires and counts turn ends after that turn: cooldown 3 used on turn 2 is ready again on turn 6. Skill buttons show the turns left.
- Built: **Kick** has cooldown 3.
- Cancelled or interrupted actions don't trigger the cooldown.
- Other timing changes come from tree nodes and augments (there's no upgrade room, D-128).

## Interrupts (not stats)

Interrupts are decided by keywords, not stats: **chip** (the hit never interrupts), **unflinching** (the windup ignores ordinary hits). Rules: `keywords.md`.

## Movement

- No Move stat. A step is 1 tile; mobility comes from skills such as Dash, with costs and cooldowns set by skills and nodes.

## Effect system

How anything changes stats. Three layers, shared by meta nodes, augments, equipment and potions:

1. **Stats:** the list above, plus numeric effects reused by two or more sources.
2. **Modifiers:** one shared way for any source to change stats. Built: `{ stat, add }`, summed onto the unit's stats, reduction stats capped at 100; used by augments, equipment and potions.
3. **Triggered effects:** event → condition → effect (events today: hit, crit, kill, hurt, block, move, turn, slam, pass, shielded, use, burst, end of your action, a stopped hit, Bleed added, an attack's hits, a mark set off, Sprint, a bounce, a theft; with limits such as every nth time, so many a turn, or a rest). They run the tree's big nodes, Momentum, Mana, the Glutton's rage and mastery progress (`src/logic/triggers.ts`); the status rule hooks (`keywords.md`, `src/logic/statuses.ts`) are an early form of it.

- Rule: a number used by two or more sources becomes a stat; anything one-off or conditional is a triggered effect.
