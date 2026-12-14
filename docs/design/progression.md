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
- **The tree is the library of everything the character owns** (D-124, D-127). Picks stay permanent. **Passive nodes** (stats, skill upgrades, rule changes) are always on. **Active skills** (the ones you press: Kick, Dash, Brace, Unleash, Arcane Bolt, weapon attacks) go into a limited **loadout**:
  - **4 skill slots**, a bit fewer than a mature character owns (about 6–10 skills), so choosing what to bring matters, but enough for a focused build of one to three directions.
  - **One attack is free:** Punch, or one weapon's attack. Any further weapon can be brought too, as a second attack, but it takes a skill slot like any other skill.
  - **Shown like policy cards** (D-129): slots on top (the attack slot, then the 4 skill slots), every owned skill and attack as a card below. Drag a card into a slot to bring it (it stays in exactly that slot; empty slots in between are fine, D-131), out to leave it home, or onto a filled slot to swap; while a card is held, the slots it fits glow and the rest are plainly shut. Touch: tap a card, then a slot (or the cards below, to leave it home). A card's hover shows its full text. During a run the loadout is shown, not changeable.
  - Chosen freely in the lobby before each run (practice fights use it too). Kick is one skill among the others; it doesn't have to be brought. The first fight still lends Kick, outside the slots.
  - A newly bought skill goes into the loadout on its own if a slot is free; a first weapon becomes the free attack in Punch's place. Taking a pick back takes it out.
  - **Upgrades of a skill left at home do nothing that run** (e.g. Cutting Dash without Dash, Free Aim with Punch as the attack). The Mana and Momentum bars show only if a brought skill uses them; augments are offered only for brought skills and resources they use (D-138).
  - Fixed for the run: no swapping in rest rooms. *(idea)* An occasional swap as an event, once event rooms exist.
  - Mastery (D-123) only grows for skills actually used, so a skill left at home doesn't progress.
- **Changed only between runs** (D-084). During a run the tree can be looked at, not changed.
- **Balance goal:** every combination can clear the game. Equal strength is not required (PvE).

## What each layer gives (D-138)

- **The tree is what you can do:** skills, rules, and their numbers. **Equipment is stats** (run-only). **Augments are the engine and the run** (run-only): loadout slots, healing outside the fight, economy (gold, XP, prices), and resources at the start of a fight and how fast they refill. Those are augment-only: the tree never gives them. Cooldowns and extra actions aren't augment-only; the tree can give them. Details in `run.md` → Augments.

## Small and big nodes

