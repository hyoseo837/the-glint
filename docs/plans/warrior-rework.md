# Plan: Warrior rework (build), approved 2026-12-14

Branch `feature/warrior-rework` (from `feature/rogue-rework-a`). Rules: `design/tree.md` → Shared rules, 1. Warrior.
Out: Cross-Hooks, hidden nodes, other directions, enemies, numbers, looks, co-op, Edged Hand's Sharp switch.

## Approved defaults
1. Frenzied Charge: the first hitting Ram each turn leaves the turn open; the free attack (Lift Slam or Punch) is then Swift once. A second Ram ends it.
2. Relentless Stride: the Swift Step toward a pushed enemy is a straight run that stops next to it, up to 3 tiles.
3. "Pushed" lasts until the end of your next turn, everywhere.
4. Heavenly Throw flies straight away from you, 1-3 tiles; tap the landing tile. Not over rocks. An occupant that can't be pushed: the thrown one lands on the last free tile before it.
5. Gatekeeper, Echoing Body and their oaths work only while Grip Stance is brought.
- Cracked rock (stand-in, revisit in the enemy redesign): replaces one rock in the shared layouts; any collision of yours breaks it, the pushed unit stays on its tile.
- Outer Trip: Block, shields, Grip Stance, Bulwark, Clinch. Not passive Defense. Inner Trip: the whole hit stopped.
- Rooted and Chilled as built (no Step; pushes work). Bulwark counts as armed from a Step-free action to the next Step.
- Battle Breath heals after enemies act. Defense/hero-Daze clauses are built but idle. Sharp Studs: Thorns is Sharp, +50%.
- Kick isn't melee: it counts only where a node names it. Kick Follow-up: the next action after a Ram.
- Masteries with only a goal number count the node's own effect firing.
- Bank Off: board edge only, slide 1 tile clockwise first. Weakened (Glare, Shock Absorb, Disable): strongest wins.

## Steps (commit and push each)
1. Groundwork: new tree and layout, w-1..w-6, Grip Stance, Lift Slam, Shoulder Ram, refunds (CHARACTERS_VERSION 8, SAVE_VERSION 17); push loop moved verbatim to `logic/push.ts`.
2. Hold the Line: `logic/guard.ts`, `grudge.ts`, `zone.ts`; Draw Fire via taunt; two oaths.
3. Earth and Bone: cracked rocks, Hurl Down, Tremor, Earthquake, Bone Breaker, Guillotine; `logic/might.ts`.
4. Grappler: Plant Feet, Clinch, Wide Open, `logic/throw.ts`.
5. Ram and Charge: chain pushes, Bank Off, pushed mark, Stride run, Vanguard Breach, Siege, Frenzied, oath, Bull Charge.
6. Wrap-up: texts and keywords, bot crash run, headless check (tree + fight), docs pass.

Docs pass also: "pushed this turn" wording across tree.md (all directions), the cracked rock under the enemy redesign, Cross-Hooks parked, decisions from D-206 (D-192/D-193/D-195 parts replaced).
