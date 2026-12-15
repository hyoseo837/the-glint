# Master design (target direction)

The game this project is heading toward, adopted 2026-12-14 as a direction call. It wins over the current placeholder tree, augments and enemies, which will be replaced. The other design docs describe what is **built**; this one describes the **target**. When a milestone builds part of it, that part moves into the matching design doc and leaves here.

Every number in this file is a stand-in for the balance milestone. Systems are still built only when content needs them (`process.md`).

## Identity

- **Before the run, the tree and the 4-slot loadout decide how you fight.** One character, grown for a long time. You never lose a signature skill to bad luck.
- **In the run, augments amplify and chain what you already do.** They never replace the playstyle.
- **No trap builds.** Every build in every direction, all-in or one main plus one sub direction, can clear act 3 through skill.
- **No chance in combat.** Every result can be worked out before acting. Where an effect needs a target or a tile, it uses a fixed priority (most recent, nearest, then clockwise from the unit's front).
- **No extra turns.** Nothing changes the turn order or gives anyone another turn (co-op).

## Combat

Built in Combat core (`combat.md`, `stats.md`, `keywords.md`): the hex board, Swift and PP, Momentum, Block, crits from Vulnerable only, Dazed applying Vulnerable, back attacks as their own bonus.

- **Swift** is a skill tag: using the skill doesn't end your turn. **PP** is how many times a skill can be used in one turn; **cooldown** is how many turns between uses. Step is never Swift; few skills are.
- **The crit chain:** set up Dazed (or another direction's Vulnerable source) → Vulnerable → your next hit crits. Each direction should have its own way to apply Vulnerable, so builds don't all reduce to "kick into a rock".
- **Natures (Sharp / Blunt / Internal)** never change damage by themselves; Internal replaces Explosive. Only nodes, augments and enemies react to them; "ignores Defense/Block" is always a node's effect. Leanings: Sharp with multi-hit, Bleed and back attacks; Blunt with breaking Block, collisions and Dazed; Internal with armour-piercing nodes, explosions and status damage.
- **Damage over time (Bleed, poison, Burn)** is a status.
- **HP is the scarce resource.** Healing is rare: it lives in Cleric (the healing direction) and Warrior (getting hit is its game); elsewhere the same effects give Block. No generic lifesteal stat nodes. Healing outside fights stays augment-only.

## The meta tree

- **About 300 nodes** (decided 2026-12-14, replacing "about a thousand"): every node should mean something. The screen and rules already hold far more, so the tree can grow later.

- A central trunk, then **six directions** (Warrior, Rogue, Archer, Mage, Cleric, Engineer), each with **3-4 builds**. Directions can be mixed; hybrid nodes reward investing in two neighbours.
- **Node kinds:**
  - **Minor:** a small step (a number, a range, a link). Kept few; most power sits in majors.
  - **Major:** a skill, a rule change, or the foundation of a build. Has mastery.
  - **Capstone:** end of a build, bends a rule.
  - **Augment-unlock:** adds that direction's augments to this character's level-up pool. Does nothing on its own.
- Right after the tutorial the player can afford at least one major, so the first run already has an identity.
- The tree is edited between runs only, with little or no respec cost.
- The tree gives skills, rules and their numbers. Equipment gives stats. Augments are the run's engine.

## Directions and builds

The full tree (six directions, 8 capstones each, Cross-Hooks and 10 hidden nodes) is in `tree.md`.

## Loadout

4 skill slots plus the free attack, chosen before the run (already built, `progression.md`).

## The run and augments

- Three acts. One augment pick (out of 3) at each level-up, about 2 per act (already built, `run.md`).
- **Two pools:**
  - **Common:** always available.
  - **Direction:** unlocked by augment-unlock nodes. Only directions you've invested in for this character enter the pool, so the pool doesn't bloat as the account grows.
- **The 3 cards:** one common, one direction (common if none left), one from both, weighted toward tags shared with your loadout and owned augments. Never one you can't use this run; never one you hold.
- Act-based tier weights (stronger augments later in the run) are a balance-milestone question.

## Augment candidates

A reference list, not a build list: each is built when its direction is built. Rewritten for one action per turn (plus Swift), no chance, and Momentum.

### Common
| Name | Effect |
|---|---|
| Keen Edge | Sharp attacks deal +N. |
| Crushing Weight | Blunt attacks deal +N to a target with Block. |
| Deep Wounds | Internal hits deal +N. |
| Quick Hands | Your highest-cooldown skill has 1 less cooldown. |
| Light Footwork | If you moved earlier this turn or last turn, your next attack deals +N%. |
| Weak Spot | A crit gives 1 more Momentum. |
| Steady Guard | End your turn without spending Momentum: gain Block equal to N × Momentum (Momentum isn't spent). |
| Contagion | A dying enemy with 2+ statuses spreads them, shortened, to adjacent enemies. |
| Last Stand | At half HP or less, attacks deal +N%. |
| Opening Strike | Your first attack each fight deals +N%. |
| Slip Away | A kill makes your next Step Swift. |
| Overdrive | After using 2+ skills in one turn, all cooldowns tick 1 extra at turn end. |

### Direction
| Dir | Name | Effect |
|---|---|---|
| Warrior | Aftershock | A knockback collision deals N Blunt to units next to the impact. |
| Warrior | Rebound | Your Block soaking a whole hit makes your next attack apply Dazed. |
| Warrior | Momentum Push | Knockback +1 tile; +N% damage per tile pushed. |
| Warrior | Quake | Pushing 2+ enemies in one turn makes enemies within 1 of them Vulnerable and gives you Block N. |
| Rogue | Arterial Cut | Back attacks apply Bleed N. |
| Rogue | Blood Rush | The turn after Bleed ticks on an enemy, Sharp attacks on it deal +N%. |
| Rogue | Shadow Veil | A kill from behind makes you Hidden: enemies don't start attacks on you at their next decision. |
| Rogue | Relentless | Hitting the same enemy again (this turn through Swift, or on consecutive turns) deals +N each time. |
| Archer | Point Blank | Range 3+: +N% crit damage. Range 1: pushes 1 tile. |
| Archer | Snare Chain | An enemy triggering your trap lowers your highest cooldown by 1. |
| Archer | Barbed Tips | Straight-line shots also hit 1 tile behind the target for N%. |
| Archer | Marked Prey | Attacking without having moved this turn makes the target Vulnerable. |
| Mage | Sigil Resonance | Casting while standing on your own sigil: area +1. |
| Mage | Overload | A target hit by 2+ natures in one turn becomes Vulnerable. |
| Mage | Ley Draw | Ending the turn on your sigil restores 1 Mana. |
| Mage | Chain Sigil | An enemy dying on or pushed off your sigil sets it off for N in radius 1. |
| Cleric | Penance | Gaining a debuff gives Block N and +N% skill damage for 1 turn. |
| Cleric | Purging Light | Overhealing is dealt as damage to adjacent enemies. |
| Cleric | Shared Pain | Per debuff on you: take N% less damage (capped) and deal +N. |
| Cleric | Martyr's Light | At turn start with 2+ debuffs: copy your most recent debuff onto the nearest enemy (ties: clockwise from your front). |
| Engineer | Scrap Recall | Picking up Scrap makes each construct attack once. |
| Engineer | Overheat | Attacking at 5+ Momentum leaves a fire tile for 2 turns. |
| Engineer | Assembly Line | 1 Scrap appears in front of you at fight start; constructs +N% HP. |
| Engineer | Chain Detonator | A construct ending deals N Blunt in radius 1 and drops 1 Scrap. |

## Open

- Does the kill heal (3 HP) stay, given healing should be rare?
- Mage's Rewind (replacing "stop time") is a stand-in.
- Run-to-run variety: the tree and loadout are fixed per run, so most variety should come from encounters (enemy mixes, elites, bosses) once enemies are redesigned.
- Each common augment should help every build somewhere; a build with no matching commons is a soft trap. Each build gets at least one augment made for it.
- Swift stacking (Swift skills + PP + cooldown augments) must not make turns long: Swift stays rare.
