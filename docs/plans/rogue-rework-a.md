# Rogue rework A (build, `feature/rogue-rework-a`) — approved 2026-12-14

Spec: `design/tree.md` → 2. Rogue, entry minors and axes 1 and 3 with majors, capstones, oaths, minors, masteries. New: Bleed, Evasion Charges, Shadow Decoy, Loot and Throw Loot, afterimage marks, trackers, oath nodes. Majors start at par (D-187); room for Layer 3 clusters and Smoke. Saves: refund changed/removed Rogue nodes; a run in progress is dropped. Out: Smoke, Cross-Hooks, hidden nodes, other directions, enemies, numbers, looks.

## The director's answers
1. Feint: the passed enemy faces away from where the leap lands.
2. Price of Self-Harm: Vital Point works only while Flurry or Throwing Knife is brought; the oath follows the same rule.
3. Cross-Hooks are side branches off a path, never on it. Update `tree.md` → Shared rules.
4. Bleed ignores Block; it isn't an Internal hit and can't crit.

## Calls
- Skip Cross-Hooks: link past them, leave a layout gap.
- Chill: `chilled` status, can't step, 1 turn. Poisoned Edge: Bleed only.
- Enemy Defense effects are built and do nothing yet. Endless Shadow's shred is capped at 4; its cost moves to Shadow Pact (Damage Taken +20).
- Meridian Block: a brittle enemy gains no Block.
- Turning a shown attack: set dir and facing, recompute its tiles.
- Stealing: any enemy with a hit skill; nature from the shown hit, else its first. Unflinching: Loot but no cancel. Once per enemy per 3 turns.
- Bleed tick: in `endTick` before `turn` triggers; 50 powerPercent per stack; max 5, 3 turns, adds refresh; fires `kill`. Stopped by shields? no: ignores Block and shields.
- Decoy: a player-team unit (`decoy: true`), enemies target it if nearest (ties: decoy); the lost check ignores it; its hits resolve as the hero's.
- Evasion: only `hit()` (enemy attacks, guard). Size after Defense and Damage Taken: 8+ (Keen Sense 5+). Charge → shield → Block → HP. Move to a back tile, else side; none: stay. Start 1, max 2, one back per 3 turns.
- Oaths: cost 0; `needs` skills, else no effect and no mastery. Pact: Shadow Leap. Seal: Flurry. Self-Harm: Flurry or Knife.
- Saves: kept `r-1`, `r-2`, `r-dash`, `r-swift-step`, `r-backstab-flow`, `r-flurry`. Others refunded; then any pick no longer connected (so `r-bleed-edge` too).
- Percentages count against Punch (200): double them.
- Rhythm Step: the turn after a Flurry, the first Step is Swift. Killing Flow mastery: one more use of the next Swift skill this turn. Sprint stays armed until the next melee attack. Deadly Exit: an automatic tile away. Throw Loot: within 3, PP 1, oldest first. Decoy hits your target if adjacent, else first neighbour clockwise. Gale Dance under Killing Flow. r-2..r-6 are leaves of r-1; minors are leaves of their major.

## Steps (commit and push each; `npm test`, `npm run typecheck`, `npm run build`)
1. Move Rogue builds and actions verbatim to `src/content/rogue.ts`.
2. Oaths, `needs`, `end` trigger, entry minors, migration (`CHARACTERS_VERSION` 7, `SAVE_VERSION` 16), oath drawing, layout.
3. `logic/bleed.ts`, `chilled`, axis 3-A.
4. Axis 3-B.
5. Trackers, marks, axis 1-A.
6. `logic/evasion.ts`, `logic/decoy.ts`, Phantom Counter; fix hero lookups and `battleResult`.
7. `logic/loot.ts`, extra button, axis 1-B-2.
8. Short sim crash check; docs pass.
