# Overview

**The Glint: A Turn-Based Roguelike** (working title).

A turn-based roguelike for the web. Placeholder setting: fantasy dungeon crawl, with bosses from Korean folklore.

## Pillars

In priority order:

1. **A skill tree for a character that's truly my own.** A large, complex meta tree with no class lock (`progression.md`).
2. **Roguelike runs.** Each run differs through augments, the route, encounters, equipment, the shop and *(later)* events (`run.md`).
3. **Combat that works the same in solo and multiplayer.** In co-op, players choose at the same time, then everything resolves together (`coop.md`).
4. **Fast but never urgent.** Playable in a library or during a class.

## Combat's job

- **Make the tree shine.** Judge a combat design by how many hooks it gives builds: space, timing, statuses, triggers.
- **Taking hits is normal.** HP is a resource to spend. Skill is choosing which hits to take and what you get in return, not avoiding everything.
- **Fair** means that when you're hit, you understand why: it was a trade you chose or a mistake you can see.
- **Pressure comes from enemies** (numbers, overlapping attacks, wide reach), never from outside timers.

## What "fast but never urgent" means

- **Time never moves without input.** No timers, no real-time action, no ticks advancing on their own. You can put it down at any moment.
- **Speed is snappy throughput:** quick resolution, short animations, few clicks per decision, short fights, and each input does a lot.
- **Save and resume anywhere,** including mid-fight.
- **Mouse or touch alone is enough,** and so is playing without sound.

## Options we tried

- **Reading poses and long commitments:** every action spans several ticks (windup → active → recovery), enemy intent is read from postures, and attacks lock you in. One combat idea, not a pillar; useful parts stay. Playtests: poses, the shake, last-moment dodges and shoving enemies felt good; free dodging was too strong, and long lock-ins felt like luck.

## Design map

| Topic | File |
|---|---|
| Combat rules and feel | `combat.md` |
| Stats, damage, crits, cooldowns, effect system | `stats.md` |
| Action keywords, statuses, interrupt rules | `keywords.md` |
| Battle controls, playback, on-screen feedback, the fights | `battle-ui.md` |
| Run map, rooms, in-run growth (augments, levels, equipment, shop) | `run.md` |
| Meta tree, points, account identity | `progression.md` |
| Co-op (postponed) | `coop.md` |
| World, theme, art (placeholder) | `world-art.md` |

## References

The main references are **Hades, the Slay the Spire series and Path of Exile** (D-095).

- **Slay the Spire:** the room map, acts, enemy intents, Ascension-style depths.
- **Slay the Spire 2:** co-op with simultaneous choice.
- **Path of Exile:** one big tree, minor and major nodes, picks that must connect.
- **Hades:** boons weighted by your build (our augments); a back-attack bonus that isn't a crit.
- **Diablo:** the player chooses the difficulty; enemies don't scale with the character.
- **Into the Breach:** full-information puzzle combat.
- **Hoplite:** a hex positioning roguelike.
- **League of Legends:** levels within a run.
- **Shogun Showdown:** telegraphed attacks.
