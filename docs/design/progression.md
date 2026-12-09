# Meta progression & account identity

## The tree

- **The core of build-crafting:** one large tree. No class lock: a character is whatever the player picks (D-096).
- **Target scale:** Path of Exile-sized, on the order of a thousand nodes, most of them small. Built today: the structure and a handful of placeholder nodes; the screen and the rules are meant to hold at that size without a rewrite (checked with a made-up 1,163-node tree).
- **Shape:** an empty root, then a shared **trunk** like a tutorial, then **six directions**. Near the root the tree stays simple, so a new player isn't overwhelmed. The layout is placeholder data (a trunk going up, six spokes); a hexagon of directions is an *(idea)*.
- **Picking:** a node can be picked only if it connects to the root or to a picked node, and costs meta points. Paths are the choices.
- **No links between directions.** Mixing directions (e.g. a spellblade) means investing in two of them from the trunk. Small loops are allowed only inside one direction: two paths in a route that rejoin.
- **Keywords** are words inside a node's description, not a separate tag list (D-101). In "Dash hits every enemy it passes", **Dash** is a keyword, highlighted in the card. Hovering a highlighted keyword in a pinned card lights up every node whose description has that word, so combos across directions are hints the player discovers, not paths laid out. A one-line definition of the keyword shows below the card (like Slay the Spire's).
  - **One list of terms** (`src/content/keywords.ts`), each written exactly the same way everywhere (capitalized, e.g. Momentum, Knockback, Dazed, Keg, Explosion, Projectile, Max HP). A node with the right words is linked; nothing else to fill in. A test fails if a node writes a term another way (e.g. "projectile").
  - *(idea)* Search by keyword, and a preview of the path to a node.
- **Everything picked is always on.** Nodes are never switched off.
- **Changed only between runs** (D-084). During a run the tree can be looked at, not changed.
- **Balance goal:** every combination can clear the game. Equal strength is not required (PvE).

## Small and big nodes

- **Power comes from many small nodes, each a small step** (D-097). A small node is either **stats** (through the shared modifiers, `stats.md`) or a **small change to one skill**. A **big node changes a rule** (through the triggered effects, `stats.md` → Effect system).
- **Nodes never make other nodes useless.** Picks are permanent and always on, so every pick only adds.
- Built placeholders, to prove each kind (`src/content/tree.ts`):
  - **Trunk:** Kick → Dash → Brace → Unleash. A new character has only Step and Punch; the trunk unlocks the basics one at a time.
  - **Stat nodes** in every direction (+10 Max HP, +2 Power, +10 Defense, +5% Lifesteal).
  - **Small skill changes:** the Dash chain in Rogue. Cutting Dash (Dash cuts enemies it passes for 10) → Sharp Dash (10 more) and Long Dash (3 tiles), which rejoin at Flowing Dash (each cut gives 1 Momentum).
  - **Placeholders, to be split into small nodes later:** Bow (a weapon: replaces Punch with Arrow Shot) and Piercing (a tag modifier) in Archer; Reaper (a rule change: kills explode) in Mage.
- The prototype's other powers (Sword, Stunning Blow, Thorns, Wind, Fire Staff, Arcane Mark, Mines, Engine, Breaker) are off the tree; each will be split into small nodes.

## Punch, weapons and tags

- Everyone starts with the same classless **Punch**.
- **Weapon nodes** remove Punch and add their own attack as a skill (e.g. "Replaces Punch with Arrow Shot"). Every further weapon adds another attack, and all stay available.
- **Modifier nodes** apply to every attack with a matching tag (melee, projectile, spell): e.g. Piercing to projectiles. An attack's tooltip lists the modifiers on it.
- **Kick** is the first trunk node, before any direction.

## Directions

Placeholders; names and details will change (D-096): **Warrior, Rogue, Archer, Mage, Cleric, Engineer**. Today only the trunk, the Dash chain and the three placeholders do anything new; the rest are stub routes with a stat node or two.

- Each direction should eventually have about 3-4 routes with clearly different playstyles. *(ideas)*
  - Warrior: strong single-tile hits; melee area; defense and thorns; melee crowd control.
  - Archer: sniper (one big shot); poison arrows; more piercing.
  - Rogue: weak but many melee hits; bleed; high mobility.
  - Cleric: debuffs and healing.
  - Mage: ranged area damage, high damage, low defense.
  - Engineer: placing things (traps, barricades, turrets, or summons). Whether this stays one direction is undecided.
- A mature character is a main + sub mix (e.g. Warrior 4 / Cleric 2), like dual Pokémon types. Mixing multiplies variety without adding more classes.
- **How strong nodes can be:** a big node with the small ones around it is worth about one depth (`run.md`).

## Characters

- **A character is one saved tree and its meta points.** Picks are permanent, so to try a different build a player starts a new character; the old one stays saved.
- Saved under a character id with its own format version, apart from the run save (`tech.md` → Persistence). The screen shows one character; a New character button comes with character slots.
- Only things with no gameplay effect (achievements, color palettes) would be shared between characters. Not built.

## Meta points

- **Rooms pay, win or lose, at every depth;** a win and each depth's first clear pay bonuses (D-102, `run.md` → Difficulty). Losses keep feeding the tree, so a wall never stops growth.
- **Built (stand-in, depth 1 only):** every room the hero gets through pays 1 point, all at once when the run ends; a won run pays 10, and abandoning pays like dying (D-098).
- Costs (placeholders): small nodes 2, big nodes 5, trunk nodes 2. New characters start with 0 points.
- Lean **stingy**: the time invested in growing your own tree is what builds attachment.

## Changing your mind

- Anything picked since the last run can be taken back for free until the next run starts. After that it's permanent.
- *(ideas)* Paid removal (for any node whose removal keeps the rest connected); a cap on picked nodes (cap-raising nodes must not become a detour everyone takes); usage-based node evolution (nodes strengthen or evolve based on how you play, e.g. many counter wins evolve the counter node).

## Account identity

Things that can't simply be copied from someone else's build:
- *(idea)* **Usage-based node evolution** (above).
- **Cosmetic uniqueness:** random account-specific color palettes on top of the defaults. No balance impact, and visible to others in co-op. Gameplay-meaning colors (danger, posture, status) are reserved and never randomized.

## Open questions

- What extra points do once a character is capped (e.g. pay for node removal / re-allocation).
- How a "fast character" is expressed, now that Haste does almost nothing in the brawl (`open-questions.md`).
