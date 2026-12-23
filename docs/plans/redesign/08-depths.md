# 8. Depths and difficulty

**Decided:** a finished build, played carefully, clears act 3 at the greatest depth about 30% of the time. Enemies never grow with the character; only the depth changes them.

## How strong enemies are

Strength 1 is what the enemy files say. HP is multiplied by the strength, damage by a bit more than half of the increase (strength 2 means twice the HP and 1.6 times the damage).

| Depth | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Act 1 | 0.7 | 0.8 | 0.9 | 1.0 | 1.1 | 1.25 | 1.4 | 1.55 | 1.7 | 1.9 |
| Act 2 | 1.0 | 1.1 | 1.25 | 1.4 | 1.55 | 1.75 | 1.95 | 2.15 | 2.4 | 2.65 |
| Act 3 | 1.4 | 1.6 | 1.8 | 2.0 | 2.2 | 2.5 | 2.8 | 3.1 | 3.4 | 3.8 |

Where this comes from: bots played six act 1 fights in a row on a simple model of these rules, with three characters (Push, Throw, and both).

| The character | Clears act 1 up to about |
|---|---|
| one skill at stage 1 | less than strength 0.7 |
| three skills, one at stage 2 | 1 to 1.5 |
| finished | 4 to 6; one of the three went past 8 |

A bot sees every outcome and never gets tired, so a person will need more. Augments and items make a character stronger inside a run, which is why act 2 and 3 may rise faster than the tree does. **These numbers have to be measured again once act 1 is in the game, then act 2, then act 3.**

**What the bots also said:** a finished character is several times as strong as a new one. If depth only added HP, fights would get long and dull. So most of the difficulty has to come from the list below.

## What each depth adds

Each keeps the ones before. Every one is felt in every run.

| Depth | It adds | What it changes for you |
|---|---|---|
| 1 | The game as it is | |
| 2 | Enemies start in better places: throwers behind, lids in front, wisps at the side | the first two turns need a plan |
| 3 | One more enemy in every normal fight | crowds |
| 4 | Every elite brings one of the act's locals | no more duels |
| 5 | **Every enemy knows its second trick** | everything you learned is a little wrong |
| 6 | In each fight one enemy is a veteran, marked: no breath | one rhythm you can't wait for |
| 7 | Rests heal 20% instead of 30% | every hit costs more |
| 8 | Bosses start with what they normally do at half HP | |
| 9 | One corner of every board burns, and the fire grows one tile a turn | you can't wait for ever |
| 10 | **The boss of act 3 is the one your build likes least,** and you are told at the start | prepare for it the whole run |

## The budget

What a good player should lose, as a share of Max HP, at the depth that fits the character:

| | Lost |
|---|---|
| normal fight | 8-12% |
| elite | 25-30% |
| boss | 35-45% |

An act has five or six normal fights, one or two elites, two rests and the boss. That is about 130% lost and 60% healed (40% from depth 7): **you reach the boss hurt, and win with little left.** HP is full again after each boss.

At depth 10 with a finished character: act 1 cleared three times in four, act 2 two times in three, act 3 six times in ten. Together about 30%.

## Fair

- **Everything that can kill you is shown** at least one turn before, on the board.
- **Bad matchups are announced.** Elites and the boss are named on the map from the first floor of the act. There is always a way past every elite but one.
- **There is a way out for everybody:** potions, items and the second bough can all answer the enemy a build hates.
- **The test:** every finished build, at full HP and depth 10, wins each normal fight at least 9 times in 10, each elite at least half the time, and each boss at least one time in four, played by a careful bot. The Knife Grinder is the only exception, and he can always be walked around. A build that fails is changed, or the enemy is.
- **Luck** decides what you are offered, never whether you can win. No fight is ever out of the range of its floor.
