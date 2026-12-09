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

- **npm** (lockfile: `package-lock.json`), Node 24 (exact version in `.nvmrc`, which Cloudflare uses too).
- **Vite** for the dev server and build. **TypeScript** (`tsc`) for type checking only; it emits nothing.
- **Tests:** Node's built-in `node:test`, run with `npm test`. Node runs `.ts` directly, so only erasable TS syntax is allowed (no enums or namespaces) and relative imports use the `.ts` extension.
- Scripts: `npm run dev` (open the printed localhost URL in the Windows browser), `npm test`, `npm run typecheck`, `npm run build`, `npm run preview`.
- Before calling work done: `npm test`, `npm run typecheck` and `npm run build` must pass. Check visual changes in a headless browser (Skills below) before handing them over; how it feels is the user's call.
- TypeScript 7 doesn't load `@types/*` automatically, so `tsconfig.json` lists `"types": ["node"]` (needed for `node:test` in tests).

## Architecture rules

- **Code layout:**
  - `src/logic/` game rules, no PixiJS or DOM; tests sit next to each file (`*.test.ts`).
    - `hex.ts` axial hex math (directions, rotation, lines, boards) · `battle.ts` battle state, actions, hits, obstacles, the tick clock · `keywords.ts` interrupt rules · `statuses.ts` status rules · `ai.ts` enemy decisions · `path.ts` walking distances (BFS) · `run.ts` run map generation and run state (rooms, HP, win/lose) · `random.ts` seeded RNG · `stats.ts` stats, modifiers, damage and percent formulas · `growth.ts` XP curve, level-up offers, potion timers.
  - `src/content/` content data: `actions.ts`, `units.ts`, `obstacles.ts`, `encounters.ts`, `acts.ts` (map size, room mix, rewards), `growth.ts` (XP curve, level-up bonuses, potions).
  - `src/render/` PixiJS drawing: `battleView.ts` (board, units, obstacles, threats, input tiles), `postures.ts` (enemy postures and the glint), `tween.ts` (smooth movement that survives redraws), `popups.ts` (combat text), `mapView.ts` (run map), `menuView.ts` (level-up pick and shop).
  - `src/input/arrows.ts` arrow-key directions. `proto.html` + `src/proto.ts` + `src/proto.css` are the brawl prototype (a second page, listed in `vite.config.ts`), with `logic/turn.ts`, `logic/triggers.ts`, `content/brawl.ts`, `render/brawlView.ts`, `render/brawlMotion.ts` (lunges and other effects), `render/hover.ts` (hover, or hold on touch) and `src/proto/` (menu, info cards, first-fight prompts, playback timing). `src/main.ts` wires logic, views and input; switches between map, menus and fights; holds the playback loop.
- **Game logic is plain TypeScript** with no PixiJS or DOM imports. It must run and be tested in Node.
- Rendering (PixiJS) only reads game state and sends player input; it never owns rules.
- **Ticks yield events:** `tickSteps` resolves a tick one unit at a time and yields a `TickEvent` (move, hit, status) after each, with state updated up to that point. The view plays events in order; animations hook in there. `tick` runs it all at once (tests, simulations).
- **Randomness is seeded** (`random.ts`), never `Math.random`, so maps and rewards can be reproduced from a seed (tests, saves).
- **Data-driven:** skills, units, nodes, rooms and encounters are plain data. Add content as data, not as special-case code.

## Persistence

- **Save anywhere:** the run and the current fight are saved, so quitting mid-fight resumes in the middle of it. Built in the brawl prototype only (browser storage).
- Browser storage can be wiped, which is fatal for a long-term meta tree. Cloud save will be needed eventually.

## Hosting

Cloudflare Pages builds the GitHub repo. The user sets it up and owns the dashboard.

- **https://glint.hyoseo.dev** is the `stable` branch, and nothing else. The prototype is at `/proto` (Cloudflare drops the `.html`).
- **Every other pushed branch** gets a preview at `<branch>.<project>.pages.dev`, with `/` in the branch name as `-`. Public, but hidden from search engines.
- **Settings:** production branch `stable`, build command `npm run build`, output folder `dist`, no variables. Node comes from `.nvmrc`.
- Saves belong to one address, so a preview never touches the saves on glint.hyoseo.dev. Use a preview's branch address, not its per-build one, or each build starts without saves.
- **If a release is bad:** roll back in the dashboard (project → Deployments → an older production one → Rollback), then release a fix. Don't force-push `stable`.

