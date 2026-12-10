---
name: run-sim
description: Simulate The Glint's fights and whole runs with bots and report wins, HP lost and length in plain language. Use when asked to run the sim, check balance or difficulty, or look for crashes across all fights.
argument-hint: "[run | fights per cell] [...]"
allowed-tools:
  - Bash(node .claude/skills/run-sim/brawl.ts)
  - Bash(node .claude/skills/run-sim/brawl.ts *)
effort: low
---

1. From the project root run `node .claude/skills/run-sim/brawl.ts $ARGUMENTS`. With no arguments, a quick check of whole runs: `node .claude/skills/run-sim/brawl.ts run 40 none,trunk casual,trader`.
   - **Whole runs:** `run [runs] [trees, e.g. none,trunk,trunk+a-power+bow+pierce] [bots] [depth, 1 if unset]`: all three acts at that depth (its rules, the same as in the game) with the real map, rewards, level-ups and shop. A tree is node ids joined by `+` (from `src/content/tree.ts`; `trunk` = the whole trunk, `none` = Step and Punch); nodes count with their stats and builds, as in the game. Other words are build ids (`src/content/brawl.ts`, retired powers included). Each line also shows how far a run usually gets (the median room reached, of 30). Random level-up picks; the route rests when hurt, takes elites when healthy, shops with gold.
   - **First runs (node prices, D-126):** `campaign [players] [routes, e.g. m-power+arcane+unleash,r-power+dash] [bots]`: each player starts from an empty tree, plays runs back to back, and buys the trunk then the route in order with the points. Prints the median run after which the trunk is done, the first new skill past the trunk is picked, and the route is done. Slow: a few minutes for four routes.
   - **Single fights:** `[fights per cell] [builds: none | all | pairs | trunk+bow,...] [bots] [fights, e.g. Horde,Swarm]`: HP lost % (a loss = 100) / win % / turns, for each build set.
2. Report in plain language: a small table, then one or two sentences on what stands out (hardest fight, what kills runs, anything unfinished).

How to read it:
- **naive** attacks whatever it can and ignores danger and never braces: a careless player.
- **casual** plays like trader but like naive a third of the time: a player having a casual go.
- **trader** plans three turns ahead and spends HP when it's worth it: a careful player. **avoider** / **avoider2** dodge one or two turns ahead (avoider2 is slow).
- Every bot does something random 8% of the time.
- **Unfinished** = hit 60 turns: nobody could win.
- A crash prints the fight and seed: report it as a bug first.

Report only. Don't change numbers or code.
