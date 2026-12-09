# Run structure & in-run growth

## What makes runs differ

The meta tree is the core of build-crafting (`progression.md`). Variety within a run comes from:
- augments
- the route taken on the room map
- enemy encounters
- which skills you upgrade, combined with level-gated tree nodes
- shop equipment and potions
- events

## Run map

- Slay the Spire-style branching map of **rooms**, fully visible (no fog or hidden rooms). Route planning is part of the strategy.
- Room types: fight, elite, boss, heal, upgrade, shop, event.
  - *(idea)* An event that lets you swap skills in your loadout (D-124).
  - *(idea)* Fight: 1–3 enemies, pays XP and gold. Elite: harder, pays more of both.
  - *(idea)* Boss: last room of an act, with unique mechanics (concepts in `world-art.md`).
  - *(idea)* Heal: restores HP (final amount undecided; built value below).
  - *(idea)* Event: a short choice with risk and reward.
- **Length (target):** 3 acts × ~30 minutes ≈ 1.5 hours per full run, with ~10 rooms per act. This is an estimate to revisit once real fight lengths are known.
- **Save and resume anywhere,** including mid-fight: built (browser storage, saved every turn and every room).

## Run map (built: first slice)

- **One act** for now: 9 floors + the boss, so a route visits 10 rooms. More acts later reuse the same generator.
- **Generation:** 4 routes climb from random columns of a 5-wide grid, each floor moving to the same column or a neighbor, never crossing another route. Routes that land on the same room merge. At least two starting rooms. Seeded, so a map can be reproduced.
- **Room types so far:** fight, elite, heal, shop, boss. Upgrade and event are added when they're built.
  - Floors 1–2: fights only. Last floor before the boss: heal. In between: fight 6 : elite 2 : heal 2 : shop 2.
  - Fight rooms draw normal fights, elite rooms elite ones, the boss room a boss fight (each fight is tagged with its tier; list in `battle-ui.md` → Fights). Each pool is shuffled once per map and dealt out by position, so a route rarely meets the same fight twice in a row.
  - **Normal fights ramp up by floor** (D-106): each has a range of floors it can be met on. Floors 1–3: three enemies; floors 3–6: five; then four with a brute, six, and seven or eight near the boss. The curve follows the level-ups (about floors 2, 5 and 9). The same for every run and character; enemies never scale with the character (D-089). **Elites ramp by floor too** (D-109): five or six tough enemies (Brutes, Flail gang) on floors 3–6, the ten-enemy elites (Horde, Surrounded) from floors 6 and 7. Picking an elite route early stays a real risk. The boss is unchanged. **Elite rooms show which elite they hold** (D-124): its name under the room on the map, and a one-line hint on hover (touch: hold), so equipment and augment picks can be planned around it. Normal fights stay unlabelled.
