# After the trees: what comes next

Written 2026-12-21 from the director's design chat, for whichever session picks it up. Nothing here is built. **Don't start any of it during the overnight tree work** (`overnight-task.md`).

Marks: **Decided** = the director said so. **Proposed** = suggested in the chat, not confirmed; ask before building on it.

## Order (proposed)

1. **Playtest the new trees.** Drop or change builds that aren't fun. No numbers yet.
2. **Enemy redesign.** Balance means nothing against placeholder enemies.
3. **Balance**, with the tree's economy.
4. **Cross-Hooks and hidden nodes**, once both directions of a pair are kept.
5. **The look** (`visual-direction.md`), starting with a small prove milestone.
6. Co-op, later.

The one docs pass for the trees (design docs, decisions, open questions) happens after step 1.

---

## What the game should feel like

**Decided**
- **About as much focus as Slay the Spire.** Easy to read, real choices. Not hard sums, not thoughtless either.
- **Act 1 forgives careless play.** Later acts ask for more.
- **Gimmicks stay simple.** Depth comes from combining skills and directions, not from complicated single skills.
- **Builds differ in how they run:** some have one main skill, some two that work as a combo, some none. Skills in one build don't overlap; think of a champion's kit (damage, movement or defence, utility).
- **Slots:** 2-3 of the 4 for the main build, 1-2 for a second one.
- **Kick isn't taken away.** It is simply never upgraded, so players leave it behind by themselves.
- **The Rogue is about combos**; mixing with a second direction must still work for it.
- **Not everything stuns.** Pushing 2+ tiles only cancels this turn's attack; only something solid Dazes.
- **Co-op:** a skill that moves me follows only what I did, this turn or last.
- **The tree looks like a natural tree:** nodes between majors, better ones on short twigs, no bunches hanging off one node.
- **Mastery shows on the tree** as a ring filling clockwise.

**Proposed**
- Act 2 asks the player to combine skills, act 3 to run the build well.
- In most turns there are 2-3 sensible things to do.

---

## 1. Playtesting the trees

For each finished build, two or three fights with its `?dev` button. Ask:
- Did I weigh two options in most turns?
- Did I use at least three of my slots?
- Did I do something no other build could?
- Could I tell what would happen before I tapped?

Verdict per build: keep, change or drop. **If it's boring, change what it does; don't add rules or numbers to it.**

Known worries:
- Rogue turns may get long: Chain, Snap Back, Blink, coins.
- Follow Through is ready every turn after a push: is it still a choice?
- Stagger plus wide pushes may switch off a whole pack every turn.
- Executions (Guillotine), Bull Charge and Assassinate can keep the turn going.
- Weak against bosses, or too strong: Human Shield, Throw, Reversal, Whisper, Steal, and damage from Max HP. They need **one simple boss rule**.
- The four later directions were moved into the new shape by a rule of thumb (short effects on the way, long ones on twigs). Some minors may sit in the wrong place.
- Mage and Cleric builds with only two skills of their own may feel thin.

---

## 2. Enemy redesign

**Decided:** bosses are Korean folklore monsters. Today's enemies are placeholders.

**Needed by the trees**
- Enemies with **Defense**: until then, lowering or ignoring it does nothing.
- Enemies that shoot, move away, hold Block, call others or die in groups, so that every build has good and bad fights.
- **Unflinching** attacks: only Daze stops them. Clearly marked, and rare in act 1.

**Proposed**
- Each new enemy asks one question: stop me, avoid me, reach me, or don't stand together.
- Every direction should have a fight it likes and one it doesn't. No fight should shut a build out.
- Regular enemies become **dokkaebi**.
- Bosses, each with one rule the player can see:
  - **Bulgasari** eats iron and grows with it; fire is its weakness.
  - **Uturi** is a hero whose armour lacks a single bean: covered all round except for one gap, which moves each turn.
  - **Gumiho** makes copies; one is real.
  - Also in `world-art.md`: Eodukshini, Jangsanbeom, Imugi.
