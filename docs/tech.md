# Tech

## Platform

- **Web**, so anyone can play without installing. Must work in mobile browsers too.
- Desktop or app releases later would mean wrapping the web build (Electron/Tauri, Capacitor).

## Stack

- **TypeScript + PixiJS** for now.
- If the project gets serious (e.g. a Steam or app release), consider switching to Godot. Keeping logic separate from rendering keeps that switch possible.

## Dev environment

- Development happens in **WSL (Linux)** with Claude Code. Use Linux commands and paths.
- Node.js is managed with **nvm** inside WSL; the version is pinned in `.nvmrc`. Run `nvm use` in the project folder.
- Keep the project on the WSL filesystem (e.g. `~/Projects/...`), not under `/mnt/c`, so installs and file watching stay fast and reliable.
- The dev server runs in WSL and is opened from the Windows browser via `localhost`.

## Tooling

- **npm** (lockfile: `package-lock.json`), Node 24 (`.nvmrc`).
- **Vite** for the dev server and build. **TypeScript** (`tsc`) for type checking only; it emits nothing.
- **Tests:** Node's built-in `node:test`, run with `npm test`. Node runs `.ts` directly, so only erasable TS syntax is allowed (no enums or namespaces) and relative imports use the `.ts` extension.
- Scripts: `dev`, `build`, `preview`, `typecheck`, `test`.
- TypeScript 7 doesn't load `@types/*` automatically, so `tsconfig.json` lists `"types": ["node"]` (needed for `node:test` in tests).

## Architecture rules

- **Code layout:** `src/logic/` holds game rules (no PixiJS or DOM); `src/content/` holds content data (actions, units, encounters); `src/render/` draws state with PixiJS; `src/input/` turns keys into game input; `src/main.ts` wires them to the page.
- **Game logic is plain TypeScript** with no PixiJS or DOM imports. It must run and be tested in Node.
- Rendering (PixiJS) only reads game state and sends player input; it never owns rules.
- **Ticks yield events:** `tickSteps` resolves a tick one unit at a time and yields a `TickEvent` (move, hit) after each, with state updated up to that point. The view plays events in order; animations hook in there. `tick` runs it all at once (tests, simulations).
- **Data-driven:** skills, units, augments, nodes, rooms and encounters are plain data. Add content as data, not as special-case code.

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

- Unit tests for game logic.
- Random-play simulations in Node to catch crashes and get rough balance numbers.
