# Combat

The Momentum brawl (D-088): you against a crowd, one tap per turn. Its goals are in `overview.md`. All numbers are data in `src/content/brawl.ts`. Controls, playback and what's on screen: `battle-ui.md`.

## A turn

- One tap. The player acts at once, then every enemy acts, then enemies decide what they'll do next and wait. Several players would choose at the same time and resolve together (`src/logic/turn.ts`).
- Deterministic: no chance anywhere. A tap's result can be looked up before tapping, but only on request (`battle-ui.md` → Looking things up); working out the incoming damage is the player's job.
- **Mana** (D-116, 0 until the trunk's Mana node gives 3): every fight starts full, and it refills 1 at the end of every turn, whatever you do. Never earned by hits; a full bar wastes the refill, so it asks you to pick your moment and spend it. Only directions spend it: **Arcane Bolt** (Mage, placeholder), 3 Mana, 30 to any enemy within 3 tiles, nothing on the way stops it (a keg it hits explodes). Shown only once something spends it.
- **Momentum** (0-6, start at 4): +1 per enemy hit by an attack or Kick, +1 per hit taken. Only shown once the tree gives something that spends it (Dash, Unleash). Kills heal 3.
- **Block** (D-157; planned, not built): like Slay the Spire's Block. A unit gains Block, which absorbs that much damage before HP and lasts until that unit's next turn; a rule for both sides. Not the Shieldbearer's shields (they stop whole hits) and not Defense (a % reduction): its own name and icon, shown as an icon with the number on the HP bar (D-133) and counted in every preview. Shields favour many small hits; Block favours big single hits.
  - **Enemies don't only attack:** several kinds get a short, visible, deterministic pattern of intents over their turns: gaining Block, giving an ally Block, buffing or setting up, alongside attacks. The intent badge shows it ahead (e.g. "Block 12").
  - **The hero's defences won't only be reductions:** some skills give Block. The real ones come with the directions; the placeholder is **Brace: gain 20 Block** (growing with Power), replacing its half damage (D-163).
  - Approved and being built (D-163, `plans/block.md`): a silver plate icon; enemy Block lasts through your next tap, yours until the end of the turn; a shield goes before Block. Patterns: the Brute hunkers down (Block 20), the Duelist parries as a 4th combo step (Block 15), the Shieldbearer covers adjacent allies (15 each), the Chief rallies (10 to itself and allies within 2).
- **End Turn** (D-158): a button that ends the turn without acting, so you can always pass (e.g. netted with nothing in reach). Every other action still ends the turn on its own, so ordinary play gets no extra click.
- **The hero pushed into something** (a rock, a keg, the edge, a unit) takes the collision damage, 200% of the pusher's Power, but is never dazed (D-156). Each attack hits a unit at most once, even if a push moves it onto another of its tiles.
- A fight is won when no enemies are left, lost when the hero falls. In a run the hero comes in with the run's HP and stats (`run.md`).

## The hero (100 HP)

What the hero can do comes from the character's tree (`progression.md`). Passive nodes are always on; active skills come from the loadout chosen before the run (D-124, D-127).

- **Everyone:** **Step** (one tile) and **Punch**, the basic attack: 20 to an adjacent enemy. Weapon nodes replace Punch with their own attacks.
- **Kick** (the trunk, D-104): pushes one adjacent enemy 2 tiles, for 10. If it hits something, 20 more: into a rock, a keg or the edge it's also Dazed (a keg explodes); into another enemy, that one takes 20 too. Ready every fourth turn. The damage is in where it lands: kicked into anything (30) and punched (20), an archer dies; a goblin kicked into a rock (30) is dazed, and the next Punch, a crit on a dazed enemy (30), kills it.
- From the tree's directions (`progression.md`):
  - **Dash** (Rogue): 2 Momentum, 2 tiles in a line through enemies, hurting nobody. The Dash chain grows it: 10 to each enemy passed, 10 more, 3 tiles, 1 Momentum per enemy hit.
  - **Unleash** (Mage, a placeholder to be redesigned as a Momentum spender): 6 Momentum, 30 to everything within 2.
  - **Brace** (Warrior): half damage.
- Back attacks and hits on dazed enemies deal 150%.
- **No easing:** fights are the same from a character's first run (D-104). The first fight teaches the basics.

## What nodes do in a fight

Each node's effect is a **build** in `src/content/brawl.ts`: a weapon, a skill it adds, changes to one skill (set or added numbers, so small steps stack), a modifier for every attack with a tag, or triggers. Placeholders today:
- **Bow** (D-112): **Arrow Shot**, projectile, 20 to the first enemy within 2 tiles along one of the six straight lines. Enemy archers are unchanged.
- **Long Shot:** projectiles reach 1 tile further.
- **Free Aim:** projectiles can be aimed at any tile within reach, not only along the straight lines. Off a straight line the shot hits only the first enemy or keg on its way; rocks still stop it.
- **Piercing:** a projectile along a straight line goes through everyone in it. A shot aimed off the lines hits just its target.
- **Reaper:** kills explode for 20.

 One attack is free (Punch, or one weapon in its place); each further weapon brought adds its own attack and takes a skill slot (D-127). Modifiers apply by tag; Kick, Dash and Unleash have none.

The prototype's other powers (Sword, Stunning Blow, Thorns, Wind, Fire Staff, Arcane Mark, Mines, Engine, Breaker) are off the tree (D-097). Their builds stay in the code, unused, so the engine features they rely on (dazing hits, marks, thorns, mines, kicked enemies hitting each other) stay tested.

Attacks resolve in one fixed order: damage (setting off marks) → kegs explode → each enemy hit bursts → daze and mark go on whoever's left. So an attack never sets off its own mark.

## Combos

- **Dazed:** kicked into a rock, a keg or the edge. Can't act this turn or next, and takes 150%.
- **Keg** (D-108, D-113): **anything that hits it sets it off**, with no exceptions: attacks and arrows from either side, something kicked into it, an explosion reaching it. It deals 300% of the Power of whoever set it off (30 for the hero) to **everyone** next to it, the hero included.
  - **Kicked,** a keg slides 2 tiles like a unit and explodes where it hits something (a rock, the edge, a unit, another keg). With nothing in the way it comes to rest, still a keg: kicking one is also how you move it next to enemies, or away from you.
- **Marked:** the next thing that hurts it makes it explode for 20.
- Explosions set off kegs, mines and marks. Only a keg's blast hurts the hero; the player's own explosions (marks, Reaper, mines) never do.
- Collisions deal a % of the kicker's Power, so Power potions and level-ups make kicks hit harder too.

## Enemies

| Enemy | HP | Attack | Answer |
|---|---|---|---|
| Goblin | 60 | runs up, then a wide swing, 15 | get behind it, kick it |
| Flailer | 55 | runs up, then everything within 2, 15 | kill it first, dash away |
| Archer | 50 | straight lines 2-5 tiles away, 10; a keg in the way explodes | get next to it, stand behind a rock |
| Brute | 80 | a turn's warning, then everything within 2, 25 | kick it to interrupt |
| Chief (stand-in boss) | 200 | the brute's stomp, but a kick won't interrupt it | kick it into a rock to daze it |
| Shieldbearer (D-118) | 50 + 2 shields | runs up, then jabs 2 tiles straight ahead, 20. Each shield blocks one whole hit, collision or blast, then breaks for good | many small hits; kick it into something (the kick and the crash break both shields, and it's dazed); kegs |
| Duelist (D-119) | 60 | a combo of three, one step a turn: a jab at the tile in front (10), a sweep at the three in front (10), then a turn's warning and a lunge 2 tiles ahead (25), then a rest | read the chain and step out of each; a kick (any push) sends it back to the first step |
| Summoner (D-121) | 50 | every fourth turn, a turn's warning, then calls a goblin onto a free tile next to it (at most 2 of its own alive); pokes the tile in front for 10 | rush it; kick it while it's calling (the call is lost) |
| Sentry (D-120) | 60 | never moves. While ready (its eye open), it hits whatever comes next to it, at once: a step, a dash or a push, you or its allies, 20. Then it rests through the next turn. On its own turn it hits you if you stand next to it | take one hit on purpose (Brace halves it), then punch it while it rests; shoot it; kick enemies into its reach |
| Glutton (D-119) | 70 | a turn's warning, then bites the three tiles in front: 10, +5 every turn it lives, up to 40 | kill it first; don't leave it for last |
| Snarer (D-118) | 50 | nets in straight lines 2-4 tiles away, 5, and you can't step next turn (Dash and Kick still work) | break its line with rocks, kill it before the goblins reach you |

Each recovers for a turn after attacking. Enemies have no crits.

- **Sturdiness rule (D-114):** small nodes (+Power and the like) cut the hits a kill takes gradually, never suddenly into one-hit kills. One-hit kills come only from builds made for big single hits, and take some effort. Checked at Power 10 (no tree), 13 (the whole trunk) and 15 (the trunk and one +2 Power node, e.g. with Bow): Punch and Arrow Shot deal 20 / 26 / 30, or 30 / 39 / 45 as a crit (back attacks, dazed).

  | Enemy | Hits at Power 10 | 13 | 15 | One hit needs |
  |---|---|---|---|---|
  | Goblin (60) | 3 (crit 2) | 3 (2) | 2 (2) | Power 30, or 20 with a crit |
  | Flailer (55) | 3 (2) | 3 (2) | 2 (2) | Power 28, or 19 with a crit |
  | Archer (50) | 3 (2) | 2 (2) | 2 (2) | Power 25, or 17 with a crit |
  | Brute (80) | 4 (3) | 4 (3) | 3 (2) | — |
  | Chief (200) | 10 (7) | 8 (6) | 7 (5) | — |
  | Shieldbearer (50 + 2 shields) | 5 (4) | 4 (4) | 4 (4) | never: the shields come first |
  | Snarer (50) | 3 (2) | 2 (2) | 2 (2) | Power 25, or 17 with a crit |
  | Duelist (60) | 3 (2) | 3 (2) | 2 (2) | Power 30, or 20 with a crit |
  | Glutton (70) | 4 (3) | 3 (2) | 3 (2) | Power 35, or 24 with a crit |
  | Summoner (50) | 3 (2) | 2 (2) | 2 (2) | Power 25, or 17 with a crit |
  | Sentry (60) | 3 (2) | 3 (2) | 2 (2) | Power 30, or 20 with a crit |
- **Enemies attack kegs near you:** an enemy also attacks when its attack would set off a keg whose blast catches you (D-113), so standing next to a keg isn't safe from an archer that can't see you.

- **AI:** no randomness. Each enemy attacks if it can; otherwise it walks one tile along the shortest path around obstacles **toward a tile where its own attack would land on the hero** (D-132), spreading out around the hero. An archer or a snarer next to you steps back to its range, on a clear straight line; one already in position waits for its attack. **A cornered one** (no step gets it closer to a shooting tile) **holds still** rather than shuffling against you: cornering a shooter is a reward. Melee enemies that close in (goblins, flailers, shieldbearers, duelists, gluttons) walk up to the hero itself, and step in first if they can, so one step back isn't enough to dodge them.
- The chief is a placeholder until the real bosses (Korean folklore monsters, D-065).

## Board

- A hexagon of 8 × 5 × 5 tiles. **Rocks** block movement and arrows: rocks are the cover. **Kegs** block movement, and an arrow that reaches one sets it off (D-113).
- Fights are data: which enemies stand where, rocks and kegs, and the tier (fight, elite, boss) that puts them on the run map. See `battle-ui.md` → Fights.

## Engine underneath

The rules engine (`src/logic/battle.ts`) runs the brawl on a clock of ticks, one tick per turn. Each action has windup, active and recovery ticks: the hero's are 0/1/0, enemy attacks 0/1/1, and the telegraphed ones 1/1/1. Hits use tile patterns rotated to the action's direction; units face the way of their last action (back attacks crit). Interrupts and statuses: `keywords.md`; stats, crits and cooldowns: `stats.md`.
