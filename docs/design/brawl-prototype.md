# Momentum brawl (prototype)

A combat prototype for the goals in `overview.md`, waiting for the user's playtest. **Nothing here is decided.** Open `/proto.html` on the dev server; the normal game is unchanged. All numbers are data in `src/content/brawl.ts`.

- **A turn:** one tap. The player acts at once, then every enemy acts, then it waits. Several players would choose at the same time and resolve together.
- **Prices:** enemy attacks are shown before you choose (filled red = lands this turn, outlined = next turn), and every tap shows the HP it costs and what it gets.
- **Momentum** (0-6, start at 4): +1 per enemy hit by a swing, lunge or shove, +1 per hit taken. Kills heal 3.
- **Hero** (100 HP): swing (20, three front tiles), lunge (step in and swing for 10; must hit), dash (2 Momentum, 2-3 tiles through enemies, 10 each), shove (10, pushes 2, 10 more on collision, cooldown 3), unleash (6 Momentum, 30 to everything within 2), brace (half damage). Back attacks deal 150%.
- **Movement toggle:** *Fight to move* (only lunges and dashes) or *Walk freely* (steps instead of lunges).
- **Enemies:** goblin (wide cone, 10), flailer (all around within 2, 10), archer (line of 5, 10), brute (all around within 2, 20, a turn's warning). Each recovers for a turn after attacking.
- **Builds** (up to 2): Thorns, Reaper, Wind, Breaker. Made of triggers (`src/logic/triggers.ts`), an early version of triggered effects (`stats.md`).
- **Saving:** every turn, so a fight resumes where it was left.
