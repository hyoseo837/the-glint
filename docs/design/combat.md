# Combat

The Momentum brawl (D-088): you against a crowd, one tap per action, and most actions end your turn. Its goals are in `overview.md`. All numbers are data in `src/content/brawl.ts`. Controls, playback and what's on screen: `battle-ui.md`.

## A turn

- One tap is one action. The player acts at once. Unless the action was Swift, every enemy then acts, then enemies decide what they'll do next and wait. Several players would choose at the same time and resolve together; the turn goes on only if everyone chose something Swift (`src/logic/turn.ts`).
- **Swift and PP** (D-172, D-173): a **Swift** skill doesn't end the turn, so you act again before enemies move; only reactions (a Sentry, interrupts) happen in between. **PP** is how many times a skill can be used in one turn (1 unless it says more) and refills when the turn ends. A skill used this turn starts its cooldown with that turn, and its PP left can still be used. Step isn't Swift unless a node or augment makes it so. Today: Throwing Knife, and Shadow Leap with Instant Footwork.
- Deterministic: no chance anywhere. A tap's result can be looked up before tapping, but only on request (`battle-ui.md` → Looking things up); working out the incoming damage is the player's job.
- **Charges** (D-188): stored uses of a skill. Each use takes one, one comes back every few turns, up to the maximum; neither PP nor a cooldown limits it. Shoulder Ram: 2, one back every 3 turns.
- **Mana** (D-116, D-180): everyone has 3; every fight starts full, and it refills 1 at the end of every turn. Never earned by hits. No built skill spends it yet, so its bar stays hidden (Mage will).
- **Momentum** (0-6, start at 4): +1 per enemy hit by an attack or Kick (once per attack, however many hits), +1 per hit taken, +1 per crit (D-177). Only shown once a brought skill spends it (Shadow Leap). Kills don't heal (D-181).
- **Block** (D-157, D-163): like Slay the Spire's Block. A unit gains Block, which soaks that much damage after a shield and before HP: hits, collisions, blasts, marks and Sentry strikes. Interrupts, daze and Momentum still happen on a fully soaked hit; Lifesteal counts only HP lost. Enemy Block lasts through your next tap; yours ends with the turn. A silver plate with the count on the HP bar's left end (D-133); "+N Block" pops when gained, a silver "-N" when it soaks. Previews count it (the top bar adds "Block soaks N"). Shields favour many small hits; Block favours big single hits.
  - **The hero's Block:** Catch Your Breath (End Turn without having acted; Swift skills count as acting) and Burst Vein. **Shields:** Double Image.
  - **Enemy patterns** (amounts are % of Power): the Brute hunkers every 4th turn with you within 3 tiles (Block 20); the Duelist's combo ends with a parry (Block 15) instead of a rest; the Shieldbearer covers each adjacent ally every 3rd turn if one is there (15 each); the Chief rallies every 4th turn (10 to itself and allies within 2). Badges read "Block N" or "+N"; hovering lights the tiles in silver.
- **End Turn** (D-158): a button that ends the turn without acting, so you can always pass (e.g. netted with nothing in reach). Every other action that isn't Swift still ends the turn on its own, so ordinary play gets no extra click.
- **The hero pushed into something** (a rock, a keg, the edge, a unit) takes the collision damage, 200% of the pusher's Power, but is never dazed (D-156). Each attack hits a unit at most once, even if a push moves it onto another of its tiles.
- A fight is won when no enemies are left, lost when the hero falls. In a run the hero comes in with the run's HP and stats (`run.md`).

## The hero (100 HP)

What the hero can do comes from the character's tree (`progression.md`). Passive nodes are always on; active skills come from the loadout chosen before the run (D-124, D-127).

