# Overview

**The Glint: A Turn-Based Roguelike** (working title).

A turn-based roguelike for the web. Placeholder setting: fantasy dungeon crawl, with bosses from Korean folklore.

## Core hypothesis

> **Both the player's and the enemies' actions span multiple turns.**
> A turn-based mind game about reading wind-ups, dodging, interrupting, and choosing *when* to commit.

## Pillars

1. **Reading and committing.** Every action is windup → active → recovery on a shared clock. Enemy intent is read from postures, not shown in UI.
2. **Build-crafting.** A large meta tree is the core of a build and its long-term identity. Runs vary through the route, encounters, skill upgrades, the shop and events (`run.md`).
3. **My own character.** No class lock. Your tree, your play history and your cosmetics make your account unique.
4. **Light to play.** Short fights; a full run takes about 1.5 hours; no install (web).

## Design map

| Topic | File |
|---|---|
| Combat rules and feel | `combat.md` |
| Stats, damage, crits, cooldowns, Haste, effect system | `stats.md` |
| Action keywords, statuses, interrupt rules | `keywords.md` |
| Battle controls, playback, on-screen feedback, encounters | `battle-ui.md` |
| Run map, rooms, in-run growth (levels, upgrades, shop) | `run.md` |
| Meta tree, points, account identity | `progression.md` |
| Co-op (postponed) | `coop.md` |
| World, theme, art (placeholder) | `world-art.md` |

## References

- Shogun Showdown: telegraphed attacks, attack queue, 1D positioning.
- Sea of Stars: breaking a caster's locks to interrupt it.
- Into the Breach: full-information puzzle combat.
- Hoplite: hex positioning roguelike.
- Darkest Dungeon: position-gated skills.
- Grandia: interrupting casts on a timeline.
- Slay the Spire / Slay the Spire 2: room map, relics, co-op roguelike.
- Path of Exile: passive tree with minor and major nodes.
- League of Legends: in-run levels.
