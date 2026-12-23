# Grab

Pick one up and decide where it goes. People are furniture.

**The question each turn:** Whom do I lift, and where does he land?

*Body, Move it. Neighbours: Push and Wall. Nodes are listed in the order they are reached. Costs: `../02-tree.md`.*

## The bough

This part is what others borrow when they take Grab as their second bough.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **Hip Toss** | skill, stage 1 | Swift, ready every 3 turns | Move an enemy next to you to any free tile next to you: 6 damage. |
| Slam *or* Spin | fork | | *Slam:* Hip Toss deals 6 more. *Spin:* The enemy ends up facing away from you. |
| **Throw** | skill, stage 2 | ready every 3 turns | Throw an enemy next to you up to 3 tiles: 14 to it and to anyone it lands on. |
| Strong Back | small | | You can lift heavy enemies, one tile less far. |
| **Grip** | passive | | While an enemy is next to you, it can't be moved by others and can't walk past you. |
| Overhand *or* Underhand | fork | | *Overhand:* Throw goes over walls and rocks. *Underhand:* Throw is Swift if you throw it 1 tile. |
| Dead Weight | small | | A thrown enemy that dies still hits whoever it lands on. |
| **Long Throw** | skill, stage 3 | ready every 3 turns | Throw an enemy up to 6 tiles, over others: 20 to it and everyone next to where it lands. |
| Bear Hug | small | | Deal 4 more to an enemy you threw last turn. |
| Warm-up | small | | Your first throw each fight deals 8 more. |

**Tales** and **More Tales of Grab** (augment nodes, side twigs) open three augments each:

| Augment | |
|---|---|
| **Wide Hands** | Grab from 2 tiles away. |
| **Two for One** | The enemy next to the one you throw goes along. |
| **Sticky Palms** | Whoever you touch can't walk away from you next turn. |
| **Juggling** | Throw the same enemy twice in a row for double. |
| **Heavy Hitter** | Heavy enemies drop 10 gold when thrown. |
| **Soft Hands** | Lift a friend of theirs: he fights for you for a turn. |

## Half: Heavy

On the way to Heavenly Throw and Wrecking Ball.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **The Bigger They Are** | passive | | Thrown or swung enemies deal damage by their size: heavy ones twice as much. |
| Lift with the Legs | small | | Lifting heavy enemies costs no distance. |
| Dust Cloud | small | | A heavy enemy landing makes everyone near it Weak. |

### Heavenly Throw

You look for the biggest man in the room, and he is your bomb.

**The question:** Break the big one first, or throw him now while he's strong?  
**Hates:** crowds without a big one: Crows, Hornet Nest.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **Hoist** | skill, stage 1 | Swift, ready every 4 turns | Lift an enemy next to you. Carry it until you throw it, at most 2 turns; it can't act. |
| **Heavenly Throw** | **build, stage 1** | | **A thrown enemy also deals a quarter of its remaining HP to everyone else where it lands.** |
| Balance | small | | While you carry someone, hits from the front strike him. |
| **Skyward** | skill, stage 2 | Swift, ready every 4 turns | The lifted enemy is thrown up. It lands at the end of next turn where you choose, for 30 to everyone within 1. |
| High Arc *or* Pile | fork | | *High Arc:* A throw after carrying lands 1 tile wider. *Pile:* Those it lands on are Dazed. |
| **Heavenly Throw II** | **build, stage 2** | | **It deals half of its remaining HP, up to 40.** |
| Ground Rules | small | | The landing leaves broken ground: Mobility 1. |
| **Skyfall** | skill, stage 3 | Swift, ready every 4 turns | It comes down at the end of this turn, not the next. |
| **Heavenly Throw III** | **build, stage 3** | | **It deals all of its remaining HP, up to 80.** |

**Legend of Heavenly Throw** (augment node, side twig) opens: **Heavy Lifter:** You can throw a second enemy in the same turn. **Stone Lifter:** Rocks can be thrown as if they were heavy enemies. **Meteor:** A thrown enemy lands burning.

### Wrecking Ball

You chain one brute to your arm and spend the fight swinging him.

**The question:** When do I let the chain go?  
**Hates:** enemies that leave their body: Hat Brothers, Egg Ghost.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **Chain** | skill, stage 1 | Swift, ready every 4 turns | Chain an enemy next to you. When you walk, it is dragged behind you and hits whoever is in the way for 10. |
| **Wrecking Ball** | **build, stage 1** | | **The chained enemy takes only half of the damage it deals.** |
| Good Iron | small | | The chained enemy can't attack you. |
| **Flail** | skill, stage 2 | ready every 2 turns | Swing the chained enemy in a full circle: everyone it passes takes 16 and is pushed 1. |
| Swing *or* Yank | fork | | *Swing:* Once a turn, turn the chained enemy a third of a circle around you as part of an attack. *Yank:* Your basic attack pulls the chained enemy into the target. |
| **Wrecking Ball II** | **build, stage 2** | | **It takes a quarter, and each enemy hit in one swing makes that swing deal 3 more.** |
| Two Metres | small | | The chain is 2 tiles long. |
| **Iron Storm** | skill, stage 3 | ready every 2 turns | Swing it around twice, the second circle 1 tile wider. |
| **Wrecking Ball III** | **build, stage 3** | | **When it finally breaks, it flies where you like: half its Max HP to everyone within 1.** |

