# Wall

The board isn't given, you build it. Corners, doors, dead ends.

**The question each turn:** What shape makes them do what I want?

*Body, Move it. Neighbours: Grab and Machine. Nodes are listed in the order they are reached. Costs: `../02-tree.md`.*

## The bough

This part is what others borrow when they take Wall as their second bough.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **Barricade** | skill, stage 1 | Swift, ready every 3 turns | Raise a wall on a free tile within 2. It has 20 HP. |
| Sturdy *or* Long Reach | fork | | *Sturdy:* Walls have 15 more HP. *Long Reach:* Walls can be raised within 4. |
| **Ramparts** | skill, stage 2 | Swift, ready every 3 turns | Raise two walls. Enemies that crash into a wall are Dazed. |
| Mortar | small | | Walls next to each other share damage. |
| **At Home** | passive | | Next to one of your walls, take 20% less damage. |
| Door *or* Spikes | fork | | *Door:* You walk through your own walls. *Spikes:* An enemy that hits your wall takes 6. |
| Rubble | small | | A wall that falls leaves ground with Mobility 1. |
| **Sliding Wall** | skill, stage 3 | Swift, ready every 3 turns | Raise three. Hitting your own wall slides it 4 tiles; whoever it meets is pushed along and takes 14. |
| Mason | small | | Your walls mend 5 HP a turn. |
| Foundation | small | | Start every fight with one wall next to you. |

**Tales** and **More Tales of Wall** (augment nodes, side twigs) open three augments each:

| Augment | |
|---|---|
| **Old Ruins** | Three rocks more on every board, and they count as your walls. |
| **Quick Mortar** | Walls are ready a turn sooner. |
| **Graffiti** | Enemies stop to look at your walls: one of them loses its walk each turn. |
| **Living Stone** | Walls mend 5 a turn. |
| **Window** | Walls block their shots, not yours. |
| **Borrowed Bricks** | Rocks can be taken apart for a wall. |

## Half: Squeeze

On the way to Crushing Walls and Demolition Expert.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **Tight Spot** | passive | | An enemy with a wall behind it takes 25% more. |
| Grease | small | | Walls slide 2 tiles further. |
| Splinters | small | | A wall that breaks deals 8 to everyone next to it. |

### Crushing Walls

Two walls and someone in between.

**The question:** Can I get them on one line before I hit?  
**Hates:** enemies too big to close in: Bulgasari, Imugi.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **Push the Wall** | skill, stage 1 | ready every 2 turns | Slide a wall within 3 of you in any direction. Whoever it presses against something solid takes 24. |
| **Crushing Walls** | **build, stage 1** | | **An enemy standing behind the one you crush takes half of it.** |
| Both Hands | small | | Slide two walls that face each other. |
| **Close the Walls** | skill, stage 2 | ready every 3 turns | All your walls slide toward one tile you choose. |
| Vice *or* Grind | fork | | *Vice:* A pressed enemy is Rooted. *Grind:* A pressed enemy takes 10 again next turn. |
| **Crushing Walls II** | **build, stage 2** | | **A crush counts everyone in a row between the walls, and each one adds 12 more.** |
| Cornerstone | small | | A wall that crushed someone mends itself. |
| **Shut Tight** | skill, stage 3 | ready every 3 turns | Two new walls join in, one from each side. |
| **Crushing Walls III** | **build, stage 3** | | **If the whole row dies, the walls clap together: 20 to everyone within 2.** |

**Legend of Crushing Walls** (augment node, side twig) opens: **Spiked Mortar:** Enemies touching your walls bleed. **Third Wall:** A crush pulls in one more enemy from beside. **Press:** The first crush each fight deals double.

### Demolition Expert

You build beautifully, so that it can fall beautifully.

**The question:** One more floor, or bring it down now?  
**Hates:** enemies that reach you first: Wisps, Fox Kits.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **Knock It Down** | skill, stage 1 | ready every 2 turns | Blow up a wall within 5: 18 to everyone next to it. |
| **Demolition Expert** | **build, stage 1** | | **Each turn a wall stands, its fall deals 4 more, up to 12.** |
| Load-bearing | small | | A blown wall sets off walls next to it. |
| **Collapse** | skill, stage 2 | ready every 3 turns | Blow up every wall you have: 22 each. |
| Lean *or* Dust | fork | | *Lean:* You choose which way it falls: 3 tiles in that direction instead. *Dust:* Everyone hit loses sight: no ranged attacks for a turn. |
| **Demolition Expert II** | **build, stage 2** | | **Walls also gain a floor each turn, up to three, and each floor makes the fall one tile wider.** |
| Salvage | small | | A collapse that kills makes Barricade ready. |
| **Grand Opening** | skill, stage 3 | ready every 3 turns | You choose the order, and each wall after the first deals 6 more. |
| **Demolition Expert III** | **build, stage 3** | | **A falling wall knocks over every wall it touches, and hands its floors on to it.** |