- **What makes a node major: it has mastery** (D-125; below). A minor node has none. Usually majors are also bigger, cost more and change rules, but mastery is what defines them, and the tree draws nodes by this rule (Kick has mastery, so it's major). For now only Kick, Unleash and Arcane Bolt have mastery; the other skill nodes (Dash, Brace, Bow, Pierce, Bow aim, Reaper) keep their price but are drawn small until they get one (D-134).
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
- **Weapon nodes** add their own attack as a skill (e.g. "Replaces Punch with Arrow Shot"). One attack is the free one in the loadout (Punch or one weapon); every further weapon can be brought as another attack in a skill slot, and the brought ones all stay available (D-127).
- **Modifier nodes** apply to every attack with a matching tag (melee, projectile, spell, or a nature: Sharp, Blunt, Explosive, D-159): e.g. Piercing to projectiles. An attack's tooltip lists the modifiers on it.
- **Kick** is on the trunk, before any direction: it pushes one enemy (`combat.md`). *(idea)* The old wide kick may come back as a node.

## Directions

Placeholders; names and details will change (D-096): **Warrior, Rogue, Archer, Mage, Cleric, Engineer**, in ring order. Today only Kick, Dash and its chain (Rogue), Brace (Warrior), Unleash (Mage) and the three placeholders do anything new; the rest are stub routes with a stat node or two.
- *(idea)* Folklore names once the theme is set, to go with the Korean folklore bosses: Mudang (shaman) for Cleric, Blacksmith for Engineer/Summoner, a scholar-official for Mage. The game keeps the English placeholders for now.

- Each direction should eventually have about 3-4 routes with clearly different playstyles. *(ideas)*
  - Warrior: strong single-tile hits; melee area; defense and thorns; melee crowd control.
  - Archer: sniper (one big shot); poison arrows; more piercing.
  - Rogue: weak but many melee hits; high mobility.
  - Cleric: debuffs and healing.
  - Mage: ranged area damage, high damage, low defense.
  - Engineer: placing things (traps, barricades, turrets, or summons). Whether this stays one direction is undecided.
- A mature character is a main + sub mix (e.g. Warrior 4 / Cleric 2), like dual Pokémon types. Mixing multiplies variety without adding more classes. Any mix means two separate paths from the trunk; neighbours are only closer on screen.
- **How strong nodes can be** (D-155): about 3 big nodes with the small ones around them are worth about one more depth cleared (`run.md`). Use it when pricing and designing directions.

## Ideas for the directions

- *(idea)* **Buff skills**, like Slay the Spire's Powers: used once per fight, spending your turn, the effect lasts the rest of the fight. They take a loadout slot, so they can be strong; tree passives stay always on without a slot. Whether 4 slots are enough gets judged after playing with some. Decide when designing directions.
- **A fast character** (open, prototyped during the Rogue work and chosen by playtest; "skipping the enemies' turn" is dropped, since it tangles with multiplayer):
  - *(idea)* **Multi-step skills:** one skill does several things in a turn, e.g. "move up to 3 tiles, then one melee hit" or "hit the same target 3 times"; nodes can grow them. One consistent input for all: pick the tile, then the target, cancel any time before the last click, the final result previewed.
  - *(idea)* **Conditional chains** as major nodes, e.g. "the turn you Dash, one attack doesn't end your turn".
  - *(idea)* **Spending Momentum** so an action doesn't end the turn.
  - Built: **Swift** (doesn't end the turn) and **PP** (uses per turn), as two separate things (`combat.md`, D-172).
- **The direction** (D-178): a tree of 6 directions, a 4-slot loadout, and level-up augments drawn from pools the tree unlocks. Today's tree and enemies are placeholders to be replaced.

## Ideas tried

- *(idea, tried and removed, D-105)* **Border zones:** preset in-between nodes between neighbouring directions, reachable from either side. Removed because they push everyone toward the same blends (especially with Dash and Unleash sitting there), while mixing should come from picking from two directions. May fit better once the tree has many more nodes.

## Characters

- **A character is one saved tree and its meta points.** Picks are permanent, so to try a different build a player starts a new character; the old one stays saved.
- Saved under a character id with its own format version, apart from the run save (`tech.md` → Persistence). The screen shows one character; a New character button comes with character slots.
- Only things with no gameplay effect (achievements, color palettes) would be shared between characters. Not built.

## Meta points

- **Rooms pay, win or lose, at every depth;** a win and each depth's first clear pay bonuses (D-102, `run.md` → Difficulty). Losses keep feeding the tree, so a wall never stops growth.
- **Built:** every room fought in pays points (1 at depth 1, more at deeper depths), the one you fall in too, all at once when the run ends, so even a run lost on floor 1 buys Kick; a win adds a bonus, and the first win at each depth a bigger one; abandoning pays only the rooms you got through (D-098, D-104, D-144; table in `run.md` → Difficulty → Rewards).
- Costs (placeholders, D-135): small nodes 4; a direction's first skill (Brace, Dash, Arcane Bolt) 6; other skill nodes (Bow, Pierce, Bow aim, Unleash, Reaper) 10; on the trunk, the first two are free and Kick costs 1. New characters start with 0 points.
- Lean **stingy**: the time invested in growing your own tree is what builds attachment. Each node should feel earned.
- **Prices follow a target pace** (D-126, D-135): prices are set to match a target, checked with the bots, not picked one by one. Only prices change; how points are earned stays.
  - **The target (act 1, a rough pass):** Kick right after the first run; the trunk done after about 4 runs; a direction's first new skill after about 6; one direction's whole route after about 12-15; a won run buys about one big node (the target was set when a depth-1 win paid 10; it pays 15 now, 25 the first time, D-144).
  - **What the bots take** (a casual player / a careful one, from an empty tree, buying the trunk then one route in order): the trunk after 5 / 3 runs; the first new skill after 7-9 / 4-5; a whole route after 12 / 5-7 (Warrior's short stub: 8 / 5). Before, it was 3 / 2, 4 / 2-3 and 4-6 / 2-4.
  - Re-apply the same target once acts 2-3, depths and the real tree content exist.

## Changing your mind

- Anything picked since the last run can be taken back for free until the next run starts. After that it's permanent.
- **No paid removal** (D-147): free take-backs until the next run, and starting a new character, are the only ways to change a build; picks stay permanent.
- Open until the tree has real content and the pace is known (the tree will be very large, so in practice time may be the cap anyway):
  - *(idea)* A cap on the points a character can spend, so it can't have everything (cap-raising nodes must not become a detour everyone takes).
  - *(idea)* Endless growth: a build should never feel finished, e.g. small endless growth after the main tree, matched by depths beyond 10.
  - *(idea)* Mutually exclusive strong nodes far from the root: pick one of a few in a region, for identity without capping the total. Never lock whole routes. Could be tried in one region during the Rogue design.
- Node mastery is decided (below, D-123).

## Account identity

Things that can't simply be copied from someone else's build:
- **Node mastery** (D-123, D-125, D-134; built with placeholders): the nodes you play with get better, so your character grows from how you play.
  - **Every major node has mastery; minor nodes don't** (that's what makes a node major).
  - **Each major node has its own condition, written as data** on the trigger layer (an event, a condition, a count), so a new condition is mostly data. Usually it relates to the node's effect, but it doesn't have to. Placeholder examples: "kick enemies into something 20 times", "kill 10 enemies while netted", "cast Arcane Bolt over a rock 15 times".
  - **Designing conditions:** they fill up naturally while playing the node's build. Never require bad play (e.g. "take 100 damage"), and never be faster to farm by losing or repeating easy fights.
  - Only numbers improve, never new effects: e.g. a "+1 range" node becomes "+2 range". One mastery step per node; once reached, the node is mastered, and that's it.
  - Progress is saved per character and carries across runs. Practice fights don't count, and progress before owning the node doesn't count.
  - It applies from the very next action, even mid-fight. It isn't a choice, so the tree still only changes between runs (D-084).
  - **The moment it's mastered:** a clear visual effect right away, on the hero and on the skill it affects, not just a text popup: a small celebration that doesn't slow the turn.
  - **Where it shows:** the node card shows the condition, the progress and what mastery gives; a mastered skill's button in battle carries a gold mark (for a mastered passive, the skill it improves is marked); mastered nodes get a gold ring on the tree.
  - **The placeholders** (D-134), three kinds of condition:
    - **Kick** (an event): kick enemies into something 20 times. Mastered: the impact deals 30 more, not 20.
    - **Arcane Bolt** (an event with a condition): cast it over a rock 15 times (a hit with a rock on the line between you and the target). Mastered: 40 damage, not 30.
    - **Unleash** (a plain count): hit 40 enemies with it. Mastered: 40 damage, not 30.
  - A condition counts while the node is brought into a run fight and not yet mastered; it's counted at the end of each turn and saved with the character right away.
- **Cosmetic uniqueness:** random account-specific color palettes on top of the defaults. No balance impact, and visible to others in co-op. Gameplay-meaning colors (danger, status) are reserved and never randomized.

## Open questions

- What extra points do once a character is capped (not node removal: D-147).
- How a "fast character" is expressed: four ideas above (Ideas for the directions), chosen by playtest during the Rogue work.
