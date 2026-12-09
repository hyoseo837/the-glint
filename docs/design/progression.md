# Meta progression & account identity

## The tree

- **The core of build-crafting:** one large tree. No class lock: a character is whatever the player picks (D-096).
- **Target scale:** Path of Exile-sized, on the order of a thousand nodes, most of them small. Built today: the structure and a handful of placeholder nodes; the screen and the rules are meant to hold at that size without a rewrite (checked with a made-up 1,164-node tree).
- **Shape (D-103, D-105):** an empty root, a short shared **trunk**, then **six directions around a ring**, in this order: Warrior → Rogue → Archer → Mage → Cleric → Engineer → back to Warrior. The ring is only how they're drawn: neighbours sit closer on screen, opposites (Warrior/Mage, Rogue/Cleric, Archer/Engineer) far apart. Near the root the tree stays simple, so a new player isn't overwhelmed. Layout (placeholder data, D-110, D-111): the trunk is a short straight line coming up from the bottom to the centre; all six directions grow out from the centre, spread evenly around it (Warrior up-left, the rest clockwise), with the trunk in the gap between Mage and Cleric. Linked nodes sit close together, so the tree feels dense. Routes inside a direction leave together and curve apart to fill its slice of the ring.
- **Each direction gives its own skills.** Nothing links two directions, and there are no in-between zones. Mixing playstyles means investing in two directions from the trunk, so every player's blend comes from their own picks.
- **Picking:** every link points outward from the root. A node can be picked only if one of its inward neighbours (closer to the root) is owned, and it costs meta points. Owning an outer node never opens an inner one. Paths may split and merge again (several inward neighbours), but only inside one direction; nothing links back inward. `treeProblems` checks all of this.
- **Keywords** are words inside a node's description, not a separate tag list (D-101). In "Dash hits every enemy it passes", **Dash** is a keyword, highlighted in the card. Hovering a highlighted keyword in a pinned card lights up every node whose description has that word, so combos across directions are hints the player discovers (the only thing tying directions together), not paths laid out. A one-line definition of the keyword shows below the card (like Slay the Spire's).
  - **One list of terms** (`src/content/keywords.ts`), each written exactly the same way everywhere (capitalized, e.g. Momentum, Knockback, Dazed, Keg, Explosion, Projectile, Max HP). A node with the right words is linked; nothing else to fill in. A test fails if a node writes a term another way (e.g. "projectile").
  - *(idea)* Search by keyword, and a preview of the path to a node.
