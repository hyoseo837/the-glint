# Glossary

Use these terms consistently in code, docs and conversation.

- **Room**: a stop on the run map (fight, shop, event, ...). Never call these "nodes".
- **Act**: one section of a run with its own map, ending in a boss.
- **Floor**: one row of the run map. A route visits one room per floor.
- **Node**: a point on the meta progression tree.
  - **Minor node**: small, mostly stats; connects the tree.
  - **Major node**: big; changes rules or mechanics.
- **Direction**: one of the ~6 broad regions of the meta tree (sometimes called "classes"). Not a class lock.
- **Posture**: what an enemy visibly does while winding up an action. It is the player's only direct read on enemy intent.
- **Glint**: the bright star on an enemy's weapon on the tick its hit lands: too late to interrupt, not too late to step away.
- **Windup / active / recovery**: the three phases of every action, counted in ticks.
- **Tick**: one step of the shared combat clock (a "turn").
- **Facing**: the hex direction a unit points, set by its last action. **Front** = facing ± one direction (180°); the rest is the back.
- **Speed**: fixed unit property that orders enemy resolution within a tick (the player always resolves first). There is no Speed stat.
- **Stat**: a number on a unit that sources can change (Max HP, Power, Defense, Haste, ...). See `design/stats.md`.
- **Modifier**: the one shared way any source (node, equipment, potion, level-up bonus) changes a stat.
- **Triggered effect**: event → condition → effect (e.g. on interrupt, heal). For one-off or conditional effects.
- **Crit**: a hit that deals Crit Damage % of its damage (base 120%). Never random: only from conditions (vulnerable target, back attack, mid-windup target) or skills that say so.
- **Swift action**: a player action with the swift keyword: no windup or recovery, doesn't advance time, limited by charges.
- **Interrupt**: a hit during windup that cancels the action. Keywords decide whether it happens.
- **Status**: a lasting condition on a unit with a duration in ticks (bleed, weak, vulnerable, stun, rooted). See `design/keywords.md`.
- **Obstacle**: terrain on a tile that blocks movement and/or projectiles (rock: both; pond: movement only).
- **Projectile**: a hit that travels in straight lines and is stopped by projectile-blocking obstacles. Lobbed hits (mortar) and melee ignore obstacles.
- **Keyword**: a tag on an action with a rule attached (e.g. unflinching, chip, breaker). See `design/keywords.md`.
- **Feint**: an action whose posture looks identical to another's but punishes the expected response.
- **Level-up bonus**: the stat bonus picked (1 of 3) at each level-up. Lasts the run.
- **Potion**: a stat buff bought in a shop, drunk at once, lasting a few fights.
- **Run**: one attempt from act 1 to the end (or death).
- **Lobby**: the screen outside a run, where runs start and the meta tree and skill loadout live. Not built yet.