- **HP carries over** between fights. A heal room restores 30% of max HP (rounded up).
- **A death ends the run.** It's won when the boss is beaten. Either way, back to the lobby.
- **Before a run:** spend meta points on the character's tree in the lobby, and choose the loadout: the free attack and up to 4 skills (`progression.md`, D-127). The tree stays as it is until the run is over. A run can be abandoned from the lobby; it pays for the rooms you got through.
- **Meta points:** when a run ends, it pays 1 point per room fought in, win or lose, the one you fell in too; a won run pays 10; abandoning pays only the rooms you got through (depth 1's numbers, D-098, D-102, D-104). Shown in the run's last line.
- **No easing:** a character's first run has the same fights as any other (D-104). Losses pay, so every run grows the tree.
- After a won fight: straight to the map (or a level-up), with one line saying what it paid.
- **Map screen:** drawn bottom to top; rooms are letters in circles (F, E, H, S, B). The top bar shows HP, level, XP, gold and active potions. Rooms you can enter are outlined white and numbered: tap one or press its number. The route taken is drawn in blue; skipped rooms fade.
- All numbers are knobs in `src/content/acts.ts`.

## Difficulty

Not built yet. **The player chooses the difficulty of each run, among the depths unlocked.** Enemies never scale with the character. A stronger character goes deeper; a weaker one may try something hard on purpose.

How the steps work:
- **Ten depths** *(idea: more later)*. **Depth 1 is open; each next depth unlocks by winning the one before it** (like Slay the Spire's Ascension, D-102). The lobby shows the deepest one you've cleared.
- **Each depth keeps the ones before it and adds one rule.** New enemy behavior comes before bigger numbers, since numbers alone only make fights longer:
  1. The base game, winnable with an empty tree.
  2. Bigger groups.
  3. Brutes and archers show up earlier.
  4. Heal rooms restore 20% instead of 30%.
  5. Elites have a trait (e.g. explodes when it dies, can't be knocked back).
  6. Enemies hit harder.
  7. One more elite on every route.
  8. Normal fights have an enemy with a trait.
  9. Enemies have more HP.
  10. Bosses have a second phase.
- **Rewards:** each room cleared pays meta points, **win or lose, at every depth,** so hitting a wall never stops growth. Deeper rooms pay more: 1 at depth 1, 2 at depths 2-4, 3 at 5-7, 4 at 8-10. A won run pays a bonus, and the first clear of each depth pays a one-time bonus worth a major node, and a color palette, so winning is clearly better than losing. Since depths unlock only by winning, there's no jumping deep just to die for more points per room. Built: only depth 1.
- **How strong nodes can be:** an empty tree should win about half its runs at depth 1, and a mature one (about 8 major nodes) about half at depth 8. So a major node with the minor ones around it is worth about one depth. The last two are for skill and lucky augments.

## Augments

Bonuses that last only for the current run, so each run can push your character in a new way. The system is built with placeholder augments (D-117); real content comes with the directions.

- **They amplify the tree, not replace it.** Offers are weighted toward the directions you've invested in (like Hades boons depending on your weapon).
- **Smaller than tree nodes.** The tree stays the core of the character.
- **A taste of something else:** sometimes one comes from a direction you haven't invested in, which might inspire your next tree choice.
- **Where they come from:** pick 1 of 3 at the start of the run, after every elite, and after each act's boss except the last. That's about 3 per act, depending on the route. Elites become the risk you take for power, and nobody starts empty-handed. Normal fights keep paying XP and gold.
- **How offers are drawn:** all three from your directions, more often the ones you've invested most in. In about one offer in three, one slot comes from a direction you haven't touched. With no directions yet, all three are random.
- **Built (D-117):**
  - "Invested" = meta points spent in each direction (the trunk counts for none). A direction with twice the points comes up about twice as often; generic ("Any") augments weigh as much as your average direction.
  - The screen: "Pick an augment", 3 cards, each with its name, its direction (or "Any"), "New direction" when you have no points there, and one line. No skip. It comes before any level-up.
  - No augment you already hold, and none for a skill you don't have (e.g. no Dash augment without Dash).
  - The map's top line lists the ones you hold; the pick screen too.
  - Seeded on their own stream, so reloading can't reroll an offer. After the boss: wired for acts before the last; act 1 is the only act, so not yet.
  - Placeholders (`src/content/growth.ts`): Hardy (+5 Max HP), Heavy Boot (Kick +5; needs Kick), Thick Hide (Warrior, +5 Defense), Steady Guard (Warrior, Brace gives 1 Momentum), Keen Edge (Rogue, +10 Crit Damage), Light Dash (Rogue, Dash +5), Steady Aim (Archer, Arrow Shot +5), Overflow (Mage, kills give 1 Momentum), Deep Well (Mage, +1 Max Mana; needs Arcane Bolt).

## Levels

- **Levels** (like League of Legends): each run starts at level 0. Fights give XP, and level-ups raise stats (`stats.md`).
- **Built:**
  - Winning a fight pays XP and gold: fight 10 XP / 15 gold, elite 25 XP / 35 gold. The boss ends the run and pays nothing. A lost fight pays nothing.
  - Level 0 → 1 needs 20 XP, then 30, 40, ... (+10 each); leftover XP carries over.
  - **Each level-up: pick 1 of 3 stat bonuses**, drawn at random (no repeats within one offer) from: +15 Max HP, +4 Power, +15 Defense, +8% Lifesteal. A Max HP bonus also heals by the same amount. Several level-ups at once are picked one after another. Bonuses last the whole run. Offers are seeded, so reloading can't reroll one.
  - Only stats that change a brawl are offered: Haste, Cooldown Reduction, Tenacity and Crit Damage barely do (D-092).
  - Kept alongside augments for now (D-117); whether augments replace them is decided after playtesting.
  - Numbers are knobs in `src/content/acts.ts` (rewards) and `src/content/growth.ts` (XP curve, bonus pool, potions).
- **Undecided:** whether in-run levels stay at all (see Open questions).

## Upgrade room

- Raises a skill's level. Upgrades are **numbers only** (per-skill windup/recovery, plus damage).
- New effects at a given skill level come only from **meta tree nodes** (e.g. "Counter Lv2 → extra effect"), so the tree shapes which skills you upgrade. See `progression.md`.

## Shop

- **Equipment** affects stats only (modifiers, `stats.md`), never mechanics. It's a light layer. Meta nodes can still play with slots (e.g. "Two Heads!" → wear two helmets).
- **Potions** are drunk immediately on purchase (no inventory) and give a temporary buff for the next few fights. No permanent upgrades from potions. Meta nodes can extend potion duration.
- **Built:** shop rooms sell potions only (equipment comes later). Gold comes from fights.
  - **Strength** +5 Power, **Iron skin** +50 Defense, 40 gold each. Each lasts 3 fights.
  - Potions are stat modifiers. Only fight, elite and boss rooms count down a potion; heal and shop rooms don't. A lost fight still counts.
  - Each potion is sold once per shop visit. Drinking one that's still active refreshes it to full duration (no stacking).
  - Shop screen: tap a potion (greyed out when sold or too expensive), then Leave.

## Open questions

- Keep in-run levels (growth stats only), or remove them too? They existed mainly to grant build picks that have since been removed.
- Is equipment run-only or kept on the account?
