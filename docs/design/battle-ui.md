# Battle UI: controls, playback, feedback

How fights are played and shown. Rules live in `combat.md`; the menu and map are in `run.md`. All visuals are placeholders until sprites exist.

## Controls

- Tap a tile: **blue** steps, **green** dashes, **orange** attacks (or kicks, after the Kick button), yourself braces. Each tile shows the HP the tap costs (red) and what it gets (yellow): damage, DAZE or BOOM. Nothing says in advance that a unit will die (D-093).
- With several weapons, the attack buttons at the bottom left (or keys 1, 2, ...) pick which attack a tap uses. Out of its reach, another one is used if it can be.
- **Kick** then pick a direction; Esc cancels. **Unleash** and **Brace** are buttons.
- Hover, or tap and hold, an enemy, keg or button for a card about it. Holding never acts.
- **Menu** opens the menu at any time; a fight in a run resumes from it.

## Playback

- Enemies act one at a time, and explosions in a chain go off one at a time (`src/ui/playback.ts`).
- Each team's part of a turn is sped up to fit 0.9 seconds.
- A tap skips to the end of the turn and does nothing else. Taps up to 0.15 seconds too late are ignored too.
- Popups: damage red, heals green, KO and statuses yellow, "interrupted!" big. They live on their own clock.

## What's on screen

- **Intents:** a badge over each head: red = damage this turn, orange with a clock = next turn, arrow = moving, dots = recovering. Red tiles get hit this turn, outlined ones next turn. Hovering an enemy shows only its tiles.
- **Poses:** an enemy about to hit leans in, shakes and gets a pale outline; each type attacks in its own way. Whoever hit you keeps a red ring until your next tap, and the top bar says who did how much.
- Top bar: HP, Momentum, and the floor, fight, turn and powers.

## An easy way in

- **First fight:** the first thing a new player sees, outside a run: four enemies, no powers, and prompts that move on when you've done the thing. Skippable.
- Then the menu, with the powers open and the last picks kept.

## Fights

All in `src/content/brawl.ts`, each tagged with the run rooms it appears in:
- **Fight:** Patrol, Archers, Chains, Brute gang, Ambush (enemies on both sides), Ambush of seven, Ambush of eight.
- **Elite:** Horde, Surrounded.
- **Boss:** Warband (the chief and eight others).
- **Practice only** (menu → Practice): First fight, Swarm, Flood.
