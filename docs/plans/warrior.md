# Warrior (approved 2026-12-14)

## Spec
## Milestone: Warrior   Type: build
Branch `feature/warrior` (already created from `feature/tree-rebuild`).

**Goal:** the player can build a Warrior: take hits and counter (Hold the Line), slam enemies into walls and finish them (Lift and Slam), or throw boulders and charge in.

**Rules:** `docs/design/tree.md` -> 1. Warrior. 25 nodes: w-1, w-2; w-stance, w-iron-skin, w-breathe, w-immovable, w-thorns, w-counter-trip, w-reversal, w-grudge, w-shockwave-body; w-slam, w-heavy-slam, w-aftershock, w-earthquake, w-bone-breaker, w-execution-slam, w-plant-feet, w-last-stand, w-one-blow; w-boulder, w-shatter-rock, w-boulder-storm, w-bulldoze, w-bull-charge.

**Decided (user):**
- All three axes. No Cross-Hooks (w-cross-1/2/3) and no hidden nodes.
- D-187 (majors open at par, minors make them strong) applies to every Warrior major: w-slam, w-stance, w-boulder. Lift Slam starts at about Punch's damage; the excess moves into minors around it.
- Leave room between nodes on the tree screen for Layer 3 clusters (later).

**Stand-ins:** all numbers; no new art (simple effects, existing popups).

**Saves:** old characters and runs keep loading; the tree only gains nodes (bump a version only if a shape really changes).

**Done when:** every Warrior node can be picked, brought, and does what its card says in a fight; masteries count; Rogue still works; tests, typecheck, build pass; bots find no crashes.

**Out of scope:** balance, co-op clauses (Immovable King's ally cover), Cross-Hooks, hidden nodes, Layer 3 clusters, other directions.

**Conflicts with the built rules (found in code; the reading after -> is the proposed default, the user confirms the ones marked ASK):**
1. ASK. Boulder Toss has PP 2/3 but isn't marked Swift; only Swift skills can use PP (D-172). Bull Charge assumes the throw doesn't end the turn. -> Boulder Toss is Swift.
2. ASK. Majors at par: -> Lift Slam 100% of Punch (mastery ~130%), knockback 1, wall = Dazed, excess into Hurl Down (+slam damage) and Plant Feet; Boulder Toss 100% of Punch; Grip Stance as written is free every turn (Swift, PP 1, no cooldown), so a mandatory click -> add cooldown 2, 20% less damage + small Block, mastery 35%; Iron Skin / Counter minors raise it.
3. ASK. Plant Feet "without having stepped this turn" and Overlord's Slam "standing still": Step ends the turn, so this is always true. -> "you didn't move on your last turn".
4. ASK. Dazed brings Vulnerable, and a crit/Block makes new Dazes: Earthquake (each crit Dazes target and neighbours) and Inner Trip (every blocked melee hit Dazes) can lock enemies forever. -> Neither can Daze an enemy that was Dazed by it last turn.
5. ASK. Inner Trip mastery gives Momentum, which no Warrior skill spends (dead unless with Rogue). -> gives a little Block instead.
6. ASK. Punch can be switched to Sharp (w-2): needs a new per-attack toggle and nothing in Warrior cares. -> park it.
7. Enemies have no Defense: "lowers Defense" (Earthquake) and "ignores Defense" (Bone Breaker, Guillotine) do nothing yet. -> build as written (Block-ignoring and Internal still matter); known, waits for balance.
8. Defense is Damage x 100/(100+Def): +1/+2 is nothing and Rebound (150% of Defense) would deal ~3. -> raise the stand-in Defense numbers (~+10, +20) (Claude's call).
9. Knockback resistance: only depth-5 flailers push the hero. -> "pushes on you are 1 tile shorter", tiny.
10. Grit "damage reduced/blocked this turn is added to your next melee hit": damage is taken after your action -> it carries to your next melee hit.
11. Overlord's Slam "Blunt and Internal": a hit has one nature -> Blunt.
12. Execution by Guillotine on bosses isn't specified -> bosses at half the threshold, like Burst Vein.

**New systems needed (none exist today):** a timed buff on the hero (stance: damage taken less, knockback immune); a "you blocked a melee hit" trigger moment; Step cooldown from a node; moved-last-turn tracking; execute (kill below % HP); ignoring Block on demand; a follow-up action unlocked by a hit (Bull Charge, a button with no loadout slot); "next Step Swift"/"next melee +30%" one-shot bonuses; extra damage from ranged hits only.

**For the planner:** check which of these new systems can be done as data on the existing trigger/perk/status layers (`src/logic/triggers.ts`, `battle.ts`, `statuses.ts`, `src/content/brawl.ts`, `tree.ts`, `treeLayout.ts`); check what a second weapon major (Lift Slam vs Flurry) does in the loadout; check the battle UI needs (buttons for a Swift line skill with PP, the Bull Charge follow-up, showing the stance). Verify the conflicts above against code and add any missed. Split steps so each axis is playable on its own.

## The user's answers (these replace the spec's defaults)

1. Boulder Toss: 2 **charges**, not PP. Each throw ends the turn (not Swift), one charge back every 3 turns, up to 2. Charges are a small general rule; PP stays "uses per turn" for Swift skills.
2. Plant Feet, Overlord's Slam: "if you didn't Step last turn".
3. Shared rule: after Dazed ends, the unit can't be Dazed again on its next turn; effects that would Daze it make it Vulnerable. Shown on the unit.
4. Defense effects built as written; "enemies with Defense" parked.
5. Bull Charge stays in one turn: a Boulder Toss that hits doesn't end the turn, the Swift charge is available, the turn ends with the next non-Swift action. A miss (a Keg only, or a shield pip) ends the turn.
6. Majors at par: Lift Slam = Punch (mastery ~+30%), excess in Hurl Down and Plant Feet; Boulder Toss = Punch; Grip Stance cooldown 2, 20% less damage + small Block, mastery 35%.
7. Inner Trip mastery: a little Block, not Momentum. Punch's Sharp switch: parked.

## Calls (approved)

A melee hit is "stopped" if Block soaks any of it. Rebound 50% of Defense, with higher Warrior Defense stand-ins. Grit carries only the last turn's blocked damage. Relentless Stride's two bonuses are spent together. Unstoppable returns a charge once per enemy per turn. Goal-less masteries get a simple count.

## Steps

1. Daze rest rule and its mark; w-1, w-2; the Warrior part of the tree screen.
2. Hold the Line (9 nodes).
3. Lift and Slam (9 nodes).
4. Boulders and Charge (5 nodes), charges as a general rule.
5. Wrap-up: masteries, Rogue unchanged, old saves load, short bot run, browser check, docs pass.
