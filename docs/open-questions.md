# Open questions & next topics

Collected from the design docs. When one is answered, update the relevant design doc, record it in `decisions.md`, and remove it here.

## Next topics

**Where things stand (code as of 2026-11-16; design updated 2026-12-08):**
- **Combat:** 69-tile hex board with obstacles, shared tick clock, one-tile steps, facing, tile-locked hit patterns, interrupt keywords (unflinching, chip, breaker, committed), statuses (bleed, weak, vulnerable, stun, rooted), knockback, deterministic enemy AI with pathfinding, one-by-one playback with popups. Details: `design/combat.md`, `design/keywords.md`, `design/battle-ui.md`.
- **Stats:** every stat in `design/stats.md` plus the modifier layer; damage = skill % of Power through weak, crit and Defense; condition-only crits; Haste; cooldowns (bash has 3). Numbers are ×10 (hero 100 HP).
- **Run:** one act on a generated branching map (fight, elite, heal, shop, boss), HP carrying over, XP and levels with a pick of 3 stat bonuses, gold, potions from shops. Details: `design/run.md`.
- **Not built:** anything outside a single run (no lobby, no meta tree, no saving), augments, upgrade and event rooms, equipment, swift actions, triggered effects.
- **Design direction:** reset on 2026-12-08 (D-078). The pillars, in order: the skill tree, roguelike runs, combat that's the same in solo and multiplayer, fast but never urgent (`design/overview.md`). Bosses will be Korean folklore monsters (D-065). Art is postponed (D-066).
- **Shelved:** the longer-attacks work (D-075, D-076) is unmerged and uncommitted, kept in a git stash ("feature/commitment"). The remaining posture steps (D-070) are on hold.

**Now: developing the Momentum brawl prototype** on `feature/build-first-combat` (`design/brawl-prototype.md`). The first playtest was promising: builds that play differently are exactly the style wanted, and area damage and Wind feel great. Round two is built and waits for a playtest: walking only, intents, Punch, weapons and 12 powers, combos, enemy presence, one-at-a-time playback, a first fight.
- Known weak spot from the bots: with a build, dodging two turns ahead often loses less HP than trading, though it takes about twice as many turns.
- To watch: enemies hit harder than in round one, and the bot that attacks without looking loses every Horde fight. The first knob is dropping goblin and flailer damage back to 10.

**Next: make the brawl the main game** (D-088): replace the old combat and connect the new one to the run map, rooms and saves. Show the user the plan first.

**Then: the lobby and the meta tree.** The difficulty steps (D-090) set how strong nodes can be. The lobby is the screen outside a run: start a run, the meta tree, equipping unlocked skills. Settle with the user before building (ask with recommended defaults):
- What the lobby holds in the first slice (start run, tree view, skill loadout, account/cosmetics later?).
- Meta points: the rough draft in `design/progression.md` (minor node 2, major node 5, lean stingy; what rooms pay is settled in D-090). Confirm or replace.
- The first tree: how many nodes, which directions, what minor and major nodes do. Nodes should use the shared effect system (modifiers now; triggered effects are not built yet, `design/stats.md`).
- Saving: the tree must persist between sessions. Browser storage first (it can be wiped; cloud save later, `tech.md`), with a save-format version.
- Respec and limits: still open below (paid removal vs undo window, node cap).

After that (the user decides):
1. **Run:** augments (D-085, D-086), difficulty (D-089, D-090); other rooms: upgrade (skill levels), event; equipment in the shop.
2. **Saving anywhere,** including mid-fight (the run's RNG must become serializable first).
3. **Rest of the stat design** when something needs it: swift actions with charges, triggered effects, attack tags, enemy resistances (`design/stats.md`).
4. **More combat rules** as needed: tracking hits, frozen and other statuses, knockback collision damage, destructible obstacles (see the questions below).

## Open questions

- Combat: should some hits track their target instead of being tile-locked? Should long active phases hit every tick?
- Combat: friendly fire (e.g. a keyword for hits that hurt everyone)?
- Combat: can obstacles be destroyed or created (e.g. an engineer's barricade)? Does knockback into a rock deal collision damage? (The brawl prototype tries both: kegs, mines, and kicks into rocks.)
- Combat: should hits on a recovering enemy crit, so punishing an opening pays more than safe damage? (Today only mid-windup hits, back attacks and vulnerable targets crit.)
- Combat: should bleed stacks add up?
- Run: is HP the right pressure across 10 rooms (hero has 100 HP, heal rooms give 30%)? Other heal sources (after fights, potions)?
- Run: forbid two heal or two elite rooms in a row on a route (Slay the Spire does)?
- Run: keep in-run levels (growth stats only), or remove them too? They existed mainly to grant build picks that were removed (D-063), but the built pick-1-of-3 stat bonus (D-061) depends on them.
- Run: is equipment run-only or kept on the account?
- Progression: what do extra points do once a character is capped?
- Progression: how are bad builds recovered (paid node removal, undo window)?
- Stats: swift actions need a rule change, since every action currently requires at least 1 active tick. What should the rule become?
- Stats: the Swiftness potion's +34% Haste changes none of the player's attacks (windups 1 and 2). Change the potion or the windups?
- Stats: should Healing Bonus also boost heal rooms (today it only boosts the unit's own healing, i.e. Lifesteal)?
- Stats: back attacks use the action's direction; should wide or sideways patterns judge each tile instead?
- Run: should potions stack (two Strengths = +6 Power) instead of refreshing?
- Run: are level-up bonus sizes right (e.g. +2 Power is +20% damage at Power 10, much bigger than +15 Max HP)?
