# 14. Look and sound

`visual-direction.md` still holds: flat shapes, a golden blade, no pixel art. **Simple shapes, heavy hits, smooth motion.** This file says what changes with the new tree and enemies.

## The hero

A golden blade, always. **What grows around it is the build:** the main bough close and bright, the second one behind it, larger and quieter. Each skill stage makes the shape bigger, each stage of the build turns more of it gold.

| Bough | Its shape | Its colour |
|---|---|---|
| Stand | two thick plates left and right | brick |
| Answer | a half ring that turns toward danger | copper |
| Push | brackets, like shoulders | red |
| Grab | an open hook | ochre |
| Wall | stacked blocks at its feet | sand |
| Machine | small cogs in orbit | orange |
| Blast | a string of beads, one lit | amber |
| Spread | thin tongues | vermilion |
| Frost | splinters | pale blue |
| Swap | the blade twice, slightly apart | blue |
| Trick | a dotted outline a step to the side | violet |
| Dash | a long tail | magenta |
| Throw | a fan of small blades | lilac |
| Shoot | a drawn arc | green |
| Lurk | a loop on the ground around it | moss |

840 builds, 840 silhouettes, with fifteen drawings.

## Enemies

Grey, so that the hero and danger stand out. **Each has one outline that shows its front and its trick**, readable at the size of a tile.

- Club: an arrow with a notch. Sling: a thin diamond with an eye. Pot-lid: a body behind an arc, and *the arc visibly drops in its breath.* Wisp: a small flame that shakes before it bursts. Drummer: an hourglass that beats.
- Each act has its own grey and one more colour: act 1 lantern yellow, act 2 water green, act 3 paper white.
- **Bosses are large and change their shape when they change.** Bulgasari gets a spike for each piece of iron. Eoduksini's edge swallows tiles. Imugi's body is a line of tiles.
- Breath can be seen: shoulders sink, the outline opens. Nobody should need to count turns.

## A hit

1. **Wind up:** the blade leans back, 80 ms.
2. **Contact:** everything stops for two frames, white on what was hit.
3. **Consequence:** the body flies, fast at first; a crash shakes the board a little; the number appears where it happened.
4. **Rest:** all settles together within half a second.

- The bigger the hit, the longer the stop, never the longer the flight.
- In a chain each crash comes a little quicker and sounds a little higher. The last one is the lowest.
- Walking, turning, swapping: soft, nothing jumps. Reduced motion: no shake, no stops, short fades.

## Sound

Sound is half of a hit, so it is made together with the motion, not after.

- One material per bough: Stand iron, Push wood, Frost glass, Blast paper and drum, Throw thin steel, Lurk rope.
- Crashes are told by what was hit: rock, wall, body, edge.
- Enemies: a short breath in before each attack. After ten hours you play by ear.
- Music by act: a market band far away; rain, one string; almost nothing. A boss brings the drum.

## Places

- **Act 1, the Goblin Market:** night, lanterns in rows along the edge, cloth roofs from above.
- **Act 2, the Drowned Wood:** reeds at the edge, rings on the water where someone walks.
- **Act 3, the Gate Below:** pale road, black river, lamps that go out behind you.
- The board itself stays calm: one colour, thin lines. Decoration lives outside of it.
