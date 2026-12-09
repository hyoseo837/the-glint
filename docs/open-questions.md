# Open questions & next topics

Collected from the design docs. When one is answered, update the relevant design doc, record it in `decisions.md`, and remove it here.

## Next topics

**Where things stand (2026-12-08):**
- **The game is the Momentum brawl** (D-092): one tap per turn against a crowd, Punch and Kick, 12 powers picked before a run, combos, intents over enemies, one-at-a-time playback. Details: `design/combat.md`, `design/battle-ui.md`.
- **Run:** one act on a generated map (fight, elite, rest, shop, boss), HP carrying over, a death ends the run, XP and level-ups (pick 1 of 3 stat bonuses), gold, potions. Saved every turn and every room. Details: `design/run.md`.
- **Released:** v0.2.0 on glint.hyoseo.dev: the brawl as the main game, one act of a run, results only on request. Built on `feature/brawl-run` (not merged into `main` yet).
- **Not built:** the lobby, the meta tree, augments, difficulty depths, upgrade and event rooms, equipment, real bosses.
- **Design direction:** reset on 2026-12-08 (D-078). The pillars, in order: the skill tree, roguelike runs, combat that's the same in solo and multiplayer, fast but never urgent (`design/overview.md`). Bosses will be Korean folklore monsters (D-065). Art is postponed (D-066).
- **Shelved:** the longer-attacks work (D-075, D-076), kept in a git stash ("feature/commitment"), now for the old combat only.

**Now: playtest the run.** First playtest: a no-powers run to the boss was fun but a little too easy, so results now show only on request, with HP costs behind a learning aid that's off by default (D-094). Bots: a careful player wins nearly every run even with no powers; a casual one wins about 45% with none and almost all with three. Enemies stay as they are: depth 1 is meant to be easy. Watch whether rests and shops matter, and the stand-in boss.

**Then: the lobby and the meta tree.** The difficulty steps (D-090) set how strong nodes can be. The lobby is the screen outside a run: start a run, the meta tree, equipping unlocked skills. Settle with the user before building (ask with recommended defaults):
- What the lobby holds in the first slice (start run, tree view, skill loadout, account/cosmetics later?).
- Meta points: the rough draft in `design/progression.md` (minor node 2, major node 5, lean stingy; what rooms pay is settled in D-090). Confirm or replace.
- The first tree: how many nodes, which directions, what minor and major nodes do. Nodes should use the shared effect system (modifiers now; triggered effects are not built yet, `design/stats.md`).
- Saving: the tree must persist between sessions. Browser storage first (it can be wiped; cloud save later, `tech.md`), with a save-format version.
- Respec and limits: still open below (paid removal vs undo window, node cap).

After that (the user decides):
1. **Run:** augments (D-085, D-086), difficulty (D-089, D-090); other rooms: upgrade (skill levels), event; equipment in the shop.
2. **Rest of the stat design** when something needs it: swift actions with charges, triggered effects, attack tags, enemy resistances (`design/stats.md`).
3. **More combat rules** as needed: frozen and other statuses, destructible obstacles (see the questions below).

## Open questions

- Battle UI: should the learning aid (HP costs on every tile) stay off by default? Revisit after more playtests (D-094). Playtest 2026-12-09: with results hidden until asked for, working out the damage yourself is fun, and it's clear why you died. Off stays the default for now.

- Combat: friendly fire (e.g. a keyword for hits that hurt everyone)?
- Combat: can obstacles be created (e.g. an engineer's barricade)? Kegs can already be destroyed.
- Combat: should bleed stacks add up?
- Run: is HP the right pressure across 10 rooms (hero has 100 HP, heal rooms give 30%)? Other heal sources (after fights, potions)?
- Run: forbid two heal or two elite rooms in a row on a route (Slay the Spire does)?
- Run: once augments are built, do level-ups stay, or do augments replace them?
- Run: is equipment run-only or kept on the account?
- Progression: what do extra points do once a character is capped?
- Progression: how are bad builds recovered (paid node removal, undo window)?
- Stats: swift actions need a rule change, since every action currently requires at least 1 active tick. What should the rule become?
- Stats: Haste and other speed stats do almost nothing in the brawl, so they're out of the rewards. When the tree is designed, how is a "fast character" expressed (e.g. sometimes acting twice in a turn)?
- Stats: should Healing Bonus also boost heal rooms (today it only boosts the unit's own healing, i.e. Lifesteal)?
- Stats: back attacks use the action's direction; should wide or sideways patterns judge each tile instead?
- Run: should potions stack (two Strengths = +6 Power) instead of refreshing?
- Run: are level-up bonus sizes right (+4 Power is +40% damage at Power 10, against +15 Max HP)?
