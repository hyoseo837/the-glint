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
  - `src/logic/` game rules, no PixiJS or DOM.
    - `hex.ts` axial hex math (directions, rotation, lines, boards) · `battle.ts` battle state, actions, hits, obstacles, the tick clock · `keywords.ts` interrupt rules · `statuses.ts` status rules · `ai.ts` enemy decisions · `path.ts` walking distances (BFS) · `turn.ts` one full turn (player, then enemies, then enemies decide) and previews · `triggers.ts` Momentum and power triggers · `run.ts` run map generation and run state (rooms, HP, powers, win/lose; one seed for everything random) · `random.ts` seeded RNG · `stats.ts` stats, modifiers, damage and percent formulas · `growth.ts` XP curve, level-up offers, potion timers · `tree.ts` the meta tree's rules: nodes, picking, refunds, the hero a character's picks make, run payouts, tree checks.
  - `src/content/` content data: `brawl.ts` (hero, attacks, builds: what nodes do in a fight, enemies, fights), `depths.ts` (`DEPTHS`, one entry per depth: the rule it adds as a patch on the act; `depthAct(n)` stacks depths 1..n onto `ACT_1`), `tree.ts` (the tree's nodes, the ring of directions, trunk), `keywords.ts` (node keyword terms and their one-line definitions), `treeLayout.ts` (where nodes are drawn; the rules never read it), `treeStress.ts` (a made-up thousand-node tree for the scale test), `obstacles.ts`, `acts.ts` (map size, room mix, rewards, fight pools), `growth.ts` (XP curve, augments, potions).
  - `src/render/` PixiJS drawing: `board.ts` (hex geometry, tiles, rocks), `brawlView.ts` (the fight: units, intents, tappable tiles), `brawlMotion.ts` (lunges and other effects), `postures.ts` (the goblin's poses), `tween.ts` (smooth movement that survives redraws), `popups.ts` (combat text), `mapView.ts` (run map), `treeView.ts` (the tree screen: sprites sharing a few textures, pan and zoom, nearest-node hit test), `hover.ts` (hover, or hold on touch).
  - `src/ui/` DOM screens and helpers: `menu.ts` (lobby, level-up, shop), `cards.ts` (info cards, tree node cards), `coach.ts` (first-fight prompts), `playback.ts` (turn timing).
  - `tests/` the tests, mirroring `src/` (e.g. `tests/logic/battle.test.ts`); see Testing.
  - `index.html` + `src/style.css`: the page. `src/main.ts` wires logic, views and input; switches between lobby, tree, map, rooms and fights; saves; holds the playback loop.
- **Game logic is plain TypeScript** with no PixiJS or DOM imports. It must run and be tested in Node.
- Rendering (PixiJS) only reads game state and sends player input; it never owns rules.
- **Turns yield events:** `teamSteps` resolves a team's part of a turn one unit at a time and yields its `TickEvent`s (move, hit, summon, strike, heal, shove) after each, with state updated up to that point. The view plays them in order; animations hook in there. `resolveTurn` runs it all at once (tests, simulations).
- **Randomness is seeded** (`random.ts`), never `Math.random`, so maps and rewards can be reproduced from a seed (tests, saves).
- **Data-driven:** skills, units, nodes, rooms and encounters are plain data. Add content as data, not as special-case code.

## Persistence

- **Save anywhere:** the run and the current fight are saved in browser storage under one key, after every room and at the start of every turn, so quitting mid-fight resumes in the middle of it. The run's map and offers come from its seed. A save with another format version is dropped (a new run).
- **Browser storage keys** (all in `src/main.ts`):
  - `glint`: the save, `{ v, run, fight }`. `v` is `SAVE_VERSION` (12): bump it whenever the shape of `Run` or of the saved fight changes. A version 5 run (from the power picker) is kept and gets the trunk's basics, which everyone had then; version 5 and 6 runs get empty augments; version 5 to 7 runs get today's augment pool and rewards, and their unpicked level-ups become augment picks (D-128); version 5 to 8 runs get no equipment; version 5 to 9 runs get today's items, augments and XP curve, and nothing left at home for an extra slot (D-138); augments already picked stay; version 5 to 10 runs get depth 1; version 11 mid-fight saves get the new Brace (Block). The run's `act` holds its depth's rules (e.g. `shopItems`, read as 2 when missing; `foes`, the enemy rules with their card lines, none when missing), so a run keeps its rules even if `DEPTHS` changes. `run` is the `Run` from `src/logic/run.ts` (its `act` and `growth` content is saved with it); `fight` is `{ name, builds, lessons, battle }` or null. A fight saved with a result (the page closed during the last blow) is finished on load.
  - `glint-brawl-seen`: the first fight was offered (no intro after that).
  - `glint-characters`: the characters, `{ v, current, list }`. `v` is `CHARACTERS_VERSION` (5; versions 1 to 4 get `cleared 0`, `depth 1`; a version 1 character, from the old trunk, gets every point back and an empty tree; version 1 and 2 characters get the default loadout: first weapon as the attack, then skills in the order bought, up to 4; versions 1 to 3 start with no mastery progress); each character is `{ id, points, picked, fresh, attack, loadout, mastery }` (`Character` in `src/logic/tree.ts`; `fresh` = picks since the last run, which can still be taken back; `attack` = the free attack's build id, null for Punch; `loadout` = the brought skills' build ids by slot, null for an empty slot; `mastery` = progress toward each major node's mastery by build id, mastered at its goal; `cleared` = the deepest depth won, 0 for none; `depth` = the depth last picked). Apart from the run save, so a new run or a dropped save never touches the tree.
  - `glint-powers` (the old power picker) is no longer read.
  - `glint-numbers`: the learning aid is on (`'1'`).
  - `glint-tree-hint`: a tree node was tapped once, so the tree screen's hint no longer shows.
- For browser checks, a test can rewrite `glint-characters` to give points or picks, and `glint` to jump anywhere: drop every enemy from the saved battle to win it, empty the hero to lose, set `run.path` to stand before the boss, or set `run.state` to `'shop'` with gold.
- Browser storage can be wiped, which is fatal for a long-term meta tree. Cloud save will be needed eventually.
- **Test tools:** with `?dev` in the address (e.g. a preview's `/?dev`), a new character starts with 20 points and the lobby has Test tools: reset the character with 20 points, +20 points for the current character (keeping its tree), and the thousand-node tree (its picks are never saved).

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
- **Releases:** only stable releases get a version and a tag (`v0.1.0`), and `stable` only ever points at a tagged commit. **`main` always matches the latest stable release** (D-139): it moves only with a release. When the user says a version feels good, with a clean working tree: `npm version minor` (or `patch`; it bumps `package.json`, commits and tags), then `git push origin HEAD "v$(node -p 'require("./package.json").version')"` and `git push origin HEAD:stable`. Give `npm version` a message that ends with the commit attribution line: `-m "Release %s` + a blank line + `Co-Authored-By: ..."` (one quoted, multi-line string). Before it, update `open-questions.md` → Where things stand to name the release. Then fast-forward `main` to the same commit: `git push origin HEAD:main` (D-139). Releases so far: v0.1.0 (the brawl prototype, round two), v0.2.0 (the brawl as the main game, a one-act run, results on request), v0.3.0 (the meta tree, the loadout, equipment, mastery, augments as the run's engine).
- Previews have no version: the branch and commit are enough.
- Save data stores its own **save-format version**, so old saves can be detected and migrated.

## Testing

- Unit tests for game logic (`node:test`) live in a top-level `tests/` folder that mirrors `src/`: the tests for `src/logic/battle.ts` are in `tests/logic/battle.test.ts`. `npm test` (`node --test`) finds every `*.test.ts`; `tsconfig.json` includes `tests`, so `npm run typecheck` checks them too. The game build never imports them.
- Tree checks: `treeProblems` in `src/logic/tree.ts` finds a broken tree (one root, real parents, no links between directions, everything reachable with no loop of parents, known builds, every node placed); tests run it on the real tree and on the thousand-node one.
- Simulations in Node to catch crashes and get rough balance numbers. Judge balance by HP lost per fight as well as win rate, since HP carries over between rooms. `.claude/skills/run-sim/brawl.ts` (the `run-sim` skill) plays single fights or whole runs with bots: a careless one, careful ones that look ahead, and a casual mix.
  - **Keep them short for placeholder tuning:** a few minutes at most, smaller samples (10–20 runs, one or two trees), rough numbers. Long runs (60+ runs, every tree, `campaign`) only for real balance work. The user's rule.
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
| `coder` (subagent) | Building one backlog item in manager mode: code and tests only | high | ours |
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

- One feature branch per step (`feature/<name>`), branched from `main`. **On feature branches, commit and push after each finished step without asking** (the user's standing rule, 2026-12-09). `main` matches the latest stable release (D-139): it's fast-forwarded with each release, not merged into between releases.
- The usual loop: build a step, check it (tests, typecheck, build, a browser check), then commit and push the branch so the user can play its preview (Hosting above). They play, send notes, and the next round starts. `main` and `stable` move only through a release the user asks for (Versioning above).
- Every commit that changes a rule or the state of the game updates the docs in the same commit (`CLAUDE.md` → Keeping docs current), including `open-questions.md` → Where things stand.
- Ask the user about design rules before building them (offer a recommended default); record answers in the docs as part of the same change.
- After a change, tell the user what changed for the player, what to try and what to watch for, plus any call you made on your own that they may want to change.

### The systems phase (D-167)

- A feature is checked only for whether it works: no bugs, nothing missing, behaves as described. Feel and balance are judged later, once enemies and directions are really designed: no effort on tuning, and bot runs only as crash and sanity checks.
- "What to try" lists are functional checks (e.g. "Block appears, absorbs damage, and expires when it should"), not feel questions.

### Milestones (from the next session, D-165; replaces step-by-step reporting)

Waterfall-style, one milestone at a time:
1. **The user settles the milestone's content.**
2. **Claude plans it** (the `planner` for anything big) and **the user approves once.**
3. **Claude builds it through without step reports**, still in manager mode (one `coder` at a time, bundled tasks, commit and push each finished step on the feature branch). Claude decides placeholder and technical details itself and stops only for questions that change the game's direction; other questions are collected for the end.
4. **One report at the end** with the preview link: what changed for the player, what to try, the calls Claude made, the collected questions.
5. **The user playtests and sends feedback as one batch**, which starts the next round.
- New ideas that come up during a build go to the next milestone, unless the user marks them "urgent".

### Manager mode (active since 2026-12-10, D-140, D-141)

- Claude acts as the manager and **doesn't write code itself**.
- Claude keeps the backlog in `open-questions.md` → Next topics, and hands **one item at a time** to **a single coding subagent** running in the background (never two at once).
- The coding subagent is always **`coder`** (`.claude/agents/coder.md`, D-142). It changes only code, tests and content data; never the docs, never git. It runs `npm test`, `npm run typecheck`, `npm run build` (and a browser check for visual changes) before reporting, returns design questions with a recommended default instead of deciding them, and ends with a short report: what changed for the player, files touched, decisions to record, anything left undone. No new libraries: Claude asks the user.
- Claude owns the docs and `decisions.md`.
- When the subagent finishes, Claude checks it (tests, typecheck, build, a browser check), commits and pushes the feature branch, reports to the user in the usual way (what changed for the player, what to try, what to watch for), and starts the next item unless it needs the user's answer.
- Claude stays available for the user's messages the whole time.
- Anything big still goes through the `planner` subagent and the user's approval before it's handed out.
- **Keeping usage down** (D-162): the `coder` runs on Sonnet (the manager and the `planner` stay on the main model). Bundle related small items into one coder task. Don't re-run checks the coder reported as passing; browser checks and bot runs only when visuals or balance changed, and keep bot runs short. Reports to the user stay short: what changed for the player, what to try, decisions made; no process details.
- **Plans waiting to be built** live in `docs/plans/` (one file per feature, deleted once built), so a new session can pick them up.
- **Placeholder details are Claude's call** (D-161): enemies, enemy upgrades and depth rules stay placeholders until the real themes and enemies are designed; Claude (or the coder) picks the recommended option and lists it in the report. Only questions that change the game's direction or how it feels to play go to the user.
