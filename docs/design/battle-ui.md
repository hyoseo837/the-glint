# Battle UI: controls, playback, feedback (built)

How the current combat slice is played and shown. Rules live in `combat.md`; this is the interface. All visuals are placeholders (circles, text) until sprites exist.

## Controls

- While the player is idle, the clock waits for input. While the player is committed to an action (or stunned), ticks advance on their own, 0.3 s apart (conflicts with "fast but never urgent" in `overview.md`; to be changed).
- **Step:** tap a highlighted (blue) tile, or use the arrows: ←/→ step left/right; hold ↑ or ↓ first, then press ←/→ for the diagonals (↑+← = up-left, ↓+→ = down-right, ...). ↑/↓ alone do nothing.
- **Wait one tick:** Space or the [wait] button.
- **Skills:** A slash, S bash (breaker, knockback, cooldown 3), D rend (chip, bleed), or tap the button. Buttons show the base and effective windup and any cooldown left (greyed out while cooling down); then pick a direction with an orange tile or the arrows. Esc cancels. Hovering a direction tile glows every tile the skill would hit that way.
- **Enemy intent:** T (or its button) hides or shows threat tiles and enemy action text.
- **Fights:** R restarts the current fight with the HP you entered it with (like quitting mid-fight will). When the fight ends, Enter or [continue] returns to the run map. Map controls: see `run.md`.

## Playback

- Each tick is shown one action at a time, in resolution order (player first, then enemies by speed, then status ticks like bleed), 0.45 s each (0.25 s for a step). The acting unit gets a white ring, hit tiles flash, a step slides and leaves a faint trail. Whoever is hurt flashes white, and the board shakes (most when you are hurt; never if the system asks for reduced motion).
- Combat text (damage, interrupted, KO, statuses, knocked back, blocked, miss) is bold and outlined and lives on its own clock: it rises, holds, and fades out over 1 s regardless of ticks.
- Input waits until playback ends. Sprite animations will hook in here (one per `TickEvent`).

## What's on screen

- **Goblins** have their own look, posture and glint (`combat.md` → Reading enemies).
- Every other unit: team-colored body, a ground arrow for facing, a ring colored by phase (yellow windup, white active, grey recovery), and a label with HP, current action and phase ticks left, and statuses.
- **Threat tiles:** tiles a started hit will land on are tinted (faint during windup, strong on its active tick). This shows intent directly, which postures and the glint replace: T hides them for goblins.
- Obstacles: rocks are raised grey blocks depth-sorted with units; ponds are flat blue tiles.
- Popups: damage red (`-24 crit!` on crits), Lifesteal green over the attacker, KO/statuses yellow, blocked/miss grey; bigger: "interrupted!" and "dodged!" (stepping out of a hit on the tick it lands); stacked when several land on one tile.
- Timings and sizes are constants at the top of `src/main.ts` (TICK_MS, EVENT_MS, MOVE_EVENT_MS), `src/render/popups.ts` and `src/render/battleView.ts` (camera pitch, unit lift, colors).

## Encounters

- Fights come from the run map (`run.md`). For testing, `?fight=lone-goblin` in the address (any encounter's name, with dashes) opens that fight directly. Encounters are data, each tagged fight, elite or boss:
- Six encounters (`src/content/encounters.ts`): **Lone goblin**, **Goblin and archer**, **Brute** (unflinching, 4-tick windup, hits all three front tiles for 50: dodge it or bash it), **Narrow pass** (a rock wall with a two-tile gap, three goblins: fight them one at a time), **Cover and mortar** (archer behind rocks, a pond, and a mortar whose 7-tile blast lobs over cover), **Warband** (placeholder boss: brute, goblin and archer).
- Tiers: fight = Lone goblin, Goblin and archer, Narrow pass; elite = Brute, Cover and mortar; boss = Warband.
