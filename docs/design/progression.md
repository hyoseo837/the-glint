# Meta progression & account identity

## The tree

- **The core of build-crafting:** one large tree. No class lock: a character is whatever the player picks (D-096).
- **Target scale:** Path of Exile-sized, on the order of a thousand nodes, most of them small. Built today: the structure and a handful of placeholder nodes; the screen and the rules are meant to hold at that size without a rewrite (checked with a made-up 1,092-node tree).
- **Shape (D-103):** an empty root, a short shared **trunk**, then **six directions around a ring**, in this order: Warrior → Rogue → Archer → Mage → Cleric → Engineer → back to Warrior. Opposites (Warrior/Mage, Rogue/Cleric, Archer/Engineer) are far apart and costly to mix. Near the root the tree stays simple, so a new player isn't overwhelmed. Layout (placeholder data): the ring is centred on the trunk's last node, Warrior straight up, the rest clockwise; the trunk runs in through the gap between Mage and Cleric.
- **Border zones:** between each pair of neighbouring directions, a zone of in-between nodes that blend both playstyles. A border node can be reached from either neighbour, by different paths. Themes (placeholders):

  | Border | Theme |
  |---|---|
  | Warrior/Rogue | Bleed and back attacks |
  | Rogue/Archer | Dash, mobility and Momentum |
  | Archer/Mage | Explosions at range |
  | Mage/Cleric | Mana skills *(idea: mana is the second resource, different from Momentum)* |
  | Cleric/Engineer | Wards: placed things that heal you or weaken enemies nearby |
  | Engineer/Warrior | Bracing and holding ground |

- **Picking:** every link points outward from the root. A node can be picked only if one of its inward neighbours (closer to the root) is owned, and it costs meta points. Owning an outer node never opens an inner one, so you can't pass through a border zone into the next direction. Paths may merge (several inward neighbours); nothing links back inward. Links never join directions that aren't neighbours. `treeProblems` checks all of this.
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
  - **Trunk:** +5 Max HP (free) → +1 Power (free) → **Kick** (1 point) → +10 Max HP → +2 Power, where the ring opens. A new character has only Step and Punch, and can pick something on the first look at the tree. Kick is the only basic skill.
  - **Stat nodes** in every direction (+10 Max HP, +2 Power, +10 Defense, +5% Lifesteal, +20 Crit Damage), and one stub in each border zone without other content.
  - **Rogue/Archer border:** Dash (reached from Rogue's or Archer's first node), then Unleash (a placeholder, to be redesigned as a Momentum spender) and the Dash chain: Cutting Dash (Dash hits enemies it passes for 10) → Sharp Dash (10 more) and Long Dash (3 tiles), which rejoin at Flowing Dash (each enemy hit gives 1 Momentum).
  - **Engineer/Warrior border:** Brace.
  - **Placeholders, to be split into small nodes later:** Bow (a weapon: replaces Punch with Arrow Shot) and Piercing (a tag modifier) in Archer; Reaper (a rule change: kills explode) in Mage.
- The prototype's other powers (Sword, Stunning Blow, Thorns, Wind, Fire Staff, Arcane Mark, Mines, Engine, Breaker) are off the tree; each will be split into small nodes.

## Punch, weapons and tags

- Everyone starts with the same classless **Punch**.
- **Weapon nodes** remove Punch and add their own attack as a skill (e.g. "Replaces Punch with Arrow Shot"). Every further weapon adds another attack, and all stay available.
- **Modifier nodes** apply to every attack with a matching tag (melee, projectile, spell): e.g. Piercing to projectiles. An attack's tooltip lists the modifiers on it.
- **Kick** is on the trunk, before any direction: it pushes one enemy (`combat.md`). *(idea)* The old wide kick may come back as a node.

## Directions

Placeholders; names and details will change (D-096): **Warrior, Rogue, Archer, Mage, Cleric, Engineer**, in ring order. Today only Kick, the Rogue/Archer border, Brace and the three placeholders do anything new; the rest are stub routes with a stat node or two.
- *(idea)* Folklore names once the theme is set, to go with the Korean folklore bosses: Mudang (shaman) for Cleric, Blacksmith for Engineer/Summoner, a scholar-official for Mage. The game keeps the English placeholders for now.

- Each direction should eventually have about 3-4 routes with clearly different playstyles. *(ideas)*
  - Warrior: strong single-tile hits; melee area; defense and thorns; melee crowd control.
  - Archer: sniper (one big shot); poison arrows; more piercing.
  - Rogue: weak but many melee hits; bleed; high mobility.
  - Cleric: debuffs and healing.
  - Mage: ranged area damage, high damage, low defense.
  - Engineer: placing things (traps, barricades, turrets, or summons). Whether this stays one direction is undecided.
- A mature character is a main + sub mix (e.g. Warrior 4 / Cleric 2), like dual Pokémon types. Mixing multiplies variety without adding more classes. Mixing neighbours goes through their border zone; mixing opposites means two separate long paths from the trunk.
- **How strong nodes can be:** a big node with the small ones around it is worth about one depth (`run.md`).

## Characters

- **A character is one saved tree and its meta points.** Picks are permanent, so to try a different build a player starts a new character; the old one stays saved.
- Saved under a character id with its own format version, apart from the run save (`tech.md` → Persistence). The screen shows one character; a New character button comes with character slots.
- Only things with no gameplay effect (achievements, color palettes) would be shared between characters. Not built.

## Meta points

- **Rooms pay, win or lose, at every depth;** a win and each depth's first clear pay bonuses (D-102, `run.md` → Difficulty). Losses keep feeding the tree, so a wall never stops growth.
- **Built (stand-in, depth 1 only):** every room fought in pays 1 point, the one you fall in too, all at once when the run ends, so even a run lost on floor 1 buys Kick; a won run pays 10; abandoning pays only the rooms you got through (D-098, D-104).
- Costs (placeholders): small nodes 2, big nodes 5; on the trunk, the first two are free and Kick costs 1; Dash and Brace 2. New characters start with 0 points.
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