- **Everyone:** **Step** (one tile) and **Punch**, the basic attack: 20 to an adjacent enemy. Weapon nodes replace Punch with their own attacks.
- **Kick** (the trunk, D-104): pushes one adjacent enemy 2 tiles, for 10. If it hits something, 20 more: into a rock, a keg or the edge it's also Dazed (a keg explodes); into another enemy, that one takes 20 too. Ready every fourth turn. The damage is in where it lands: kicked into anything (30) and punched (20), an archer dies; a goblin kicked into a rock (30) is dazed, and the next Punch, a crit on a dazed enemy (30), kills it.
- **Rogue** (`progression.md`; numbers at Power 10; every node's effect is on its card):
  - **Shadow Leap:** 1 Momentum, 2 PP, cooldown 2: dash 2-3 tiles in a line through enemies, 17 Sharp to each passed. Swift only with Instant Footwork.
  - **Flurry** (replaces Punch): 2 hits of 10, Sharp.
  - **Throwing Knife:** Swift, 2 PP, 12 Internal to any enemy within 4; bounces to a neighbour if something stands right behind the target.
  - **Phantom Decoy:** Swift, 1 Momentum, cooldown 3: a 1-HP double stays on your tile for 2 turns and you step 1 tile. It hits for 10 beside your melee attacks, and enemies aim at it like a second hero. **Shadow Swap** (an extra button, 1 Momentum) trades places with it.
  - **Evasion Charges** (Mirage): kept across turns, 1 at the start of a fight, up to 2, one back every 3 turns. An enemy hit of 8 or more spends one and does nothing; you move behind the attacker.
  - **Loot** (Pickpocket): passing an enemy with Shadow Leap or a back attack takes its weapon (up to 2) and cancels its shown attack. **Throw Loot** (an extra button): 24 to any enemy within 3, with the weapon's nature (Sharp: 1 Bleed; Blunt: Knockback 1; Internal: past Defense).
  - **Phantom Counter:** in the enemy turn, when a shield or a Charge stops a hit, the hero appears behind the attacker with a decoy, makes it Vulnerable and both hit for 24.
  - **Price of Self-Harm** costs 6% of current HP at each turn start, past Block and shields, never the last point.
- **Warrior** (`progression.md`; numbers at Power 10):
  - **Grip Stance:** Swift, ready every third turn: until the turn ends, 35% less damage, 10 Block, no pushes.
  - **Lift Slam** (replaces Punch): 20 Blunt, Knockback 1; stopped by anything, a unit too, 10 more and Dazed.
  - **Shoulder Ram:** 20 to an enemy next to you, Knockback 3; 2 Charges. **Bull Charge:** it reaches an enemy up to 3 away in a straight line (you run up, then ram), and a Ram that hits keeps the turn going; one that hits nobody ends it.
  - **Heavenly Throw:** 2 Momentum, ready every third turn: throws an enemy next to you straight away from you, 1-3 tiles further, over units but not rocks. Onto a unit: both take 40 and are Dazed, and that one is pushed 1 (if it can't be, the thrown one lands before it). Next to a wall or rock beyond: 40 and Dazed.
  - **Recently pushed** lasts from the push until the end of your next turn.
  - **Cracked rock** (stand-in): one rock of each shared layout. Any collision of yours breaks it; the pushed enemy stays on its tile.
  - **Grudge** (orange count): damage an enemy's hit took or was Blocked, up to half Max HP; the next melee hit adds 60% of it and empties it.
  - **Bulwark:** armed as your action ends on a turn without a Step, until your next Step.
  - **Gatekeeper:** an enemy next to you that Steps takes 20 Blunt and stays where it is, rooted.
- A back attack deals +50% (the Back Attack stat; Rogue nodes raise it); it isn't a crit (D-176). A hit on a Vulnerable enemy is a crit (`stats.md` → Crits). Both together multiply.
- **No easing:** fights are the same from a character's first run (D-104). The first fight teaches the basics.

## What nodes do in a fight

Each node's effect is a **build** in `src/content/brawl.ts`: a weapon, a skill it adds, changes to one skill (set or added fields, so small steps stack), a modifier for every attack with a tag, triggers, or **perks** (rules that change how hits are worked out: Saw Blade, Vital Point, Burst Vein...).

 One attack is free (Punch, or one weapon in its place); each further weapon brought adds its own attack and takes a skill slot (D-127).

The prototype's and the old placeholder tree's powers are off the tree (D-097, D-180). Their builds stay in the code, so the engine features they rely on (dazing hits, marks, thorns, mines, bursts, piercing and aimed shots, Mana) stay tested.

Attacks resolve in one fixed order: damage (setting off marks) → kegs explode → each enemy hit bursts → daze and mark go on whoever's left. So an attack never sets off its own mark.

## Pushes and Stagger

| What happened | Result |
|---|---|
| pushed 2 or more tiles | **Staggered:** it loses the attack it was about to make this turn |
| collided with another enemy | both take the damage, both are Staggered and Vulnerable |
| collided with something solid (rock, keg, the edge) | **Dazed:** it also loses its next turn, and is Vulnerable |

An enemy killed by a hit that pushes still flies as far as it would have alive and collides the same way, then vanishes; it never blocks a tile. Unflinching wind-ups ignore Stagger; only Daze stops them.

## Combos

- **Dazed:** kicked into a rock, a keg or the edge. Can't act this turn or next, and is left **Vulnerable**: your next hit on it crits.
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
| Sentry (D-120) | 60 | never moves. While ready (its eye open), it hits whatever comes next to it, at once: a step, a dash or a push, you or its allies, 20. Then it rests through the next turn. On its own turn it hits you if you stand next to it | take one hit on purpose (Block soaks it), then punch it while it rests; shoot it; kick enemies into its reach |
| Glutton (D-119) | 70 | a turn's warning, then bites the three tiles in front: 10, +5 every turn it lives, up to 40 | kill it first; don't leave it for last |
| Snarer (D-118) | 50 | nets in straight lines 2-4 tiles away, 5, and you can't step next turn (Dash and Kick still work) | break its line with rocks, kill it before the goblins reach you |

Each recovers for a turn after attacking. Enemies have no crits and no back-attack bonus.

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

The rules engine (`src/logic/battle.ts`) runs the brawl on a clock of ticks, one tick per turn (a Swift action resolves without moving the clock). Each action has windup, active and recovery ticks: the hero's are 0/1/0, enemy attacks 0/1/1, and the telegraphed ones 1/1/1. Hits use tile patterns rotated to the action's direction; units face the way of their last action (back attacks crit). Interrupts and statuses: `keywords.md`; stats, crits and cooldowns: `stats.md`.
