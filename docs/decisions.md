# Decision log

Lightweight decision records: what was decided, why, and what was rejected. They stop anyone (human or agent) from silently undoing a deliberate choice, and they also record when the user changed their mind.

**How to use**
- Add a new entry at the bottom for each meaningful decision or change of direction. Use the next number.
- Never delete or rewrite an old entry. When a decision changes, add a new entry and mark the old one `Superseded by D-0xx`.
- Keep entries short. Skip minor, easily reversible details.
- Statuses: `Active`, `Superseded by D-0xx`, `Dropped`.

---

### D-001 · 2026-11-15 · Core hypothesis: multi-turn actions for both sides
Status: Active (demoted from core hypothesis per D-078; intent read only from postures superseded by D-080)
- **Decision:** every action is windup → active → recovery on a shared clock. Enemy intent is read from postures, not UI. Feints exist but must stay readable.
- **Why:** turns "read and react" into a mind game about *when* to commit.

### D-002 · 2026-11-15 · Hex-grid arena
Status: Active
- **Decision:** combat on a small hex grid.
- **Why:** uniform distances make ring areas ("be 2+ tiles away") fair.
- **Rejected:** a 1D line (too few dodge options); a square grid (awkward diagonals).

### D-003 · 2026-11-15 · Meta progression via predefined "engines"
Status: Superseded by D-004
- **Decision:** the meta tree unlocks playstyle "engines" (mobility, traps, counter, charge, summon).

### D-004 · 2026-11-15 · One large free-roaming tree; emergent playstyles
Status: Active
- **Decision:** no class lock. ~6 broad directions, mixed as main + sub (like dual Pokémon types). Minor nodes = stats, major nodes = rules.
- **Why:** identity should come from where the player invests; mixing multiplies variety without adding classes.

### D-005 · 2026-11-15 · Augments amplify builds rather than change them
Status: Superseded by D-063
- **Decision:** augments twist or strengthen the tree's build; only rare ones change playstyle. Think Slay the Spire relics, but more impactful.
- **Why:** augments are random; playstyle identity belongs to the tree.

### D-006 · 2026-11-15 · Account identity
Status: Active (usage-based evolution made concrete by D-123)
- **Decision:** usage-based node evolution, plus random account-specific cosmetic palettes. Gameplay-meaning colors are never randomized.
- **Why:** tree choices can be copied; play history and cosmetics can't. Cosmetic randomness has no balance cost.
- **Rejected:** random *performance* traits per account (unfair bad rolls).

### D-007 · 2026-11-15 · Game language: English
Status: Active
- **Decision:** all in-game text, logs, docs and code comments in English.

### D-008 · 2026-11-15 · v0.1 web prototype dropped
Status: Active
- **Decision:** the single-file v0.1 combat prototype won't be used; no code is kept.
- **Lesson kept:** postures need visual readability; text labels are too hard to read.

### D-009 · 2026-11-15 · Run map: Slay the Spire-style room map, fully visible
Status: Active
- **Decision:** branching map of rooms, no fog or hidden rooms.
- **Why:** route planning as strategy, predictable run length, low dev cost.
- **Rejected:** free exploration (Dungreed-style), because movement becomes filler in a turn-based game and it costs more to build. Also rejected: fog/hidden rooms (not needed).

### D-010 · 2026-11-15 · Terminology: rooms vs nodes
Status: Active
- **Decision:** map stops are "rooms"; meta tree points are "nodes". See `glossary.md`.

### D-011 · 2026-11-15 · In-run levels; augments only from level-ups
Status: Active (augments superseded by D-063; whether levels stay is open)
- **Decision:** start each run at level 0. Level-ups raise growth stats; pick an augment every 3 levels. No augment room.
- **Why:** augment timing isn't left to map luck; many tunable stats give meta nodes knobs.

### D-012 · 2026-11-15 · Shop: stat-only equipment + instant potions
Status: Active (potion duration counts fights only, per D-061)
- **Decision:** equipment affects stats only. Potions are drunk on purchase and buff the next few rooms; no permanent upgrades from potions.
- **Why:** keeps equipment a light layer; mechanics belong to the tree.

### D-013 · 2026-11-15 · Skill upgrades: numbers only
Status: Active
- **Decision:** the upgrade room only raises numbers. Level-gated new effects live in meta tree nodes.
- **Rejected:** fixed new effects per skill level (too much content; overlaps tree and augments).

### D-014 · 2026-11-15 · Run length: 3 acts × ~1 hour
Status: Superseded by D-015

### D-015 · 2026-11-15 · Run length: 3 acts × ~30 minutes
Status: Active
- **Decision:** ~1.5 hours per full run; short fights (2–4 min) are a design constraint. Mid-run save required.
- **Why:** the game should feel light.

### D-016 · 2026-11-15 · Meta points: generous
Status: Superseded by D-017

### D-017 · 2026-11-15 · Meta points: stingy
Status: Active (which runs pay, and how much per room, superseded by D-090)
- **Decision:** points per room cleared; lean stingy. Placeholder numbers: 1 point per room, minor node 2, major node 5.
- **Why:** time invested in your own tree builds attachment.

### D-018 · 2026-11-15 · Co-op postponed
Status: Active (building it is still postponed; "don't design around it" superseded by D-078)
- **Decision:** low priority; don't design around it yet. Scaling idea: double enemies or HP. Combos via debuff nodes.

### D-019 · 2026-11-15 · Placeholder world: fantasy dungeon, goblins; pixel art idea
Status: Active (bosses superseded by D-065, art by D-066)
- **Decision:** temporary setting and enemies, expected to change. Pixel art is the leading art idea.

### D-020 · 2026-11-15 · Tech: web, TypeScript + PixiJS
Status: Active
- **Decision:** browser game, no install. TypeScript + PixiJS for now.
- **Why:** instant loading on desktop and mobile; strong agent support; full control over UI-heavy screens.
- **Rejected for now:** Godot. Its web export is heavy and GDScript-only, and its editor makes text-based agent work harder. Revisit if the project gets serious (Steam/app).

### D-021 · 2026-11-15 · Documentation restructured
Status: Active
- **Decision:** `CLAUDE.md` became a short index plus rules. The design was split by topic into `docs/design/`. Added a glossary, an open-questions list, a tech doc, and this decision log (which replaces `PLAN.md` and `CHANGELOG.md`).
- **Why:** shorter files, so only relevant docs need to be read; decisions keep their "why".

