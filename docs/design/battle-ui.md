# Battle UI: controls, playback, feedback

How fights are played and shown. Rules live in `combat.md`; the menu and map are in `run.md`. All visuals are placeholders until sprites exist.

## Standing rules

- **One place and one colour per marker** (D-122): each kind of marker always sits in the same spot on a unit (over the head, on the body, at the feet, on the floor) and colours are never shared between meanings (gold = crits and Momentum, blue = shields and Mana, purple = sentries, pink = calls, red = danger). New markers follow it; details under What's on screen.
- **Counts are numbers, never repeated pips** (D-133): one icon with the number overlapping its bottom-right corner, like Slay the Spire (a shield icon with "2", not two shield pips). It covers shield pips, the Duelist's combo (its step, e.g. "2/3"), the Momentum and Mana dots over the hero, status stacks and durations, and anything similar. Future enemies, statuses and the real art follow it. Applied: shields, the Duelist's combo, Momentum and Mana (on the hero and in the top bar). No status shows a stack or duration yet; when one does, it follows this.

## Controls

- **A plain tap** (nothing selected): an empty tile Steps (**blue**); an enemy or keg in reach takes the free attack, Punch or the brought weapon (**orange**). Nothing else happens from a plain tap.
- **Skill squares** (D-194): four large squares under the stat panel on the left, one per loadout slot, in slot order; an empty slot is an empty square. Each shows the skill's name, its key (1-4), "Swift", Momentum or Mana cost, PP or charges, and why it can't be used (cooldown, "you Stepped"), greyed out. The free attack has no square. A skill from outside the slots (the Kick the first fight lends) takes an empty square, or one more. Extra buttons (Shadow Swap, Throw Loot) come after the four and show only while usable; Throw Loot names the natures held.
- **Every skill there is press, then tap:** its square or number key selects it. The square is highlighted, the top bar names it, only its tiles light up in its colour, and Step tiles are hidden. The selection clears after every use; Esc or pressing it again cancels. Self-target skills (Grip Stance) act on the press.
- Mouse first: the main target is a desktop browser on Windows. Touch works too, without polish.
- Hover, or tap and hold, an enemy, keg or button for a card about it. Holding never acts. Exact numbers (HP, damage) are in the cards.
- **Menu** opens the menu at any time; a fight in a run resumes from it.

## Playback

- Enemies act one at a time, and explosions in a chain go off one at a time (`src/ui/playback.ts`).
- **Knockback plays as a chain** (D-107): the hit lands and its damage shows where it landed; the pushed enemy slides along its path at a steady speed; if it hits a rock, a keg, the edge or another enemy, an impact plays (a burst, a squash into the blocker, a shake) and only then the collision damage shows (on both enemies if it hit one), with Dazed; a keg then explodes in its own beat. The kick's number stacks under the collision's, so each reads on its own. A kicked keg slides the same way, then explodes. Every explosion shows first and its damage numbers a moment later. Placeholder motion.
- Each team's part of a turn is sped up to fit 0.9 seconds.
- A tap skips to the end of the turn and does nothing else. Taps up to 0.15 seconds too late are ignored too.
- Popups: damage red, heals green, KO and statuses yellow, "interrupted!" big. They live on their own clock.

## Looking things up (D-094)

Results show only when asked for, so working out incoming damage is part of the game.
- **Nothing hovered:** no damage numbers on the floor. Red tiles (this turn), outlined tiles (next turn) and the intent badges always show. An enemy attack that will reach a keg also marks the keg's blast as red tiles, outlined in orange (D-108).
- **Hover an enemy** (or tap and hold it): only its attack shows, its tiles with the damage on each; everyone else dims. If it would set off a keg, the blast shows in orange with what it would do to you there. Its card stays.
- **Hover a tile or enemy** (or tap and hold it): the action's name on it, and what that tap would do, and nothing else. On each enemy it would hurt, a white part of the HP bar is what it would lose (all of it: it dies). Every other enemy's bar hides meanwhile, so big fights stay readable. CRIT, DAZE or BOOM shows on the tile; a keg it would set off shows its blast in orange, with a red ring on you if you're in it; and the top bar names the action, how many it hits, whether it crits and why ("crit: dazed", "crit: from behind"), dazes and Momentum. Hovering Unleash does the same for Unleash.
- **Learning aid** (menu, off by default, remembered): every tile shows the HP the tap costs you, in red; the top bar adds HP lost and healed while hovering.

## What's on screen

