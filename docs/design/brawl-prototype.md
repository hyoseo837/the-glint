# Momentum brawl (prototype)

The combat that will become the main game (D-088), for the goals in `overview.md`. Walking freely, intents above enemies, the basic attack (Punch, weapons and tags), Kick, and the playback rules are decided (D-080, D-081, D-083, D-087); the rest is a rough prototype. Open `/proto.html` on the dev server; the normal game is unchanged. All numbers are data in `src/content/brawl.ts`.

## A turn

- One tap. The player acts at once, then every enemy acts, then it waits. Several players would choose at the same time and resolve together.
- Every tap shows the HP it costs and, for attacks, what it gets.
- **Momentum** (0-6, start at 4): +1 per enemy hit by the basic attack or Kick, +1 per hit taken. Kills heal 3.
- **Saving:** every turn, so a fight resumes where it was left.

## The hero (100 HP)

- **Step:** one tile. **Dash:** 2 Momentum, 2-3 tiles in a line through enemies, 10 each. **Brace:** half damage.
- **Punch,** the basic attack: 20 to an adjacent enemy. Weapons replace it with their own attacks.
- **Kick:** knocks the three front tiles back 2, 10 damage, 10 more on collision, every fourth turn.
- **Unleash:** 6 Momentum, 30 to everything within 2.
- Back attacks and hits on dazed enemies deal 150%.

## Powers (stand-ins for tree nodes, up to 3)

| Direction | Powers |
|---|---|
| Warrior | **Sword** (Sword Slash, melee: 40 to an adjacent enemy), Stunning Blow (melee dazes), Thorns (attackers take 20) |
| Archer | **Bow** (Arrow Shot, projectile: 20, reaches 4 tiles), Piercing (projectiles hit everyone in the line, +1 reach), Wind (dashes cut for 20 and earn Momentum) |
| Mage | **Fire Staff** (Fire Blast, spell: 20, reaches 2 tiles, 10 to everyone around), Arcane Mark (spells mark), Reaper (kills explode for 20) |
| Engineer | Mines (no attack, so no weapons; drops mines, up to 2, 15 each), Engine (+1 Momentum a turn), Breaker (Kick every other turn, collisions 20, kicked enemies hit each other) |

Weapons are in bold. The first replaces Punch; each adds its own attack. Modifiers apply by tag; Kick, Dash and Unleash have none. Buttons pick which attack a tap uses; if it can't reach, one that can is used. Holding or hovering a button lists its modifiers.

Attacks resolve in one fixed order: damage (setting off marks) → kegs explode → each enemy hit bursts → daze and mark go on whoever's left. So an attack never sets off its own mark.

## Combos

- **Dazed:** kicked into a rock, a keg or the edge. Can't act this turn or next, and takes 150%.
- **Keg:** explodes for 30 when hit, kicked into or caught in an explosion.
- **Marked:** the next thing that hurts it makes it explode for 20.
- Explosions set off kegs, mines and marks, and never hurt the hero.

## Enemies

| Enemy | HP | Attack | Answer |
|---|---|---|---|
| Goblin | 40 | runs up, then a wide swing, 15 | get behind it, kick it |
| Flailer | 30 | runs up, then everything within 2, 15 | kill it first, dash away |
| Archer | 20 | straight lines 2-5 tiles away, 10 | get next to it |
| Brute | 80 | a turn's warning, then everything within 2, 25 | kick it to interrupt |

Each recovers for a turn after attacking.

- **Intents:** a badge over each head: red = damage this turn, orange with a clock = next turn, arrow = moving, dots = recovering. Red tiles get hit this turn, outlined ones next turn. Hovering an enemy or its badge (tap and hold on touch) shows only its tiles, and a card about it.
- **Poses:** an enemy about to hit leans in, shakes and gets a pale outline; each type attacks in its own way. Whoever hit you keeps a red ring until your next tap, and the top bar says who did how much.

## Playback

- Enemies act one at a time, and explosions in a chain go off one at a time (`src/proto/playback.ts`).
- Each team's part of a turn is sped up to fit 0.9 seconds.
- A tap skips to the end of the turn and does nothing else. Taps up to 0.15 seconds too late are ignored too.

## An easy way in

- **First fight:** four enemies, no powers, and prompts that move on when you've done the thing. Skippable.
- **Cards:** hover (or hold) an enemy, keg or button.
- Fights: First fight, Horde, Surrounded, Swarm, Flood.
