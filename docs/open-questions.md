# Open questions & next topics

Collected from the design docs. When one is answered, update the relevant design doc, record it in `decisions.md`, and remove it here.

## Next topics

**Where things stand (code as of 2026-11-16; design updated 2026-12-08):**
- **Combat:** 69-tile hex board with obstacles, shared tick clock, one-tile steps, facing, tile-locked hit patterns, interrupt keywords (unflinching, chip, breaker, committed), statuses (bleed, weak, vulnerable, stun, rooted), knockback, deterministic enemy AI with pathfinding, one-by-one playback with popups. Details: `design/combat.md`, `design/keywords.md`, `design/battle-ui.md`.
- **Stats:** every stat in `design/stats.md` plus the modifier layer; damage = skill % of Power through weak, crit and Defense; condition-only crits; Haste; cooldowns (bash has 3). Numbers are ×10 (hero 100 HP).
- **Run:** one act on a generated branching map (fight, elite, heal, shop, boss), HP carrying over, XP and levels with a pick of 3 stat bonuses, gold, potions from shops. Details: `design/run.md`.
- **Not built:** anything outside a single run (no lobby, no meta tree, no saving), upgrade and event rooms, equipment, swift actions, triggered effects.
- **Design direction:** the meta tree is the core of build-crafting; the in-run build picks planned earlier are cut (D-063). The game stays turn-based (D-064). Bosses will be Korean folklore monsters (D-065). Art is postponed, with an approach agreed for when it starts (D-066).

**Next (user's plan): the lobby and the meta tree.** The lobby is the screen outside a run: start a run, the meta tree, equipping unlocked skills. Settle with the user before building (ask with recommended defaults):
- What the lobby holds in the first slice (start run, tree view, skill loadout, account/cosmetics later?).
- Meta points: the rough draft in `design/progression.md` (1 point per room cleared, minor node 2, major node 5, lean stingy). Confirm or replace.
- The first tree: how many nodes, which directions, what minor and major nodes do. Nodes should use the shared effect system (modifiers now; triggered effects are not built yet, `design/stats.md`).
- Saving: the tree must persist between sessions. Browser storage first (it can be wiped; cloud save later, `tech.md`), with a save-format version.
- Respec and limits: still open below (paid removal vs undo window, node cap).

After that (the user decides):
1. **Run, other rooms:** upgrade (skill levels), event; equipment in the shop.
2. **Run, mid-run save** between rooms (the run's RNG must become serializable first).
3. **Rest of the stat design** when something needs it: swift actions with charges, triggered effects, attack tags, enemy resistances (`design/stats.md`).
4. **Random-play simulation in the repo** (e.g. `npm run sim`): every encounter × idle and random players, reporting wins/losses/ticks.
5. **More combat rules** as needed: feints, tracking hits, frozen and other statuses, knockback collision damage, destructible obstacles (see the questions below).

Deferred until the theme, art style and sprites exist: **postures and the glint** (distinct windup visuals, a flash before a hit lands, playing without threat tiles). It's a visual problem and would have to be redone with real art.

## Conflicts to confirm

The 2026-12-08 design brief differs from earlier recorded answers on these points. The docs keep the earlier answer (which is what's built, where built) until the user picks.

- **Haste floor:** the brief says a windup never goes below 1 tick; D-058 says it can reach 0 at 100% Haste (built).
- **Committed:** the brief starts the cooldown when the windup begins; the game starts it when the action fires, or when it's interrupted.
- **Swift:** the brief says "name tentative, limited by cooldown or charges"; D-058 says the name is final and it uses charges.
- **Enemy resistances:** the brief marks them as an idea; D-058 adopted them.

## Open questions

- Combat: how much posture information to reveal by default, and how much to unlock through meta progression (e.g. a scouting branch)?
- Combat: should some hits track their target instead of being tile-locked? Should long active phases hit every tick?
- Combat: friendly fire (e.g. a keyword for hits that hurt everyone)?
- Combat: can obstacles be destroyed or created (e.g. an engineer's barricade)? Does knockback into a rock deal collision damage?
- Combat: should bleed stacks add up?
- Run: is HP the right pressure across 10 rooms (hero has 100 HP, heal rooms give 30%)? Other heal sources (after fights, potions)?
- Run: forbid two heal or two elite rooms in a row on a route (Slay the Spire does)?
- Run: keep a way to pick any encounter directly for playtesting (the old N key is gone)?
- Run: keep in-run levels (growth stats only), or remove them too? They existed mainly to grant build picks that were removed (D-063), but the built pick-1-of-3 stat bonus (D-061) depends on them.
- Run: is equipment run-only or kept on the account?
- Progression: what do extra points do once a character is capped?
- Progression: how are bad builds recovered (paid node removal, undo window)?
- Stats: swift actions need a rule change, since every action currently requires at least 1 active tick. What should the rule become?
- Stats: should Healing Bonus also boost heal rooms (today it only boosts the unit's own healing, i.e. Lifesteal)?
- Stats: back attacks use the action's direction; should wide or sideways patterns judge each tile instead?
- Run: should potions stack (two Strengths = +6 Power) instead of refreshing?
- Run: are level-up bonus sizes right (e.g. +2 Power is +20% damage at Power 10, much bigger than +15 Max HP)?
