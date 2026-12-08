---
name: run-sim
description: Simulate every encounter in The Glint with an idle, a random and a simple heuristic player and report wins, losses and fight length in plain language. Use when asked to run the sim, check balance or difficulty, or look for crashes across all fights.
argument-hint: "[runs per encounter]"
allowed-tools:
  - Bash(node .claude/skills/run-sim/sim.ts)
  - Bash(node .claude/skills/run-sim/sim.ts *)
effort: low
---

1. From the project root run `node .claude/skills/run-sim/sim.ts $ARGUMENTS` (default: 500 runs per encounter for the random and heuristic players; results are reproducible).
2. Report in plain language: a small table (fight, the random and heuristic players' win rates side by side, usual length in ticks), then one or two sentences on what stands out (hardest, easiest, longest, anything unfinished).

How to read it:
- **Idle** never acts. Enemies have no randomness, so one run is enough. It should always lose; an unfinished idle fight means the enemies can't reach or hurt the player.
- **Random** mashes buttons, with a level-0 hero at full HP. Compare fights with each other; it says nothing about how hard a fight is for a real player.
- **Heuristic** steps off threatened tiles, attacks when an attack would land, otherwise approaches the nearest enemy. It reads every threat perfectly, so it shows what a fight asks of someone who never misreads: look at HP left as well as wins.
- **Unfinished** = hit the tick limit: nobody could win.
- A crash prints the encounter and seed: report it as a bug first.

Report only. Don't change numbers or code.
