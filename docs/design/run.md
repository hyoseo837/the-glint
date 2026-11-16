# Run structure & in-run growth

## Run map

- Slay the Spire-style branching map of **rooms**, fully visible (no fog or hidden rooms). Route planning is part of the strategy.
- Room types: fight, elite, boss, heal, upgrade, shop, event. No augment room.
- **Length (target):** 3 acts × ~30 minutes ≈ 1.5 hours per full run, with ~10 rooms per act. This is an estimate to revisit once real fight lengths are known.
- **Mid-run save/resume** is required from the start. Saves happen between rooms; quitting mid-battle restarts that battle on return.

## Levels and augments

- **Levels** (like League of Legends): each run starts at level 0. Fights give XP, and level-ups raise growth stats.
- **Augments:** pick one every 3 levels; augments come only from level-ups.
  - They are random, so they amplify or twist the build the tree gives you rather than change playstyle. Only rare ones change playstyle. Think Slay the Spire relics, but more impactful.
  - They use tag-based synergies and can modify action numbers (windup, recovery, cancelability, etc.).
  - Tune XP so a run gives the desired number of augments.
  - *(idea)* Weight the augment pool by the player's tree investment.

## Upgrade room

- Raises a skill's level. Upgrades are **numbers only** (mainly time stats, plus damage).
- New effects at a given skill level come only from **meta tree nodes** (e.g. "Counter Lv2 → extra effect"), so the tree shapes which skills you upgrade. See `progression.md`.

## Shop

- **Equipment** affects stats only, never mechanics. It's a light layer. Meta nodes can still play with slots (e.g. "Two Heads!" → wear two helmets).
- **Potions** are drunk immediately on purchase (no inventory) and give a temporary buff for the next few rooms. No permanent upgrades from potions. Meta nodes can extend potion duration.

## Open questions

- How many augments per run?
- Is equipment run-only or kept on the account?
