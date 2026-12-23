# 2. The tree

One tree for everybody. It splits step by step: **3 limbs, 6 branches, 15 boughs, 30 halves, 60 capstones.**

```
 Body   Face it     Stand, Answer
        Move it     Push, Grab, Wall
 Board  Set it      Machine, Blast, Spread
        Change it   Frost, Swap
 Gap    Slip in     Trick, Dash, Throw
        Take aim    Shoot, Lurk
```

It is drawn as a circle, and neighbours are alike all the way round: Wall stands next to Machine, Swap next to Trick, Throw next to Shoot, and Lurk next to Stand, where it began.

## How it branches

**Decided:** like a real tree. The number of branches grows little by little; nothing bursts into many at one point. The picture is `tree-shape.png`.

- **After the first three limbs, a branch only ever splits in two,** and the splits are spread over many heights, never in a ring.
- From the middle outward the number of branches goes 3, 4, 5, 7, 9, 10, 12, 15, 16, 18, 21, 25, 29, 37, 43, 48, 55, 57, 59, 60.
- Where a branch carries three boughs, one leaves early and the other two part later.
- In a bough, the first half leaves right after stage 3, the second after the last two small nodes. In a half, the first capstone line leaves after the passive, the second after the two small nodes. So some capstones are a little closer than others, and the edge is uneven like a crown of leaves.
- The picture shows the shape. How many small nodes stand on the trunk between two splits is settled when it's built; the costs below assume the trunk table at the end of this file.
- **Side twigs** (not in the picture) with augment nodes grow beside the way, never on it.

## What a build is

**One capstone and one other bough.** 60 capstones × 14 other boughs = 840 pairs. Two things follow:

- Every **bough** has to be worth having without its capstones. It is the second half of 56 builds.
- Every **capstone** has to play differently from the other 59. A new one that plays like an old one is dropped.

Where the two boughs meet there is a **knot**, one node made for exactly that pair (`04-knots.md`, all 105). It shows itself when both skills have reached their second stage. Until then the player sees a dotted line and no text.

## Growing

**A skill grows through stages.** Taking the next stage replaces the skill in its slot. No points are wasted and no button is added.

- A bough's own skill has **three** stages. Each lets you do something new.
- A capstone line has a skill of its own, also with **three**.
- **The build itself grows too, in three stages.** What makes Billiards billiards comes early on the line, small, and grows twice.

**Decided:** the last node is not a prize that finishes the build. The build already works at its first stage and is mostly there at its second. The last node is one more stage of it, like any other big node, only the one you feel most.

| Billiards | |
|---|---|
| Knock-on (on the half) | an enemy that is crashed into moves 1 tile |
| Follow Through | push 2 and follow |
| **Billiards** | it flies on 3 tiles |
| Cue Ball | push 4, any direction |
| **Billiards II** | it flies on with all the distance that was left |
| Run the Table | a kill lets you do it again |
| **Billiards III** | each crash in the chain deals 5 more than the one before |

*Capstone* in these files means the build at the end of a line, all three stages of it.

**Forks:** at some points you choose one of two small nodes. Two players with the same Ram end up with different Rams. The other one can be swapped in later for free, between runs.

**Small nodes** change something you will notice in the next fight, usually the skill just before or after them. Plain Max HP is only on the trunk.

## The way through one bough

| Step | Nodes | Points |
|---|---|---|
| Bough | stage 1, a fork, stage 2, a small one, a passive, a fork, a small one, stage 3, two small ones | 42 |
| Half | a passive, two small ones | 12 |
| Capstone line | skill I, **build I**, a small one, skill II, a fork, **build II**, a small one, skill III, **build III** | 45 |

Small nodes cost 3, skill stages, build stages and passives 6, a knot 10. Everything counts the way to it: you can only take a node next to one you have.

**The first gift:** a new character chooses a bough. The way to it and the first stage of its skill are free, so the very first fight is played with something of your own. A main path costs 81 to 93 after the gift, a second bough 60 or less, the knot 10, and the augment nodes 8: **about 165 points for a finished character, a little over 30 runs** (`12-points.md`).

**Augment nodes** (2 points) sit on side twigs. Each puts **three new augments** into what this character can be offered. Two for each bough, one for each capstone; the first one is part of the gift. They make runs different without making the way longer.

Points can be moved freely between runs. Trying things is the fun part, and a build someone is fond of is found by trying.

## The trunk

Taken on the way. The first time they are part of the gift.

| Place | Nodes |
|---|---|
| **Body** | *Sturdy:* Max HP +8. *Plant Your Feet:* you are pushed 1 tile less. |
| Face it | **Stand Your Ground** (passive): 5 Block on a turn you didn't walk. *Thick Coat:* hits of 6 or less do half. *Look Up:* you see which enemy will hit hardest. |
| Move it | **Heavy World** (passive): crashes deal 3 more. *Nudge:* your basic attack may push 1 instead of dealing damage. *Clear the Way:* kick a rock 2 tiles. |
| **Board** | *Long Arms:* what you place can go 1 tile further. *Plans:* you see where each enemy will walk. |
| Set it | **Ready Made** (passive): the first thing you place each fight doesn't use up its wait. *Spare Pocket:* what you placed is given back when a fight ends early. *Neat:* take back something you placed. |
| Change it | **Quick Eye** (passive): enemies you moved or slowed deal 2 less. *Side Door:* on the first turn, walking is free. *Second Look:* undo your walk if nothing has reacted to it. |
| **Gap** | *Light Feet:* Mobility +1. *Small Target:* attacks on tiles next to you never graze you. |
| Slip in | **Opening** (passive): your first hit from behind each turn deals 5 more. *Squeeze:* walk between two enemies who touch. *Long Breath:* Max HP +6. |
| Take aim | **Far Sight** (passive): enemies more than 4 tiles away take 2 more. *Quiet:* the first enemy to notice you loses its walk. *Steady:* Max HP +6. |

## Which ones to watch

These are the likeliest to break something. Play them early, and be ready to cut them down.

- **Clockwork Sage** (an extra turn), **Rewind** (undoing damage), **Frozen Moment** (holding many attacks): time is the strongest thing in a game without luck.
- **Closing Circle**, **Wrecking Ball**, **Portal Maker**: great if the board shows clearly what will happen, unplayable if it doesn't.
- **Shared Fate** with a boss: hitting a weak enemy instead of the boss.
- **Day of Reckoning** with any build that has one huge hit.
- **Phantom Counter**: copies making copies.
