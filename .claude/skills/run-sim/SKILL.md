---
name: run-sim
description: Simulate every encounter in The Glint with an idle, a random, a simple heuristic and a reading player and report wins, losses and fight length in plain language. Use when asked to run the sim, check balance or difficulty, or look for crashes across all fights.
argument-hint: "[runs per encounter] [reader runs]"
allowed-tools:
  - Bash(node .claude/skills/run-sim/sim.ts)
  - Bash(node .claude/skills/run-sim/sim.ts *)
effort: low
---

1. From the project root run `node .claude/skills/run-sim/sim.ts $ARGUMENTS` (default: 500 runs per encounter for the random and heuristic players and 20 for the slow reader, about a minute; results are reproducible).
2. Report in plain language: a small table (fight, the random, heuristic and reader players' win rates side by side, usual length in ticks), then one or two sentences on what stands out (hardest, easiest, longest, anything unfinished).

How to read it:
- **Idle** never acts. Enemies have no randomness, so one run is enough. It should always lose; an unfinished idle fight means the enemies can't reach or hurt the player.
- **Random** mashes buttons, with a level-0 hero at full HP. Compare fights with each other; it says nothing about how hard a fight is for a real player.
- **Heuristic** steps off threatened tiles, attacks when an attack would land, otherwise approaches the nearest enemy. It reads every threat perfectly, so it shows what a fight asks of someone who never misreads: look at HP left as well as wins.
- **Reader** plans 8 ticks ahead knowing exactly what enemies will do, but does something random 10% of the time: a good player who isn't perfect. Good fights have the reader winning and the heuristic often losing.
- **The brawl prototype** has its own bots: `node .claude/skills/run-sim/brawl.ts 8 all naive,trader` (a few minutes; HP lost % / win % / turns per fight, for each power; `pairs` instead of `all` for every pair; the `avoider2` bot is slow).
- **Unfinished** = hit the tick limit: nobody could win.
- A crash prints the encounter and seed: report it as a bug first.

Report only. Don't change numbers or code.