- Act 1 teaches one threat at a time, act 2 combines them, act 3 adds unflinching ones.

---

## 3. Balance

**Decided:** the tree's economy and the difficulty are open and get fitted to the finished trees. The trees may be large.

**Every number in the tree files is a stand-in.** They follow these rough rules, which are a starting point, not a target (100% = the hero's basic attack):

| Kind of skill | Stand-in |
|---|---|
| basic attack | 100% |
| Swift skill that also moves you or sets something up | about 60% |
| skill that ends the turn, with a cooldown | 120-180% |
| hits several enemies | 50-100% each |
| a build's big moment | about two ordinary actions |

**Aims (proposed)**
- A finished build reaches its big moment by about turn 3 of a normal fight.
- Each build is clearly best at something and clearly weak at something. Equal win rates are not the aim; no build should be hopeless or automatic.
- A strong way to move pays with less damage. (The director's call on Follow Through: 60%, once a turn.)
- Repeating one skill every turn should be worse than using three.

**The tree's economy.** Stand-in costs: on the way 1, twig 2, notable 4, major 4, oath 0, capstone 10. A path to a capstone costs 31-37 points. The six trees hold about 750 nodes. Open:
- How many runs until the first skill of a build, the first capstone, a second direction? (Proposed: the first skill at once, a playable build after a few runs.)
- Does a character ever own everything, or is there a cap?
- Archer paths with their extra skill cost about 5 more than the others, because of the Bow.
- Are mastery goals right now that builds use more skills?

**How to do it**
1. Fix the enemies first.
2. Bots compare builds **roughly**: find the ones far above or below. Bots play combos badly, so treat Rogue, Mage and Engineer results with care.
3. The director plays the outliers. Feel decides, not the bots.
4. Change one thing at a time: damage first, then cooldowns, then rules.
5. Difficulty last: act 1, then 2, then 3, then the depths.

---

## 4. Mixing directions

**Decided:** second directions matter, and get another look once the directions exist.

- Skills react to **the state of the board**, not to whose skill caused it. `rogue-tree.md` has the shared list of states and a first table of partners.
- Each path keeps a free side spot for a Cross-Hook. The old Cross-Hooks and hidden nodes in `docs/design/tree.md` are the starting material; many name nodes that have changed.
- Design them in pairs, from combinations that turned out to be fun in play.

---

## 5. The look

Everything is in `visual-direction.md`; the feel is in `glint-motion-demo.html`.

**Decided:** pure abstraction instead of pixel art; motion carries the action; every character starts as the same shape and grows with its build; builds look distinct; hit feel matters. The director liked the demo and wants more detail in it.

**Tried and rejected:** pixel art by hand (too slow, not fun), wooden dolls with faces and props (looked tacky).

---

## Prompts to start each stage

**Enemies** (after the playtest):
```
Read docs/plans/after-the-trees.md, "What the game should feel like" and "2. Enemy redesign". Don't build. Propose a small set of act 1 enemies, 5 or 6, each asking the player one question, using what the new trees can do. For each: what it does, how the player sees it coming, what beats it, which builds like or dislike it. Plain language, with your recommendation. I'll choose, then you write the spec.
```

**Balance** (after the enemies):
```
Read docs/plans/after-the-trees.md, "3. Balance". Run short bot comparisons of every finished build in act 1 and show me only the ones far above or below the rest, with your best guess why. Don't change numbers yet.
```

**The look** (any time after the Warrior is kept):
```
Read docs/plans/visual-direction.md and look at glint-motion-demo.html. Milestone: the glint look. Type: prove. In real fights, behind a switch in the menu: the hero as a blade that grows with the build for the Warrior's nine builds, today's enemies as grey shapes with a readable front, and the five beats of a hit. A ?dev control steps the hero through its stages. The question: does it feel better to play, and does the hero feel like my character? No sound, no menus, no bosses. Short plan first.
```
