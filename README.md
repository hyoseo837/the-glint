# The Glint: A Turn-Based Roguelike

*Working title. Early prototype: placeholder art, a combat slice inside a one-act run map, no levels or meta progression yet.*

A turn-based roguelike for the web where **every action takes time, for both you and your enemies**. Attacks wind up, land, and leave you recovering, all on one shared clock. The game is about reading what an enemy is winding up, then choosing *when* to commit: dodge out of the tiles it will hit, interrupt it mid-windup, or trade blows.

## What's playable now

A single fight on a hex board, with five practice encounters:

- Shared tick clock: every action is windup → active → recovery.
- Movement, facing, and attacks whose hit tiles depend on the direction you face.
- Interrupts decided by keywords (unflinching, chip, breaker).
- Statuses: bleed, weak, vulnerable, stun, rooted; plus knockback.
- Stats: Power, Defense, Haste, cooldowns, Lifesteal, Tenacity; crits only from conditions (vulnerable, back attacks, mid-windup targets), never chance.
- Obstacles: rocks block movement and arrows; ponds block movement only; mortars lob over everything.
- Deterministic enemy AI with pathfinding.
- A generated, branching run map (fight, elite, heal, shop and boss rooms); HP carries over between fights.
- XP and levels (pick 1 of 3 stat bonuses per level), gold, and potions bought in shops.

## Controls

| Input | Action |
|---|---|
| Tap a blue tile, or ← / → (hold ↑ or ↓ for diagonals) | Step |
| Space | Wait one tick |
| A / S / D, then a direction | Slash / bash / rend |
| Esc | Cancel aiming |
| R | Restart the fight (from the HP you entered with) |
| Enter | Continue after a fight / new run after the run ends |
| Tap a room, or 1–9 | Pick the next room on the map, a level-up bonus, or a potion in the shop |
| Enter (in a shop) | Leave the shop |

## Run it

Needs Node 24 (see `.nvmrc`).

```bash
nvm use
npm install
npm run dev     # open the printed localhost URL
npm test        # game logic tests (Node's built-in test runner)
```

## Tech

TypeScript + [PixiJS](https://pixijs.com/), built with Vite. Game rules are plain TypeScript in `src/logic/` with no rendering code, so they run and are tested in Node; content (actions, units, obstacles, encounters) is data in `src/content/`.

## Design docs

The design is written down as it evolves: start with [`docs/design/overview.md`](docs/design/overview.md). Every decision and its reasoning is logged in [`docs/decisions.md`](docs/decisions.md); open questions are in [`docs/open-questions.md`](docs/open-questions.md). The project is developed with [Claude Code](https://claude.com/claude-code); `CLAUDE.md` holds its project instructions.

## License

[MIT](LICENSE)
