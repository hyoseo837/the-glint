# Plan: Combat core (Swift, PP, crit rework). Build, branch feature/combat-core. Approved.

Steps, each with its check (`npm test`, `typecheck`, `build`; commit and push):
1. Crit rules: Vulnerable; Dazed brings it (after the dazing hit); crits only on Vulnerable; back attack its own +50% (player team); windups nothing; 'crit' trigger, +1 Momentum.
2. Swift + PP: Swift a tag; all-Swift choice resolves only the player's part (turn.ts); `ActionDef.pp` (1), `Unit.used` cleared at turn end; Dash Swift.
3. Fight screen + save: no enemy playback after Swift, hint, "Swift" in top bar/node text, PP only if >1, Vulnerable card line, gold ring = Vulnerable, save v14 (old saved Dash gets Swift).
4. `npm run build`, short bot run.
5. Docs pass: combat, stats, keywords, battle-ui, glossary, progression, tech, open-questions (remove "A Vulnerable status" and "augments that raise skill numbers" from Later; add parked), decisions D-172+ (one per Decided item incl. the master-design direction; mark D-115 crit parts superseded), CLAUDE.md direction line, process.md order (Acts done → Combat core → tree rebuild → directions, Rogue first → balance → polish → co-op). Delete this file at the report.

Calls (decision entries):
- Fully soaked hit on a Vulnerable enemy is NOT a crit (user): no crit damage or Momentum, Vulnerable stays.
- Vulnerable: no timer (999 ticks), no stacking. Only hits crit; collisions, blasts, marks, strike-backs never crit or consume it.
- Back attack × crit multiply; D-164 wide-hit directions stay. Crit Damage node no longer affects back attacks.

Park: bots overrate Swift (no enemy reply scored); enemy back attacks; "vulnerable!" pop-up; mixed Swift choices in co-op.