### D-022 · 2026-11-15 · Project name: Tellers (working title)
Status: Superseded by D-023
- **Decision:** the project and game are called "Tellers" for now.
- **Why:** a "tell" is the giveaway you read in an opponent, which is the core of the game. It also echoes "fortune tellers" (predicting what comes next).
- **Note:** possible confusion with bank tellers (e.g. the game *Teller's Duty*). Can be renamed later.

### D-023 · 2026-11-15 · Project name: The Glint: A Turn-Based Roguelike (working title)
Status: Active
- **Decision:** the title is "The Glint", with the subtitle "A Turn-Based Roguelike".
- **Why:** the glint is the flash of a blade right before it strikes, the exact moment players learn to read. It matches the "read postures visually" pillar and could become the in-game signature effect. The subtitle states the genre.
- **Rejected:** Tellers, because of the bank-teller association and because it is less visual.
- **Note:** several unrelated small games are named "Glint"; no "The Glint" was found.

### D-024 · 2026-11-15 · Tooling: npm, Vite, tsc, node:test
Status: Active
- **Decision:** npm with three dependencies: `pixi.js`, plus `typescript` and `vite` as dev dependencies. Tests use Node's built-in `node:test`.
- **Why:** smallest working setup. Node 24 runs TypeScript directly, so game logic tests need no test library.
- **Rejected for now:** Vitest. Add it if watch mode or nicer output becomes worth a dependency.

### D-025 · 2026-11-15 · Dev environment: WSL + nvm
Status: Active
- **Decision:** develop in WSL (Linux) with Claude Code. Node is managed with nvm and pinned in `.nvmrc`. The project lives on the WSL filesystem, not `/mnt/c`. The dev server runs in WSL and is opened from the Windows browser via `localhost`.
- **Why:** Linux tooling with no path or shell mismatch; the WSL filesystem keeps installs and file watching fast and reliable.
- **Rejected:** keeping the project under `/mnt/c`, which makes installs and file watching slow and unreliable.

### D-026 · 2026-11-15 · Versioning: SemVer 2.0.0, adapted for a game
Status: Active
- **Decision:** MAJOR = save-breaking change (needs a migration), MINOR = new features or content, PATCH = bug fixes and balance tweaks. Stay on 0.x.y during development, bumping MINOR for save-breaking changes; 1.0.0 is the first public release. `package.json` holds the version. Save data carries a save-format version.
- **Why:** players' saves (runs and the long-term meta tree) are what a version bump can break, so MAJOR tracks save compatibility. A save-format version lets old saves be detected and migrated.

### D-027 · 2026-11-15 · Battle clock and hex arena model
Status: Active (arena shape superseded by D-028)
- **Decision:** hexagon-shaped arena in axial coordinates. Each unit runs at most one action, tracked as ticks elapsed. Phases are derived from elapsed ticks; zero-length windup/recovery is skipped, active is at least 1 tick. One `tick` advances every unit; idle units wait.
- **Why:** smallest model that matches windup → active → recovery on a shared clock. Phase derived from one counter means no phase state to get out of sync. Running actions keep their own copy of the timing, so augments and upgrades can change it per use.
- **Also:** added `@types/node` (dev) so tests type-check.

### D-028 · 2026-11-15 · Arena 4×4×6 board; quarter-view camera at ~60°
Status: Superseded by D-029
- **Decision:** the arena is a hexagon-shaped board with sides of 4, 4 and 6 tiles (51 tiles), stretched diagonally. A battle stores its tile list, so arena shape is data. The battle view uses a quarter-view camera pitched about 60° instead of straight top-down.
- **Why:** the user wanted a more three-dimensional view and a longer, diagonal board.
- **Replaces:** the regular hexagon of radius 3 from D-027.

### D-029 · 2026-11-15 · Camera at 45°; board stretched bottom-left to top-right
Status: Active (board size superseded by D-048)
- **Decision:** quarter-view camera pitched 45°. The 4×4×6 board's long sides now run bottom-left to top-right. Board shape stays data (a battle stores its tiles).
- **Why:** the user compared 30°, 45°, 50° and 60° and chose 45°, and preferred the other diagonal.
- **Replaces:** the ~60° camera and top-left to bottom-right stretch from D-028.

### D-030 · 2026-11-15 · Starting positions: player bottom-left, enemies top-right
Status: Active
- **Decision:** fights open with the player at the bottom-left end of the long diagonal and enemies at the top-right.
- **Why:** the user wants the feel of a Pokémon battle: you in the near corner facing the enemy across the board. The 45° camera and the bottom-left to top-right stretch support it.

### D-031 · 2026-11-15 · Movement is a one-tile step action
Status: Active ("movement speed becomes a time stat" superseded by D-056)
- **Decision:** moving is an action on the shared clock: one step to an adjacent free tile, applied when the active phase starts; blocked steps leave the unit in place. The clock waits while the player is idle (step or wait); committed ticks advance automatically. Placeholder step timing is 0/1/0.
- **Why:** keeps movement inside the windup → active → recovery model, so movement speed becomes a time stat like the others, and step timing can be read and punished.
- **Note:** same-tick conflicts use unit order for now; see open questions.

### D-032 · 2026-11-15 · Keyboard: hexagon of keys around K
Status: Superseded by D-033
- **Decision:** I O J L M , step in the six hex directions (matching their positions around K); K or Space waits. Physical key codes, so it works with any keyboard layout or IME.
- **Why:** the keys around K already form a hexagon, so each key maps to a direction with nothing to learn.

### D-033 · 2026-11-15 · Keyboard: arrow keys with Up/Down as diagonal modifiers
Status: Active
- **Decision:** ←/→ step left/right. Holding ↑ or ↓ turns ←/→ into the matching diagonal. ↑/↓ alone do nothing. Space waits.
- **Why:** the user found the I O J L M , hexagon uncomfortable. Only ←/→ trigger a step, so pressing ↑ while holding ← can't cause a second step.
- **Replaces:** the I O J L M , layout from D-032.

### D-034 · 2026-11-15 · Resolution order: player first, then enemies by speed
Status: Active
- **Decision:** within a tick, units resolve one at a time. The player always goes first; enemies follow in speed order (higher first). Same-tick conflicts are settled by this order.
- **Why:** the user wants one side to go first rather than simultaneous hits; player-first rewards reading and acting in time.
- **Replaces:** the placeholder "unit order" rule from D-031.

### D-035 · 2026-11-15 · Interrupts decided by keywords on both sides
Status: Active
- **Decision:** a hit during windup interrupts by default. **Unflinching** on the wound-up action resists it; **chip** on the hit never interrupts; **breaker** on the hit interrupts even unflinching. More keywords planned (knockback, weaken, vulnerable, bleed, stun), so actions carry a list of keywords. Details in `design/keywords.md`.
- **Why:** both the caster's commitment and the attacker's tool should matter, which makes interrupt resistance a choice per action.

### D-036 · 2026-11-15 · Facing: direction of the last action; front = 180°
Status: Active
- **Decision:** units face the direction of their last action. Front is that direction plus one on each side (3 of 6). Skills may depend on facing; target tiles are relative to facing.
- **Why:** gives positioning and turning meaning (front arcs, back attacks) on a hex grid.

### D-037 · 2026-11-15 · Hits: tile-locked, land once, resolve at tick end
Status: Active (tile-lock under knockback superseded by D-074)
- **Decision:** units have HP and are removed at 0. Hit patterns are tiles relative to facing, fixed when the action starts (tile-locked). Effects happen on the first active tick, resolved one unit at a time when the tick ends (player first, then speed). Hits only hurt the opposing team. Only windups can be interrupted; an interrupted action is cancelled and the unit is idle next tick. Chip and breaker together are invalid.
- **Why:** smallest model that makes dodging, interrupting and same-tick order work. Resolving at tick end (instead of when an action starts) keeps "player first" true even for actions with no windup.

### D-038 · 2026-11-15 · Basic enemy AI: attack if it lands, else approach
Status: Active
- **Decision:** units carry their skills as content data (`src/content/units.ts`); encounters place them (`src/content/encounters.ts`). An idle enemy uses the first skill that would hit the nearest foe, otherwise steps closer, otherwise waits. Deterministic. Enemies decide before the player each tick.
- **Why:** smallest AI that makes a fight playable; deterministic behavior fits the "read and commit" pillar.

### D-039 · 2026-11-15 · Some rooms have obstacles
Status: Active
- **Decision:** boards can contain obstacles in some rooms. Not built yet; enemy approach must become pathfinding when they land.
- **Why:** the user wants terrain to vary fights between rooms.

### D-040 · 2026-11-15 · Ticks play back one action at a time
Status: Active
- **Decision:** the logic resolves a tick as a sequence of events (one per unit whose effect fires, in resolution order). The view shows each in turn with a pause, and will play sprite animations there later. Automatic ticks slowed to 0.5 s.
- **Why:** the user wants to see who acted, in what order, so same-tick resolution is readable.

### D-041 · 2026-11-15 · Popups outlive ticks; playtest fights with restart
Status: Active (next fight key N superseded by D-051)
- **Decision:** combat text (damage, interrupted, KO, ...) is bold and outlined, and lives in its own layer for 1 s (hold, then fade) regardless of ticks. Three encounters (lone goblin, goblin + archer, brute) with restart (R) and next fight (N).
- **Why:** the user found popups hard to read and too short-lived; quick restarts and varied fights make playtesting the combat easy.

### D-042 · 2026-11-15 · Status system with rule hooks; knockback as a hit parameter
Status: Active (vulnerable's effect superseded by D-054)
- **Decision:** statuses (bleed, weak, vulnerable, stun, rooted) are lasting conditions with duration and potency, applied by hits as data. Each is a rule built from optional hooks (tick damage, damage dealt, damage taken, prevents actions, prevents moving), so new ones such as frozen are one entry. Knockback is a one-off hit parameter. Stun cancels any action, even unflinching.
- **Why:** the user wants many conditions that act on units over time and must stay easy to extend.

### D-043 · 2026-11-15 · Mid-run save between rooms, not mid-battle
Status: Superseded by D-078 (save anywhere built in D-092)
- **Decision:** the run is saved between rooms. Battles aren't saved; returning mid-fight restarts that fight from its start.
- **Why:** the user doesn't need mid-battle saves, and saving at room boundaries is much simpler (battle state never has to be stored or migrated).

### D-044 · 2026-11-15 · No fog of war
Status: Active
- **Decision:** no sight or fog system. The whole board and all units are always visible.
- **Why:** the idea was scouting first, then fighting, with meta-tree info skills (e.g. "sending bird": reveal a radius-3 circle around a chosen tile) and enemies also needing sight to attack. The user judged it too complicated and likely to make the game boring.
- **Rejected:** fog of war with symmetric sight and scouting skills.

### D-045 · 2026-11-15 · Obstacles: data flags for movement and projectiles; BFS pathfinding
Status: Active
- **Decision:** obstacle kinds are data with `blocksMovement` and `blocksProjectiles` (rock: both, pond: movement only). Hits flagged `projectile` can't reach tiles whose straight line from the attacker crosses a blocker; other hits (melee, lobbed mortar) ignore obstacles. Enemies follow shortest walking paths (BFS) that ignore other units, so they queue in corridors.
- **Why:** the user wants terrain tactics (luring enemies into a narrow pass, hiding behind rocks), with some attacks like mortars ignoring cover and some obstacles like ponds blocking only movement.

### D-046 · 2026-11-15 · Docs: battle UI split out; resume notes
Status: Active
- **Decision:** controls, playback, on-screen feedback and playtest fights moved from `combat.md` to `design/battle-ui.md`. `tech.md` gained a code map, commands, testing notes and the workflow. `open-questions.md` Next topics now records where things stand and a suggested order. The Godot note now says a switch means rewriting code (only design, data and tests carry over).
- **Why:** keep `combat.md` about rules, and let a new session pick up without re-reading the conversation.

### D-047 · 2026-11-15 · Public repo under the MIT license
Status: Active
- **Decision:** the project is public on GitHub (`hyoseo837/the-glint`) under the MIT license, with a README. Commits from here on use the GitHub no-reply email; the first 8 commits keep the original email (already pushed, and rewriting `main` would need a force-push).
- **Why:** the user wants it public; MIT lets others reuse the code. Art and music, when they exist, may get a separate license.

### D-048 · 2026-11-16 · Bigger arena: 6×4×6 board (69 tiles)
Status: Active
- **Decision:** the arena grows to sides of 6 (top/bottom rows), 4 (bottom-left and top-right ends) and 6 (long diagonal sides): 69 tiles, still stretched bottom-left to top-right. Enemies start two tiles further right (8 steps from the player instead of 6); the Narrow pass wall is extended to span the wider board and the Cover and mortar obstacles moved one tile right to stay mid-board.
- **Why:** the user wanted a bigger room. Their "6×6×4" read in the board's side order would have flipped the stretch to top-left → bottom-right, so the order that keeps the current lean was chosen with them.
- **Replaces:** the 4×4×6 board from D-028/D-029.

### D-049 · 2026-11-16 · Shorter playback pause for steps
Status: Active
- **Decision:** during tick playback a step is shown for 0.25 s instead of the 0.45 s other actions get (`MOVE_EVENT_MS` in `src/main.ts`). Game timing (ticks per step) is unchanged.
- **Why:** the user found movement playback slow, especially on the bigger board; a step needs less reading time than a hit.

### D-050 · 2026-11-16 · Postures and the glint wait for the art
Status: Superseded by D-070
- **Decision:** the posture/glint work (Next topics #1 until now) is deferred until the theme, art style and sprites exist. Run structure comes first.
- **Why:** the user sees it as an art-side problem; designing windup visuals with placeholder circles would have to be redone once sprites exist.

### D-051 · 2026-11-16 · Run map, first slice
Status: Active
- **Decision:** one act of 9 floors + a boss, generated Slay the Spire-style (4 non-crossing routes on a 5-wide grid, merging where they meet, at least two starting rooms). Only working room types for now: fight, elite, heal, boss; shop, upgrade and event come when they're built. Floors 1–2 are fights, the floor before the boss is a heal, the rest weighted 6 : 2 : 2. HP carries over between fights; a heal room restores 30% of max HP. Encounters are tagged fight/elite/boss; a placeholder boss (Warband) was added. Randomness is seeded. R restarts a fight from the HP it was entered with; the N (next fight) key is gone. Numbers are in `src/content/acts.ts`.
- **Why:** the user chose one act, HP carry-over and working rooms only. Carry-over makes route choice (elite vs heal) matter. Heal before the boss, fights first and seeded randomness are Claude's defaults: they follow Slay the Spire and keep maps reproducible for tests and the coming mid-run save.

### D-052 · 2026-11-16 · Stat list and effect system
Status: Active (augment parts superseded by D-063)
- **Decision:** stats are Max HP (~100 baseline), Power (the one damage stat; also scales healing and summons), Defense (damage × 100 / (100 + Defense)), Haste, Cooldown Reduction, Lifesteal, Tenacity (shortens debuffs; unrelated to interrupts), Crit Damage and Healing Bonus. Start with few stats; a number used by two or more sources becomes a stat. Augments, nodes, equipment and potions all change things through three shared layers: stats, modifiers, triggered effects (event → condition → effect). An augment is modifiers plus triggered effects; common ones mostly modifiers, rare and legendary ones triggers. All of it lives in `design/stats.md`.
- **Why:** the user consolidated the stat design before building levels, gold and potions, which all need something to raise. One shared modifier path keeps every source as data.
- **Replaces:** all earlier partial notes on stats, including "time-related stats (windup speed, recovery, interrupt resistance, movement) are the signature knobs" in `combat.md` and the "small HP/damage numbers" pacing lever.

### D-053 · 2026-11-16 · Haste: stepwise windup reduction
Status: Active (the 1-tick minimum, dropped by D-058, restored by D-069)
- **Decision:** effective windup = ceil(base × (100 − Haste) / 100), minimum 1, in integer math. Never reaches 0 (a 0-base windup such as a step stays 0). Doesn't affect recovery. Tooltips show base and effective windup.
- **Why:** breakpoints are a feature: players calculate them per skill and tree builds can aim for them (3 ticks need 34%, 4 need 25%, 5 need 20%). Reaching 0 would turn an action into a Swift action.

### D-054 · 2026-11-16 · One damage type; crits only from conditions
Status: Active (resistances confirmed as enemy specs by D-058)
- **Decision:** no physical/magic split. Attacks carry tags (melee, ranged, spell, fire, ...) used only for synergies and enemy mechanics. No crit chance or other random-chance stats: crits come from hitting a vulnerable target, back attacks, hitting a target mid-windup, or skills that say they crit. Vulnerable now means "hits against this target are crits" (the built placeholder still adds flat damage). Enemy resistances are proposed (not final) as rare, visible, conditional enemy mechanics rather than a stat system.
- **Why:** keeps combat readable and free of coin flips, in line with the deterministic AI. Answers the open question of what back attacks do.

### D-055 · 2026-11-16 · Cooldowns
Status: Active (augment parts superseded by D-063)
- **Decision:** every skill has a cooldown, default 0; only strong skills get a real one. It starts when the action fires; cancelled or interrupted actions don't trigger it. Other timing changes come from upgrade rooms (per-skill windup/recovery) and augments.
- **Why:** gives strong skills a cost without adding resources, and an interrupt doesn't also punish the victim with a cooldown.

### D-056 · 2026-11-16 · No Move stat; Swift actions
Status: Active (swift limited by charges, name final, per D-058)
- **Decision:** basic movement is always 1 tile per move action; there is no Move stat. Mobility comes from Swift steps and dash/leap skills with charges and cooldowns. Swift actions (name tentative) have no windup or recovery, resolve without advancing time, and let the player act again in the same tick; at most one per tick, limited by cooldown or charges, players only, mainly utility.
- **Why:** keeps the step readable and fixed while still letting builds buy mobility. Enemies never use Swift actions, so enemy timing always stays readable.
- **Replaces:** movement as a time stat (D-031's note) and the open question about multi-tile moves and movement stats.

### D-057 · 2026-11-16 · Stats before growth; augments postponed
Status: Active (augments superseded by D-063)
- **Decision:** the stat system comes before XP, levels, gold and potions. Augments are postponed until there's a draft for them.
- **Why:** level-ups and potions need stats to raise; the user has no augment draft yet.

### D-058 · 2026-11-16 · Stat details: percentages, caps, crit 120%, swift
Status: Active (Haste reaching 0 windup superseded by D-069)
- **Decision:** every stat except Max HP, Power and Defense is a percentage. Haste, Cooldown Reduction and Tenacity cap at 100% and are deliberately hard to get; Lifesteal and Healing Bonus have no cap. A crit deals Crit Damage % of the hit (base 120%). Haste has no 1-tick minimum: windup can reach 0, but the action still spends its active tick, so it can't be reused in the same tick (it isn't swift). Speed stays a fixed unit property with no stat. Cooldowns start when the action fires; a keyword (name open) makes a skill's cooldown start even when interrupted. Swift actions use charges, and the keyword is **swift**. Weak is a debuff on damage dealt, not a stat. Enemy resistances are adopted as enemy specs, not stats.
- **Why:** the user's answers to the stat questions from D-052–D-056. Everything stays open to change.

### D-059 · 2026-11-16 · Rounding, committed keyword, bleed flat, weak percentage
Status: Active
- **Decision:** cooldowns and debuff durations shortened by Cooldown Reduction and Tenacity round up, like Haste. The keyword that starts a cooldown even when the action is interrupted is **committed**. Bleed is flat damage per tick; weak reduces damage dealt by a percentage. Both are debuffs (statuses), not stats.
- **Why:** the user's answers; rounding up matches Haste, so all time reductions behave the same.

### D-060 · 2026-11-16 · Stat system built: Power %, ×10 rescale, bash cooldown
Status: Active
- **Decision:** skill damage is a % of the user's Power (`powerPercent`); all units start at Power 10, Defense 0, Crit Damage 120%. All HP and damage numbers went ×10 (hero 100 HP), keeping balance; weak became 50%, bleed 10 per tick. Bash gets cooldown 3. Built in this step: every stat, modifiers (`{ stat, add }`, no sources yet), Defense, condition crits, Haste, cooldowns with committed, Cooldown Reduction, Tenacity, Lifesteal, Healing Bonus. Swift, triggered effects and attack tags wait until something uses them.
- **Claude's defaults:** damage rounds to the nearest whole number once at the end of the pipeline (Power % → weak → crit → Defense), minimum 1; a back attack is a hit travelling the way the victim faces (± one direction); one crit per hit; cooldowns count tick ends after the firing tick; Lifesteal and Healing Bonus round down; Healing Bonus doesn't apply to heal rooms; Tenacity shortens every status (all are debuffs today).
- **Why:** the user chose % of Power, the ×10 rescale and the bash cooldown. % of Power scales attacks, heals and summons by one ratio.

### D-061 · 2026-11-16 · In-run growth: XP, level-up picks, gold, shop with potions
Status: Active (augment parts superseded by D-063; bonus pool and potions superseded by D-092)
- **Decision:** winning fights pays XP and gold (fight 10/15, elite 25/35, boss nothing). Levels need 20, 30, 40, ... XP. Each level-up offers 3 random stat bonuses from a pool; the player picks one, and it lasts the run (Max HP bonuses also heal). Shop rooms join the map (weight 2, like heal) and sell potions only: Strength +3 Power, Iron skin +50 Defense, Swiftness +34% Haste, 3 fights each. Only fights count potions down. Augments stay postponed.
- **Claude's defaults:** the bonus pool and sizes (reduction stats in small steps), potion prices (40/40/50), each potion sold once per shop visit, drinking an active potion refreshes it instead of stacking, a lost fight still counts down potions.
- **Why:** the user chose pick-1-of-3 level-ups, the XP/gold numbers, the three potions and fights-only duration. Potions need a shop to spend gold in; selling only potions keeps it small until equipment exists.

### D-062 · 2026-11-16 · Next: lobby and meta tree
Status: Active (augment parts superseded by D-063; the combat prototype comes first per D-078)
- **Decision:** the next work is the lobby (the screen outside a run) and the meta tree system, ahead of augments and the other run rooms.
- **Why:** the user's plan at the end of the 2026-11-16 session: the run loop is playable, so what's missing is progress that lasts between runs.

### D-063 · 2026-12-08 · Augments removed
Status: Active (no augments superseded by D-085)
- **Decision:** no augments. The meta tree is the core of build-crafting. In-run variety comes from the room map route, enemy encounters, which skills to upgrade (combined with level-gated tree nodes), shop equipment and potions, and events.
- **Why:** the game is already complex enough; builds should come from the tree.
- **Replaces:** D-005, the augment half of D-011, and the augment mentions in D-052, D-055, D-057, D-061 and D-062. Whether in-run levels stay is now an open question.

### D-064 · 2026-12-08 · Keep the game turn-based
Status: Active
- **Decision:** the clock waits while the player is idle (current behavior).
- **Why:** reading postures and calculating breakpoints need thinking time; turn-based also fits the hex/tick rules, simulations and future co-op.
- **Rejected:** real-time and an auto-ticking clock.

### D-065 · 2026-12-08 · Bosses are Korean folklore monsters
Status: Active
- **Decision:** bosses come from Korean folklore. The rest of the world is still temporary; dokkaebi as regular enemies and the individual boss concepts are ideas only (`design/world-art.md`).
- **Replaces:** the generic-fantasy setting from D-019, for bosses.

### D-066 · 2026-12-08 · Art approach: postponed, then AI pixel art as working art
Status: Active
- **Decision:** art waits for now. When it starts, AI-generated pixel art (PixelLab) is working art, hand-edited and gradually replaced. One shared palette; style references only from the user's own drawings, never other artists' work; windup postures and the glint are hand-polished first; sprites load by name from an assets folder, so swapping a file needs no code change.
- **Replaces:** "pixel art is the leading idea" in D-019. Fits D-050 (postures and the glint wait for the art).

### D-067 · 2026-12-08 · Working agreement: user directs, Claude decides the technical side
Status: Active (choosing libraries without asking superseded by D-069)
- **Decision:** the user is director and playtester (fun, design direction, priorities); Claude makes technical decisions and logs significant ones here. Questions to the user are about design, feel and priorities, in plain language; larger features start with a short plan. When an installed skill conflicts with the project docs, the docs win, and the user's latest instruction wins over both. Written into `CLAUDE.md`.
- **Why:** the user isn't a technical expert, and general skill advice can contradict deliberate choices here (deterministic AI, turn-based clock, logic/rendering split).

### D-068 · 2026-12-08 · Claude Code skills and planner subagent
Status: Active
- **Decision:** project-level Claude Code setup in `.claude/` (not global): skills `record-decision` (effort medium), `add-content` (medium) and `run-sim` (low), plus a `planner` subagent (high) that can't use the edit tools and drafts a short plan for larger features before any code is written. The random-play simulation now lives in the repo, inside the `run-sim` skill.
- **Why:** effort should follow the kind of task. `run-sim` needs a script to run, and earlier simulations were throwaway.

### D-069 · 2026-12-08 · Conflict answers: Haste floor, committed, swift, resistances, libraries
Status: Active
- **Decision:**
  - **Haste:** a windup never drops below 1 tick (a base windup of 0, like a step, stays 0).
  - **Committed:** stays as built: the cooldown starts when the action fires or is interrupted.
  - **Swift:** the name is final; limited by charges only (confirms D-058).
  - **Enemy resistances:** stay adopted as enemy specs (confirms D-058).
  - **Libraries:** Claude asks the user before adding any.
- **Why:** for Haste, reading windups is the core, and 0-tick actions would blur into Swift actions.
- **Rejected:** starting a committed skill's cooldown when the windup begins.
- **Replaces:** windup reaching 0 at 100% Haste (D-058) and choosing libraries without asking (D-067).

### D-070 · 2026-12-08 · Postures and the glint now, with placeholder shapes
Status: Superseded by D-080
- **Decision:** build enemy reading before the art exists, in four steps starting with the goblin only (`open-questions.md`). Threat tiles and enemy action text go off by default, with a switch to bring them back. The glint shows on the tick the hit lands. The mortar's blast gets a shadow on its middle tile.
- **Why:** simulation showed that with threat tiles on, simply stepping off them wins nearly everything, so the difficulty has to come from reading. The shapes get redrawn with real art; the rules carry over.
- **Replaces:** D-050's deferral, and D-062's order (the lobby and meta tree come after). D-066's hand-polish rule still applies to real art.

### D-071 · 2026-12-08 · "Make it fun" is the goal of every feature
Status: Active
- **Decision:** Claude may adjust numbers, add feedback or propose changes beyond a request when they make the game more fun and fit the pillars; big deviations still go through a short plan. Every change comes with what should feel fun, what to try and what to watch for. Written into `CLAUDE.md`.
- **Why:** working isn't enough, and Claude can't playtest feel, so the user judges it.

### D-072 · 2026-12-08 · Third-party skills (pixijs, webapp-testing) and Playwright for browser checks
Status: Active
- **Decision:** the official `pixijs` skill and Anthropic's `webapp-testing` skill are installed in this project only, git-ignored, with pinned reinstall commands in `tech.md`. Playwright is a dev-only testing tool outside `package.json`, at the latest stable version (1.65.3).
- **Why:** Claude can now check visuals in a browser before handing them to the user.
- **Rejected:** `pixijs-3d`, for a library the game doesn't use.

### D-073 · 2026-12-08 · Goblin smash: windup 2, recovery 3
Status: Active
- **Decision:** one tick of the goblin's smash moves from windup to recovery (3/1/2 → 2/1/3).
- **Why:** with windup 3, slashing nonstop interrupted every smash: in simulation it beat Lone goblin and Narrow pass without being hit, so its posture never had to be read. With 2, an early slash interrupts, a late one costs a hit, and a dodge earns a longer opening. Claude's call under D-071; the user judges the feel.

### D-074 · 2026-12-08 · Knockback moves the attack with the unit
Status: Active
- **Decision:** a knocked-back unit's attack lands relative to its new tile, in the same direction. Knockback alone never cancels an attack; only interrupts and stun do.
- **Why:** in the user's playtest, bashing the goblin on the glint pushed it away but its smash still hit from its old spot. What you see should be what happens.
- **Rejected:** knockback interrupting attacks, which would make every shove a breaker.
- **Replaces:** tiles staying locked when the attacker is pushed (D-037).

### D-075 · 2026-12-08 · Harder through decisions: attacks are commitments
Status: Superseded by D-078 (first step built, never merged)
- **Decision:** difficulty comes from choices, not HP or damage. The player's attacks lock them in longer: slash 1/1/3 at 300% (was 1/1/1, 200%), bash 2/1/3 (was 2/1/1), rend 1/1/2 with bleed 5 (was 1/1/0, bleed 10). Steps stay quick. Then come a wide goblin swing and two brute attacks, merged with the remaining posture steps (`open-questions.md`). The brute's slam alone may break "a step at the glint always dodges"; its pose must make "leave early" obvious well before the glint. Narrow pass becomes an elite fight and Cover and mortar a normal one.
- **Why:** the user could always dodge, and more enemy HP or damage only made fights longer. The player's attacks used to end before any enemy hit that started after them could land, so attacking was never a risk. In simulation this change is what stopped dodging alone from winning everything.
- **Rejected:** slower steps (longer fights, little effect); faster or coordinated enemies alone (little effect); more enemy HP or damage; feints for now (better once every pose reads easily).

### D-076 · 2026-12-08 · Interrupted units are staggered for a tick
Status: Dropped (built with D-075, never merged)
- **Decision:** an interrupt also stuns its victim for 1 tick, on both sides.
- **Why:** with longer attacks, an interrupted goblin started over and hit the player before their slash ended, so reading it right was punished. Now the player is free just as the next glint appears. Claude's call under D-071.
- **Replaces:** an interrupted unit being idle from the next tick (D-037).

### D-077 · 2026-12-08 · Combat principles: fair hits, safety costs time
Status: Superseded by D-078 (measuring by average HP lost stays)
- **Decision:**
  - Every hit the player takes should have been avoidable by a better decision earlier.
  - Safe play stays possible but costs time, and the longer a fight drags on, the worse it gets.
  - Balance is measured by average HP lost per fight, not just win rate. The reading bot's perfect lookahead is an upper bound.
  - The player's own timing is shown clearly; enemy timing is read only from poses, never numbers.
  - As enemy reach grows, attacks get varied shapes, each with its own clear pose.
  - Commitment and reading stay the core.
- **Why:** in the playtest of D-075's first step, being hit while locked in felt like luck, not difficulty. And if there's always a free, fully safe way to play, HP never drops and balancing is meaningless. HP carries over between rooms, and difficulty lives in mistakes made under pressure.
- **Rejected:** removing safe options.

### D-078 · 2026-12-08 · Direction reset: new pillars, hits are trades, fast but never urgent
Status: Active
- **Decision:**
  - **Pillars, in priority order:** a skill tree complex enough for a character that's truly your own; roguelike runs; combat that works the same in solo and multiplayer; fast but never urgent.
  - Reading poses and long commitments is one option tried, not a pillar. Keep what's useful from it.
  - **Taking hits is normal.** HP is a resource; skill is choosing which hits to take and for what. Fair means you understand why you were hit: a trade you chose or a mistake you can see.
  - **Pressure comes from enemies** (numbers, overlapping attacks, wide reach), not outside timers.
  - **Combat's job is to make the tree shine:** judge it by the hooks it gives builds (space, timing, statuses, triggers).
  - **Fast but never urgent:** time never moves without input and ticks never advance on their own; speed means snappy throughput. Save and resume anywhere, including mid-fight. Mouse or touch only, and no sound needed. Co-op later: simultaneous choice, then shared resolution.
- **Why:** the combat mechanic was an idea attached to the game, not what it's about. It should be playable in a library or during a class.
- **Rejected:** a closing ring of dark tiles as fight pressure; real-time action.
- **Replaces:** the core-hypothesis status of D-001, D-018's "don't design around co-op", D-043, D-075 and its plan, and D-077 except measuring by average HP lost.

### D-079 · 2026-12-08 · Combat prototype: the Momentum brawl
Status: Active (the movement toggle superseded by D-080)
- **Decision:** prototype D-078 as a brawl: one tap is a full turn against 10-14 enemies, every tap shows its price in HP, and fighting earns Momentum to spend on dashes and a big blast. A toggle compares moving only through attacks and dashes with walking freely, and four sample builds stand in for the tree. It runs on the existing tick engine, on its own page. Claude's call, as asked by the user.
- **Why:** it gives builds hooks in space, resources and triggers, and it was the only version simulated where fighting usually beat dodging (without a build).
- **Rejected:** walking and dodging without a resource (dodging stayed nearly free).

### D-080 · 2026-12-08 · The brawl is the combat direction; walking, intents, Kick
Status: Active (the basic attack's name superseded by D-083; modifiers stacking on one attack superseded by D-087)
- **Decision:** after the user's playtest, develop the Momentum brawl.
  - **Movement:** walk freely.
  - **Intents** shown above each enemy's head, like Slay the Spire. Hovering one (tap and hold on touch) shows that enemy's attack tiles and damage; with nothing hovered, all danger tiles show.
  - **Kick:** everyone starts with the same basic attack. Tree nodes modify it, and modifiers from different directions stack and combine.
- **Why:** it was fun once learned, and builds playing differently is exactly the style wanted. Walking feels more strategic. Reading poses is no longer the core, so intents can be shown.
- **Rejected:** moving only by attacking and dashing.
- **Replaces:** reading intent only from postures (D-001, D-070's remaining steps) and D-079's toggle.

### D-081 · 2026-12-08 · Brawl playback: one at a time, capped, skippable
Status: Active
- **Decision:** in the brawl, enemies act one at a time, quickly, and the explosions in a chain go off with a short delay between them. The enemy phase has a time limit, and a tap skips to the end. The exact times are Claude's call: at most 0.9 seconds for each team's part of a turn; the skipping tap never also acts.
- **Why:** to see who does what, and to see the chain, without big fights dragging.

### D-082 · 2026-12-08 · Brawl prototype, round two
Status: Active (names superseded by D-083; combining Kick modifiers superseded by D-087)
- **Decision:** 12 sample powers in four directions, up to 3 at a time; dazing, kegs, marks and mines as combo pieces; a Kick resolves in one fixed order (damage, kegs, bursts, then statuses); explosions never hurt the hero; goblins and flailers run up before attacking and hit for 15 instead of 10, brutes for 25, and archers can't shoot up close. A short first fight, info cards and attack animations per enemy. Claude's call on the details, for the problems the user listed.
- **Why:** one order gives every mix of Kick modifiers a single meaning. Enemies that come to you, each with its own weakness, are fighters rather than floor markings.

### D-083 · 2026-12-08 · Punch is the basic attack, Kick the basic knockback
Status: Active (one attack named after its first replacement superseded by D-087; Kick's place in the tree and everyone having it superseded by D-097)
- **Decision:** the classless basic attack is called Punch. Kick is a classless basic skill (knockback), a node near the root that can be taken before committing to any direction. Modifiers that change what the attack is are named after their direction and described as replacing Punch (e.g. "Replaces Punch with Sword Slash"). With several modifiers, the attack takes the name of the one that replaced Punch, and the tooltip lists the others. Claude's call: in the prototype the old Shove becomes Kick and everyone has it; if several powers replace Punch, the first one picked names the attack and the others still add their effect.
- **Why:** calling everything "kick" feels weird.
- **Replaces:** Kick as the basic attack's name (D-080, D-082).

### D-084 · 2026-12-08 · The meta tree only changes between runs
Status: Active
- **Decision:** the meta tree is changed between runs, never during one.
- **Why:** permanent choices should come from the player's taste, not from what they need to survive the current fight.

### D-085 · 2026-12-08 · Augments return, amplifying the tree for one run
Status: Active (role and size superseded by D-138: augments are the engine and the run, stronger than a small node)
- **Decision:** augments are back with a new role. They last only for the current run. They amplify the tree rather than replace it: offers are weighted toward the directions the player has invested in, like Hades boons depending on your weapon. They're smaller than tree nodes. Sometimes one comes from a direction the player hasn't invested in.
- **Why:** to keep runs interesting when the tree can't change mid-run: a run lets the player push their character in a new way, while the tree stays the core. The odd one out is a taste that might inspire the next tree choice.
- **Replaces:** D-063's removal of augments. The tree as the core of build-crafting stays.

### D-086 · 2026-12-08 · Where augments come from
Status: Superseded by D-138
- **Decision:** pick 1 of 3 augments at the start of every run, after every elite, and after each act's boss except the last. Offers come from the player's directions, more often the ones invested in most. In about one offer in three, one slot comes from an untouched direction. With no directions yet, offers are random. Proposed by Claude, approved by the user.
- **Why:** taking the harder room is how you get stronger, every run has its own flavor from the first fight, and each augment stays an event.

### D-087 · 2026-12-08 · Attacks are a skill list; modifiers go by tag
Status: Active (the prototype's weapons and Mines superseded by D-097; every weapon always available superseded by D-127: one free attack, further weapons take a skill slot)
- **Decision:** taking a weapon node removes Punch and adds that weapon's attack as its own skill (e.g. Bow adds Arrow Shot). A second weapon adds a second attack, and both stay available. Modifier nodes apply to attacks by tag (melee, projectile, spell): e.g. Piercing to projectiles, Stunning Blow to melee. Claude's calls in the prototype: the weapons are Sword, Bow and Fire Staff; Fire Blast reaches 2 tiles; Kick, Dash and Unleash have no tag, so Stunning Blow doesn't make kicking into walls pointless; Mines can't be combined with weapons; buttons pick which attack a tap uses, and one that can't reach gives way to one that can.
- **Why:** to play something like a spellblade, mixing Sword Slash and Fire Blast. Sword damage on a ranged attack feels wrong. It fits one damage type plus tags.
- **Rejected:** merging every modifier into one attack.
- **Replaces:** D-083's naming after the first replacement, and the stacking in D-080 and D-082.

### D-088 · 2026-12-08 · The brawl becomes the main game
Status: Active
- **Decision:** the brawl replaces the old pose-based combat and gets connected to the run map, rooms and saves. The old combat can go; it stays in git history. The user sees the plan first.
- **Why:** the prototype's direction is confirmed.

### D-089 · 2026-12-08 · The player chooses each run's difficulty
Status: Active (how the steps work: D-090; choosing among unlocked depths only: D-102)
- **Decision:** the player chooses the difficulty or depth of each run, like Slay the Spire's Ascension or Diablo's difficulty levels. Enemies don't scale with the character's power. A weaker character may take on something hard on purpose.
- **Why:** a stronger character goes deeper. Measuring character power is hard, so it's avoided entirely.
- **Rejected:** scaling enemies to the character.

### D-090 · 2026-12-08 · Ten depths; only won runs pay, except at depth 1
Status: Active (all depths open from the start, and lost runs paying only at depth 1, superseded by D-102)
- **Decision:** ten depths, all open from the start, each adding one rule to the ones before (`design/run.md`). A major node is worth about one depth. Deeper rooms pay more meta points, and the first clear of each depth pays a bonus. A lost run pays no points, except at depth 1. Proposed by Claude, approved by the user with the rule on lost runs. Claude's call, so that depth 1 pays the least: 1 point per room at depth 1, 2 at 2-4, 3 at 5-7, 4 at 8-10.
- **Why:** challenging something hard on purpose should be rewarding, but dying on purpose shouldn't be the most efficient way to grow. New characters still grow through early losing streaks, and since depth 1 pays the least, there's nothing to exploit.
- **Rejected:** points for lost runs at every depth.
- **Replaces:** D-017's 1 point per room, win or lose.

### D-091 · 2026-12-08 · Hosting on Cloudflare Pages from a stable branch
Status: Active
- **Decision:** glint.hyoseo.dev is hosted on Cloudflare Pages. Only the `stable` branch deploys there, updated only when the user says a version feels good. Other branches get Cloudflare's preview URLs. Claude's suggestion: each stable release is a SemVer tag (D-026), and `stable` only points at tagged commits.
- **Why:** the last stable version is always playable, and previews allow testing on a tablet.

### D-092 · 2026-12-08 · The brawl is the game; the old combat is gone
Status: Active (powers picked before a run superseded by D-096)
- **Decision:** the brawl replaces the old combat completely, at once rather than as a last step: the old combat's code, tests, page and docs are deleted (v0.1.0 keeps them in git history). The game opens on the menu; a new player gets the first fight first. Approved defaults from the plan: a death ends the run; powers are picked before a run and stay picked; level-ups stay until augments arrive. Claude's calls:
  - Run fights are new fights for the act (7 fights, 2 elites, and a stand-in boss, Warband with a 200 HP unflinching chief); First fight, Swarm and Flood are practice only.
  - Level-up bonuses are only stats that change a brawl: +15 Max HP, +4 Power, +15 Defense, +8% Lifesteal. Potions: Strength +5 Power, Iron skin +50 Defense; Swiftness is dropped. Haste and other speed stats barely do anything in the brawl, so they're not offered.
  - The hero has Crit Damage 150% everywhere; collisions deal a % of Power, so they grow with it.
  - **Save anywhere is built:** the run and the fight in progress are saved together after every room and every turn, so closing the page mid-fight resumes in the middle of it. The run keeps one seed for everything random, so a reload can't reroll the map or an offer. This replaces D-043's saves between rooms only (already superseded by D-078's goal).
- **Why:** the user asked to replace the old game completely as part of this work. Bots measured that the dropped bonuses changed nothing, and that today's practice fights were too hard as a whole act.
- **Replaces:** D-061's bonus pool and potions.

### D-093 · 2026-12-08 · Previews don't say who dies
Status: Superseded by D-094
- **Decision:** tap previews keep the HP a tap costs and the damage it deals, but never say in advance that anyone will die: no "DEATH" for the hero, no "KO" counts for enemies, on tiles, buttons or in the hover text. Kept for now, as they're not death indicators as such: the heal shown in the hover text (a kill heals 3, so it can give a kill away), "BOOM" when a Reaper kill would explode, and the enemy HP bars and damage numbers, from which a kill can be worked out. No change to enemies.
- **Why:** playtest: with exact damage and deaths shown, a no-powers run to the boss was fun but a little too easy. Working out whether a hit kills is a decision worth keeping. Damage numbers stay: they're a core pillar. Depth 1 is meant to be easy, and the depths will handle difficulty later.

### D-094 · 2026-12-09 · Results only on request; HP costs behind a learning aid
Status: Active
- **Decision:** the main target is a desktop browser on Windows with a mouse; hover is the main way to look things up. Touch keeps working without polish. Damage previews are no longer shown all the time:
  - **Off by default, behind a toggle** in the menu (remembered): the HP each tap would cost you, on every tile and on the Brace and Unleash buttons. Dangerous tiles (red this turn, outlined next turn) and the intent badges stay as they are.
  - **Hovering an enemy** shows only its attack's tiles, with that attack's damage on them, and keeps its card. With nothing hovered, no damage numbers are on the floor.
  - **Hovering a tile** (or the Unleash button) shows only that action's result, whatever the toggle: a white part on the HP bar of each enemy it would hurt (covering the whole bar reveals a kill, which is accepted), DAZE or BOOM on the tile. No damage numbers by enemy HP bars; exact numbers only in the cards.
  - Claude's calls: on touch, tap and hold a tile previews it (the existing hold, so normal play needs no extra taps). While a tile is previewed, every other enemy's HP bar hides, so a big fight stays readable. The top bar names the action, how many it hits, dazes and Momentum, and HP lost and healed only with the toggle on. Hovering an enemy you can attack shows both its attack and your attack's result.
- **Why:** playtest: showing every expected result all the time is too easy. The player wants to work incoming damage out, still see why they got hit, and look up a result only when asking for it. No change to enemies; the user judges difficulty by playing.
- **Replaces:** D-093, including its list of kept hints (the heal and BOOM in the hover text, damage numbers by HP bars).

### D-095 · 2026-12-09 · Main reference games: Hades, Slay the Spire, Path of Exile
Status: Active
- **Decision:** the main reference games are Hades, the Slay the Spire series and Path of Exile. The references list matches the current game, one line each on what we take: Slay the Spire (room map, acts, intents, Ascension-style depths), Slay the Spire 2 (co-op, simultaneous choice), Path of Exile (one big tree, minor and major nodes, connected picks), Hades (boons weighted by your build, i.e. augments; a back-attack bonus separate from crits), Diablo (player-chosen difficulty, no enemy scaling), Into the Breach, Hoplite, League of Legends (in-run levels), and Shogun Showdown for telegraphed attacks only. References that only served the old interrupt and windup combat (Sea of Stars, Grandia) are dropped.
- **Why:** the user named them as the references for the game, when planning the meta tree, and asked for the list to match the current game.

### D-096 · 2026-12-09 · The meta tree's structure, and characters
Status: Active (everything picked always on superseded for active skills by D-124; keywords as tags on nodes and the hover glow superseded by D-101; no links between directions, loops only inside one direction, and the trunk-and-spokes layout superseded by D-103)
- **Decision:** the first slice of the meta tree builds its structure, not its content:
  - **Shape:** one large tree; a shared trunk from an empty root, then six directions. No class lock: a character is whatever the player picks. A node can be picked only if it connects to the root or to a picked node. There are no links between directions: mixing (e.g. a spellblade) means investing in two directions from the trunk. Small loops are allowed only inside one direction (two paths in a route that rejoin).
  - **Keywords** on every node (e.g. Mark, Pierce, Knockback, Explosion) hint at combos: hovering a node lights up the others that share one. Searching by keyword comes later; the keywords are in the data now.
  - **Data:** a node is one line of data (kind, parents, direction, cost, stat changes or a build, keywords), reusing the existing modifiers, builds and triggers. Where nodes are drawn is separate layout data the rules never read.
  - **Scale:** built for about a thousand nodes, most of them small (Path of Exile): the tree screen pans and zooms, opens on the trunk, and stays fast at that size (checked with a made-up 1,163-node tree). Room is left for search and a path preview.
  - **Everything picked is always on.** No switching nodes off, now or later.
  - **Changing your mind:** anything picked since the last run can be taken back for free until the next run starts; after that it's permanent. Picking takes two taps (the node, then Pick).
  - **Characters:** a character is one saved tree and its meta points, saved under a character id with its own format version, apart from the run save. To try a different build, a player starts a new character and the old one stays saved. The screen shows one character for now; no New character button until there are character slots. Only things with no gameplay effect (achievements, color palettes) would be shared between characters; not built.
  - **Placeholder directions:** Warrior, Rogue, Archer, Mage, Cleric, and Engineer (placing things: traps, barricades, turrets or summons; undecided whether that's one direction).
  - The menu becomes the lobby: start a run, the tree, practice. The power picker is gone.
  - Claude's calls: the lobby's Tree button also works during a run, to look only; the shape is a trunk going up with six spokes (placeholder layout); test tools (a reset with 20 points, the thousand-node tree) are behind `?dev` in the address, so they work on previews too.
- **Why:** the final tree will be too big to build at once, so the structure has to make filling it in easy and be checked before investing in content. Permanent picks make a separate character the way to try another build. Links across directions would lay combos out as paths; keywords let the player discover them.
- **Replaces:** D-092's powers picked before a run (the picker); the open questions on what the lobby holds and on a free undo window.

### D-097 · 2026-12-09 · Small steps, the trunk and the first runs
Status: Active (picks always on superseded for active skills by D-124; the easing superseded by D-100, then D-104; the trunk's content, order and costs superseded by D-103)
- **Decision:**
  - **Power comes from many small nodes**, each a small step. Small nodes are either stats or a small change to one skill; big nodes change a rule. Demo: a Dash chain in the Rogue direction, Cutting Dash (Dash cuts enemies it passes for 10) → Sharp Dash (10 more) and Long Dash (3 tiles), which rejoin at Flowing Dash (each cut gives 1 Momentum).
  - **Design rule: nodes never make other nodes useless.** Picks are permanent and always on, so every pick only adds.
  - **The prototype's 12 powers come off the tree.** They're too strong as single nodes; each will be split into several small ones. Bow (a weapon), Piercing (a tag modifier) and Reaper (a rule change through the triggered effects) stay only as placeholders that prove their node kinds, marked to be split later. Mines, which took attacks away, is gone with the rest.
  - **The trunk:** the root is empty, so a new character has only Step and Punch. The trunk unlocks the basics in this order: Kick (rocks and kegs start to matter), Dash (brings in Momentum), Brace, Unleash (the Momentum payoff, where the tree splits). Dash starts weaker (2 tiles, no damage) so the Dash chain can grow it.
  - **First runs:** until a character has the whole trunk, fights are quietly easier, without saying so: a quarter of each kind of enemy (at least one) at half HP. Bots with Step and Punch alone win 85-98% of those runs.
  - The first fight's prompts show only for skills the hero has, and the fight buttons and Momentum bar show only once the hero has something that uses them.
  - Claude's calls: the trunk's nodes cost 2 points, like small nodes, so the first runs buy the basics quickly; the easier setup applies to practice fights too, so the first fight stays a gentle start; the other powers stay in the code as retired builds, only so the engine features they use stay tested.
- **Why:** builds should grow in small steps that feel like your own, and nothing permanent should ever turn into a dead pick. A new player meets the basic systems one at a time, and the first runs should feel plain but winnable.
- **Replaces:** D-083's Kick for everyone as a node near the root (it's now the first trunk node), and D-087's prototype weapons and Mines.

### D-098 · 2026-12-09 · Meta points for now
Status: Active (only won runs paying at deeper depths superseded by D-102; trunk costs superseded by D-103; the room you fall in paying superseded by D-104)
- **Decision:** a run pays 1 meta point per room the hero gets through, win or lose, all at once when the run ends; a won run pays 10, and abandoning pays like dying. This is the depth 1 rule of D-090: at deeper depths only won runs will pay. Costs are the draft's placeholders: small nodes 2, big nodes 5 (trunk nodes 2). New characters start with 0 points; 20 is only for testing, behind `?dev`.
- **Why:** depths aren't built yet, so every run is depth 1, where lost runs pay too.

### D-099 · 2026-12-09 · Tests live in a top-level tests/ folder
Status: Active
- **Decision:** the test files move out of `src/` into a top-level `tests/` folder that mirrors `src/` (e.g. `tests/logic/battle.test.ts`). `npm test`, type checking and the build work as before.
- **Why:** the user asked to keep tests apart from the game's code.

### D-100 · 2026-12-09 · First runs: a tutorial, then a ramp per trunk node
Status: Superseded by D-104
- **Decision:** a new character's easing is a tutorial at first and fades step by step with the trunk:
  - **No trunk node:** every fight room is a single goblin at full HP (two Punches; time to read its intent, step around it and take a hit). Elite rooms: a lone brute, which winds up a stomp to step out of. The boss: a brute and a goblin together. Same map, rewards and room types as always.
  - **Each trunk node brings more of every fight back:** with Kick, a quarter of each kind of enemy (rounded up, at least one); with Dash, 40%; with Brace, half; with the whole trunk, all of it. Enemies always have full HP and damage.
  - Not announced, as before. Practice fights use the same easing.
  - Claude's calls: the elite and boss stand-ins and the ramp's numbers. Bots (casual / careful) win 98% / 100% with no trunk node, 85% / 100% with Kick, 78% / 100% with Dash, 62% / 100% with Brace, 40% / 95% with the whole trunk. A lone Chief was tried as the boss and dropped: 36 turns, and the careful bot won only 70%. A middle step of 75% was tried and dropped: the casual bot fell to 18%, below its full-trunk rate, because Unleash comes last.
- **Why:** in the first runs Punch killed the half-HP crowd in one hit each, so the player learned nothing and it felt bland. Fighting one enemy at full HP teaches intents and stepping; the ramp keeps the trunk's last node from being a sudden cliff (finishing the trunk used to switch all the easing off: the casual bot went from 98% to 33%).
- **Rejected:** fewer enemies at half HP and half damage, fading a quarter per trunk node (built, replaced before it shipped).
- **Replaces:** D-097's easing (a quarter of each kind at half HP until the whole trunk, then nothing).

### D-101 · 2026-12-09 · Keywords live in node descriptions
Status: Active
- **Decision:**
  - A node's keywords are words inside its description, not a separate tag list. They're highlighted in the card (e.g. in "Dash hits every enemy it passes", Dash).
  - Hovering a keyword in a node's card lights up every node whose description contains it. Hovering a node no longer lights up others.
  - Hovering a node only previews its card; tapping it (the first of the two taps for picking) pins the card, so the mouse can move to a keyword. Tapping a keyword does the same on touch.
  - One list of keyword terms, each written exactly the same way in every description, so a node with the right words is linked with nothing else to fill in. A test fails on a term written another way.
  - Claude's call: hovering a keyword also shows its one-line definition, like Slay the Spire.
- **Why:** the user's intent, explained better: keywords are the words players read, and combos are found through them.
- **Replaces:** D-096's keywords as tags on each node and the glow on hovering a node.

### D-102 · 2026-12-09 · Losses pay at every depth; each depth unlocks by winning the one before
Status: Active
- **Decision:**
  - **Lost runs pay at every depth:** each room cleared pays meta points, win or lose (deeper rooms still pay more). A won run pays a bonus, and the first clear of each depth pays a one-time bonus, so winning is clearly better than losing.
  - **Depths unlock one at a time:** depth 1 is open; each next depth unlocks by winning the one before it (like Slay the Spire's Ascension). The player chooses among the unlocked depths.
  - Unchanged: enemies don't scale with the character; ten depths for now *(idea: more later)*.
  - Docs only; depths aren't built.
- **Why:** hitting a wall shouldn't stop growth, so losses keep feeding the tree. Gating depths removes the old exploit of jumping to a deep depth just to die there for more points per room.
- **Replaces:** D-090's all depths open from the start and its "a lost run pays nothing, except at depth 1"; D-089's free choice of any depth.

### D-103 · 2026-12-09 · The tree is a ring with border zones; a short trunk
Status: Active (border zones, links between neighbouring directions, where Dash, Brace and Unleash sit, and the layout superseded by D-105)
- **Decision:**
  - **Shape:** the six directions sit around a ring, in this order: Warrior → Rogue → Archer → Mage → Cleric → Engineer → back to Warrior (placeholder names). Opposites (Warrior/Mage, Rogue/Cleric, Archer/Engineer) are far apart and costly to mix.
  - **Border zones:** between each pair of neighbours, a zone of in-between nodes that blend both playstyles, reachable from either neighbour by different paths. Themes (placeholders): Warrior/Rogue bleed and back attacks; Rogue/Archer Dash, mobility and Momentum; Archer/Mage explosions at range; Mage/Cleric mana skills *(idea: mana is the second resource)*; Cleric/Engineer wards; Engineer/Warrior bracing and holding ground. The Warrior/Rogue, Archer/Mage and Cleric/Engineer themes were Claude's proposals, approved.
  - **Connection rule:** every link points outward from the root. A node can be picked only if one of its inward neighbours is owned; owning an outer node never opens an inner one, so a border zone never leads into the next direction. Paths may merge (several inward neighbours). Links never join directions that aren't neighbours. Keywords stay the hint for combos across the tree.
  - **The trunk:** two free stat nodes (+5 Max HP, +1 Power), then Kick (1 point), then +10 Max HP and +2 Power (2 each), where the ring opens. Kick is the only basic skill. A new player can pick something on their first look at the tree.
  - **Dash, Brace, Unleash leave the trunk:** Dash starts the Dash chain in the Rogue/Archer border; Unleash follows Dash there, a placeholder to be redesigned as a Momentum spender; Brace sits in the Engineer/Warrior border. Dash and Brace cost 2, Unleash 5. The Momentum bar and dots stay hidden until the tree gives something that uses Momentum.
  - *(idea)* Folklore names once the theme is set, to go with the Korean folklore bosses: Mudang (shaman) for Cleric, Blacksmith for Engineer/Summoner, a scholar-official for Mage. English placeholders stay in the game.
  - Claude's calls: the layout (the ring centred on the trunk's last node, Warrior straight up, the trunk running in through the Mage/Cleric gap); one stub node in each of the four other border zones; characters saved before this get every point back and an empty tree, since the old trunk's links are gone.
- **Why:** neighbouring playstyles should blend while opposites stay a real commitment; a tree that is obviously a skill tree from the first look; the old trunk handed out four skills before any choice.
- **Replaces:** D-096's no links between directions, loops only inside one direction, and the trunk-and-spokes layout; D-097's trunk (Kick → Dash → Brace → Unleash, 2 points each).

### D-104 · 2026-12-09 · No easing; Kick pushes one enemy; the room you fall in pays
Status: Active (what a kick kills superseded by D-114)
- **Decision:**
  - **No easing for first runs.** Fights are normal from the very first run; the first fight (the tutorial) is enough for learning. The fun is facing a hard game and feeling the tree make you stronger; losses pay (D-102), so growth never stops.
  - **Kick pushes one adjacent enemy** 2 tiles, for 10. If it hits something, 20 more: into a rock, a keg or the edge it's also Dazed (a keg explodes); into another enemy, that one takes 20 too. Ready every fourth turn, as before. Claude's numbers: the damage is in where it lands, so aiming matters; a flailer or archer kicked into anything dies, a goblin kicked into a rock is dazed and the next Punch kills it, and the Chief kicked into a rock still loses its stomp. *(idea)* The old wide kick may come back as a node.
  - **The first fight lends Kick,** so it's taught before it's bought; its lessons are step, punch, finish one off, kick, win.
  - **The room you fall in pays too:** a run pays 1 point per room fought in, win or lose, so even a run that ends on floor 1 pays 1, enough for Kick. Abandoning pays only the rooms you got through.
  - Bots (casual / careful), 60 runs each: a new character (Step and Punch) wins 0% / 0% and earns 1.6 / 1.9 points a run (never less than 1); with the free nodes and Kick, 2% / 27%; the whole trunk, 2% / 40%; the trunk with Rogue's +2 Power and Dash, 47% / 100%; the trunk, Brace and Warrior's +10 Max HP, 0% / 53%; the trunk, Archer's +2 Power, Dash and Unleash, 98% / 100%; the trunk and the whole Dash chain, 60% / 100%; the trunk, Archer's +2 Power, Bow and Piercing, 58% / 98%. Not tuned; the user judges by playing.
- **Why:** the easy first runs taught little and felt bland; the user wants a hard game where the tree visibly makes you stronger.
- **Replaces:** D-100 (tutorial fights and the ramp), D-097's easing, D-098's "per room the hero gets through" (the room you fall in now pays too), and Kick hitting the three tiles in front.

### D-105 · 2026-12-09 · No border zones: each direction gives its own skills; the trunk sits in the middle
Status: Active (layout superseded by D-110)
- **Decision:**
  - **No border zones.** Each direction gives its own skills: Dash and its chain move into Rogue, Brace into Warrior, Unleash into Mage, all placeholders. Mixing directions means investing in two directions from the trunk.
  - **No links between directions.** Paths may still split and merge, but only inside one direction. Keywords and their glow stay the hint for combos.
  - **The ring is only on screen:** the directions stay arranged around a ring, the trunk in the middle; neighbours are just closer.
  - **Layout:** the trunk is a short upright stem in the middle of the screen, root at the bottom, and the six directions open outward from its top in every direction (Warrior up-left, the rest clockwise). Layout only; rules unchanged.
  - Border zones stay in `open-questions.md` as an *(idea)* that was tried, in case they fit once the tree has many more nodes.
- **Why:** the goal is that every player ends up with a different build. Preset in-between zones push everyone toward the same blends, especially with Dash and Unleash sitting there. Mixing should come from picking from two directions. The trunk stuck out from the ring and looked awkward.
- **Replaces:** D-103's border zones, links between neighbouring directions, Dash/Unleash/Brace in border zones, and its layout (the ring centred on the trunk's last node, the trunk running in through a gap).

### D-106 · 2026-12-09 · Normal fights ramp up by floor
Status: Active
- **Decision:**
  - Every run's normal fights get harder floor by floor, in step with level-ups. The same for every run and every character, by floor: not tied to the tree, not hidden easing, and enemies still don't scale with the character (D-089).
  - Claude's curve: four new three-enemy fights (Scouts, Lookouts, Goblin pack, Flail pair) on floors 1–3; Patrol and Chains (five enemies) on 3–6; Brute gang on 4–7; Archers and Ambush (six) on 5–8; Ambush of seven on 7–9; Ambush of eight on 8–9. Level-ups come around floors 2, 5 and 9. Each fight carries its floor range; the map deals each fight room only fights that fit its floor.
  - Elites and the boss are unchanged. Bots: most losses are now to the elites, which can come from floor 3; whether they feel out of place is an open question for the user.
- **Why:** the user's call: the first floors should be gentler and the run should climb, by floor rather than by character.

### D-107 · 2026-12-09 · Knockback plays as a chain
Status: Active
- **Decision:**
  - A push plays in order: the hit lands and its damage shows where it landed; the pushed unit slides along its path at a steady speed; if it hits a rock, a keg, the edge or another enemy, the impact plays (a burst where they meet, a squash into the blocker, a shake) and only then the collision damage shows (on both enemies if it hit one), with Dazed; a keg then explodes in its own beat.
  - Inside the existing playback limits (each team's part of a turn fits 0.9 seconds) and skippable with a tap. Placeholder motion; real art later.
  - Claude's calls: the slide takes about 0.18 seconds and the impact beat 0.2; the Dazed from hitting something is recorded on the collision, not the kick, so it shows at the impact; the "knocked back" text is dropped, since the slide shows it.
- **Why:** the user's request: the kick and collision damage showed together, so it didn't read as being pushed into something. Kick is the first skill every player gets, so it must feel punchy.

### D-108 · 2026-12-09 · Kegs hurt everyone, anyone sets them off, and a kick slides them
Status: Active (arrows stopping at kegs superseded by D-113)
- **Decision:**
  - A keg's explosion hurts everyone in the blast, the hero included. Explosions from the player's own powers (marks, Reaper, mines) still never hurt the hero; this is only for kegs.
  - Enemy attacks set kegs off too, not only the player's.
  - Kicking a keg pushes it like a unit: it slides along its path and explodes where it hits something (a rock, the edge, a unit, another keg).
  - Claude's call, no hit: a keg that slides its full 2 tiles without hitting anything comes to rest, still a keg. Why: one readable rule (kegs explode when something hits them or they hit something); kicking a keg becomes a way to move it, next to enemies for later or away from yourself; and the kick stays an aimed shot, not a free bomb at range.
  - Played as a chain like the kick: the keg slides, hits, explodes, then its damage numbers show.
  - Readable: an enemy attack that will reach a keg marks the blast as danger (red, outlined in orange); hovering that enemy shows the blast with its damage to you; hovering a tap that would set off a keg shows its blast in orange, with a red ring on you if you're in it. The "You lost" line names the keg.
  - Claude's calls: the hero can aim Punch or Kick at a keg on its own; an archer's arrow stops at a keg without setting it off, so a keg is still cover; a keg's blast uses the Power of whoever set it off. Knockback's two numbers (the kick's and the collision's) stack instead of overlapping.
- **Why:** the user's call: getting caught in a blast should be a mistake you can see, not a surprise, and kegs become a shared hazard both sides can use.
- **Replaces:** kegs hurting only enemies and being set off only by the player.

### D-109 · 2026-12-09 · Elites ramp up by floor
Status: Active
- **Decision:**
  - Elites get floor ranges like the normal fights (D-106). Claude's picks: two lighter elites on floors 3–6: Brutes (two brutes, two goblins, an archer) and Flail gang (four flailers, two archers). Horde (ten enemies) moves to floors 6–9, Surrounded (ten) to 7–9.
  - Picking a risky elite route early stays a real choice.
- **Why:** the user's answer to whether ten-enemy elites felt out of place right after the three-enemy fights.

### D-110 · 2026-12-09 · The tree screen: the trunk curls at the centre, directions get slices and names
Status: Active (the curl, the direction names and the node spacing superseded by D-111)
- **Decision:** layout only; rules unchanged. All six fixes Claude proposed, approved:
  - The trunk is a small curl at the centre: from the root at the bottom it winds in to its last node in the middle, where every direction starts; its nodes sit between the spokes.
  - Each direction's first nodes sit closer in.
  - Each direction has a faint slice of its colour and its name (next to its first nodes zoomed in, mid-slice zoomed out).
  - Zooming out stops once the whole tree fits.
  - Routes in a direction leave together and curve apart to fill its slice (shown on the thousand-node tree).
  - Labels and the hint out of the way: the trunk's names sit on the outer side of their nodes; the panel's hint shows until the first node is tapped.
- **Why:** the user didn't like how the tree looked: the trunk stuck out, the spokes were long and empty, directions were hard to tell apart, and the big tree shrank to a speck.
- **Replaces:** D-105's layout (the trunk as an upright stem).

### D-111 · 2026-12-09 · The tree screen: a straight trunk, no direction names, denser
Status: Active
- **Decision:** layout only; rules unchanged.
  - No direction names on the tree. A node's card still says which direction it belongs to.
  - The trunk is a short straight line coming up from the bottom to the centre, where the directions start. No curl.
  - Linked nodes sit closer together, so the tree feels denser and less empty, still readable zoomed in and smooth with the thousand-node tree. Claude's numbers: first nodes 130 from the centre (was 170), 60 between nodes (was 80), 45 between trunk nodes; the thousand-node tree's routes 40 apart along and 30 across.
  - The faint coloured slices stay for now; the user isn't fond of them, a visual design question for later (`open-questions.md`).
- **Why:** the user's call after seeing the screenshots.
- **Replaces:** D-110's curl at the centre, its direction names and its spacing.

### D-112 · 2026-12-09 · The player's Bow: 2 tiles on the straight lines, nodes to reach further and aim anywhere
Status: Active
- **Decision:**
  - Taking Bow gives Arrow Shot with a range of 2 tiles, along the six straight lines only. Enemy archers stay as they are.
  - Placeholder nodes in Archer: **Long Shot** (+1 range) after Bow, and **Free Aim** after it: Arrow Shot can hit any tile within range, not only the straight lines. Obstacles still block projectiles.
  - **Piercing** applies only when the shot travels exactly along a straight line. A shot at an off-line tile hits just that target.
  - Claude's calls: an off-line shot hits the first enemy or keg on its way (so you aim at what you can reach first); Piercing no longer adds +1 reach, since range is now Long Shot's job; the bots run Bow trees with each new node.
- **Why:** the user's design for the Bow.
- **Replaces:** Arrow Shot reaching 4 tiles, and Piercing's +1 reach.

### D-113 · 2026-12-09 · Anything that hits a keg sets it off; rocks are the cover
Status: Active
- **Decision:**
  - Arrows set kegs off, enemy and player arrows alike. One rule, no exceptions: anything that hits a keg sets it off. Rocks are the cover.
  - The blast shows in the previews like the other keg cases (danger tiles, enemy hover, tap hover); the keg card and keyword definitions say so.
  - Claude's call: an enemy also attacks when its attack would set off a keg whose blast catches the hero, so an archer can shoot the keg you stand next to.
- **Why:** the user's call: one simple rule.
- **Replaces:** D-108's call that arrows stop at a keg without setting it off.

### D-114 · 2026-12-09 · Enemies are sturdy enough that small nodes never make one-hit kills
Status: Active
- **Decision:**
  - The rule: small nodes (+Power and the like) reduce the number of hits a kill takes gradually, not suddenly into one-hit kills. One-hit kills come only from builds made for big single hits (e.g. a sniper or a heavy-hitting warrior route), and even then take some effort.
  - Claude's numbers: goblin 40 → 60 HP, flailer 30 → 55, archer 20 → 50; brute (80) and the Chief (200) already fit. At Power 15 (the whole trunk and one +2 Power node) nothing dies to one Punch or Arrow Shot, even a crit; one-hit kills need about Power 17-20 with crits, 25-30 without. Hits to kill: `combat.md` → Enemies.
  - Bots: much harder; a new character usually ends in room 2-4 of 10, the whole trunk wins 0% / 18% (casual / careful). Whether to ease the early game is an open question.
- **Why:** the user's call: picking up a bit of Power turned a goblin into a one-hit kill, which felt unnatural.
- **Replaces:** D-104's numbers where a flailer or archer kicked into anything dies.
- **Playtest (2026-12-09):** the user: the new difficulty feels right and fights don't drag. Kept as is; no easing for early floors.

### D-115 · 2026-12-09 · Crits are visible before you hit
Status: Active
- **Decision:**
  - An enemy that any hit would crit right now (dazed, vulnerable, winding up) gets a gold ring at its feet, and its card says why.
  - Hovering an action shows CRIT on the target, and the top bar says why it crits ("crit: dazed", "crit: from behind").
  - Back attacks aren't marked on the board, since they depend on where the hit comes from; the hover preview covers them.
  - The crit rules themselves are unchanged; they get redesigned later.
- **Why:** the user's call: make it obvious when a hit will crit under the current rules.

### D-116 · 2026-12-09 · Mana: the patient resource
Status: Active (Mana dots superseded by D-133)
- **Decision:**
  - A trunk node (+3 Max Mana, 1 point, before the ring opens) unlocks Mana for everyone. Nodes in Mana-using directions raise Max Mana and similar (placeholder: +1 Max Mana in Mage).
  - Every fight starts with Mana full; it refills 1 at the end of every turn, whatever you do, up to the max. Never gained from hits.
  - One placeholder spender, **Arcane Bolt**, a Mage node, not in the trunk, so spending Mana stays a direction's identity: 3 Mana, 30 to any enemy within 3 tiles; nothing on the way stops it.
  - The Mana bar stays hidden until something spends it, like Momentum.
  - *(idea)* For a Mage node later: +1 Mana on a turn you don't attack. The base rule stays simple.
- **Why:** the user's call: Mana must feel different from Momentum. Momentum asks "keep hitting"; Mana asks "pick your moment".

### D-117 · 2026-12-09 · Augments: the system, with placeholders
Status: Active (where augments come from superseded by D-128, D-138; the placeholders replaced by D-138)
- **Decision:**
  - Built to D-085/D-086: pick 1 of 3 at the start of a run and after each elite (and after each act's boss but the last, once there's more than one act). They last the run and are smaller than tree nodes.
  - "Invested" = meta points spent per direction; offers weight directions by it, generic augments by the average. About 1 offer in 3 holds one from a direction with no points; with no points at all, offers are random.
  - Level-ups stay alongside augments for now. Offers can't be skipped. Augments for a skill you don't have are never offered, and none you already hold.
  - Nine placeholder augments, about half a node each, using existing mechanics only. No balance.
  - Claude's calls: an augment offer comes before level-ups; offers have their own seeded stream (no rerolls on reload); the map's top line lists the ones you hold; saves move to version 7 and older runs carry on with empty augments.
- **Why:** the user's call, with the four recommended defaults.

### D-118 · 2026-12-09 · Enemies with personality, step 1: the Shieldbearer and the Snarer
Status: Active (shield pips superseded by D-133)
- **Decision:**
  - The plan: new enemies each ask for a different answer, not bigger numbers; they arrive one at a time by floor; their intent and lasting state show on the board. Order: Shieldbearer and Snarer; Duelist and Glutton; Sentry; Summoner; then three elites (Shield wall, Gatehouse, Feast).
  - **Shieldbearer:** 50 HP and 2 shield pips. Each pip blocks one whole hit, collision or blast (statuses and knockback still land), then breaks for good. Jabs 2 tiles straight ahead for 20.
  - **Snarer:** 50 HP. Nets in straight lines 2-4 tiles away for 5, and the hero can't step next turn. Dash and Kick still work. When nothing else is possible, the hero can Wait (tap yourself).
  - Fights: Shield line and Snare (floors 2-4), Netters (5-8, one snarer: two could keep you netted for good).
- **Why:** the user's calls: "can't step for a turn" for the Snarer; broken shields never come back; new kinds one at a time by floor.

### D-119 · 2026-12-09 · Enemies with personality, step 2: the Duelist and the Glutton
Status: Active (combo dots superseded by D-133)
- **Decision:**
  - **Duelist:** 60 HP, a combo of three steps, one a turn: jab (the tile in front, 10), sweep (the three in front, 10), then a turn's warning and a lunge 2 tiles ahead (25), then a rest. Only its next step can start. Any push (a kick) or interruption sends it back to the first step.
  - **Glutton:** 70 HP; a turn's warning, then a bite at the three tiles in front: 10, +5 every turn it lives, up to 40.
  - Fights: Duel (floors 3-5), Feeding time (5-8).
  - Claude's calls on readability: lasting states (shield pips, combo dots) sit left of the intent badge, level with it, so neither covers the other; the Glutton's growth is a "+N" on its body. Enemy badges and attack tiles now count damage changes from statuses (they showed the base number before).
- **Why:** the user's plan (D-118): each enemy asks for its own answer; lasting states show on the board.

### D-120 · 2026-12-09 · Enemies with personality, step 3: the Sentry
Status: Active
- **Decision:**
  - **Sentry:** 60 HP, never moves. While ready (idle, not dazed), it hits whatever ends a step, a dash or a push next to it, coming from farther away, at once, for 20. Then it rests through the next turn. On its own turn it hits the hero if the hero stands next to it.
  - One rule, no exceptions, like kegs: it hits allies too, so kicking an enemy next to a ready sentry gets that enemy hit. The previews show it (GUARD on the tile, "a sentry strikes", the damage on the HP bars).
  - Its reach is always outlined; its badge is an open eye while it's ready.
  - Fight: Watchpost (floors 4-7).
  - Claude's calls: 60 HP, not the planned 80, so walking in, taking the hit and punching it while it rests doesn't drag. The careful bot won't step into a lone sentry's reach on purpose, so its Watchpost numbers show fights it never finishes; a player would.
- **Why:** the user's calls: the sentry hits anything that enters its reach, allies included; show it in the previews.

### D-121 · 2026-12-09 · Enemies with personality, step 4: the Summoner
Status: Active
- **Decision:**
  - **Summoner:** 50 HP. Every fourth turn it takes a turn to call a goblin onto a free tile next to it, toward the hero; the tile is fixed when the call starts and outlined. At most 2 of its own alive. A kick (any interrupting hit) while it calls loses the call. Otherwise it pokes the tile in front for 10.
  - Called goblins are ordinary goblins; they act from the next turn.
  - Fight: Gathering (floors 6-9).
  - Claude's calls: the call outline is pink, a colour nothing else on the board uses; it walks up like everyone else for now (keeping its distance is for later).
- **Why:** the user's plan (D-118).

### D-122 · 2026-12-09 · Enemies with personality, step 5: three elites, and keeping big fights readable
Status: Active
- **Decision:**
  - Elites built on the new enemies: **Shield wall** (floors 3-6: three shieldbearers, a snarer, an archer, a second keg behind the shields), **Gatehouse** (4-7: two sentries guarding a summoner, two goblins), **Feast** (6-9: a glutton, a duelist, two snarers, three goblins).
  - Readability with many markers (Claude's calls): each marker has one place (over the head, on the body, at the feet, on the floor) and its own colour, never shared; lasting states sit beside the intent badge, never under it. Checked on a crowded board with every new marker at once.
- **Why:** the user's plan (D-118): elites built around the new enemies, by floor; big fights must stay readable.

### D-123 · 2026-12-09 · Node mastery: the nodes you use get better
Status: Active (counting uses, which nodes have mastery and the popup superseded by D-125; built in D-134)
- **Decision:**
  - Mastery only improves numbers; it never adds new effects or nodes (e.g. Dash damage 5 → 7 after 20 uses).
  - One mastery step per node; once reached, the node is mastered.
  - Only nodes that are used (skills and their upgrades) have mastery; pure stat nodes don't.
  - What counts is how many times the node's effect was used. Counts grow across runs and are saved per character.
  - It applies at once, even mid-run, with a short popup. It isn't a choice, so D-084 holds.
  - The node card shows progress and what mastery gives; mastered nodes look different on the tree.
  - Proven first with two or three placeholder nodes (e.g. Kick, Dash damage, Arcane Bolt), placeholder thresholds, no balance.
  - Built after the in-run growth work (augments vs level-ups, equipment).
- **Why:** the user's call, for the first pillar: the nodes you actually use get better, so your character grows from how you play.
- **Replaces:** the open "usage-based node evolution" idea (D-006), which read as nodes evolving into new effects.

### D-124 · 2026-12-09 · A limited skill loadout
Status: Active (slots, the attack and the build order settled by D-127)
- **Decision:**
  - The tree is the library of everything the character owns. Picks stay permanent.
  - Active skills (the ones you press: Kick, Dash, Brace, Unleash, Arcane Bolt, weapon attacks) go into a limited number of loadout slots. Passive nodes stay always on, so the permanent "this is my character" feeling holds.
  - Slots: a bit fewer than a mature character owns, enough for a focused build of one to three directions. Claude proposes the number and whether the basic attack takes a slot.
  - Chosen freely in the lobby before a run. Kick is one skill among the others; it doesn't have to be brought.
  - No swapping in rest rooms. *(idea)* An occasional swap as an event, once event rooms exist.
  - The run map shows which elite each elite room holds (name, short hint on hover), to plan equipment and augment picks around it. Normal fights stay unlabelled.
  - Mastery (D-123) only progresses for skills actually used, so it works as is.
  - Built after the current work (in-run growth, mastery, prices), unless Claude recommends earlier.
- **Why:** the user wants many builds even within one direction, but a big tree shouldn't mean a long row of skill buttons every turn.
- **Replaces:** "everything picked is always on" (D-096, D-097), for active skills only.

### D-125 · 2026-12-09 · Mastery conditions, and mastery defines major nodes
Status: Active (built in D-134)
- **Decision:**
  - **A major node is a node with mastery; a minor node has none.** Usually majors are also bigger, cost more and change rules, but mastery is what defines them. The tree draws nodes by this rule (Kick has mastery, so it's major).
  - **Each major node has its own mastery condition, written as data** on the existing trigger layer (event, condition, count), so a new condition is mostly data. Usually it relates to the node's effect, but it doesn't have to. Placeholder examples: "kick enemies into something 20 times", "kill 10 enemies while netted", "cast Arcane Bolt over a rock 15 times".
  - **Rule for designing conditions:** they fill up naturally while playing the node's build. Never require bad play (e.g. "take 100 damage"), and never be faster to farm by losing or repeating easy fights.
  - Unchanged: mastery only improves numbers, once per node (e.g. "+1 range" becomes "+2 range"); it never adds new effects.
  - Claude's defaults, kept: practice fights don't count; it applies from the very next action; progress before owning the node doesn't count; progress is saved per character and carries across runs.
  - The node card shows the condition, the progress and what mastery gives.
  - The moment a node is mastered, a clear visual effect plays right away, on the hero and on the skill it affects, not just a text popup: a small celebration that doesn't slow the turn.
  - A mastered skill's button in battle shows it (e.g. a gold mark or a "Mastered" tag); for a mastered passive, the skill it improves is marked. Mastered nodes get a gold ring on the tree.
  - Proven with two or three placeholder major nodes with different kinds of conditions. Built after the in-run growth work.
- **Why:** the user's call: a condition per node lets mastery reward playing the node's build, not just pressing a button.
- **Replaces:** D-123's "count how many times the node's effect was used", its "skills and their upgrades have mastery, stat nodes don't" and its text popup.

### D-126 · 2026-12-09 · Node prices follow a target pace
Status: Active (target set in D-135)
- **Decision:**
  - Node picking should feel harder: each node should feel earned. A rough pass now, real tuning later.
  - Only node prices change; how points are earned stays. The trunk's free nodes and Kick at 1 point stay, so a new player still picks something right after the first run.
  - Prices are set to match a target pace (e.g. "a won run buys about one big node", "about N runs to finish a direction's first route"), not picked one by one. Claude proposes the target and reports, from the bots, how many runs it takes to finish the trunk, get a first big node and finish one route. The target goes in `progression.md`.
  - The real economy tuning happens after acts 2-3 and depths exist and the tree has real content, re-applying the same target pace.
  - Built after the current work.
- **Why:** the user wants each node to feel earned.

### D-127 · 2026-12-09 · The loadout: 4 slots, a free attack, built before mastery
Status: Active
- **Decision:**
  - **4 skill slots.** Today a character can own at most 5 skills (one is left at home); a mature one about 6-10.
  - **One attack is free:** Punch, or one weapon's attack in its place. Any further weapon can be brought too, as another attack, but it takes a skill slot like any other skill.
  - **New skills fill a free slot on their own**; a first weapon becomes the free attack in Punch's place. Taking a pick back takes it out of the loadout.
  - Built **before** the in-run growth work and mastery: it's small, the slot count decides how many skills each direction's content needs, and mastery only counts brought skills.
  - Claude's calls: upgrades of a skill left at home do nothing that run; practice fights use the loadout; the first fight still lends Kick outside the slots; existing characters get their first weapon as the attack and their skills in the order bought, up to 4; the loadout sits in the lobby under Start a run, shown but not changeable during a run.
- **Why:** the user's choices of Claude's proposed defaults. A fight without an attack doesn't work, so the basic attack never costs a slot; several weapons stay possible (D-087's spellblade), at the price of a slot.
- **Replaces:** D-087's "a second weapon adds a second attack, and both stay available" (now: in a slot); D-124's open slot count, attack slot and its "after the current work".

### D-128 · 2026-12-09 · Augments come from level-ups; equipment takes over stats; no upgrade room
Status: Active (the start-of-run pick superseded by D-138; the stat augments removed by D-130)
- **Decision:**
  - **Each level-up is a pick 1 of 3 augments**, instead of the stat bonus pick. The pick at the start of each run stays. No augment offers after elites; elites give more XP instead (40, was 25), so the next augment comes sooner. In-run levels stay, as the source of augments.
  - The XP bar shows how close the next augment is, and the pick screen reads as an augment reward.
  - **Equipment takes over the stat bonuses:** stats only, run-only, about three slots (e.g. head, body, trinket), no weapon slot. The shop sells it, and each elite win drops one random item; the player only chooses whether to swap it in, with a clear comparison. Placeholder items, no balance work. Planned before it's built.
  - **No upgrade room:** skills grow only through the tree and augments. **Event rooms are postponed** to near the end *(idea)*.
  - Claude's calls: the old level-up bonuses (+15 Max HP, +4 Power, +15 Defense, +8% Lifesteal) become generic augments until equipment carries stats; runs saved mid-level-up turn their waiting level-ups into augment picks, and keep the bonuses already picked.
- **Why:** the user's call: one source of build picks during a run, with stats moving to equipment.
- **Replaces:** D-117's augments after elites and its open "keep both, or do augments replace level-ups?"; the level-up stat bonuses; the upgrade room; the open questions on keeping in-run levels and on equipment being run-only.

### D-129 · 2026-12-09 · The loadout is shown like policy cards
Status: Active (where a card lands refined by D-131)
- **Decision:** the lobby shows the loadout like Civilization VI's policy cards: one attack slot (only attacks fit: Punch, Bow, other weapons) and the 4 skill slots (any skill, a second weapon's attack too) on top; every owned skill and attack as a card below. Drag a card into a slot to bring it, drag it out to leave it home, or onto another card's slot to swap. A card that can't go in a slot shows it clearly while dragging. Mouse is the main target; on touch, tap a card, then a slot. The rules stay D-127's.
  - Claude's calls: a held card lights the slots it fits in green and dims the others with a red dashed edge; the cards say Attack, Skill, or "Attack or skill" (a weapon), with their first line, and the full text on hover; the attack slot can't be emptied (taking a weapon out puts Punch back).
- **Why:** the user's request, so choosing what to bring feels like building a hand.
- **Replaces:** the toggle buttons of D-127's first build.

### D-130 · 2026-12-09 · Equipment: elite drops and shop items
Status: Active
- **Decision:**
  - Three slots: Head, Body, Trinket. Nine placeholder items, the size of the old level-up bonuses, 60 gold each.
  - After an elite that also levels you up, **the drop comes first**, then the augment.
  - **An empty slot still shows the drop screen**, with one "Put it on" button.
  - **The four stat augments** (Tough, Strong, Guarded, Leech) are **removed** now that gear exists, so augments and gear feel different.
  - **Shops sell 2 random items**, the same quality all act.
  - **The comparison shows in the shop too** ("Defense 20 → 30").
  - Claude's calls: a drop is never an item you already wear; gear adding Max HP heals as much, taking it off clamps HP (never below 1); worn gear is listed on the map's top line; items sized like the old bonuses (half that size left runs much harder in the bots).
- **Why:** the user approved the plan with Claude's five recommended defaults.

### D-131 · 2026-12-09 · A loadout card stays in the slot it's put in
Status: Active
- **Decision:** a card goes into exactly the slot it's dropped on (or tapped onto, on touch). Dropped on Skill 3 while Skill 1 is empty, it stays in Skill 3; empty slots in between are fine. Taking a card out leaves its slot empty; nothing shifts.
- **Why:** the user's fix: the lobby should do exactly what the drop says.

### D-132 · 2026-12-09 · Enemies move toward where their attack works
Status: Active
- **Decision:** enemies move toward a tile where their own attack would land, not simply toward the hero. Archers and snarers walk to a tile at their range on a clear straight line, stepping back when the hero is too close; one already in position waits for its attack (on cooldown) instead of walking in. Melee enemies that close in keep walking up to the hero. Still deterministic; intent badges unchanged.
  - Claude's call: **a cornered shooter** (no step gets it closer to a tile it can shoot from) **holds still**: it doesn't attack and doesn't shuffle against you. Cornering one is the player's reward.
  - Checked against every enemy: the summoner's poke and the brute's, flailer's and chief's attacks already land from where they walk to; the sentry never moves.
- **Why:** the user's report: an archer next to the hero couldn't shoot, kept walking in and rubbed against the hero.

### D-133 · 2026-12-09 · Counts are numbers on an icon, never repeated pips
Status: Active (applied)
- **Decision:** counts are always shown as numbers, never as repeated pips: one icon with the number overlapping its bottom-right corner, like Slay the Spire (a shield icon with "2", not two shield pips). Applies to what exists now: shield pips, the Duelist's combo dots (shown as its step, e.g. "2/3"), the Momentum dots over the hero, status stacks and durations, and anything similar. Future enemies, statuses and the real art follow the same rule. Low priority: done after the current backlog.
- **Why:** the user's UI rule.
- **Replaces:** the pips and dots of D-118 (shields), D-119 (combo) and D-116 (Mana dots), once applied.

### D-134 · 2026-12-09 · Mastery built: three placeholders, counted per turn

Status: Active
- **Decision:** node mastery (D-123, D-125) is built.
  - A major node's condition is data on its build (an event, optional skills, an optional condition, a goal). While the node is brought into a run fight and not yet mastered, the hero carries it as a trigger that counts one step each time it fires. Steps are collected at the end of each turn and saved with the character right away.
  - Reaching the goal applies the mastered numbers from the next action, plays a gold burst on the hero with "<Node> mastered!" and a gold pulse on the skill's button. Mastered skills' buttons keep a gold border and star; mastered nodes get a gold ring on the tree; the node card shows the condition, the progress and what mastery gives.
  - Placeholders, three kinds: Kick (an event: kicked into something, 20; then the impact deals 30, not 20), Arcane Bolt (an event with a condition: cast over a rock, 15; then 40, not 30), Unleash (a plain count: enemies hit, 40; then 40, not 30). The trigger layer gained a "slam" event and a "past a rock" condition.
  - Claude's call: the other skill nodes (Dash, Brace, Bow, Pierce, Bow aim, Reaper) have no mastery yet, so by D-125's rule they're drawn as small nodes; their price is unchanged. The tree check fails if a big node has no mastery or a small node has one.
- **Why:** the user's D-125 request, proven on two or three placeholders with different kinds of conditions.

### D-135 · 2026-12-09 · The target pace and the prices that match it

Status: Active
- **Decision:**
  - Claude's target for act 1: Kick right after the first run; the trunk done after about 4 runs; a direction's first new skill after about 6; one direction's whole route after about 12-15; a won run (10 points) buys about one big node.
  - Prices to match: small nodes 4 (was 2); a direction's first skill (Brace, Dash, Arcane Bolt) 6 (was 2); the other skill nodes (Bow, Pierce, Bow aim, Unleash, Reaper) 10 (was 5). The trunk's two free nodes and Kick at 1 stay; the trunk's Mana node becomes an ordinary small node (4, was 1).
  - The bots (a casual player / a careful one, from an empty tree): the trunk after 5 / 3 runs; the first new skill after 7-9 / 4-5; a whole route after 12 / 5-7. Before: 3 / 2, 4 / 2-3, 4-6 / 2-4. The run-sim gained a `campaign` mode that measures this.
- **Why:** D-126: each node should feel earned; a rough pass until acts 2-3 and the real tree exist.

### D-136 · 2026-12-09 · Equipment shown as slots

Status: Active
- **Decision:** worn gear is shown as three slots, Head, Body and Trinket, each with its item as a card (name and stats), like the loadout's slots; an empty slot is a dashed, empty box. The map shows them as a column on the left (a row across the top on a narrow screen, with the map below it); the elite's drop screen shows the dropped item's card, the slots, and the slot it goes into marked gold; the shop shows the slots above its wares. The map's top line no longer lists gear.
- **Why:** the user's request: gear should read like the loadout, at a glance.

### D-137 · 2026-12-09 · The stat panel

Status: Active
- **Decision:** every stat is always shown as a small cell (short name, value) in a panel on the left of the battle and the map, below the gear slots on the map; on a narrow screen it's a block of five across the top and the board sits below it. The board moves aside so nothing covers it. Hovering a stat (holding on touch) shows its sources, e.g. "Defense 30 = base 0 + tree 10 + Iron Helm 20" (tree, old level-ups, each augment, item and potion by name), and what it means in play: the % less damage for Defense, what a 100% hit deals for Power, and so on.
- **Why:** the user's request: see your whole build's numbers and where they come from.

### D-138 · 2026-12-09 · Augments are the engine and the run

Status: Active
- **Decision:**
  - **Role:** like Slay the Spire's energy and HP relics, augments give what the tree and equipment can't. Tree = what you can do; equipment = stats; augments = the engine and the run. Augment-only: loadout slots (+1 for the run), healing outside the fight (after fights, after elites, at rests), economy (gold, XP, shop prices, elite rewards), resources at the start of a fight and how fast they refill. Cooldowns and extra actions are not augment-only. Augments never give stats or change a skill's numbers. Written as a design rule in `run.md` and `progression.md`.
  - **Offers:** a mix of general augments and augments for the directions the character has points in; never one the run can't use (a resource no brought skill uses, a skill left at home, an extra slot with nothing left at home). The "one from an untouched direction" rule is dropped.
  - **Count:** no augment at the start of a run; the first comes with the first level-up. About 2 per act (5–7 over a three-act run): levels at 30, 80, 150 XP... (bots: about 1.8 in a won run of today's act). Elites still pay extra XP. Each augment stronger than today's, below a big node.
  - Placeholders replaced (no balance work): Spare Hand, Field Dressing, Campfire Cook, Fat Purse, Haggler, Quick Study; Battle Scars (Warrior), Head Start (Rogue), Trophy Hunter (Archer), Mana Spring (Mage).
  - Claude's calls: Spare Hand names the skill it brings (one left at home, chosen by the run); the old augments in saved runs keep their effect where they can.
- **Why:** the user's call: each layer gives its own thing, so augments shape the run without competing with the tree.
- **Replaces:** D-086; D-085's "amplify the tree, smaller than a node, a taste of an untouched direction"; D-128's start-of-run pick; the D-117 placeholders.

### D-139 · 2026-12-09 · Release v0.3.0; main matches the latest stable release

Status: Active
- **Decision:** v0.3.0 is released from `feature/meta-tree` (the meta tree, the lobby and loadout, equipment, mastery, prices by a target pace, the stat panel, augments as the run's engine): tagged `v0.3.0`, with `stable` (https://glint.hyoseo.dev) on the tagged commit. `main`, stuck at the November state, is fast-forwarded to the same commit. From now on `main` always matches the latest stable release: it moves only with a release.
- **Why:** the user's playtest: "this version feels good"; and `main` had fallen far behind what was released.

### D-140 · 2026-12-09 · Working rules: commit each step, short sims; manager mode planned

Status: Active (manager mode: started 2026-12-10, D-141)
- **Decision:**
  - On feature branches, Claude commits and pushes after each finished step without asking. `main` and `stable` move only with a release the user asks for (D-139).
  - Simulations for placeholder tuning stay short (a few minutes at most, small samples, rough numbers); long runs only for real balance work.
  - **Manager mode** (planned, `tech.md` → Workflow): Claude manages and doesn't write code. It keeps the backlog in `open-questions.md` and hands one item at a time to a single background coding subagent, which changes only code and tests. Claude owns the docs and decisions; checks, commits, pushes and reports after each item; starts the next unless it needs the user; stays available for messages. Anything big still goes through the planner and the user's approval.
- **Why:** the user's working preferences (2026-12-09); manager mode is to be tried from the next session.

### D-141 · 2026-12-10 · Manager mode is on

Status: Active
- **Decision:** manager mode (D-140, `tech.md` → Workflow) is active from 2026-12-10. Claude manages and doesn't write code; one background coding subagent at a time; Claude owns the docs and decisions and keeps the backlog in `open-questions.md` → Next topics. Backlog: 1. difficulty depths on `feature/depths` (planner first, the user approves before coding starts; structure first, rules per depth are placeholders), 2. acts 2-3 (planner first too).
- **Why:** the user said "start manager mode" (2026-12-10).

### D-142 · 2026-12-10 · The `coder` subagent does all coding in manager mode

Status: Active
- **Decision:** a project subagent `coder` (`.claude/agents/coder.md`, committed like `planner`) builds every item handed out in manager mode. It implements one backlog item; changes only code, tests and content data (never `docs/`, decisions or `.claude/`); never commits or pushes. It follows the project rules (logic free of PixiJS and DOM, rendering never owns rules, content is data, English everywhere, `ponytail:` comments for deliberate shortcuts), passes `npm test`, `npm run typecheck` and `npm run build` (plus a browser check for visual changes) before reporting, and returns design questions to the manager with a recommended default instead of deciding them. No new libraries without the user's yes, asked through the manager. It ends with a short report: what changed for the player, files touched, decisions to record, anything left undone.
- **Why:** the user's request before manager mode really starts (2026-12-10): one fixed, documented role for coding work.

