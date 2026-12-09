# Combat

The Momentum brawl (D-088): you against a crowd, one tap per turn. Its goals are in `overview.md`. All numbers are data in `src/content/brawl.ts`. Controls, playback and what's on screen: `battle-ui.md`.

## A turn

- One tap. The player acts at once, then every enemy acts, then enemies decide what they'll do next and wait. Several players would choose at the same time and resolve together (`src/logic/turn.ts`).
- Deterministic: no chance anywhere. A tap's result can be looked up before tapping, but only on request (`battle-ui.md` → Looking things up); working out the incoming damage is the player's job.
- **Momentum** (0-6, start at 4): +1 per enemy hit by an attack or Kick, +1 per hit taken. Only shown once the tree gives something that spends it (Dash, Unleash). Kills heal 3.
- A fight is won when no enemies are left, lost when the hero falls. In a run the hero comes in with the run's HP and stats (`run.md`).

## The hero (100 HP)

What the hero can do comes from the character's tree (`progression.md`). Everything picked is always on.

- **Everyone:** **Step** (one tile) and **Punch**, the basic attack: 20 to an adjacent enemy. Weapon nodes replace Punch with their own attacks.
- **Kick** (the trunk, D-104): pushes one adjacent enemy 2 tiles, for 10. If it hits something, 20 more: into a rock, a keg or the edge it's also Dazed (a keg explodes); into another enemy, that one takes 20 too. Ready every fourth turn. The damage is in where it lands: a flailer or archer kicked into anything dies; a goblin kicked into a rock is dazed and the next Punch kills it.
- From the tree's directions (`progression.md`):
  - **Dash** (Rogue): 2 Momentum, 2 tiles in a line through enemies, hurting nobody. The Dash chain grows it: 10 to each enemy passed, 10 more, 3 tiles, 1 Momentum per enemy hit.
  - **Unleash** (Mage, a placeholder to be redesigned as a Momentum spender): 6 Momentum, 30 to everything within 2.
  - **Brace** (Warrior): half damage.
- Back attacks and hits on dazed enemies deal 150%.
- **No easing:** fights are the same from a character's first run (D-104). The first fight teaches the basics.

## What nodes do in a fight

Each node's effect is a **build** in `src/content/brawl.ts`: a weapon, a skill it adds, changes to one skill (set or added numbers, so small steps stack), a modifier for every attack with a tag, or triggers. Placeholders today: Bow (**Arrow Shot**, projectile: 20, reaches 4 tiles), Piercing (projectiles hit everyone in the line, +1 reach), Reaper (kills explode for 20). The first weapon replaces Punch; each further one adds its own attack. Modifiers apply by tag; Kick, Dash and Unleash have none.

The prototype's other powers (Sword, Stunning Blow, Thorns, Wind, Fire Staff, Arcane Mark, Mines, Engine, Breaker) are off the tree (D-097). Their builds stay in the code, unused, so the engine features they rely on (dazing hits, marks, thorns, mines, kicked enemies hitting each other) stay tested.

Attacks resolve in one fixed order: damage (setting off marks) → kegs explode → each enemy hit bursts → daze and mark go on whoever's left. So an attack never sets off its own mark.

## Combos

- **Dazed:** kicked into a rock, a keg or the edge. Can't act this turn or next, and takes 150%.
- **Keg** (D-108): explodes when anyone hits it (enemies too), when something is kicked into it, or when an explosion reaches it: 300% of the Power of whoever set it off (30 for the hero) to **everyone** next to it, the hero included.
  - **Kicked,** a keg slides 2 tiles like a unit and explodes where it hits something (a rock, the edge, a unit, another keg). With nothing in the way it comes to rest, still a keg: kicking one is also how you move it next to enemies, or away from you.
- **Marked:** the next thing that hurts it makes it explode for 20.
- Explosions set off kegs, mines and marks. Only a keg's blast hurts the hero; the player's own explosions (marks, Reaper, mines) never do.
- Collisions deal a % of the kicker's Power, so Power potions and level-ups make kicks hit harder too.

## Enemies

| Enemy | HP | Attack | Answer |
|---|---|---|---|
| Goblin | 40 | runs up, then a wide swing, 15 | get behind it, kick it |
| Flailer | 30 | runs up, then everything within 2, 15 | kill it first, dash away |
| Archer | 20 | straight lines 2-5 tiles away, 10 | get next to it |
| Brute | 80 | a turn's warning, then everything within 2, 25 | kick it to interrupt |
| Chief (stand-in boss) | 200 | the brute's stomp, but a kick won't interrupt it | kick it into a rock to daze it |

Each recovers for a turn after attacking. Enemies have no crits.

- **AI:** no randomness. Each enemy attacks if it can; otherwise it walks one tile along the shortest path around obstacles, spreading out around the hero. Goblins and flailers step in first if they can, so one step back isn't enough to dodge them.
- The chief is a placeholder until the real bosses (Korean folklore monsters, D-065).

## Board

- A hexagon of 8 × 5 × 5 tiles. **Rocks** block movement and arrows. **Kegs** block both until they blow; an archer's arrow stops at a keg without setting it off, so a keg is still cover.
- Fights are data: which enemies stand where, rocks and kegs, and the tier (fight, elite, boss) that puts them on the run map. See `battle-ui.md` → Fights.

## Engine underneath

The rules engine (`src/logic/battle.ts`) still has more than the brawl uses: actions with windup, active and recovery ticks; interrupt keywords (`keywords.md`); statuses; facing; tile patterns rotated to the action's direction; the stats in `stats.md`. Player actions are 0/1/0 ticks, enemy attacks have a windup of 0 or 1 tick.
