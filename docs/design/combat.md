# Combat

The Momentum brawl (D-088): you against a crowd, one tap per turn. Its goals are in `overview.md`. All numbers are data in `src/content/brawl.ts`. Controls, playback and what's on screen: `battle-ui.md`.

## A turn

- One tap. The player acts at once, then every enemy acts, then enemies decide what they'll do next and wait. Several players would choose at the same time and resolve together (`src/logic/turn.ts`).
- Deterministic: no chance anywhere, so every tap shows the exact HP it costs and, for attacks, the damage it deals. It never says whether anyone will die: that's for the player to work out (D-093).
- **Momentum** (0-6, start at 4): +1 per enemy hit by an attack or Kick, +1 per hit taken. Kills heal 3.
- A fight is won when no enemies are left, lost when the hero falls. In a run the hero comes in with the run's HP and stats (`run.md`).

## The hero (100 HP)

- **Step:** one tile. **Dash:** 2 Momentum, 2-3 tiles in a line through enemies, 10 each. **Brace:** half damage.
- **Punch,** the basic attack: 20 to an adjacent enemy. Weapons replace it with their own attacks.
- **Kick:** knocks the three front tiles back 2, 10 damage, 10 more on collision, every fourth turn.
- **Unleash:** 6 Momentum, 30 to everything within 2.
- Back attacks and hits on dazed enemies deal 150%.

## Powers (stand-ins for tree nodes, up to 3)

Picked in the menu before a run; they can't change during one (D-085).

| Direction | Powers |
|---|---|
| Warrior | **Sword** (Sword Slash, melee: 40 to an adjacent enemy), Stunning Blow (melee dazes), Thorns (attackers take 20) |
| Archer | **Bow** (Arrow Shot, projectile: 20, reaches 4 tiles), Piercing (projectiles hit everyone in the line, +1 reach), Wind (dashes cut for 20 and earn Momentum) |
| Mage | **Fire Staff** (Fire Blast, spell: 20, reaches 2 tiles, 10 to everyone around), Arcane Mark (spells mark), Reaper (kills explode for 20) |
| Engineer | Mines (no attack, so no weapons; drops mines, up to 2, 15 each), Engine (+1 Momentum a turn), Breaker (Kick every other turn, collisions 20, kicked enemies hit each other) |

Weapons are in bold. The first replaces Punch; each adds its own attack. Modifiers apply by tag; Kick, Dash and Unleash have none.

Attacks resolve in one fixed order: damage (setting off marks) → kegs explode → each enemy hit bursts → daze and mark go on whoever's left. So an attack never sets off its own mark.

## Combos

- **Dazed:** kicked into a rock, a keg or the edge. Can't act this turn or next, and takes 150%.
- **Keg:** explodes for 30 when hit, kicked into or caught in an explosion.
- **Marked:** the next thing that hurts it makes it explode for 20.
- Explosions set off kegs, mines and marks, and never hurt the hero.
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

- A hexagon of 8 × 5 × 5 tiles. **Rocks** block movement and arrows. **Kegs** block both until they blow.
- Fights are data: which enemies stand where, rocks and kegs, and the tier (fight, elite, boss) that puts them on the run map. See `battle-ui.md` → Fights.

## Engine underneath

The rules engine (`src/logic/battle.ts`) still has more than the brawl uses: actions with windup, active and recovery ticks; interrupt keywords (`keywords.md`); statuses; facing; tile patterns rotated to the action's direction; the stats in `stats.md`. Player actions are 0/1/0 ticks, enemy attacks have a windup of 0 or 1 tick.
