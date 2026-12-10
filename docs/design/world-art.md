# World, theme & art

**TEMPORARY, expected to change. Not a priority.**

## World

- Setting: generic fantasy; the goal is to clear a dungeon; regular enemies are goblins for now.
- **Bosses are Korean folklore monsters.** (The built boss, Warband, is still a placeholder.)
- *(idea)* Regular enemies become **dokkaebi** ("Korean goblins"), making the whole setting a Korean-folklore dungeon.

### Boss concepts *(all ideas)*

Built on telegraphed attacks and interrupts:
- *(idea)* **Bulgasari:** grows when hit by melee/weapon-tagged attacks. Only finished by fire: push or lure it into fire tiles or braziers.
- *(idea)* **Eodukshini:** grows every turn the player doesn't attack.
- *(idea)* **Gumiho:** illusion clones that look identical, only one of them real.
- *(idea)* **Jangsanbeom:** mimics the player's previous action.
- *(idea)* **Imugi:** a long telegraphed "ascension"; if not interrupted, it becomes a dragon (phase 2).

## Art

- **Art is postponed for now.** When it starts, the working art is AI-generated **pixel art** (PixelLab), hand-edited and gradually replaced.
  - One shared game palette.
  - Style references come from the user's own drawings, never other artists' work.
  - Hand-polish the poses that show an enemy is about to hit first.
  - Sprites are loaded by name from an assets folder, so swapping a file updates the game without code changes.
- Why pixel art: cheap for a solo dev, light for the web, clear silhouettes for reading poses and intents, and palette swaps make account palettes easy.
- **Camera:** quarter view, pitched 45° (90° would be straight top-down; 30°, 50° and 60° were also tried). Ground depth is foreshortened; units stand upright on their tiles.
- Use nearest-neighbor filtering and integer scaling.
- Placeholder asset packs are fine early on.
- *(idea)* Tools for later: pixelfx (`patch-gg/pixelfx`, MIT) for code-based effects such as explosions; sprite stacking, only for props and obstacles.
