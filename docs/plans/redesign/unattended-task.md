I'm going out. Work through all of this without waiting for me. This message approves every plan, so don't stop to show me one.

# Step 0: file the new design (docs only, on main)

The whole game has been redesigned. The design is in docs/plans/glint-plan.zip in this repo (not committed yet).

- Check it is the right copy: 03-boughs/03-push.md must contain "Billiards III". If it doesn't, stop and tell me.
- Unpack it into docs/plans/redesign/, so that docs/plans/redesign/01-core.md exists (no extra folder in between). Leave out the one file with a Korean name (a reading guide for me). Then delete the zip; never commit it.
- Add one decision entry, a direction call: the redesign replaces the six directions, their trees and the placeholder enemies. It is a plan, not played yet. Lines marked "Decided" are mine, the rest is proposed.
- In CLAUDE.md, make docs/plans/redesign/ the target direction, and mark docs/design/master.md and docs/design/tree.md as the old direction. In docs/process.md, replace the old build order with docs/plans/redesign/15-order.md. Update "Where things stand".
- Don't rewrite the other design docs. They still describe the game as built.
- Commit and push to main. After this, don't touch main again.

Then make the branch prove/ground from main and save this message in full there as docs/plans/redesign/unattended-task.md. Everything below is one prove milestone on that branch.

# Order
Start a step only when the one before is finished, checked and pushed. Read only the parts of the design a step needs.

1. The ground (rules below).
2. Push, whole (03-boughs/03-push.md). The bough's three skill stages, its passive, small nodes and forks; both halves; then all four builds, one at a time: Billiards, Siege Juggernaut, Avalanche, Earthquake. Each line's skill and build effect in all three stages.
3. Throw, whole (03-boughs/13-throw.md), the same way: Shadow Needle, Thousand Stings, Gilded Trickster, Returning Moon.
4. Mixing. Any build can take the other bough as its second one, at stage 1, 2 or 3. Add the knot between them, Loose Blades (04-knots.md).
5. Act 1 enemies (05-act1.md): the four locals still missing, then the three elites, then the three bosses. All the fights in its table, plus one for each elite and boss. Leave out the "Later" tricks.
6. A short act: choose a build, then play six fights in a row: two from floors 1-3, one from 3-6, an elite, one from 6-9, a boss. HP carries over, with a 30% heal before the elite and before the boss. No map, rewards, augments or items.

Expect not to finish. One finished build is worth more than three started ones.

# Step 1: the ground

The question: are fights on a finer board, where a turn is walk OR act and enemies have a rhythm, more fun than today's? It uses the new Push skills, because today's skills were made for a small board. Read 01-core.md, 03-boughs/03-push.md and the first part of 05-act1.md.

The board
- 179 tiles: hexBoard(11, 7, 7), drawn as large as fits. 4 to 6 rocks. No kegs.

A turn
- You walk or you act, one of the two. Then all enemies go.
- Walking: tap any tile within Mobility 3 (around rocks and enemies). Light up the tiles you can reach.
- Swift skills don't end the turn. End Turn stays.
- 100 HP. Basic attack: 14 to an enemy next to you.
- None of the old Momentum, crits or charges in these fights.

Pushing
- Pushing 1 tile = 1 tile straight away from you.
- Crash: whoever is pushed into a rock, the edge or another enemy takes 10, and so does the enemy it hits.
- A crash doesn't Daze.

Enemies
- On their turn each enemy first does what it showed, on the tiles it showed. Then it walks up to its Mobility and shows its next action with the exact tiles.
- An attack in front of an enemy moves with it when it is pushed. A thrown stone stays on its tiles.
- Enemy attacks don't hurt other enemies, unless a rule in the design says so.
- Rhythm: after its attacks an enemy takes a breath: it may walk but shows no attack. Breath must be easy to see at a glance.
- Club Dokkaebi: HP 36, Mobility 4. Hits the 3 tiles in front, 11. Attack, attack, breath.
- Sling Dokkaebi: HP 26, Mobility 2, throws from up to 7 tiles away. The stone lands after your next turn on the tile where you stood and the 6 around it, 9. Attack, breath.
- Pot-lid Dokkaebi: HP 40, Mobility 4. Hits the tile in front, 9. Attack, attack, breath. Attacks from its 3 front tiles do nothing, except in its breath, when the lid is down. Crashes always hurt it.

Two characters
- New hero: basic attack + Shove (ready every 2 turns): push the enemy in front 3 tiles.
- Grown hero: basic attack and
  - Break Shot (ready every 3 turns): push all enemies in the 3 tiles in front 7 tiles. They bounce off rocks and the edge (each bounce is a crash) and go on with the tiles left.
  - Follow Through (Swift, once a turn): tap an enemy you pushed this turn or last that is 2 or more tiles away. Rush to it, push it 4 tiles in a direction you choose, and take its tile. No damage of its own.
  - Billiards II (passive): an enemy that is crashed into flies on with all the distance that was left.

Three fights: three Clubs; two Clubs and a Sling; two Pot-lids, two Slings and a Club.

What must be readable
- Red shows the tiles that get hit next. Hovering a tile or a target shows what it would do: damage, where each pushed enemy ends up (its whole path), and how much HP I would lose this turn.
- Enemies slide along their path so I can follow a chain. Reuse the existing motion.

# The test area
With ?dev: Menu → Test tools → "The ground", one small screen:
- build, and how far it has grown: only the bough's stage 1, 2 or 3, or build I, II or III (as they get built)
- second bough and its stage, or none (from step 4)
- fight, and enemy strength: 0.7, 1, 1.5 or 2.5 (HP times the strength; damage times 1 + 0.6 × (strength - 1))
- Start. It remembers my last choice. After a fight: "Again" and "Back".
At each stage the character has everything on the way to it, with the first option of each fork, and the forks can be switched on this screen. The two characters of step 1 stay as presets at the top: New hero at strength 0.7, Grown hero at 1.

# Checks, after each build and each group of enemies
- Tests for the rules, never pinning a stand-in number. Tests, typecheck and build pass.
- Random and simple bots play every build at every stage against several fights: no crash, no endless turn, no turn without a legal move, and what the preview shows is exactly what happens.
- Look at it in a browser once per step, at most 3 screenshots, saved in docs/plans/redesign/screens/.
- The normal game still works as before, and saves are untouched.
- Commit in small steps, push after each build. Then add a few lines to docs/plans/redesign/progress.md: done, calls you made, unclear, parked, next.

# When something is in the way
- Unclear or a matter of taste: take the simplest reading that keeps the build's idea, note it, go on.
- One node needs a large system that isn't there: park the node, not the build.
- The same problem survives three attempts: park it, go on.
- A step can't be made to pass: go back to the last good commit without rewriting history, note it, and stop there.

# Limits
- No balancing: keep the numbers in the files. If something is clearly broken (never loses, can't win), write it down, don't fix it.
- Skill text in the game is the text in the files, as short as it is there. If a rule needs more words than that to work, tell me in the log.
- No new tree screen, points, augments, items or potions. No new libraries. Looks are stand-ins: reuse existing shapes, only make the enemies easy to tell apart.
- Never touch stable, prove/stuns or prove/glint-look. No release, no force-push, no deleting branches or old content.

# At the end
At most 20 lines: what I can play, the three things to try first, what felt broken or too strong in the bot runs, where the design files were unclear or contradicted each other, and your questions.

After every compaction, re-read docs/plans/redesign/unattended-task.md and the end of docs/plans/redesign/progress.md.
