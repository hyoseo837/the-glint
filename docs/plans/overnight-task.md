# Overnight task: the new trees

From the director. I'm asleep: work through this without waiting for me. This file is the approval for every plan below. Billiards verdict: **keep**.

**Design:** `warrior-tree.md`, `rogue-tree.md`, `archer-tree.md`, `mage-tree.md`, `cleric-tree.md`, `engineer-tree.md` in this folder, each with a picture (`*-tree.png`) for the shape. They win over `docs/design/tree.md` and `builds-light.md`. The rules in `warrior-tree.md` apply to all six. The trees hold about 750 nodes in all; that replaces the 300-400 target.

**Branch:** `feature/new-trees`, from `prove/warrior-axis-3`. If it already exists, read `overnight.md` in this folder and continue from there.

## Order

1. The tree screen: the new shape, the notable look, the mastery ring. Each picture shows one direction as a wide fan. In the game six share the ring, so narrow each fan to its slice and let it grow outward; keep the order and the connections.
2. Warrior: Entry and axis 3, then axis 2, then axis 1.
3. Rogue: Entry and Chain, then axis 3, axis 1, axis 2.
4. Archer, then Mage, then Cleric, then Engineer: Entry and axis 1, axis 2, axis 3.

Expect not to finish. **A finished axis is worth more than three started ones.** Never skip ahead.

## For each axis

- Read only that part of the design (and, for the last four directions, the basics at the top of its section in `docs/design/tree.md`).
- Build every node and skill, its preview, and a `?dev` button for each finished build, with its skills in the slots.
- Tests for the rules; never pin a stand-in number. Tests, typecheck and build must pass, and a short bot run with each new build must not crash, before the next axis.
- Commit in small steps and push the branch after each axis.
- Add a few lines to `docs/plans/overnight.md`: what's done, calls you made, what is unclear, what is parked, what comes next.

## When something is in the way

- Unclear: take the simplest reading that keeps the build's idea, note it, go on.
- A node needs a large system that isn't there: park the node, not the axis.
- The same problem survives three attempts: park it, go on.
- An axis can't be made to pass: go back to the last good commit without rewriting history, note it, and stop the whole task there.

## Limits

- Old characters must load; points on nodes that changed or no longer connect come back.
- Numbers and looks are stand-ins. No balancing, no art, no enemy changes, no Cross-Hooks or hidden nodes, no new libraries.
- Don't touch `main` or `stable`, don't release, don't force-push, don't delete branches or files outside this work.
- The one docs pass (design docs, decisions, `open-questions.md`) comes after I've played, not now.

## At the end

A report of at most 20 lines: which builds are playable, the five things I should look at first, and your questions.

**After every compaction, re-read this file and the end of `docs/plans/overnight.md`.**

## Added overnight: irregular tree shapes (the director's message, in full)

> urgent, for the task you're on. Don't restart or redo finished work; fold this in and keep going.
>
> 1. Push now: prove/warrior-axis-3 as it is, and feature/new-trees. Keep pushing feature/new-trees after every axis, as planned.
>
> 2. The trees in the design files look too regular: every path repeats the same pattern. Make them grow like real trees. Do this as you build each axis, and go back over an axis you've already built only for its connections and positions.
> - Keep every node, its id and its effect, and the order of majors, skills, oaths and capstones on each path. You may move minors and notables between the way and the twigs, and change costs to fit.
> - Vary the way: 1 to 4 minors between majors, some paths short and dear, others long and gradual.
> - Vary the twigs: some stretches have none, some a single node, a few go 3-4 deep to a notable worth the trip. Here and there a small cluster of related minors.
> - Vary where paths split, their angles and their spacing.
> - Give each direction its own character, readable from its outline: Warrior thick and short, few long twigs; Rogue thin, winding, splitting often; Archer long straight reaches; Mage curling and symmetrical; Cleric round and dense; Engineer angular, with right-angle turns.
> - Still true: twigs grow from minors, never from majors; at most 2 ways on from a node; paths never merge; no overlaps or crossing links; what's useful to anyone sits on the way. A capstone costs 26 to 40 points in all.
> - Fixed variation, not random at load: the tree looks the same every time.
>
> Save a screenshot of each finished direction in docs/plans/screens/ so I can judge the shape in the morning. Don't wait for my answer.

(1 is done: both branches were pushed.)
