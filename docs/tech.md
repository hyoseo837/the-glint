# Tech

## Platform

- **Web**, so anyone can play without installing. Must work in mobile browsers too.
- Desktop or app releases later would mean wrapping the web build (Electron/Tauri, Capacitor).

## Stack

- **TypeScript + PixiJS** for now.
- If the project gets serious (e.g. a Steam or app release), consider switching to Godot. Godot runs GDScript/C#, not TypeScript, so a switch means rewriting the code; what carries over is the design, the content data and the tests as a spec.

## Dev environment

- Development happens in **WSL (Linux)** with Claude Code. Use Linux commands and paths.
- Node.js is managed with **nvm** inside WSL; the version is pinned in `.nvmrc`. Run `nvm use` in the project folder.
- Keep the project on the WSL filesystem (e.g. `~/Projects/...`), not under `/mnt/c`, so installs and file watching stay fast and reliable.
- The dev server runs in WSL and is opened from the Windows browser via `localhost`.

## Tooling

- **npm** (lockfile: `package-lock.json`), Node 24 (`.nvmrc`).
- **Vite** for the dev server and build. **TypeScript** (`tsc`) for type checking only; it emits nothing.
- **Tests:** Node's built-in `node:test`, run with `npm test`. Node runs `.ts` directly, so only erasable TS syntax is allowed (no enums or namespaces) and relative imports use the `.ts` extension.
- Scripts: `npm run dev` (open the printed localhost URL in the Windows browser), `npm test`, `npm run typecheck`, `npm run build`, `npm run preview`.
- Before calling work done: `npm test`, `npm run typecheck` and `npm run build` must pass. Claude can't open a browser in this environment, so visual changes are checked by the user.
- TypeScript 7 doesn't load `@types/*` automatically, so `tsconfig.json` lists `"types": ["node"]` (needed for `node:test` in tests).

## Architecture rules

- **Code layout:**
  - `src/logic/` game rules, no PixiJS or DOM; tests sit next to each file (`*.test.ts`).
    - `hex.ts` axial hex math (directions, rotation, lines, boards) · `battle.ts` battle state, actions, hits, obstacles, the tick clock · `keywords.ts` interrupt rules · `statuses.ts` status rules · `ai.ts` enemy decisions · `path.ts` walking distances (BFS) · `run.ts` run map generation and run state (rooms, HP, win/lose) · `random.ts` seeded RNG · `stats.ts` stats, modifiers, damage and percent formulas · `growth.ts` XP curve, level-up offers, potion timers.
  - `src/content/` content data: `actions.ts`, `units.ts`, `obstacles.ts`, `encounters.ts`, `acts.ts` (map size, room mix, rewards), `growth.ts` (XP curve, level-up bonuses, potions).
  - `src/render/` PixiJS drawing: `battleView.ts` (board, units, obstacles, threats, input tiles), `popups.ts` (combat text), `mapView.ts` (run map), `menuView.ts` (level-up pick and shop).
  - `src/input/arrows.ts` arrow-key directions. `src/main.ts` wires logic, views and input; switches between map, menus and fights; holds the playback loop.
- **Game logic is plain TypeScript** with no PixiJS or DOM imports. It must run and be tested in Node.
- Rendering (PixiJS) only reads game state and sends player input; it never owns rules.
- **Ticks yield events:** `tickSteps` resolves a tick one unit at a time and yields a `TickEvent` (move, hit, status) after each, with state updated up to that point. The view plays events in order; animations hook in there. `tick` runs it all at once (tests, simulations).
- **Randomness is seeded** (`random.ts`), never `Math.random`, so maps and rewards can be reproduced from a seed (tests, saves).
- **Data-driven:** skills, units, nodes, rooms and encounters are plain data. Add content as data, not as special-case code.

## Persistence

- **Mid-run save:** progress is saved between rooms. A battle itself is not saved: quitting mid-fight resumes at the start of that fight.
- Browser storage can be wiped, which is fatal for a long-term meta tree. Cloud save will be needed eventually.

## Versioning

[Semantic Versioning 2.0.0](https://semver.org/), adapted for a game:

- **MAJOR:** changes that break existing save data (needs a migration).
- **MINOR:** new features or content.
- **PATCH:** bug fixes and balance tweaks.
- Stay on **0.x.y** during development; **1.0.0** is the first public release. While on 0.x, bump MINOR for save-breaking changes.
- The version in `package.json` is the single source of truth.
- Save data stores its own **save-format version**, so old saves can be detected and migrated.

## Testing

- Unit tests for game logic (`node:test`, next to the code).
- Random-play simulations in Node to catch crashes and get rough balance numbers. `node .claude/skills/run-sim/sim.ts` (the `run-sim` skill) plays each encounter with an idle player and, 500 times each, a random one and a simple heuristic one (dodge threatened tiles, attack if it lands, else approach).
- Deliberate shortcuts are marked in code with `ponytail:` comments naming the limit and the upgrade path (`grep -rn "ponytail:" src`).

## Workflow

- **Claude Code setup** (project only, in `.claude/`), so effort follows the kind of task:
  - Skills: `record-decision` (medium), `add-content` (medium), `run-sim` (low).
  - Subagent: `planner` (high), which drafts a short plan for larger features before any code is written.
- One feature branch per step (`feature/<name>`), branched from `main`. Commit only when the user asks; on "merge", fast-forward `main` to the branch.
- Ask the user about design rules before building them (offer a recommended default); record answers in the docs as part of the same change.
