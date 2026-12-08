# Run structure & in-run growth

## What makes runs differ

The meta tree is the core of build-crafting (`progression.md`). Variety within a run comes from:
- the route taken on the room map
- enemy encounters
- which skills you upgrade, combined with level-gated tree nodes
- shop equipment and potions
- events

## Run map

- Slay the Spire-style branching map of **rooms**, fully visible (no fog or hidden rooms). Route planning is part of the strategy.
- Room types: fight, elite, boss, heal, upgrade, shop, event.
  - *(idea)* Fight: 1–3 enemies, pays XP and gold. Elite: harder, pays more of both.
  - *(idea)* Boss: last room of an act, with unique mechanics (concepts in `world-art.md`).
  - *(idea)* Heal: restores HP (final amount undecided; built value below).
  - *(idea)* Event: a short choice with risk and reward.
- **Length (target):** 3 acts × ~30 minutes ≈ 1.5 hours per full run, with ~10 rooms per act. This is an estimate to revisit once real fight lengths are known.
- **Mid-run save/resume** is required from the start. Saves happen between rooms; quitting mid-battle restarts that battle on return.

## Run map (built: first slice)

- **One act** for now: 9 floors + the boss, so a route visits 10 rooms. More acts later reuse the same generator.
- **Generation:** 4 routes climb from random columns of a 5-wide grid, each floor moving to the same column or a neighbor, never crossing another route. Routes that land on the same room merge. At least two starting rooms. Seeded, so a map can be reproduced.
- **Room types so far:** fight, elite, heal, shop, boss. Upgrade and event are added when they're built.
  - Floors 1–2: fights only. Last floor before the boss: heal. In between: fight 6 : elite 2 : heal 2 : shop 2.
  - Fight rooms draw normal encounters, elite rooms elite ones, the boss room a boss encounter (each encounter is tagged with its tier).
- **HP carries over** between fights. A heal room restores 30% of max HP (rounded up).
- The run is lost when the hero falls, won when the boss is beaten; then a new run starts.
- **Map screen:** drawn bottom to top; rooms are letters in circles (F, E, H, S, B). The HUD shows level, XP, HP, gold, the hero's stats and active potions. Rooms you can enter are outlined white and numbered: tap one or press its number. The route taken is drawn in blue; skipped rooms fade.
- All numbers are knobs in `src/content/acts.ts`.

## Levels

- **Levels** (like League of Legends): each run starts at level 0. Fights give XP, and level-ups raise stats (`stats.md`).
- **Built:**
  - Winning a fight pays XP and gold: fight 10 XP / 15 gold, elite 25 XP / 35 gold. The boss ends the run and pays nothing. A lost fight pays nothing.
  - Level 0 → 1 needs 20 XP, then 30, 40, ... (+10 each); leftover XP carries over.
  - **Each level-up: pick 1 of 3 stat bonuses**, drawn at random (no repeats within one offer) from: +15 Max HP, +2 Power, +15 Defense, +5% Haste, +20% Crit Damage, +8% Lifesteal, +10% Tenacity, +10% Cooldown Reduction. A Max HP bonus also heals by the same amount. Several level-ups at once are picked one after another. Bonuses last the whole run.
  - Reduction stats come in small steps, since they're meant to be hard to get.
  - Numbers are knobs in `src/content/acts.ts` (rewards) and `src/content/growth.ts` (XP curve, bonus pool, potions).
- **Undecided:** whether in-run levels stay at all (see Open questions).

## Upgrade room

- Raises a skill's level. Upgrades are **numbers only** (per-skill windup/recovery, plus damage).
- New effects at a given skill level come only from **meta tree nodes** (e.g. "Counter Lv2 → extra effect"), so the tree shapes which skills you upgrade. See `progression.md`.

## Shop

- **Equipment** affects stats only (modifiers, `stats.md`), never mechanics. It's a light layer. Meta nodes can still play with slots (e.g. "Two Heads!" → wear two helmets).
- **Potions** are drunk immediately on purchase (no inventory) and give a temporary buff for the next few fights. No permanent upgrades from potions. Meta nodes can extend potion duration.
- **Built:** shop rooms sell potions only (equipment comes later). Gold comes from fights.
  - **Strength** +3 Power, **Iron skin** +50 Defense (40 gold each), **Swiftness** +34% Haste (50 gold, the 3 → 2 tick breakpoint). Each lasts 3 fights.
  - Potions are stat modifiers. Only fight, elite and boss rooms count down a potion; heal and shop rooms don't. A lost fight still counts.
  - Each potion is sold once per shop visit. Drinking one that's still active refreshes it to full duration (no stacking).
  - Shop screen: numbered potions (tap or press the number, greyed out when sold or too expensive), Enter or [leave] to go back to the map.

## Open questions

- Keep in-run levels (growth stats only), or remove them too? They existed mainly to grant build picks that have since been removed.
- Is equipment run-only or kept on the account?