## Versioning

[Semantic Versioning 2.0.0](https://semver.org/), adapted for a game:

- **MAJOR:** changes that break existing save data (needs a migration).
- **MINOR:** new features or content.
- **PATCH:** bug fixes and balance tweaks.
- Stay on **0.x.y** during development; **1.0.0** is the first public release. While on 0.x, bump MINOR for save-breaking changes.
- The version in `package.json` is the single source of truth.
- **Releases:** only stable releases get a version and a tag (`v0.1.0`), and `stable` only ever points at a tagged commit. When the user says a version feels good, with a clean working tree: `npm version minor` (or `patch`; it bumps `package.json`, commits and tags), then `git push origin HEAD "v$(node -p 'require("./package.json").version')"` and `git push origin HEAD:stable`.
- Previews have no version: the branch and commit are enough.
- Save data stores its own **save-format version**, so old saves can be detected and migrated.

## Testing

- Unit tests for game logic (`node:test`, next to the code).
- Simulations in Node to catch crashes and get rough balance numbers. Judge balance by average HP lost per fight as well as win rate, since HP carries over between rooms; the reader bot is an upper bound on how well a person plays. `node .claude/skills/run-sim/sim.ts` (the `run-sim` skill) plays each encounter with an idle player and, 500 times each, a random one and a simple heuristic one (dodge threatened tiles, attack if it lands, else approach), and 20 times with a reader that plans 8 ticks ahead but slips up 10% of the time. `brawl.ts` next to it does the brawl prototype.
- Deliberate shortcuts are marked in code with `ponytail:` comments naming the limit and the upgrade path (`grep -rn "ponytail:" src`).

## Skills

Claude Code setup, in this project's `.claude/` only. Ours are committed; third-party ones are in `.gitignore` and reinstalled with the commands below.

| Name | For | Effort | From |
|---|---|---|---|
| `record-decision` | Recording a design decision in the docs | medium | ours |
| `add-content` | Adding a unit, skill, status or encounter as data | medium | ours |
| `run-sim` | Simulating every encounter | low | ours |
| `planner` (subagent) | Planning a larger feature before any code is written | high | ours |
| `pixijs` | PixiJS v8 reference: read before writing rendering code | session | third-party |
| `webapp-testing` | Playing the game in a headless browser: clicks, keys, screenshots, errors | session | third-party |

Reinstall the third-party skills, at the versions that were reviewed (run from the project root; `pixijs-3d` is left out on purpose):

```bash
rm -rf .claude/skills/pixijs .claude/skills/webapp-testing
tmp=$(mktemp -d)
git clone -q https://github.com/pixijs/pixijs-skills "$tmp/pixi"
git -C "$tmp/pixi" checkout -q 93784384269b1d8677fb2ae166c81d750cba4281
cp -r "$tmp/pixi/skills/pixijs" .claude/skills/
git clone -q https://github.com/anthropics/skills "$tmp/anthropic"
git -C "$tmp/anthropic" checkout -q c82f95bc9d46711013adb11f692bcd915f559ce0
cp -r "$tmp/anthropic/skills/webapp-testing" .claude/skills/
```

**Playwright** (Python, 1.65.3) is a dev-only testing tool for `webapp-testing`. It isn't in `package.json`; `uv` keeps it in its own cache, and it never ships with the game.

```bash
# Once: download the headless browser (the variable keeps other projects' Playwright browsers)
PLAYWRIGHT_SKIP_BROWSER_GC=1 uv run --no-project --with playwright==1.65.3 playwright install chromium --only-shell
# Run a test script while `npm run dev` is running
uv run --no-project --with playwright==1.65.3 python my_test.py
```

## Workflow

- One feature branch per step (`feature/<name>`), branched from `main`. Commit only when the user asks; on "merge", fast-forward `main` to the branch.
- Ask the user about design rules before building them (offer a recommended default); record answers in the docs as part of the same change.
