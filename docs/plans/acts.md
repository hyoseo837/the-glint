# Acts 2-3: implementer notes (planner, 2026-12-10; rescoped D-169)

Delete this file once acts are built. Approved design: `design/run.md` → Run map → Three acts, D-153, D-169. Branch `feature/acts` from `feature/depths`. One step: three acts end to end.

- **Data:** `ActConfig` (`src/logic/run.ts`) gets `name`. `ACTS = [ACT_1, ACT_2, ACT_3]` in `src/content/acts.ts`; acts 2-3 are copies of act 1 (same fights, boss, floor ramp, rewards) named "Act 2" and "Act 3". Acts 1-2 bosses pay a nonzero reward (the elite's is fine).
- **Depths:** `depthAct(n)` becomes `depthActs(n)`, rules applied to every act. `fromFloor` (depth 7) and depth 6's floor shift apply per act.
- **Run state:** keep `run.act` as the current act; add `ahead: ActConfig[]` (rules applied, saved whole), `actNo` (1-based), `roomsBefore`. In `finishFight`, a boss with acts ahead pays its reward and drops an item (the elite path: `rollItems` then `loot`), then `nextPick`, which lands on a new state `'act'` instead of `'map'`. `nextAct(run)`: `roomsBefore += path.length`, `act = ahead.shift()`, `actNo++`, new rooms from `generateMap(createRng(seed + actNo * K), act)`, `path = []`, `hp = maxHp`, `state = 'map'`. The last boss sets `won`. Salt `rollItems` with `roomsBefore + path.length` so act 2's shops don't repeat act 1's. `runPoints` adds `roomsBefore`.
- **UI:** an act screen via `drawChoice` (title "Act 1 cleared! Act 2", what you keep, one button). Map top line "Depth N · Act N"; run menu "Act N, floor X of 10". Loss text names the act. Dev tool "Skip to the next act".
- **Saves:** `SAVE_VERSION` +1; old runs get `actNo 1`, `roomsBefore 0`, `ahead = depthActs(run.depth).slice(1)`, so they continue into act 2; a missing `name` falls back to "Act 1".
- **Run-sim:** `playRun` uses `depthActs(depth)` and handles `'act'`, so three acts run without crashing. No per-act reports. Short runs.
- **Tests** (rules and structure, no pinned stand-in numbers): act 1's map unchanged for a seed; act 1 boss gives a drop, an augment pick and `'act'`; after `nextAct` full HP, everything else kept; act 3 boss wins; points across acts; abandon in act 2; every act has the depth rules; JSON round-trip mid-act-2.
