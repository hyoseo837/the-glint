# Run structure & in-run growth

## Run map

- Slay the Spire-style branching map of **rooms**, fully visible (no fog or hidden rooms). Route planning is part of the strategy.
- Room types: fight, elite, boss, heal, upgrade, shop, event. No augment room.
- **Length (target):** 3 acts × ~30 minutes ≈ 1.5 hours per full run, with ~10 rooms per act. This is an estimate to revisit once real fight lengths are known.
- **Mid-run save/resume** is required from the start. Saves happen between rooms; quitting mid-battle restarts that battle on return.

## Run map (built: first slice)

- **One act** for now: 9 floors + the boss, so a route visits 10 rooms. More acts later reuse the same generator.
- **Generation:** 4 routes climb from random columns of a 5-wide grid, each floor moving to the same column or a neighbor, never crossing another route. Routes that land on the same room merge. At least two starting rooms. Seeded, so a map can be reproduced.
- **Room types so far:** fight, elite, heal, boss. Shop, upgrade and event are added when they're built.
  - Floors 1–2: fights only. Last floor before the boss: heal. In between: fight 6 : elite 2 : heal 2.
  - Fight rooms draw normal encounters, elite rooms elite ones, the boss room a boss encounter (each encounter is tagged with its tier).
- **HP carries over** between fights. A heal room restores 30% of max HP (rounded up).
- The run is lost when the hero falls, won when the boss is beaten; then a new run starts.
- **Map screen:** drawn bottom to top; rooms are letters in circles (F, E, H, B). Rooms you can enter are outlined white and numbered: tap one or press its number. The route taken is drawn in blue; skipped rooms fade.
- All numbers are knobs in `src/content/acts.ts`.

## Levels and augments

- **Levels** (like League of Legends): each run starts at level 0. Fights give XP, and level-ups raise stats (`stats.md`).
- **Augments:** pick one every 3 levels; augments come only from level-ups.
  - They are random, so they amplify or twist the build the tree gives you rather than change playstyle. Only rare ones change playstyle. Think Slay the Spire relics, but more impactful.
  - An augment is data made of modifiers plus triggered effects (`stats.md` → Effect system). Common ones mostly use modifiers; rare and legendary ones use triggers. Synergies key off attack tags.
  - **Postponed:** no augment draft yet.
  - Tune XP so a run gives the desired number of augments.
  - *(idea)* Weight the augment pool by the player's tree investment.

## Upgrade room

- Raises a skill's level. Upgrades are **numbers only** (per-skill windup/recovery, plus damage).
- New effects at a given skill level come only from **meta tree nodes** (e.g. "Counter Lv2 → extra effect"), so the tree shapes which skills you upgrade. See `progression.md`.

## Shop

- **Equipment** affects stats only (modifiers, `stats.md`), never mechanics. It's a light layer. Meta nodes can still play with slots (e.g. "Two Heads!" → wear two helmets).
- **Potions** are drunk immediately on purchase (no inventory) and give a temporary buff for the next few rooms. No permanent upgrades from potions. Meta nodes can extend potion duration.

## Open questions

- How many augments per run?
- Is equipment run-only or kept on the account?
