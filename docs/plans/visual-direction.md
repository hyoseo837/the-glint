# Visual direction

**The target look. Built in the polish milestone, not before** (`process.md`). Until then stand-ins stay as they are. Replaces the pixel-art plan (D-066).

Motion reference: `glint-motion-demo.html`, next to this file. Open it in a browser and try all three builds, also with 느리게 (slow) on. It shows the feel only: its rules, colours and numbers are not the game's, and its code is not meant to be copied in.

## In one line

**The hero is a glint: one golden blade of light. Everything else is flat geometry, and the action lives in the motion.**

## Rules

1. **Pure abstraction.** No faces, bodies, limbs or clothes. Flat fills and strokes only; no gradients, textures, blur or glow filters.
2. **Everything is drawn in code** (PixiJS `Graphics`). No image files.
3. **Colours carry meaning**, and follow the markers in `battle-ui.md`:

   | Colour | Stand-in | Means |
   |---|---|---|
   | Gold | `#f2c14b` | the hero's power: the blade, its trail, Momentum, an opening to crit |
   | Ivory | `#ebe6d8` | the shapes a build adds around the blade |
   | Cool grey | `#8b92a8` | enemies |
   | Red | `#d8442f` | danger, and nothing else |
   | Near-black | `#121319` | the board |

   On the tree screen a gold ring means mastery. Blue, purple, pink and orange keep the marker meanings they already have. Enemies don't get a colour per type.
4. **Shape tells the type, and shows the front.** Back attacks matter, so every enemy's facing must be readable without its marker. A symmetrical shape needs a notch or a point at its front.
5. **Readable at battle size first.** Judge every shape in a full fight, never enlarged. If a detail can't be seen there, remove it.
6. **Information beats effects.** Intent badges, danger tiles, HP bars and numbers are never covered for longer than a hit's flash.

## The hero grows with the tree

Every character starts as **the same bare blade**. The tree adds to it, so the look is a record of the player's own picks (pillar 1).

### Stages, per direction

| Stage | Reached by | What the player sees |
|---|---|---|
| 0 | nothing in this direction | the bare blade |
| 1 Seed | its first major | one small, thin fragment of the direction's shape |
| 2 Form | 2 majors | the shape is recognisable, and takes the variant of the axis with the most nodes |
| 3 Full | 3 majors | the complete shape, thicker or with more pieces, with its own idle motion |
| 4 Awakened | a capstone | part of the shape turns gold, and the capstone changes one thing about it |

- **Main and second direction:** the direction with the most owned nodes shows up to stage 4, the next one up to stage 2, drawn inside or behind the main shape. Others don't show. On a tie, the one picked first.
- **Minors** grow the shape slightly inside its stage (length, thickness, one more piece), so most picks change something.
- **The blade itself never changes shape or colour.** It's how the player finds themselves in a big fight.
- The look comes from the tree, not from what is brought this run. A brought skill shows itself when it's used.
- Each build should be told apart at a glance, so a capstone's change must be visible while standing still, too. The director wants builds **more distinct and more detailed** than in the demo.
- A new stage gets a short moment on the tree screen, right when the node is picked, with the hero shown beside the tree.

### A shape language per direction

Each direction owns one idea that no other uses. It must be recognisable from its outline alone, in one colour.

| Direction | Idea | Axis 1 | Axis 2 | Axis 3 |
|---|---|---|---|---|
| **Warrior** | weight: two thick brackets | Hold the Line: they close into a wall around the blade | Lift and Slam: they drop below it, like a heavy base | Ram and Charge: they join into a chevron in front |
| **Rogue** | copies: afterimages of the blade | Shadow Leap: they trail behind in a line | Smoke: the blade is cut into offset slices | Flurry: they fan out and cross |
| **Archer** | reach: long thin lines | Hundred-Step Shot: one great arc and a long sight line | Short Arrow: a quiver of short barbed lines | Hunting Ground: open triangles lying around its feet |
| **Mage** | orbit: small pieces circling | Talismans: rectangular slips | Mirrors: two facing panes | Time: a ring of ticks with one hand |
| **Cleric** | rings around the blade | Healing: a ring that fills up | Karma: a ring hung with beads, one per debuff | Smite: a heavy half ring held above |
| **Engineer** | frames: right angles and plates | Forging: plates clamped onto the blade | Turrets: small squares joined to it by lines | Barricades: a row of upright bars |