- **Intents:** a badge over each head: red = damage this turn, orange with a clock = next turn, arrow = moving, dots = recovering. Red tiles get hit this turn, outlined ones next turn.
- **Poses:** an enemy about to hit leans in, shakes and gets a pale outline; each type attacks in its own way. Whoever hit you keeps a red ring until your next tap, and the top bar says who did how much.
- **Rogue markers** (stand-ins): Bleed is a red dot with its stacks right of the HP bar; Evasion Charges a violet diamond with their count there on the hero; Chilled a pale blue ring at the feet, an afterimage mark a violet one; the Decoy is the hero seen through. A hit a Charge took pops "dodged!".
- **Shields** (D-118, D-133): a blue shield over a shieldbearer's head, always shown, with the number of hits it still blocks. A blocked hit pops "shield!" instead of damage; hovering a tap shows BLOCK on the tile and "N blocked by a shield" in the top bar.
- **Keeping big fights readable** (D-122): each marker has one place and one colour. Over the head: the intent badge (red: this turn, orange: next turn, a pink "+1": a call, a purple eye: a ready sentry), with lasting states just left of it (the shield, the combo). On the body: dazed stars, a Glutton's "+N". At the feet: the gold crit ring, the red ring on whoever hit you, the net on you. On the floor: red danger, orange keg blasts, a sentry's purple reach, a call's pink tile. Colours are never shared: gold = crits and Momentum, blue = shields and Mana, purple = sentries, pink = calls.
- **Lasting states sit left of the intent badge, level with it** (D-119), so they never cover each other: the shield and its count, and a Duelist's combo as a gold diamond with its next step, e.g. "2/3" (its card names it). A Glutton's growth is a "+N" on its body (the extra damage); its badge and attack tiles show the real damage.
- **Sentry** (D-120): its reach (the six tiles around it) is always outlined in purple, strongly while it's ready, faintly while it rests; its badge is an open purple eye while ready. Hovering a tap that brings anything into its reach (your step, a kicked enemy) shows GUARD on the tile and "a sentry strikes" in the top bar; the damage shows like any other.
- **Summoner** (D-121): while it's calling, its badge is a clock with "+1", and the tile the goblin will appear on is outlined in pink. The goblin pops in with "called!".
- **Netted** (D-118): a net at your feet, and "Netted: you can't step this turn" in the top bar; the step tiles are gone. With nothing in reach, the top bar says "Netted, nothing in reach: End Turn to pass."
- **End Turn** (D-158): a small unfilled button beside Menu passes the turn (the enemies still act). Hover shows its card and the turn's preview; with the learning aid on, its HP cost. It replaced tapping your own tile to Wait.
- **Vulnerable enemies** (D-115, D-174): a gold ring at its feet, and its card says so. The hover preview shows CRIT, and "from behind" for a back attack.
- **Swift** (D-172): a Swift skill says so on its square, or in the top bar while you hover its tile (Shadow Leap). After using one, only your action plays and the top bar says "Your turn goes on: act again or End Turn". PP shows on a skill's square only when it has more than 1.
- Top bar: HP, Momentum and Mana (each once the hero has a skill that spends it), and the floor, fight and turn. Each is one icon with a count ("4/6"); on the hero, Momentum is a diamond with its number left of the HP bar, Mana a blue dot with its number right of it (D-133); a Mana skill's square says its cost and greys out while Mana is short.
- A skill has a square only when the loadout brings it (D-124). A mastered skill's square has a gold border and star (D-134).
- **On a phone** the stat panel and then the squares (four across) sit above the board, and the top bar wraps to two lines.
- **The stat panel** (D-137): every stat, always shown, as small cells on the left of the battle and the map (two per row; on a narrow screen five across the top, the board below). Hovering a stat (holding it, on touch) shows where each part comes from and what it means in play, e.g. "Defense 30 = base 0 + tree 10 + Iron Helm 20 · You take 23% less damage". On the map, the gear slots sit above it.

## An easy way in

- **First fight:** the first thing a new player sees, outside a run, with the character's tree plus Kick, lent so it's taught before it's bought (D-104). Prompts that move on when you've done the thing: step, punch, finish one off, kick one into something, win. Skippable; replayable from Practice.
- Then the lobby: start a run, the tree, practice.

## The tree screen

- Lobby → **Tree**. Drag to move; mouse wheel or pinch to zoom, out to where the whole tree fits and no further; **Center** goes back to the trunk, in the middle. Free nodes say **Pick (free)**.
- No coloured slices behind the directions (D-164); the node colours carry each direction. No direction names on the tree; a node's card says which direction it belongs to (D-111). The trunk's names sit beside their nodes.
- The hint in the panel ("Tap a node to pin its card…") shows until the first node is tapped, then never again.
- Picked nodes are filled in their direction's color, with lit links. White outline: can be picked now. Colored outline: connected but too expensive. Dim: not connected yet. Big nodes are larger and named once zoomed in.
- Hover a node (mouse) to preview its card. Tap a node to pin it: the panel shows what it does, with keywords in gold, and **Pick for N points**, or **Take back** for picks since the last run. The pinned card stays while the mouse moves; hover a keyword in it (touch: tap it, tap again to clear) to give every node that has the word a gold ring and show the keyword's one-line definition. Hovering a node no longer lights others.
- During a run the tree can be looked at, not changed.

## Fights

All in `src/content/brawl.ts`, each tagged with the run rooms it appears in:
- **Fight,** by the floors it can be met on (D-106): Scouts, Lookouts, Goblin pack, Flail pair (three enemies, floors 1–3); Patrol, Chains (five, floors 3–6); Brute gang (four with a brute, floors 4–7); Archers, Ambush (six, enemies on both sides for Ambush, floors 5–8); Ambush of seven (7–9); Ambush of eight (8–9). New kinds come one at a time (D-118): Shield line (a shieldbearer, a goblin, an archer) and Snare (a snarer, two goblins) on floors 2–4; Duel (a duelist, two goblins, an archer) on 3–5; Watchpost (a sentry, two goblins, an archer, a flailer) on 4–7; Feeding time (a glutton, three goblins, two archers) and Netters (a snarer, a shieldbearer, three goblins, an archer) on 5–8; Gathering (a summoner, two goblins, an archer, a flailer) on 6–9.
- **Elite,** by floor (D-109): Brutes (two brutes, two goblins, an archer) and Flail gang (four flailers, two archers) on floors 3–6; Horde (ten enemies) on 6–9; Surrounded (ten, on both sides) on 7–9. Built on the new enemies (D-122): Shield wall (three shieldbearers, a snarer, an archer, a second keg behind the shields) on 3–6; Gatehouse (two sentries guarding a summoner, two goblins) on 4–7; Feast (a glutton, a duelist, two snarers, three goblins) on 6–9.
- **Boss:** Warband (the chief and eight others).
- **Practice only** (menu → Practice): First fight, Swarm, Flood.
