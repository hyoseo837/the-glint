# Run structure & in-run growth

## What makes runs differ

The meta tree is the core of build-crafting (`progression.md`). Variety within a run comes from:
- augments (one per level-up: the run's engine, D-138)
- the route taken on the room map
- enemy encounters
- equipment and potions
- *(idea, postponed near the end)* events

Skills grow only through the tree and augments: there is no upgrade room (D-128).

## Run map

- Slay the Spire-style branching map of **rooms**, fully visible (no fog or hidden rooms). Route planning is part of the strategy.
- Room types: fight, elite, boss, heal, shop; *(idea, postponed near the end)* event (D-128).
  - *(idea)* An event that lets you swap skills in your loadout (D-124).
  - *(idea)* Fight: 1–3 enemies, pays XP and gold. Elite: harder, pays more of both.
  - *(idea)* Boss: last room of an act, with unique mechanics (concepts in `world-art.md`).
  - *(idea)* Heal: restores HP (final amount undecided; built value below).
  - *(idea)* Event: a short choice with risk and reward.
- **Length (target):** 3 acts × ~30 minutes ≈ 1.5 hours per full run, with ~10 rooms per act. This is an estimate to revisit once real fight lengths are known.
- **Save and resume anywhere,** including mid-fight: built (browser storage, saved every turn and every room).

## Run map (built: first slice)

- **One act** for now: 9 floors + the boss, so a route visits 10 rooms. More acts later reuse the same generator.
- **Three acts: approved, not built** (D-153). Each act has its own map of about 10 rooms and its own boss; beating act 3's boss wins the run, a death anywhere ends it. Beating the act 1 or act 2 boss pays like a big elite (XP, gold, an item drop), then an act screen ("Act 1 cleared! Act 2: …", one button on). HP is healed to full at each new act; gold, equipment, potions, level, XP and augments carry over; the map is new. The map's top line and the run menu name the act; each act has its own board and map colour. Acts 2-3 use today's enemies in heavier mixes, with their own floor ramp and a placeholder boss (the chief with a different crew); act 1 stays as it is. Depth rules apply in every act. Every room of every act pays the depth's room value; the depth table stays, and node prices are re-paced right after (D-126). Built in three steps: three acts end to end (acts 2-3 copying act 1's fights), each act's own content, bots over three acts.
- **Each act has its own theme and its own enemies** (D-149, like Slay the Spire): an act holds its own enemy pool and look as data. Details later; not built (today the one act uses every enemy).
- **Generation:** 4 routes climb from random columns of a 5-wide grid, each floor moving to the same column or a neighbor, never crossing another route. Routes that land on the same room merge. At least two starting rooms. Seeded, so a map can be reproduced.
- **Room types so far:** fight, elite, heal, shop, boss.
  - Floors 1–2: fights only. Last floor before the boss: heal. In between: fight 6 : elite 2 : heal 2 : shop 2.
  - **Never two heal rooms or two elite rooms in a row on a route** (D-145, like Slay the Spire): when a room's type is rolled, the types of the rooms leading into it rule out a second heal or elite, so the floor below the boss's heal floor is never a heal.
  - Fight rooms draw normal fights, elite rooms elite ones, the boss room a boss fight (each fight is tagged with its tier; list in `battle-ui.md` → Fights). Each pool is shuffled once per map and dealt out by position, so a route rarely meets the same fight twice in a row.
  - **Normal fights ramp up by floor** (D-106): each has a range of floors it can be met on. Floors 1–3: three enemies; floors 3–6: five; then four with a brute, six, and seven or eight near the boss. The curve follows the level-ups (about floors 2, 5 and 9). The same for every run and character; enemies never scale with the character (D-089). **Elites ramp by floor too** (D-109): five or six tough enemies (Brutes, Flail gang) on floors 3–6, the ten-enemy elites (Horde, Surrounded) from floors 6 and 7. Picking an elite route early stays a real risk. The boss is unchanged. **Elite rooms show which elite they hold** (D-124): its name under the room on the map, and a one-line hint on hover (touch: hold), so equipment and augment picks can be planned around it. Normal fights stay unlabelled.
- **HP carries over** between fights. A heal room restores 30% of max HP (rounded up).
- **A death ends the run.** It's won when the boss is beaten. Either way, back to the lobby.
- **Before a run:** spend meta points on the character's tree in the lobby, and choose the loadout: the free attack and up to 4 skills (`progression.md`, D-127). The tree stays as it is until the run is over. A run can be abandoned from the lobby; it pays for the rooms you got through.
- **Meta points:** when a run ends, every room fought in pays the depth's room value, win or lose, the one you fell in too; a win adds the depth's win bonus, and the first win at a depth its first-clear bonus; abandoning pays only the rooms you got through (table in Difficulty → Rewards; D-098, D-102, D-104, D-144). The run's last line shows the total and its parts.
- **No easing:** a character's first run has the same fights as any other (D-104). Losses pay, so every run grows the tree.
- After a won fight: straight to the map (or a level-up), with one line saying what it paid.
- **Map screen:** drawn bottom to top; rooms are letters in circles (F, E, H, S, B). The top bar shows HP, level, XP, gold and active potions. Rooms you can enter are outlined white and numbered: tap one or press its number. The route taken is drawn in blue; skipped rooms fade.
- All numbers are knobs in `src/content/acts.ts`.

## Difficulty

Approved (D-144), built in steps on `feature/depths`. **Built:** all ten depths, the lobby picker, unlocking, the depth in the run, saves, points by depth (the lobby says what the chosen depth pays), enemy hover cards naming the depth rules that changed that enemy (added Sentries and Summoners say which depth brought them). **The player chooses the depth of each run, among the depths unlocked.** Enemies never scale with the character. A stronger character goes deeper; a weaker one may try something hard on purpose.

How the steps work:
- **Ten depths** *(idea: more later; more depths are just more entries in the list)*. **Depth 1 is open; each next depth unlocks by winning the one before it** (D-102). Progress is saved per character: the deepest depth cleared, and the depth last played, which the lobby picks by default; after a first clear, the lobby picks the newly opened depth instead (D-151).
- **Lobby:** a row of depth buttons above "Start a run", each marked open, cleared, or "win depth N first". Picking one shows everything it adds (all earlier rules included) and what it pays.
- **In the run:** the map's top line starts with "Depth N"; the run menu has a fold, "Depth N rules", with the full list. An enemy's hover card names any depth rule that changed it.
- **Each depth keeps the ones before it and adds one rule** that changes decisions, not just numbers. Placeholder rules:
  - **Every depth rule must be felt in every run** (D-154): no rule that only touches one enemy kind or one kind of room you can avoid; enemy-specific upgrades are combined into one rule.
  1. Today's game.
  2. Rests heal 20% instead of 30%.
  3. Shops sell 1 item instead of 2.
  4. More elites on the map.
  5. **Enemies come upgraded:** every kind gets one upgrade of its own, named on its hover card. Placeholders: goblins 80 HP instead of 60 (called goblins too); the flailer's flail pushes you 1 tile straight away from it, and pushed into something you take 200% of its Power (never dazed: losing a whole turn feels unfair, D-156); the Brute's stomp, the Duelist's lunge and the Glutton's bite can't be interrupted (a kick into something still stops them); Shieldbearers carry 3 shields; nets hold 2 turns; Sentries guard every turn, with no rest, and attack on their own turn every turn; a Summoner keeps up to 3 goblins; the chief has 250 HP. The archer shoots you up close too (its shot also reaches the tile next to it), so standing next to it is no longer safe (being built).
  6. Harder fights come 2 floors sooner (each normal and elite floor range moves down 2, never below floor 1; a range reaching the last floor keeps reaching it).
  7. A Sentry stands in every normal fight from floor 4, about 3 tiles from the hero toward the enemies.
  8. Fights pay a third less gold (normal fights 15 → 10, elites 35 → 23).
  9. Enemies hit 20% harder (Power +20%, summoned units too).
  10. The boss brings a Summoner, placed near the chief.
  - Built (2026-12-10); runs saved with the first version of the list keep their own rules.
  - Spares: elites bring a Brute; enemies have 20% more HP (left out on purpose: it only makes fights longer).
  - *(idea, once Block exists, D-157)* "Every enemy gains a little Block at the start of each of its turns" in place of depth 9, the one rule that's just a bigger number; and "enemies gain more Block whenever they gain it". Both are felt in every run.
  - Practice fights never get depth rules. Enemy rules are saved with the run's act, so a run keeps its rules.
  - **Bots, 2026-12-10, after the rework** (15 runs each, win rate / usual room reached of 10; no tuning): Dash chain, casual: 33% / 6 at depth 1, 0% / 3 at depth 5, 0% / 3 at depth 10; careful: 93% / 10, 100% / 10, 33% / 7. Arcane Bolt at depth 10: casual 0% / 3, careful 33% / 8. Depth 1 is unchanged.
- **Rewards:** each room cleared pays meta points, **win or lose, at every depth**, so hitting a wall never stops growth. Placeholders:

  | Depth | Per room | Win bonus | First clear (once) |
  |---|---|---|---|
  | 1 | 1 | +5 | +10 |
  | 2-4 | 2 | +10 | +20 |
  | 5-7 | 3 | +15 | +30 |
  | 8-10 | 4 | +20 | +40 |

  Abandoning a run pays only its rooms. Since depths unlock only by winning, there's no jumping deep just to die for more points per room. Not planned yet: the colour palette for a first clear, bosses with a second phase, elite traits that need new mechanics.
- **How strong nodes can be** (D-155): an empty tree should win about half its runs at depth 1, and **opening about 3 major nodes, with the minor nodes around them, lets a character clear about one more depth.** Use this when pricing and designing directions. The last depths are for skill and lucky augments.

## Augments

Boons that last only for the current run, like Slay the Spire's energy and HP relics (D-138). The system is built with placeholder augments; real content comes with the directions.

- **The design rule: each layer gives its own thing.** The tree is what you can do (skills, rules, their numbers); equipment is stats; **augments are the engine and the run.** Things only augments ever give:
  - **Loadout slots:** +1 skill slot for this run, holding a skill you left at home.
  - **Healing outside the fight:** after won fights, after elites, more at rests.
  - **Economy:** more gold, more XP, cheaper shops, more from elites.
  - **Resources at the start of a fight, and how fast they refill:** Momentum or Mana up from the first turn; Mana refilling faster.
  - *(idea)* once-per-run saves, e.g. surviving a killing blow at 1 HP.
  - Not augment-only: cooldowns and extra actions, which the tree can give too. Augments never give stats (equipment's job) or change a skill's numbers (the tree's).
- **Strength:** each one is a real choice, stronger than a small node but below a big one.
- **Where they come from** (D-138): **one at every level-up**, none at the start of a run. Levels are spaced so a full act gives **about 2** (bots, 2026-12-09: about 1.8 in a won run; a run lost early, 0–1); a full three-act run about 5–7, about 2 per act. Elites pay the most XP, so they bring the next one sooner.
- **Offers** (D-138): 3 cards, a mix of general augments and augments for the directions you've put points in (one of each when both exist; the third weighted by points, general ones counting as your average direction). **Never one you can't use this run:** none for a resource no brought skill uses, none for a skill left at home, no extra slot with nothing left at home. Directions you haven't touched are never offered. Nothing you already hold.
- **Built:**
  - The screen reads as a reward: "Level 2! Pick an augment", 3 cards, each with its name, its direction (or "Any build") and one line. No skip. Several level-ups at once are picked one after another.
  - The map's top line lists the ones you hold; the pick screen too. Seeded on their own stream, so reloading can't reroll an offer.
  - Placeholders (`src/content/growth.ts`), no balance yet:
    - General: **Spare Hand** (+1 skill slot for this run; names the skill it brings), **Field Dressing** (heal 12 after every won fight), **Campfire Cook** (rests heal twice as much), **Fat Purse** (fights pay 75% more gold), **Haggler** (shops a third cheaper), **Quick Study** (50% more XP).
    - Warrior: **Battle Scars** (heal 35 after every elite you beat). Rogue: **Head Start** (every fight starts with full Momentum; needs Dash or Unleash). Archer: **Trophy Hunter** (elites pay double gold and XP). Mage: **Mana Spring** (Mana refills 2 a turn; needs Arcane Bolt).

## Levels

- **Levels** (like League of Legends) stay, as the source of augments: each run starts at level 0, fights give XP, and **each level-up is an augment pick** (D-128). Stats come from equipment and potions, not levels.
- **Built:**
  - Winning a fight pays XP and gold: fight 10 XP / 15 gold, elite 40 XP / 35 gold. The boss ends the run and pays nothing. A lost fight pays nothing.
  - Level 1 needs 30 XP, then 50 more (level 2 at 80), then 70 more, ... (+20 each); leftover XP carries over (D-138).
  - The run map shows an XP bar: "Next augment: 12/30 XP".
  - Numbers are knobs in `src/content/acts.ts` (rewards) and `src/content/growth.ts` (XP curve, augments, potions).

## Shop

- **Equipment** (D-128, D-130) takes over the stat bonuses: stats only (modifiers, `stats.md`), never mechanics, and **run-only**. Three slots: **Head, Body, Trinket**; no weapon slot. Meta nodes can still play with slots later (e.g. "Two Heads!" → wear two helmets).
  - **Each elite win drops one random item** (never one you wear), before the level-up's augment. The screen ("The elite dropped: Iron Helm") compares it with what you wear in that slot ("Max HP 105 → 115, Defense 10 → 0"): **Wear it** or **Keep yours**; the other is gone. An empty slot still gets the screen, with one **Put it on** button.
  - **Shops sell 2 random items** next to the potions, the same quality all act, each with the same comparison, what it replaces, and its price (60 gold). Bought items are worn at once.
  - Gear adding Max HP heals as much when put on; taking it off lowers HP to the new max, never below 1. Worn gear is shown as three slots (Head, Body, Trinket), each with its item as a card, like the loadout's; an empty slot looks empty (D-136). On the map they're a column on the left (a row across the top on a narrow screen); the drop screen shows the dropped card, the slots and which slot it goes into (marked gold); the shop shows the slots above its wares.
  - Placeholders (`src/content/growth.ts`), the size of the old level-up bonuses: Iron Helm (+15 Defense), Leather Cap (+15 Max HP), Hunter's Hood (+4 Power); Chain Mail (+15 Defense), Padded Coat (+15 Max HP), Vampire Cloak (+8% Lifesteal); Ring of Power (+4 Power), Amber Charm (+10 Max HP, +5 Defense), Blood Stone (+8% Lifesteal).
  - Seeded on their own streams, so a reload never changes a drop or a shop. Not built: selling or carrying spares, tiers or rarity.
- **Potions** are drunk immediately on purchase (no inventory) and give a temporary buff for the next few fights. No permanent upgrades from potions. Meta nodes can extend potion duration.
- **Built:** shop rooms sell potions and 2 items. Gold comes from fights (about 160 in a full run).
  - **Strength** +5 Power, **Iron skin** +50 Defense, 40 gold each. Each lasts 3 fights.
  - Potions are stat modifiers. Only fight, elite and boss rooms count down a potion; heal and shop rooms don't. A lost fight still counts.
  - Each potion is sold once per shop visit. Drinking one that's still active refreshes it to full duration; potions never stack (D-146).
  - Shop screen: tap a potion (greyed out when sold or too expensive), then Leave.

## Open questions
