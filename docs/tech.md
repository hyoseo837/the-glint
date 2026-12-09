# Tech

## Platform

- **Web**, so anyone can play without installing.
- **Main target: a desktop browser on Windows, played with a mouse;** hover is the main way to look things up (D-094). Touch must keep working (mouse or touch alone is enough, `design/overview.md`), but isn't polished for now.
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
    - `hex.ts` axial hex math (directions, rotation, lines, boards) · `battle.ts` battle state, actions, hits, obstacles, the tick clock · `keywords.ts` interrupt rules · `statuses.ts` status rules · `ai.ts` enemy decisions · `path.ts` walking distances (BFS) · `turn.ts` one full turn (player, then enemies, then enemies decide) and previews · `triggers.ts` Momentum and power triggers · `run.ts` run map generation and run state (rooms, HP, powers, win/lose; one seed for everything random) · `random.ts` seeded RNG · `stats.ts` stats, modifiers, damage and percent formulas · `growth.ts` XP curve, level-up offers, potion timers.
  - `src/content/` content data: `brawl.ts` (hero, attacks, powers, enemies, fights), `obstacles.ts`, `acts.ts` (map size, room mix, rewards, fight pools), `growth.ts` (XP curve, level-up bonuses, potions).
  - `src/render/` PixiJS drawing: `board.ts` (hex geometry, tiles, rocks), `brawlView.ts` (the fight: units, intents, tappable tiles), `brawlMotion.ts` (lunges and other effects), `postures.ts` (the goblin's poses), `tween.ts` (smooth movement that survives redraws), `popups.ts` (combat text), `mapView.ts` (run map), `hover.ts` (hover, or hold on touch).
  - `src/ui/` DOM screens and helpers: `menu.ts` (menu, level-up, shop), `cards.ts` (info cards), `coach.ts` (first-fight prompts), `playback.ts` (turn timing).
  - `index.html` + `src/style.css`: the page. `src/main.ts` wires logic, views and input; switches between menu, map, rooms and fights; saves; holds the playback loop.
- **Game logic is plain TypeScript** with no PixiJS or DOM imports. It must run and be tested in Node.
- Rendering (PixiJS) only reads game state and sends player input; it never owns rules.
- **Turns yield events:** `teamSteps` resolves a team's part of a turn one unit at a time and yields its `TickEvent`s (move, hit, strike, status) after each, with state updated up to that point. The view plays them in order; animations hook in there. `resolveTurn` runs it all at once (tests, simulations).
- **Randomness is seeded** (`random.ts`), never `Math.random`, so maps and rewards can be reproduced from a seed (tests, saves).
- **Data-driven:** skills, units, nodes, rooms and encounters are plain data. Add content as data, not as special-case code.

## Persistence

- **Save anywhere:** the run and the current fight are saved in browser storage under one key, after every room and at the start of every turn, so quitting mid-fight resumes in the middle of it. The run's map and offers come from its seed. A save with another format version is dropped (a new run).
- **Browser storage keys** (all in `src/main.ts`):
  - `glint`: the save, `{ v, run, fight }`. `v` is `SAVE_VERSION` (5): bump it whenever the shape of `Run` or of the saved fight changes. `run` is the `Run` from `src/logic/run.ts` (its `act` and `growth` content is saved with it); `fight` is `{ name, builds, lessons, battle }` or null. A fight saved with a result (the page closed during the last blow) is finished on load.
  - `glint-brawl-seen`: the first fight was offered (no intro after that).
  - `glint-powers`: the powers picked last, comma-separated ids.
  - `glint-numbers`: the learning aid is on (`'1'`).
- For browser checks, a test can rewrite `glint` to jump anywhere: drop every enemy from the saved battle to win it, empty the hero to lose, set `run.path` to stand before the boss, or set `run.state` to `'shop'` with gold.
- Browser storage can be wiped, which is fatal for a long-term meta tree. Cloud save will be needed eventually.

## Hosting

Cloudflare Pages builds the GitHub repo. The user sets it up and owns the dashboard.

- **https://glint.hyoseo.dev** is the `stable` branch, and nothing else.
- **Every other pushed branch** gets a preview at `<branch>.the-glint.pages.dev`, with `/` in the branch name as `-` (e.g. `feature/brawl-run` → https://feature-brawl-run.the-glint.pages.dev). Public, but hidden from search engines. Give the user this branch address, not the per-build one.
- A build takes about a minute after a push. To confirm a deploy, check that the address serves the same `assets/index-<hash>.js` as the local `dist/` after `npm run build` (curl it in a loop in the background).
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
- **Releases:** only stable releases get a version and a tag (`v0.1.0`), and `stable` only ever points at a tagged commit. When the user says a version feels good, with a clean working tree: `npm version minor` (or `patch`; it bumps `package.json`, commits and tags), then `git push origin HEAD "v$(node -p 'require("./package.json").version')"` and `git push origin HEAD:stable`. Give `npm version` a message that ends with the commit attribution line: `-m "Release %s` + a blank line + `Co-Authored-By: ..."` (one quoted, multi-line string). Before it, update `open-questions.md` → Where things stand to name the release. Releases so far: v0.1.0 (the brawl prototype, round two), v0.2.0 (the brawl as the main game, a one-act run, results on request).
- Previews have no version: the branch and commit are enough.
- Save data stores its own **save-format version**, so old saves can be detected and migrated.

## Testing

- Unit tests for game logic (`node:test`, next to the code).
- Simulations in Node to catch crashes and get rough balance numbers. Judge balance by HP lost per fight as well as win rate, since HP carries over between rooms. `.claude/skills/run-sim/brawl.ts` (the `run-sim` skill) plays single fights or whole runs with bots: a careless one, careful ones that look ahead, and a casual mix.
- **Browser checks** (headless Chromium via Playwright, below): start `npm run dev -- --port 5199 --strictPort` in the background, run a Python script with `uv run --no-project --with playwright==1.65.3 python <script>`, then stop the server with `fuser -k 5199/tcp`. Keep scripts in the session scratchpad, not the repo. Read the screenshots to judge layout.
  - Mouse: `page.mouse.move` hovers; enemy and tile positions aren't in the DOM, so either rig the save so things stand where you know, or sweep a coarse grid (30 px) and watch `#card` / `#info` change (slow: a minute or so).
  - Touch: `new_context(has_touch=True)`, then a hold is `Input.dispatchTouchEvent` through a CDP session (`touchStart`, wait 600 ms, `touchEnd`); `locator.tap()` is a short tap. Buttons with `aria-disabled` need `force=True` to be clicked.
  - Check desktop 1280×800 first (the main target), then a tablet (1180×820 and 820×1180) if touch is involved.
- Deliberate shortcuts are marked in code with `ponytail:` comments naming the limit and the upgrade path (`grep -rn "ponytail:" src`).

## Skills

Claude Code setup, in this project's `.claude/` only. Ours are committed; third-party ones are in `.gitignore` and reinstalled with the commands below.

| Name | For | Effort | From |
|---|---|---|---|
| `record-decision` | Recording a design decision in the docs | medium | ours |
| `add-content` | Adding an enemy, attack or power, status, obstacle or fight as data | medium | ours |
| `run-sim` | Bots playing single fights or whole runs: balance and crash checks | low | ours |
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

- One feature branch per step (`feature/<name>`), branched from `main`. Commit only when the user asks; on "merge", fast-forward `main` to the branch (both `main` and the branch must already contain `origin/main`), then ask before pushing `main`.
- The usual loop: build a step, check it (tests, typecheck, build, a browser check), then the user asks to commit and push the branch so they can play its preview (Hosting above). They play, send notes, and the next round starts. `main` and `stable` are touched only when the user says so; `stable` only through a release (Versioning above).
- Every commit that changes a rule or the state of the game updates the docs in the same commit (`CLAUDE.md` → Keeping docs current), including `open-questions.md` → Where things stand.
- Ask the user about design rules before building them (offer a recommended default); record answers in the docs as part of the same change.
- After a change, tell the user what changed for the player, what to try and what to watch for, plus any call you made on your own that they may want to change.