- **The tree is the library of everything the character owns** (D-124, not built yet). Picks stay permanent. **Passive nodes** (stats, skill upgrades, rule changes) are always on. **Active skills** (the ones you press: Kick, Dash, Brace, Unleash, Arcane Bolt, weapon attacks) go into a limited **loadout**:
  - A bit fewer slots than a mature character owns, so choosing what to bring matters, but enough for a focused build of one to three directions. The number, and whether the basic attack (Punch or a weapon's attacks) takes a slot: open.
  - Chosen freely in the lobby before each run. Kick is one skill among the others; it doesn't have to be brought.
  - Fixed for the run: no swapping in rest rooms. *(idea)* An occasional swap as an event, once event rooms exist.
  - Mastery (D-123) only grows for skills actually used, so a skill left at home doesn't progress.
- **Changed only between runs** (D-084). During a run the tree can be looked at, not changed.
- **Balance goal:** every combination can clear the game. Equal strength is not required (PvE).

## Small and big nodes

- **Power comes from many small nodes, each a small step** (D-097). A small node is either **stats** (through the shared modifiers, `stats.md`) or a **small change to one skill**. A **big node changes a rule** (through the triggered effects, `stats.md` → Effect system).
- **Nodes never make other nodes useless.** Picks are permanent and passives always on, so every pick only adds.
- Built placeholders, to prove each kind (`src/content/tree.ts`):
  - **Trunk:** +5 Max HP (free) → +1 Power (free) → **Kick** (1 point) → +10 Max HP → **+3 Max Mana** (1 point: unlocks Mana, D-116) → +2 Power, where the ring opens. A new character has only Step and Punch, and can pick something on the first look at the tree. Kick is the only basic skill.
  - **Stat nodes** in every direction (+10 Max HP, +2 Power, +10 Defense, +5% Lifesteal, +20 Crit Damage).
  - **Rogue:** Dash (after Rogue's first node), then the Dash chain: Cutting Dash (Dash hits enemies it passes for 10) → Sharp Dash (10 more) and Long Dash (3 tiles), which rejoin at Flowing Dash (each enemy hit gives 1 Momentum).
  - **Warrior:** Brace. **Mage:** Unleash (a placeholder, to be redesigned as a Momentum spender), and **Arcane Bolt** (the placeholder Mana spender) → +1 Max Mana. Spending Mana belongs to directions, never the trunk (D-116). *(idea)* A Mage node: +1 Mana on a turn you don't attack.
  - **Placeholders, to be split into small nodes later:** Bow (a weapon: replaces Punch with Arrow Shot, 2 tiles on the straight lines), then Long Shot (+1 reach) → Free Aim (any tile in reach), and Piercing (straight shots only) in Archer (D-112); Reaper (a rule change: kills explode) in Mage.
- The prototype's other powers (Sword, Stunning Blow, Thorns, Wind, Fire Staff, Arcane Mark, Mines, Engine, Breaker) are off the tree; each will be split into small nodes.

## Punch, weapons and tags

- Everyone starts with the same classless **Punch**.
- **Weapon nodes** remove Punch and add their own attack as a skill (e.g. "Replaces Punch with Arrow Shot"). Every further weapon adds another attack, and all stay available.
- **Modifier nodes** apply to every attack with a matching tag (melee, projectile, spell): e.g. Piercing to projectiles. An attack's tooltip lists the modifiers on it.
- **Kick** is on the trunk, before any direction: it pushes one enemy (`combat.md`). *(idea)* The old wide kick may come back as a node.

## Directions

Placeholders; names and details will change (D-096): **Warrior, Rogue, Archer, Mage, Cleric, Engineer**, in ring order. Today only Kick, Dash and its chain (Rogue), Brace (Warrior), Unleash (Mage) and the three placeholders do anything new; the rest are stub routes with a stat node or two.
- *(idea)* Folklore names once the theme is set, to go with the Korean folklore bosses: Mudang (shaman) for Cleric, Blacksmith for Engineer/Summoner, a scholar-official for Mage. The game keeps the English placeholders for now.

- Each direction should eventually have about 3-4 routes with clearly different playstyles. *(ideas)*
  - Warrior: strong single-tile hits; melee area; defense and thorns; melee crowd control.
  - Archer: sniper (one big shot); poison arrows; more piercing.
  - Rogue: weak but many melee hits; bleed; high mobility.
  - Cleric: debuffs and healing.
  - Mage: ranged area damage, high damage, low defense.
  - Engineer: placing things (traps, barricades, turrets, or summons). Whether this stays one direction is undecided.
- A mature character is a main + sub mix (e.g. Warrior 4 / Cleric 2), like dual Pokémon types. Mixing multiplies variety without adding more classes. Any mix means two separate paths from the trunk; neighbours are only closer on screen.
- **How strong nodes can be:** a big node with the small ones around it is worth about one depth (`run.md`).

## Ideas tried

- *(idea, tried and removed, D-105)* **Border zones:** preset in-between nodes between neighbouring directions, reachable from either side. Removed because they push everyone toward the same blends (especially with Dash and Unleash sitting there), while mixing should come from picking from two directions. May fit better once the tree has many more nodes.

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
- *(ideas)* Paid removal (for any node whose removal keeps the rest connected); a cap on picked nodes (cap-raising nodes must not become a detour everyone takes). Node mastery is decided (below, D-123).

## Account identity

Things that can't simply be copied from someone else's build:
- **Node mastery** (D-123, not built yet): the nodes you actually use get better, so your character grows from how you play.
  - Only numbers improve, never new effects or nodes. E.g. a node gives Dash attacks 5 damage; after 20 uses it gives 7.
  - One mastery step per node. Once reached, the node is mastered, and that's it.
  - Only nodes that are used have it (skills and their upgrades); pure stat nodes (+2 Power and the like) don't.
  - What counts is how many times the node's effect was used. Counts keep growing across runs and are saved per character.
  - It applies at once, even mid-run, with a short popup. It isn't a choice, so the tree still only changes between runs (D-084).
  - The node card shows the progress and what mastery gives; mastered nodes look different on the tree.
  - First proven on two or three placeholder nodes (e.g. Kick, Dash damage, Arcane Bolt) with placeholder thresholds.
- **Cosmetic uniqueness:** random account-specific color palettes on top of the defaults. No balance impact, and visible to others in co-op. Gameplay-meaning colors (danger, posture, status) are reserved and never randomized.

## Open questions

- What extra points do once a character is capped (e.g. pay for node removal / re-allocation).
- How a "fast character" is expressed, now that Haste does almost nothing in the brawl (`open-questions.md`).
