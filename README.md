# The Glint: A Turn-Based Roguelike

*Working title. Early prototype: placeholder art, one act of a run, no meta progression yet.*

A turn-based roguelike for the web about **building a character that's truly your own** and taking it through roguelike runs. Fast but never urgent: time only moves when you act. The skill tree isn't built yet; for now you pick up to three powers before a run.

## What's playable now

You against a crowd, on a hex board. One tap is one turn: you act, then every enemy does.

- Punch, Kick, dashes and Unleash, fuelled by Momentum you earn by fighting.
- 12 powers in four directions (Warrior, Archer, Mage, Engineer): weapons add attacks, modifiers change them by tag.
- Combos: kick enemies into rocks to daze them, blow up kegs, mark enemies so they explode.
- Enemies show what they'll do next; hover an enemy for its damage, or a tile for what your tap would do.
- A run: a generated branching map (fights, elites, rests, shops, a boss), HP carrying over, XP and level-ups, gold and potions. Saved every turn.
- A first fight that teaches the basics, and practice fights.

## Controls

| Input | Action |
|---|---|
| Tap a tile | Step (blue), dash (green), attack (orange), brace (yourself) |
| Kick, Unleash, Brace buttons | The other moves; Esc cancels a kick |
| 1, 2, ... | Pick an attack (several weapons), or the next room on the map |
| Hover, or tap and hold | What an enemy, keg or button does |
| Tap during a turn | Skip to its end |

## Run it

Needs Node 24 (see `.nvmrc`).

```bash
nvm use
npm install
npm run dev     # open the printed localhost URL
npm test        # game logic tests (Node's built-in test runner)
```

## Tech

TypeScript + [PixiJS](https://pixijs.com/), built with Vite. Game rules are plain TypeScript in `src/logic/` with no rendering code, so they run and are tested in Node; content (attacks, powers, enemies, fights) is data in `src/content/`.

## Design docs

The design is written down as it evolves: start with [`docs/design/overview.md`](docs/design/overview.md). Every decision and its reasoning is logged in [`docs/decisions.md`](docs/decisions.md); open questions are in [`docs/open-questions.md`](docs/open-questions.md). The project is developed with [Claude Code](https://claude.com/claude-code); `CLAUDE.md` holds its project instructions.

## License

[MIT](LICENSE)