Directions, axes and builds are those of today's placeholder tree (`src/content/tree.ts`).

**Capstones** change one thing on the full shape: what moves, how many, or what it does at rest. For example, Samadhi Fire: the slips burn from one end; Endless Snowfield: they stop dead and grow spikes; Phantom Counter: one copy faces the other way.

## Hit feel

### Every strike has the same five beats

| Beat | What happens | Stand-in |
|---|---|---|
| 1 Wind-up | the attacker pulls back, away from the target | 80-190 ms |
| 2 Strike | the move itself, very fast; the blade stretches along its path | 60-80 ms |
| 3 Hold | everything freezes on contact; the target flashes white | 40-120 ms |
| 4 Break | recoil, knockback or shatter, **always in the direction of the hit** | 150-300 ms |
| 5 Settle | the attacker springs back; the trail thins out | overlaps the next input |

- **Weight scales with the result:** a normal hit gets a short hold and no shake; a crit a longer hold and a small shake; a kill shatters the enemy; a capstone moment may use everything once. If every hit is big, none is.
- **A kill cuts the enemy's own shape** along the line of the hit; the pieces fly that way. No generic explosion.
- **Shake** goes along the hit's direction, never at random.
- **Multi-hits:** each strike gets its own small beat, faster each time; only the last gets a full hold.

- **The three results of a push look different:** Staggered, the enemy's wind-up snaps back; two enemies colliding, both flash and rattle; Dazed against something solid, the longest hold and cracks in the shape.
- **Bodies fly too:** an enemy killed by a push keeps its shape until it stops or hits something, and only then breaks.

### A motion signature per direction

| Direction | How it hits |
|---|---|
| Warrior | slow wind-up, sudden slam, the longest hold; enemies are thrown and crash |
| Rogue | light and quick; each skill of a Chain flows into the next, and the enemies fall apart a beat after the last one |
| Archer | a still draw, then a line across the board; the target is pinned, and pushed late |
| Mage | the piece lands, swells, then a ring crosses the tiles; chains go off in rhythm |
| Cleric | a ring closes in on the hero, then goes out as force |
| Engineer | hard, mechanical steps with no easing; parts snap into place |

### Limits that always win

- **Fast but never urgent:** a team's part of a turn still fits 0.9 seconds (`battle-ui.md`). Shorten beats when several things happen; never queue holds.
- A tap still skips to the end of the turn.
- `prefers-reduced-motion`: no shake, no freeze, no flashes; positions and results stay clear.
- Only looks: the rules in `src/logic/` never wait for, or read, an animation.

## Enemies and bosses

- Regular enemies: one solid grey shape each, as simple as possible. Stronger means larger and heavier, not more detailed.
- An enemy about to strike pulls back and shivers (as today).
- **Bosses are where folklore lives, as a rule you can see**, not as an illustration. Large, more complex, still grey, with red only where they are dangerous or weak. *(ideas)*
  - **Bulgasari:** a core with iron shards. It gains a shard whenever it grows.
  - **Uturi:** a thick armour ring with one gap, the size of a single bean. The gap is the only way in.
  - **Gumiho:** nine curved lines from one point; only one is real.
- *(idea)* Korean lattice (munsal) patterns for the board's edge and the menus, thin and quiet.

## To judge when it's built

- Does the hero feel like **my character**, or like a cursor?
- With the board full, can you find the hero, every enemy's front and all danger at a glance?
- Can someone tell two builds apart from a screenshot?