**Legend of Wrecking Ball** (augment node, side twig) opens: **Longer Chain:** The chain is one tile longer. **Prison Gang:** Chain two enemies to each other instead. **Hot Chain:** The chain burns whoever it passes.

## Half: Hold

On the way to Champion's Guillotine and Hostage.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **Pin** | passive | | An enemy you just moved can't walk on its next turn. |
| Cold Look | small | | Enemies next to someone you hold are Weak. |
| Firm Hand | small | | Hip Toss is ready a turn sooner. |

### Champion's Guillotine

Wear one down, finish it with style, and go straight to the next.

**The question:** Who is ready to fall, and who comes after?  
**Hates:** enemies that don't fall one by one: Moss Giant, Censer.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **Finisher** | skill, stage 1 | ready every 3 turns | An enemy next to you at 25% HP or less dies. Otherwise 12 damage. |
| **Champion's Guillotine** | **build, stage 1** | | **A Finisher that kills doesn't end your turn.** |
| Eyes on the Neck | small | | Enemies at 25% or less are marked with a red line. |
| **Execution** | skill, stage 2 | ready every 3 turns | At 35% or less. |
| Take a Bow *or* Next, Please | fork | | *Take a Bow:* A Finisher kill heals 3. *Next, Please:* A Finisher kill makes Throw ready. |
| **Champion's Guillotine II** | **build, stage 2** | | **A Finisher that kills is ready again. The string ends when one survives.** |
| Applause | small | | Each kill in one turn makes the next Finisher reach 5% higher. |
| **Headsman** | skill, stage 3 | ready every 3 turns | At 45% or less. |
| **Champion's Guillotine III** | **build, stage 3** | | **Each execution shakes the rest: enemies within 4 lose a tenth of their Max HP.** |

**Legend of Champion's Guillotine** (augment node, side twig) opens: **Crowd Goes Wild:** Each execution heals 2. **Red Carpet:** After a kill, walk to the next enemy for free. **Final Bow:** The last enemy of each fight dies at half HP.

### Hostage

You carry one of them in front of you and let the others decide.

**The question:** Whom do they least want to hit?  
**Hates:** bosses, who have no friends.

| Node | Kind | Ready | What it does |
|---|---|---|---|
| **Human Shield** | skill, stage 1 | Swift, ready every 4 turns | Hold an enemy next to you in front of you for 2 turns. Hits from the front strike it instead. |
| **Hostage** | **build, stage 1** | | **Enemies next to your hostage deal half damage.** |
| Backwards | small | | You may turn the hostage to another side for free. |
| **Living Shield** | skill, stage 2 | Swift, ready every 4 turns | The hostage guards all three tiles in front of you. |
| Nice and Slow *or* Trade | fork | | *Nice and Slow:* Mobility -1 while holding, but the hostage lasts 3 turns. *Trade:* Give up the hostage to escape one hit completely. |
| **Hostage II** | **build, stage 2** | | **Enemies next to your hostage must hit the hostage or do nothing.** |
| Whisper in the Ear | small | | A hostage that survives is Dazed. |
| **Walking Shield** | skill, stage 3 | Swift, ready every 4 turns | The hostage guards you on every side. |
| **Hostage III** | **build, stage 3** | | **An enemy that strikes your hostage loses heart: it deals half damage for the rest of the fight.** |

**Legend of Hostage** (augment node, side twig) opens: **Stubborn Hostage:** Your hostage lasts twice as long. **Polite Robbery:** A hostage gives you 10 gold when you let him go. **Changing Hands:** Swap your hostage for another without waiting.

## Knots with Grab

| With | Knot | What it does |
|---|---|---|
| Stand | **Anchor** | While you stand still, anyone you hold can't be freed. |
| Answer | **Judo** | Choose any tile within 3 for an enemy thrown by a Reversal. |
| Push | **Alley-oop** | Catch an enemy you pushed while it is flying, if it passes next to you. |
| Wall | **Bricklayer** | Throw a wall. It lands on people. |
| Machine | **Field Gun** | Carry a turret on your shoulder: it shoots with each of your attacks and can't be hit. |
| Blast | **Special Delivery** | A thrown enemy sets off every charge where he lands. |
| Spread | **Torch** | A burning enemy you hold is a torch: whoever he touches catches fire. |
| Frost | **Curling Stone** | An enemy thrown onto ice slides on, 5 tiles, through others. |
| Swap | **Bag of Tricks** | Trade the enemy you hold for any other within 6. |
| Trick | **Straw Man** | Throw your copy: enemies follow it where it lands. |
| Dash | **Passing Grab** | Dash past an enemy and bring him with you. |
| Throw | **Knife Block** | An enemy you hold catches your knives and you can pull them out again at no cost. |
| Shoot | **Lay-up** | Throw an enemy up and shoot him before he lands: he drops where you choose. |
| Lurk | **Into the Trap** | An enemy thrown into a snare is held twice as long. |