**Legend of Demolition Expert** (augment node, side twig) opens: **Cheap Bricks:** A wall you blew up stands again next turn. **Slow Collapse:** A wall falls a turn after it is hit, twice as hard. **Architect's Fee:** Each wall blown up with someone under it gives 3 gold.

## Half: Rooms

On the way to Maze Keeper and Wallrunner.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **Long Way Round** | passive | | Enemies that have to walk around your walls lose 1 Mobility. |
| Handholds | small | | You see over your own walls: throws and shots pass. |
| Neat Work | small | | You can take down a wall and get it back. |

### Maze Keeper

You leave them exactly one way to come, and it is a terrible way.

**The question:** Which door do I leave open?  
**Hates:** enemies that jump, fly or shoot: Dokgakgwi, Crows, Sling Dokkaebi.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **Turnstile** | skill, stage 1 | passive | Enemies passing between two of your walls take 8. |
| **Maze Keeper** | **build, stage 1** | | **The second gap an enemy passes in one fight deals double.** |
| Creaking Floor | small | | Enemies next to a wall can't hide or turn invisible. |
| **Labyrinth** | skill, stage 2 | Swift, ready every 4 turns | Move all your walls at once, 1 tile each. |
| Narrow *or* Crooked | fork | | *Narrow:* A gap of one tile Roots the first who enters. *Crooked:* Each corner an enemy walks around deals 4 more. |
| **Maze Keeper II** | **build, stage 2** | | **Each gap an enemy passes in one fight deals twice what the last one did to it.** |
| Lost | small | | An enemy that finds no way stands still for a turn, then breaks a wall. |
| **Living Maze** | skill, stage 3 | Swift, ready every 4 turns | Each wall may move up to 3 tiles. |
| **Maze Keeper III** | **build, stage 3** | | **When an enemy passes a gap, everyone who passed it before is hit again.** |

**Legend of Maze Keeper** (augment node, side twig) opens: **One Way Out:** Fights start with three walls standing. **Minotaur:** One enemy, lost in your maze, attacks the others. **Ivy:** Your walls Root whoever stands next to them two turns running.

### Wallrunner

Walls aren't in your way, they are your way.

**The question:** Which wall sends me where I need to land?  
**Hates:** open ground without walls: a board you haven't built yet.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **Kick Off** | skill, stage 1 | Swift, ready every 2 turns | From next to a wall or rock, leap up to 4 tiles away from it, over anyone. |
| **Wallrunner** | **build, stage 1** | | **Coming down from a wall hits everyone next to where you land for 8.** |
| Soft Landing | small | | Take no damage from the first hit after a leap. |
| **Rebound Leap** | skill, stage 2 | Swift, ready every 2 turns | If you land next to another wall, leap again. |
| Heel *or* Tuck | fork | | *Heel:* Landing next to an enemy hits it for 10. *Tuck:* After a leap you may turn an enemy next to you. |
| **Wallrunner II** | **build, stage 2** | | **It hits for 12, and 6 more for each wall you used this turn.** |
| Rooftop | small | | You can stand on your walls. There, only shots reach you. |
| **Never Touch the Floor** | skill, stage 3 | Swift, ready every 2 turns | Leap again as long as you land next to a wall you haven't used this turn. |
| **Wallrunner III** | **build, stage 3** | | **After three walls in one turn, you may land anywhere on the board.** |

**Legend of Wallrunner** (augment node, side twig) opens: **Wet Paint:** The wall you leapt from Roots the next enemy beside it. **Clothesline:** Leaping between two walls cuts everyone below. **Grip Shoes:** Rocks and enemies count as walls to jump from.

## Knots with Wall

| With | Knot | What it does |
|---|---|---|
| Stand | **Keystone** | You count as a wall: enemies can be crushed against you, and it doesn't hurt you. |
| Answer | **Ricochet** | What you send back can bounce off your walls to reach someone else. |
| Push | **Pinball** | Enemies bounce off your walls and crash 5 harder each time. |
| Grab | **Bricklayer** | Throw a wall. It lands on people. |
| Machine | **Gun Tower** | A turret set on a wall shoots twice as far and can't be reached. |
| Blast | **Hollow Wall** | Hide a charge in a wall. It goes off when someone touches the wall. |
| Spread | **Stove** | Walls next to fire grow hot: crashing into one sets you alight. |
| Frost | **Ice House** | Ice next to your walls doesn't melt, and walls slide on it until they hit something. |
| Swap | **Revolving Door** | Trade places with your walls, or an enemy with one of them. |
| Trick | **Painted Door** | Enemies believe one of your walls is a door and walk into it. |
| Dash | **Kick-turn** | Dash into a wall and off it again in another direction, at full length. |
| Throw | **Target Board** | Knives in a wall fly at the first enemy that passes. |
| Shoot | **Arrow Slit** | You shoot through your own walls; they don't. |
| Lurk | **Hunter's Hut** | Next to your walls you are unseen until you attack. |
