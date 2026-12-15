# The tree (target design)

The six directions of the meta tree, adopted 2026-12-14 (source: the director's design chat, "6대 방향 통합 스킬 트리 설계서"). This is the **target**; the built tree is in `progression.md`. Directions are built one at a time (Rogue first); what's built moves into `progression.md` and the combat docs. Every number here is a stand-in for the balance milestone. Costs: Minor 4, Major 6, Capstone 10 (stand-ins).

## Shared rules

- **Three layers:** (1) the skeleton: each direction has 3 axes ending in 8 capstones ("conclusions"; Warrior and Mage have 9, Rogue 10). Paths only split, never merge, and every path ends in its own capstone (D-196); (2) the glue: Cross-Hook minors that reward a second direction, and 10 hidden nodes unlocked by owning two builds; (3) the flesh: clusters of minor nodes spread through the tree, added later (Layer 3, about 300-400 nodes in total).
- **No forced splash:** no build needs a toll node from another direction; other directions are attractive alternatives.
- **Majors open, minors strengthen** (reaffirms D-097): a major adds a mechanic and starts roughly at par with the basic option it replaces (e.g. Flurry ≈ Punch); the minors around it make that mechanic strong.
- **Measured trade-offs:** ordinary growth and alternative-nature nodes are pure upgrades; only keystones, main branches and rule-breaking capstones carry a clear cost.
- **The 4 skill slots stay:** few nodes add buttons. Only 3 hidden nodes merge two skills into one slot. Engineer is the exception: its nodes can add skill slots (decided 2026-12-14).
- **Crits:** only on Vulnerable targets. No node grants a crit directly; where a node "guarantees a crit", it applies Vulnerable just before its hit instead.
- **Back attack:** a hit from the 3 tiles behind the target gets a separate bonus (+25% in this design; the code has +50% as a stand-in).
- **Natures: Sharp, Blunt, Internal** (Internal replaces Explosive). A nature never changes damage by itself; it's a tag that nodes, augments and enemies react to. "Ignores Defense / Block" is always a specific node's effect, never the nature's.
  - Sharp: Bleed, cutting, multi-hit. Blunt: knockback, collisions, Dazed. Internal: damage that a node lets through armour, explosions, status damage.
- **No movement stat.** Step is one tile and not Swift. Where this design said "+1 movement", a node makes a Step Swift; where it said "-1 movement" or "move only 1 tile", the cost is a Step cooldown: Step gets +1 turn of cooldown (usable every other turn).
- **Healing is rare.** Block (soaks its amount of damage) is the normal defence. Healing lives in **Cleric** (the healing direction) and **Warrior** (getting hit is its game). Elsewhere, effects that healed now give Block.
- **No chance.** Where an effect picks a status, a target or a tile, it uses a fixed order (named in the node), then nearest, then clockwise from the unit's front.
- **No extra turns.** Nothing stops or skips the enemy turn. Delaying one enemy's telegraphed action is allowed (like a kick resetting the Duelist's combo).
- **Resources:** Mana (spells, refills each turn), PP (uses per turn), Momentum (combat fuel), Scrap (Engineer only).
- **New statuses and things this design needs** (built with their direction): Bleed, Burn, Chill (moves only every other turn), Freeze (can't act), impaled (stacks, more damage taken), turncoat (attacks its own side), Grace (stored overheal), heat (Engineer weapon stacks), smoke tiles, talisman tiles, snares, turrets, beacons, Scrap, the headshot counter.

## Layer 3: filling the tree (principles, 2026-12-14)

**Target size: about 300-400 nodes** (the skeleton is about 170; Layer 3 adds about 130-230, roughly 4-8 clusters per direction). The structure and screen already hold far more, so clusters can be added later if the tree feels small.

"Layer 3" is when it's built (after the directions' skeletons, before or with balance), not where: clusters sit everywhere in the tree. Leave room for them when building each direction.
- **Near the trunk:** shared clusters (HP, Block), reached early.
- **Along each axis:** that axis's mechanic cluster.
- **Where an axis branches:** clusters that make the choice of side matter.
- **Near capstones:** oath nodes and exclusive choices.
- **At a direction's edge, facing its neighbour:** link clusters (e.g. Rogue's edge toward Archer: +damage to impaled enemies).

- **Clusters and notables:** 3-5 minors around a mid-sized notable. Clusters are made from templates and reused:
  - **Shared clusters** (any direction): plain growth such as Max HP, Block, Power.
  - **Mechanic clusters** (only in directions that use the mechanic): Bleed in Rogue, knockback in Warrior, and so on. Directions must not become alike (D-105).
  - **Link clusters** (in directions that *lack* the mechanic): e.g. "+damage to Burning enemies" in Warrior or Rogue, inviting a second direction. Place them on side branches, not required paths; widen the condition with the direction's own mechanic where it fits ("Burning or Bleeding"); and give augments and items some sources of each status, so a link node can come alive in a lucky run or next to a co-op ally.
- **Exclusive choices:** a few strong nodes far from the root where you pick one of two or three. The whole tree is visible, but one character owns only one path through it.
- **Oath nodes** (a fourth node kind): a penalty only, placed right before a strong node, the price of reaching it. The penalty applies only when that build's skills are brought (like upgrades of a skill left at home). Oath nodes have mastery that shrinks the penalty with use, so a long-grown character outgrows its weakness. Drawn distinctly. This changes "every pick only adds" to "every pick only adds, except an oath's price inside its own build".
- **Clusters make a major strong** (the shared rule above): its major starts at par, the cluster around it is where it grows. Example, the Rogue Flurry cluster: minors adding damage per Flurry hit; a 4th hit as a deep node on axis 3-A.
- **Not chosen:** fog over unseen parts of the tree (it gets in the way of planning a build). *Later ideas:* an endless outer ring of small repeatable growth; socket nodes for jewels found in runs.

---

## 1. Warrior: frontal fights, toughness, slam then finish

*The built Warrior (`progression.md`, `combat.md`) will be reworked to this design in a later milestone. Until then the built rules stand.*

Wins head-on: takes hits, sets up Dazed + Vulnerable, then breaks the target. Minors along every route add Max HP, Block and knockback resistance. Mostly Blunt; Internal (Bone Breaker, Tremor) as an alternative. No ranged tools. One of the two directions allowed to heal (getting hit is its game), kept modest.

**Structure:** paths only split, never merge; every path ends in its own capstone (9). Every path passes at least 3 majors before its capstone. Brought skills: Lift Slam (replaces the free attack) plus three actives (Grip Stance, Shoulder Ram, Heavenly Throw). 116 nodes: 18 majors, 9 capstones, 4 oaths, 6 Cross-Hooks, 79 minors.

**Wording rule used here:** "if you didn't Step last turn" (holding your ground) is the condition for standing-still bonuses on attacks, since a Step ends the turn.

### Paths

```
Entry (6 minors): w-1 Wrestler's Build (start of all three axes); side branches w-2 .. w-6

Axis 1 Hold the Line (38)
w-1 → [M1] Grip Stance
  ├ 1-A Gatekeeper:   [M2] Iron Skin → [M3] Bulwark Guard → w-cross-1 → [Oath] Oath of Stillness → ★1 Gatekeeper
  └ 1-B Counter:      [M4] Thorns
       ├ 1-B-1 Trip:  [M5] Outer Trip → ★2 Inner Trip
       └ 1-B-2 Grudge: [M6] Grudge → w-cross-4 → [Oath] Reckless Spirit → ★3 Echoing Body

Axis 2 Lift and Slam (36)
w-1 → [M7] Lift Slam
  ├ 2-A Earth and Bone: [M8] Hurl Down
  │    ├ 2-A-1 Quake: [M9] Tremor → w-cross-5 → ★4 Earthquake
  │    └ 2-A-2 Bone:  [M10] Bone Breaker → ★5 Champion's Guillotine
  └ 2-B Grappler:     [M11] Plant Feet → [M12] Clinch → w-cross-2 → [Oath] Wide Open → ★6 Heavenly Throw

Axis 3 Ram and Charge (36)
w-1 → [M13] Shoulder Ram
  ├ 3-A Billiards:    [M14] Collision Shrapnel → [M15] Breaker of Lines → w-cross-3 → ★7 Billiards
  └ 3-B Pursuit:      [M16] Relentless Stride
       ├ 3-B-1 Siege: [M17] Vanguard Breach → w-cross-6 → ★8 Siege Juggernaut
       └ 3-B-2 Bull:  [M18] Frenzied Charge → [Oath] Reckless Charge → ★9 Bull Charge
```

### Majors and capstones
Tags: (kept) as built, (promoted) was a minor, (new).

**Axis 1: Hold the Line**
- **[M1] Grip Stance** (kept): active, Swift, PP 1, cooldown 2. This turn take 35% less damage and can't be pushed; gain Block 10 when your action ends. *Mastery (30):* 45%.
- **[M2] Iron Skin** (promoted): Max HP +20, Defense +2; take 3% less damage per point of Defense (max 24%). *Mastery (40 hits taken):* Defense +1, and half the reduction applies against defence-ignoring hits.
- **[M3] Bulwark Guard** (new): a turn without a Step arms Bulwark: Block 8 when your action ends, and the first hit on you this enemy turn deals 30% less. *Mastery (25):* +2 Defense until the enemy turn ends.
- **[Oath] Oath of Stillness:** Step cooldown +1; Dash-type movement halved. *Mastery (30 turns ended in place):* the Step cooldown penalty goes.
- **★1 Gatekeeper** (new): zone of control. An enemy that starts its turn adjacent to you and moves away, or moves from one tile next to you to another, takes a free 100% Blunt hit and stops there (rooted 1 turn). In co-op, single hits aimed at an ally adjacent to you hit you instead, for 50% less. Immune to forced movement. *Mastery (25 zone hits):* zone hits make their target Vulnerable.
- **[M4] Thorns** (promoted): when an adjacent enemy hits you in melee (even into Block), it takes Blunt equal to 150% of your Defense. *Mastery (35):* ignores its Defense, and +1 Momentum per hit (once per enemy per turn).
- **[M5] Outer Trip** (promoted): stopping a melee hit with Block or damage reduction pushes the attacker 1 and makes it Vulnerable for 1 turn. *Mastery (20):* tripped enemies are Chilled next turn.
- **★2 Inner Trip** (reworked): when Block stops a whole melee hit, the attacker is Dazed (so Vulnerable); your first melee hit on it next turn makes it Vulnerable again just before landing, with +50% Crit Damage. *Mastery (20 crits):* crits on enemies it Dazed give +1 Momentum and Block 6 (once per enemy per turn).
- **[M6] Grudge** (promoted): damage you take or block during the enemy turn is stored as Grudge (up to 50% of Max HP); your next melee hit adds 60% of it as Blunt and empties it. *Mastery (25):* 90%.
- **[Oath] Reckless Spirit:** Block gained -40%. *Mastery (20 kills after being hit):* -15%.
- **★3 Echoing Body** (reworked): each hit on you sends 100% of its original damage as Internal, ignoring defence, to every adjacent enemy; at half HP or less it's doubled and heals you 15% of the damage dealt (once per turn). *Mastery (15 kills):* radius 2.

**Axis 2: Lift and Slam**
- **[M7] Lift Slam** (reworked): replaces Punch. 100% Blunt to an adjacent enemy, knockback 1; colliding with a wall, obstacle or unit Dazes it (so Vulnerable). *Mastery (20 collisions):* 135%.
- **[M8] Hurl Down** (promoted): an enemy slammed into a wall or obstacle loses 2 Defense for the fight; a breakable obstacle breaks, and the enemy is made Vulnerable again. *Mastery (25):* +30% Crit Damage, and collisions deal 40% Blunt to adjacent enemies.
- **[M9] Tremor** (promoted): each hit on a Dazed enemy sends 60% Internal to every enemy adjacent to it and makes them Vulnerable for 1 turn. *Mastery (25):* 85%, and they lose 1 Defense.
- **★4 Earthquake** (reworked): each melee crit Dazes the target and every adjacent enemy (so Vulnerable; units just out of Dazed only become Vulnerable) and lowers their Defense by 2 for the fight. *Mastery (25):* also 80% Internal ignoring defence to all of them.
- **[M10] Bone Breaker** (promoted): melee crits on Vulnerable enemies also count as Internal, ignore Defense, and get +40% Crit Damage. *Mastery (30):* +2 damage per point of the target's Defense.
- **★5 Champion's Guillotine** (reworked): a melee crit on a Dazed and Vulnerable enemy ignores Defense and Block; if it leaves the target at 30% HP or less, it dies. *Mastery (15 executions):* 40%, and +1 Momentum per execution (once per turn).
- **[M11] Plant Feet** (promoted): if you didn't Step last turn, melee attacks deal +35% and you can't be pushed. *Mastery (30):* the first such attack each turn makes its target Vulnerable just before it hits.
- **[M12] Clinch** (new): your melee hits root their target 1 turn (it can't step away from you), and you take 20% less damage from enemies you've rooted. *Mastery (30):* clinched enemies lose 2 Defense while rooted.
- **[Oath] Wide Open:** after Heavenly Throw, you can't use Swift skills next turn and take +20% damage until your next turn. *Mastery (15 throws that Daze two):* the damage penalty goes.
- **★6 Heavenly Throw** (new): an active skill (PP 1, cooldown 2, 2 Momentum). Grab an adjacent enemy and throw it up to 3 tiles in a straight line, over units. It lands on the chosen tile; if a unit is there, both take 200% collision damage and are Dazed (so Vulnerable), and the one already there is pushed 1. Landing on an empty tile next to a wall or rock collides with it. *Mastery (15):* range 4, and a thrown enemy that kills another refunds the cooldown.

**Axis 3: Ram and Charge**
- **[M13] Shoulder Ram** (kept): active, 2 charges (one returns every 3 turns; each use ends the turn). 100% Blunt to an adjacent enemy, knockback 3. A Ram into a wall or obstacle doesn't Daze by itself. *Mastery (30):* knockback 4.
- **[M14] Collision Shrapnel** (promoted): an enemy pushed by Shoulder Ram or Kick that collides with a wall, obstacle or unit sends 60% Sharp shrapnel to every enemy around the impact and becomes Vulnerable for 1 turn. Shrapnel never hurts you. *Mastery (25):* 90%, and shrapnel makes its targets Vulnerable too.
- **[M15] Breaker of Lines** (new): melee hits on an enemy pushed this turn ignore its Defense and get +35% Crit Damage. *Mastery (25):* killing an enemy pushed this turn returns a Ram charge (once per enemy per turn).
- **★7 Billiards** (new): when a pushed enemy hits another unit, the push carries on: the hit unit flies the remaining tiles in the same line, and the first one stops. Every unit in the chain takes collision damage. A chain that kills returns a Ram charge (once per turn). *Mastery (20 chains of 3+):* each unit in a chain is Vulnerable.
- **[M16] Relentless Stride** (promoted): right after a Ram or Kick, your first Step toward the enemy you pushed is Swift, and your next melee hit on it deals +30%. *Mastery (25):* +1 Momentum on that Step (once per turn).
- **[M17] Vanguard Breach** (new): a melee hit (Lift Slam, Ram or Kick) after moving 2+ tiles in a straight line this turn breaks half the target's Block and pushes every other adjacent enemy 1. *Mastery (25):* the target is made Vulnerable just before the hit (once per enemy per turn).
- **★8 Siege Juggernaut** (new): your Steps and straight runs go through breakable obstacles, breaking them; each break gives +40% to your next attack and +1 Momentum (once per turn). Attacks ignore 2 Defense per tile you moved this turn. *Mastery (20 breaks):* every Step on a fight's first turn is Swift.
- **[M18] Frenzied Charge** (new): on a turn you Ram, Lift Slam is Swift (once per turn); Lift Slam on the enemy you just Rammed deals +35%. *Mastery (20 combos):* +1 Momentum per combo (once per enemy per turn).
- **[Oath] Reckless Charge:** +20% damage from ranged hits. *Mastery (20 charge kills):* +5%.
- **★9 Bull Charge** (kept): Shoulder Ram can target an enemy up to 3 tiles away on a clear straight line (you run up, then ram). A Ram that hits doesn't end your turn: chase and Ram again, or Lift Slam; the turn ends with your next action that is neither a hitting Ram nor Swift. *Mastery (15 kills):* a charging Ram makes its target Vulnerable just before it hits.

### Minors

**Entry (6):** w-1 Wrestler's Build: Max HP +15, Crit Damage +15%. w-2 Sturdy Legs, Edged Hand: Defense +1, knockback resistance +1, Block gained +15%; Punch can be switched to Sharp *(the toggle is parked until something reacts to it)*. w-3 Iron Shins: Kick +40% (Blunt) and pushes 1 further. w-4 Battle Breath: if you were hit or blocked this turn, heal 15% of HP lost this turn when your action ends. w-5 Fighting Stance: +20% melee damage if you didn't Step last turn. w-6 Golden Armour: per 50 gold held, Max HP +3 (max +30) and +1 to the Block you gain when your action ends (max +6).

**Axis 1 (25)**
- M1 Grip Stance: Practised Stance (Grip Stance Block +6; cooldown never below 2); Steel Muscle (Grip Stance gives Block equal to 6% of Max HP, 3 times per fight); Low Centre (+1 Momentum per hit taken during Grip Stance, once per enemy per turn); Glare (adjacent enemies' next attacks deal -15%).
- M2 Iron Skin: Stone Body (Defense +2, Dazed on you lasts 1 turn less, min 1); Unbroken Will (at half HP or less, Block equal to twice your Defense when your action ends); Iron Jaw (no single hit takes more than 25% of your Max HP); Heavy Armour (Max HP +25, knockback resistance +1).
- M3 Bulwark Guard: Firm Line (+20% melee damage while Bulwark is armed); Raise Shields (Bulwark Block +6); Focused Guard (a turn you use Grip Stance arms Bulwark even if you Stepped); Unmoving (melee attackers hitting you while Bulwark is armed are Chilled next turn); Hold the Gate (+1 tile of zone while Bulwark is armed: enemies two tiles away count as adjacent for zone hits).
- M4 Thorns: Sharp Studs (Thorns can be Sharp, +50%); Shock Absorb (enemies hurt by Thorns deal -15% next attack); Draw Fire (adjacent enemies' telegraphed actions turn toward you when your action ends); Spiked Wall (Block 4 per adjacent enemy when your action ends).
- M5 Outer Trip: Gap Kick (a trip also deals 50% of Kick as Blunt); Off Balance (a tripped enemy that collides loses 2 Defense for the fight); Ready Guard (the turn after Grip Stance, Block 6 when your action ends); Exploit (+25% Crit Damage on enemies made Vulnerable by a trip).
- M6 Grudge: Boiling Blood (+30% Crit Damage with 15+ Grudge); Price of Pain (at your next turn start, heal 25% of the HP that built Grudge); Overwhelming Spirit (a Grudge release makes its target Vulnerable just before it hits); Unyielding (a Grudge kill gives Block equal to 8% of Max HP).

**Axis 2 (24)**
- M7 Lift Slam: Strong Back (+25% Lift Slam); Big Throw (Lift Slam knockback 2); Crushing Impact (+100% collision damage); Repeat Slam (+1 Momentum when Lift Slam Dazes, once per enemy per turn).
- M8 Hurl Down: Footlock (enemies that collide are Chilled next turn); Domino (two enemies colliding both take 50% Blunt); Takedown Kick (Kick collisions deal +100% damage); Battle Surge (a wall collision gives Block 6 when your action ends).
- M9 Tremor: Spreading Crack (enemies hit by Tremor are Chilled next turn); Resonance (Tremor hitting 2+ gives 1 Momentum, once per turn); Collapse (+30% Lift Slam on Dazed enemies); Earth's Roar (Tremor reaches the 3 nearest enemies within 2 instead of the adjacent 6).
- M10 Bone Breaker: Armour Crush (Bone Breaker strips Block at double rate first); Vital Blow (+35% Crit Damage on Dazed enemies); Bloodlust (a Bone Breaker kill gives Block equal to 10% of Max HP); Crushing Blow (Lift Slam on a Vulnerable enemy removes one shield before damage).
- M11 Plant Feet: Mountain's Weight (attacks ignore 3 Defense if you didn't Step last turn); Gather Strength (ending a turn without moving: +40% to your first melee hit next turn); Unshaken (holding your ground, pushes go 1 further); Heavy Guard (Block 7 when your action ends if you didn't Step this turn).
- M12 Clinch: Bear Hug (+20% melee damage on rooted enemies); Tight Grip (Clinch roots 2 turns, 1 on bosses); Lever (pushes on rooted enemies go 1 further); Brace Against (Block 6 when your action ends if a rooted enemy is adjacent).

**Axis 3 (24)**
- M13 Shoulder Ram: Steel Shoulder (+30% Ram); Quick Breath (a Ram charge returns every 2 turns); Reserve Strength (Ram max charges +1, to 3); Shockwave (a Ram also pushes other adjacent enemies 1).
- M14 Collision Shrapnel: Accelerated Impact (+35% collision damage per tile pushed); Shattered Bones (shrapnel targets lose 2 Defense for the fight); Bank Off (a pushed enemy that hits a wall at an angle slides 1 tile along it, by a fixed rule shown when aiming); Impact Stun (shrapnel targets are Chilled next turn).
- M15 Breaker of Lines: Chasing Blow (+25% damage to enemies pushed this turn); Disable (enemies pushed this turn deal -25% next attack); Rubble (colliding an enemy through an obstacle gives Block 10 when your action ends); Breakthrough (+35% Crit Damage on enemies at 0 Defense).
- M16 Relentless Stride: Unstoppable Stride (your first Step each turn is Swift); Momentum of the Charge (+12% Ram and Lift Slam per tile moved this turn); Kick Follow-up (a Kick right after a Ram is Swift, once per turn); Advance (stepping into the tile a pushed enemy left gives Block 5 when your action ends).
- M17 Vanguard Breach: Impact Armour (moving 3+ tiles this turn gives Block 8 when your action ends); Line Pressure (enemies pushed by Vanguard Breach are Chilled next turn); Momentum Guard (a Vanguard Breach hit gives Block 6, once per turn); Crushing Advance (Kick after a 2+ tile straight move pushes 1 further).
- M18 Frenzied Charge: Double Ram (a second Ram in one turn deals +40%); Raging Power (+35% Crit Damage on Ram and Lift Slam at 4+ Momentum); Bloody Charge (hurting 2+ enemies this turn gives Block 8 when your action ends); Endless Drive (landing both Ram and Lift Slam this turn gives +1 Momentum next turn).

**Cross-Hooks (6)**
- w-cross-1 [Diamond Echo] (1-A; Cleric, Mage): if you healed this turn or carry a debuff, heal 50% of the damage your Block or reduction stopped and gain 1 Mana (once per turn).
- w-cross-2 [Shatter Echo] (2-B; Mage, Archer, Rogue): a melee crit on a Burning, Frozen, impaled, Bleeding or Vulnerable enemy deals +25% Internal per such status.
- w-cross-3 [Meteor Strike] (3-A; Mage, Archer, Engineer; replaces Meteor Toss): an enemy you Ram or Lift Slam into (or past) a talisman tile, snare, beacon or turret sets it off for 100% Internal more and gives 1 Momentum (once per device per turn).
- w-cross-4 [Blood Spirit] (1-B-2; Rogue, Cleric): on a turn with Bleed or self-damage, your reflected damage (Thorns, Echoing Body) deals +35% and adds 1 Bleed.
- w-cross-5 [Crush and Bind] (2-A-1; Archer, Mage): pushing a rooted, Frozen or Dazed enemy with Lift Slam or Kick triggers a wall collision on the spot.
- w-cross-6 [Overheated Ram] (3-B-1; Engineer): passing next to your turret or beacon, or pushing an enemy in front of one, makes it pulse once and adds 50% Internal to your next attack (once per turn).

### New systems this Warrior needs
- **Breakable obstacles:** some obstacles break when units are slammed or run into them (also needed by Engineer).
- **Chain pushes:** a pushed unit hitting another sends it on down the line (Billiards); pushes can slide along a wall (Bank Off).
- **Zone of control:** a free hit that stops an enemy moving away from or around you (Gatekeeper).
- **Throwing enemies:** pick a unit up and land it on a chosen tile, over units (Heavenly Throw).
- **Per-turn trackers:** enemies pushed this turn; tiles moved this turn; Grudge (damage taken and blocked during the enemy turn).
- **Telegraph redirection:** turning adjacent enemies' telegraphed actions toward you (Draw Fire).

---

## 2. Rogue: speed, smoke, multi-hits and blood

*The built Rogue (`progression.md`) will be reworked to this design in two milestones: **A** (axes 1 and 3: Bleed, Evasion Charges, Shadow Decoy) and **B** (axis 2: smoke, turncoat, Loaded Coin). Until then the built rules stand.*

Gets behind enemies with quick moves and Swift, breaks fights open with smoke, and splits into a Sharp multi-hit engine and an Internal blood-letting build. Minors along every route add back-attack damage, armour bypass and Crit Damage.

**Structure:** paths only split, never merge; every path ends in its own capstone (10). Every path passes at least 3 majors before its capstone. Brought skills: Flurry (replaces the free attack) plus four actives (Shadow Leap, Phantom Decoy, Smoke Bomb, Throwing Knife). Shadow Swap, the coin's Swift flip and Throw Loot are conditional extra buttons outside the 4 slots, shown next to the skill squares only while usable. 117 nodes: 19 majors, 10 capstones, 4 oaths, 6 Cross-Hooks, 78 minors.

### Paths

```
Entry (6 minors): r-1 Light Feet (start of all three axes); side branches r-2 .. r-6

Axis 1 Shadow Leap (34)
r-1 → [M1] Shadow Leap
  ├ 1-A Chain Pierce:  [M2] Piercing Slash → [M3] Sprint → r-cross-1 → [Oath] Shadow Pact → ★1 Endless Shadow
  └ 1-B Mirage:        [M4] Mirage
       ├ 1-B-1 Decoy:  [M5] Phantom Decoy → ★2 Phantom Counter
       └ 1-B-2 Pickpocket: [M6] Pickpocket → r-cross-4 → ★3 Master Thief

Axis 2 Smoke and Confusion (40)
r-1 → [M7] Smoke Bomb
  ├ 2-A Madness and Rot: [M8] Hallucinogen Mist
  │    ├ 2-A-1 Betrayal: [M9] Incite Fog → ★4 Fog of Betrayal
  │    └ 2-A-2 Rot:      [M10] Corrosive Mist → ★5 Choking Cloud
  └ 2-B Ambush and Coin: [M11] Ambush Veil
       ├ 2-B-1 Stalker:   [M12] Lurk → r-cross-3 → [Oath] Exposed → ★6 Unseen
       └ 2-B-2 Coin:      [M13] Loaded Coin → r-cross-5 → ★7 Gilded Trickster

Axis 3 Flurry and Blood (37)
r-1 → [M14] Flurry
  ├ 3-A Bleed Engine: [M15] Serrated Edge → [M16] Killing Flow → r-cross-2 → [Oath] Single-Strike Seal → ★8 Blood Storm
  └ 3-B Vitals:       [Oath] Price of Self-Harm → [M17] Vital Point
       ├ 3-B-1 Burst:   [M18] Pressure Point → r-cross-6 → ★9 Burst Vein
       └ 3-B-2 Knives:  [M19] Throwing Knife → ★10 Shadow Needle
```

### Majors and capstones
Tags: (kept) unchanged from the built version, (promoted) was a minor, (new).

**Axis 1: Shadow Leap**
- **[M1] Shadow Leap** (kept): active, PP 2, cooldown 2, 1 Momentum. Dash 2-3 tiles in a straight line through enemies, 85% Sharp to each enemy passed. *Mastery (30 passes):* range 4.
- **[M2] Piercing Slash** (new, the Genji path): each further enemy passed in one leap takes more (+0%, +25%, +50%...). Enemies passed get an afterimage mark for 1 turn; passing a marked enemy again this turn makes it Vulnerable just before the hit. *Mastery (25 marks set off):* setting off a mark also adds 1 Bleed.
- **[M3] Sprint** (new): moving 2+ tiles in a turn (Leap or Steps) arms Sprint: your next melee attack makes its target Vulnerable just before it hits and pushes it 1. *Mastery (30):* a Sprint push that collides Dazes (and so makes Vulnerable).
- **[Oath] Shadow Pact:** take +20% damage. *Mastery (25 hits avoided by Evasion Charges or shields):* +10%.
- **★1 Endless Shadow** (reworked): a crit or kill on Shadow Leap's path gives back 1 Momentum and 1 PP (once per enemy per turn). Enemies passed lose 1 Defense for the fight (max 4). *Mastery (3 leaps in one turn, 15 times):* each leap kill gives +35% to your next melee attack or Throwing Knife.
- **[M4] Mirage** (promoted): start each fight with 1 Evasion Charge (max 2; one returns every 3 turns). A single hit of at least 10% of your Max HP (stand-in: 8+) spends a charge: the hit does nothing and you move to the empty tile behind the attacker (else beside it, clockwise first). *Mastery (20):* the attacker becomes Vulnerable for 1 turn.
- **[M5] Phantom Decoy** (new): active, Swift, PP 1, cooldown 3, 1 Momentum. Leave a shadow decoy (1 HP, counts as your ally, lasts 2 turns) on your tile and Step 1 tile. When you attack in melee, the decoy also hits an adjacent enemy for 50% Sharp. *Mastery (25):* the decoy's hits always count as back attacks.
- **★2 Phantom Counter** (reworked): whenever an Evasion Charge or a shield stops a hit, a decoy appears behind the attacker (if you have none), and you and the decoy counter together: the attacker is made Vulnerable just before the hits, 120% Sharp. *Mastery (20):* +1 Momentum per counter (once per enemy per turn).
- **[M6] Pickpocket** (new): passing an enemy with Shadow Leap, or a back attack, steals its weapon: its telegraphed attack this turn is cancelled (it recovers next turn), and you hold **Loot** of that weapon's nature (max 2). Each enemy can be robbed once per 3 turns. While you hold Loot, **Throw Loot** appears as a conditional extra button: throw one at an enemy within 3 for 120% damage of its nature, with the nature's effect (Sharp: 1 Bleed; Blunt: push 1; Internal: ignores Defense). *Mastery (25 thefts):* hold 3.
- **★3 Master Thief** (new): Throw Loot is Swift; throwing a weapon back at its owner Dazes it (so Vulnerable); a kill with thrown Loot steals from the nearest enemy (once per turn). *Mastery (20 kills with Loot):* start each fight holding 1 Blunt Loot (a rock).

**Axis 2: Smoke and Confusion**
- **[M7] Smoke Bomb** (kept): active, Swift, PP 1, cooldown 3. A tile within 3 and its 6 neighbours become smoke for 2 turns. Enemies on smoke can't use ranged attacks and are Vulnerable. *Mastery (25 kills in smoke):* 3 turns.
- **[M8] Hallucinogen Mist** (promoted): an enemy starting its turn on smoke becomes turncoat: it attacks its nearest ally (ties: clockwise from its front) with its basic attack. *Mastery (25):* both the turncoat and the ally it hits become Vulnerable for 1 turn.
- **[M9] Incite Fog** (new): each turncoat hit extends the smoke under the turncoat by 1 turn and gives you 1 Momentum (once per enemy per turn). *Mastery (20):* turncoat attacks deal +35%.
- **★4 Fog of Betrayal** (reworked): when an enemy in smoke hits an ally or dies, the smoke spreads 2 tiles toward the nearest enemy (ties: clockwise from its front). An enemy dying in smoke explodes for 20% of its Max HP as Internal, ignoring defence. *Mastery (20):* enemies caught in the explosion turn turncoat for 1 turn.
- **[M10] Corrosive Mist** (promoted): an enemy ending its turn on smoke takes 40% Internal ignoring Defense and loses 1 Defense for the fight (max 4). *Mastery (40):* +60% against Bleeding enemies.
- **★5 Choking Cloud** (reworked): each of your hits on an enemy in smoke sets off its corrosion and Bleed once more; enemies in smoke can't heal or gain Block. *Mastery (30):* when your action ends (before enemies act), gain Block 5 per enemy standing on smoke.
- **[M11] Ambush Veil** (promoted): every attack you make while standing on smoke counts as a back attack. *Mastery (30):* standing on smoke when your action ends gives Block 8.
- **[M12] Lurk** (new): starting your turn on smoke makes you **Hidden**: enemies deciding their next action don't start attacks aimed at you (they keep moving). Attacking ends Hidden after the attack. *Mastery (20 kills from Hidden):* Smoke Bomb on your own tile costs no PP once per fight.
- **[Oath] Exposed:** while not on smoke, take +20% damage. *Mastery (25 kills from Hidden):* +10%.
- **★6 Unseen** (new): attacks from Hidden get +60% Crit Damage; a kill from Hidden doesn't end Hidden and leaves smoke on the target's tile (2 turns). *Mastery (20):* Hidden also starts when you end your action on smoke.
- **[M13] Loaded Coin** (new, the coin path): starts each fight on heads; each Step or Swift skill flips it. Heads: your next attack makes its target Vulnerable just before it hits and gets +25% Crit Damage. Tails: if your next attack hits, gain Block 1 per 40 gold held when your action ends (max 15). *Mastery (50 flips):* the first flip each turn gives 1 Momentum.
- **★7 Gilded Trickster** (new): flipping the coin twice or more in one turn makes both faces active for the rest of that turn; +8% damage per 100 gold held (max +40%). *Mastery (20):* with 300+ gold, every Step on the first turn of a fight is Swift.

**Axis 3: Flurry and Blood**
- **[M14] Flurry** (kept): replaces the free attack. 2 hits of 50% Sharp on one adjacent enemy (100% total). *Mastery (40 crits):* 3 hits.
- **[M15] Serrated Edge** (promoted): a Sharp crit adds 1 Bleed (3 turns; at the end of the enemy's turn, 25% Internal per stack; max 5 stacks). *Mastery (40 stacks):* attacks on enemies with 3+ Bleed ignore 3 Defense.
- **[M16] Killing Flow** (promoted): landing 3+ hits on the same enemy in a turn gives 1 Momentum (once per enemy per turn). *Mastery (25):* landing 5+ hits in a turn makes your next skill cost 1 less PP (once per turn).
- **[Oath] Single-Strike Seal:** single-hit attacks deal -35%. *Mastery (25 attacks of 4+ hits):* -15%.
- **★8 Blood Storm** (reworked): Flurry's last hit keeps the target Vulnerable, then strikes once more per hit landed this turn for 40% Sharp; every 2 extra strikes set off 1 Bleed stack at once. *Mastery (20 kills):* the extra strikes are Internal, and 50% of overkill passes to the nearest enemy (ties: clockwise from its front).
- **[Oath] Price of Self-Harm:** at the start of your turn take 6% of current HP as Internal. *Mastery (30 turns survived with it):* 3%.
- **[M17] Vital Point** (promoted): the last hit of every melee attack is Internal, ignores Defense and Block, and deals +25%. *Mastery (20 last-hit crits):* on a turn you hurt yourself, a last-hit crit gives Block equal to 15% of HP lost.
- **[M18] Pressure Point** (promoted): an enemy hurt by Internal gains half Block for 2 turns; against enemies at half HP or less, your first hit is also Internal. *Mastery (40):* +25% Internal against them.
- **★9 Burst Vein** (reworked): every 3 Internal hits on one enemy burst it for 16% of its Max HP (bosses 8%), ignoring defence, and Daze it (so it's Vulnerable). Adjacent enemies take 50% of the burst and 2 Bleed. You gain Block equal to half the burst. *Cost:* Sharp and Blunt attacks deal -35%. *Mastery (15 at 40% HP or less):* every 2 hits.
- **[M19] Throwing Knife** (promoted): active, Swift, PP 2. 60% Internal to an enemy within 4. If the target has a wall, obstacle or another enemy behind it, the knife bounces once to the next adjacent enemy (clockwise from the front). *Mastery (25 bounces):* bounced knives always count as back attacks and add 1 Bleed.
- **★10 Shadow Needle** (reworked): a knife that hits from behind or hits a Vulnerable enemy gives back 1 PP (once per enemy per turn) and splits onto every enemy adjacent to the target (Internal and Vulnerable), setting off 1 Bleed stack on each. *Mastery (25):* range 5, split knives +25%.

### Minors

**Entry (6):** r-1 Light Feet: back attacks +15%, Crit Damage +15%. r-2 Weak Spot, Pommel Strike: back attacks make the target Vulnerable; Kick +40% (Blunt). r-3 Shadow Cloak: if you Stepped or Dashed this turn, Block 5 when your action ends. r-4 Read Weakness: +12% damage to Vulnerable enemies. r-5 Nimble Body: Max HP +10, +15% Crit Damage from behind. r-6 Weight of Gold: +1 damage per 50 gold held (max +12).

**Axis 1 (22)**
- M1 Shadow Leap: Instant Footwork (Shadow Leap is Swift); Behind the Lines (stopping behind a passed enemy makes it Vulnerable, back attacks +25%); Feint (enemies passed turn their telegraphed action 180°); Shadow Wall (Block 4 per enemy passed).
- M2 Piercing Slash: Flash Chain (passing 2+ in one leap lowers its cooldown by 1, once per turn); Mark Harvest (each mark set off adds +4 to the Block you gain when your action ends); Wind Cut (marked enemies are Chilled next turn); Cutting Arc (+40% per enemy instead of +25%).
- M3 Sprint: Quick Step (your first Step each turn is Swift); Momentum Thrust (+12% to your next attack per tile moved this turn); Deadly Exit (after a Sprint hit, a free Swift Step backward, once per turn).
- M4 Mirage: Lingering Image (max charges +1, to 3); Quick Reset (every 2 crits shorten the next charge's wait by 1, once per turn); Keen Sense (charges trigger from 6% of Max HP, stand-in 5+); Taunting Feet (while holding a charge, adjacent enemies' telegraphed actions turn toward you when your action ends).
- M5 Phantom Decoy: Shadow Swap (while Decoy is cooling down, spend 1 Momentum to swap places with the decoy; Swift, once per turn; an extra button); Decoy Burst (a decoy destroyed or expiring deals 70% Sharp to adjacent enemies and makes them Vulnerable); Double Image (summoning gives you and the decoy 1 shield each).
- M6 Pickpocket: Quick Fingers (side attacks also steal); Fence (+5% damage per Loot held); Heavy Loot (Blunt Loot pushes 2); Long Arm (Throw Loot range 4).

**Axis 2 (26)**
- M7 Smoke Bomb: Thick Veil (smoke also fills a 3-tile cone behind the target tile); Smoke Storm (enemies in the area are pulled 1 tile toward the centre); Opening Smoke (the first Smoke Bomb each fight spends no PP); Blinding Haze (enemies on smoke deal -20%).
- M8 Hallucinogen Mist: Contagion (an enemy hit by a turncoat turns turncoat next turn if on smoke); Misfire (an enemy turned turncoat while winding up a ranged or area attack fires it at its nearest ally); Distrust (with 2+ enemies in smoke, they all lose 2 Defense); Aftermath (an enemy whose turncoat ends is Chilled next turn).
- M9 Incite Fog: Whispers of Madness (turncoat attacks deal +30%); Blood Incitement (a turncoat hit that breaks Block adds 2 Bleed); Bystander (with a turncoat in smoke, Block 6 when your action ends).
- M10 Corrosive Mist: Concentrate (+25% corrosion); Choke (corroded enemies are Chilled next turn); Erosion (corrosion deals double to Block).
- M11 Ambush Veil: Fangs in the Dark (+35% Crit Damage when attacking from smoke); Smoke Rest (ending your action on smoke shortens the next Evasion Charge wait by 1); No Footprints (leaving smoke still counts as standing on it that turn); Ambush Step (your first Step starting on smoke is Swift).
- M12 Lurk: Quiet Steps (a Step doesn't end Hidden); Patience (each turn spent Hidden gives +15% to your next attack, max 3); Mark Prey (from Hidden, mark an enemy: it's Vulnerable at your next turn start); Fade (ending your action on smoke shortens Smoke Bomb's cooldown by 1, once per turn).
- M13 Loaded Coin: Two-Faced (a kill with Throwing Knife or Shadow Leap doesn't flip the coin); Bribe (on tails, an attack delays the target's telegraphed action by 1 turn, once per enemy per fight); Gold Shield (with 200+ gold, the tails Block cap is 25); Called Flip (spend 1 Momentum to set the coin to either face; Swift, once per turn; an extra button).

**Axis 3 (24)**
- M14 Flurry: Continuous Cuts (+10% per Flurry hit); Gale Dance (placed deep on 3-A: Flurry +1 hit, max 4); Find the Gap (if every hit lands on one enemy, it becomes Vulnerable just before the last hit); Rhythm Step (after Flurry, your next Step this turn is Swift, once per turn).
- M15 Serrated Edge: Saw Blade (each further hit on the same enemy in a turn adds +6 and +15% Crit Damage); Overbleed (no Bleed stack cap, +1 turn; *balance watch item*); Blood Trail (a Bleeding enemy that steps takes one stack's damage at once); Clotting (enemies with 3+ Bleed are Chilled next turn).
- M16 Killing Flow: Release (+40% Crit Damage at 6 Momentum); Adrenaline (each Momentum spent adds +3 to the Block you gain when your action ends); Execution Instinct (Flurry on an enemy at 35% HP or less makes it Vulnerable just before the first hit); Battle Rhythm (Block 2 per Momentum left when your action ends).
- M17 Vital Point: Sublimation (the self-damage at turn start gives 1 Momentum and Block 5); Blood Resonance (+25% Internal on a turn you hurt yourself); Do or Die (+35% to the last hit at half HP or less); Blood Guard (on a turn you hurt yourself, Block equal to half the HP lost when your action ends).
- M18 Pressure Point: Meridian Block (their Block, shields and buffs last 1 turn less); Backflow (they take 35% Internal when they attack); Chain Wound (breaking Block with Internal makes the enemy Vulnerable); Stiffen (2+ Internal hits on one this turn Chill it next turn).
- M19 Throwing Knife: Poisoned Edge (+40% against Bleeding or Burning enemies); Retrieve (a knife kill gives 1 PP back, once per turn); Extra Knife (max PP +1, to 3); Vital Knife (a knife from behind makes the target Vulnerable just before it hits).

**Cross-Hooks (6)**
- r-cross-1 [Smoke Rush] (1-A; Mage, Archer, Engineer): leaping across a projectile's path or next to a talisman tile, beacon or snare sets it off and gives 1 Momentum (once per device per turn).
- r-cross-2 [Vital Chain] (3-A; Mage, Archer, Cleric): landing 3+ hits on one enemy in a turn sets off each of its damage-over-time statuses once more (once per enemy per turn).
- r-cross-3 [Toxic Ash] (2-B-1; Mage, Cleric): a Burning or Bleeding enemy hurt on smoke spreads 1 stack of that status to every adjacent enemy.
- r-cross-4 [Shatter and Pierce] (1-B-2; Warrior): a back attack on a Dazed enemy, or one pushed this turn, ignores Defense and gets +40% Crit Damage.
- r-cross-5 [Overload Assassin] (2-B-2; Engineer): spending a shield or Evasion Charge makes your nearest turret or beacon pulse once, and gives Block 6.
- r-cross-6 [Penitent Blade] (3-B-1; Cleric): a crit while you carry self-damage or a debuff gives Block equal to 10% of HP lost when your action ends (Grace instead, with Cleric's Grace nodes).

### New systems this Rogue needs
- **Bleed:** stacks (cap 5, nodes can lift it), 3 turns, 25% Internal per stack at the end of the enemy's turn.
- **Evasion Charges:** kept across turns, max 2-3, one returns every N turns; spent only by a single hit of at least a set size.
- **Smoke tiles:** per-tile duration, block ranged attacks from units on them, make units on them Vulnerable, can spread.
- **Turncoat:** an enemy attacking its own side (nearest ally; ties clockwise from its front).
- **Shadow Decoy:** a 1-HP allied unit; joins your melee attacks; can swap places with you.
- **Loaded Coin:** a heads/tails flag per fight, flipped by Steps and Swift skills.
- **Per-turn trackers:** enemies pushed this turn, afterimage marks, tiles moved this turn.
- **Conditional extra buttons** outside the 4 slots (Shadow Swap, Called Flip, Throw Loot), shown only while usable.
- **Loot and Throw Loot:** a stolen weapon cancels the enemy's attack and is held, by nature (max 2-3), to be thrown.
- **Hidden:** enemies don't start attacks aimed at you; attacking ends it.

---

## 3. Archer: rules distance, stacks weak points

Ranged tactician: pure growth on the minors and ammo alternatives, sharp choices on headshot size against frequency, and a risky close-range recall build.

- **Headshot:** a per-fight counter from 0, +1 per ranged shot; the 5th shot is a headshot for 220%.
- **impaled:** ranged hits add stacks (max 5, lasts 3 turns); each stack makes the target take more damage; recall skills pull them out.

**Entry**
- `a-1` Keen Sight (Minor): ranged skills +1 range, Crit Damage +15%.
- `a-2` Barbed Heads (Minor, a-1): ranged hits add 1 impaled (+8% damage taken per stack).

**Axis 1: Hundred-Step Shot** (headshot: size or frequency)
- `a-headshot` Aim for the Vitals (Major passive, a-1): the headshot rule. *Mastery (25 kills):* 240%.
- *1-A Heavy Sniper (straight line)*
  - `a-heavy-draw` Heavy Draw (Trade-off minor): headshots +90%, ignore half of Defense as Internal. *Cost:* every 7th shot instead of 5th; you can't Step on a headshot turn.
  - `a-pierce-line` Armour Piercer (Minor): headshots go through the whole line and make each target Vulnerable.
  - `a-cross-1` [Resonant Shot] (Cross-Hook): shots at Dazed, Frozen or rooted enemies add 2 to the counter and count as back attacks. *(Warrior, Mage, Rogue)*
  - **★1 `a-god-bow` Hundred-Step Strike (Capstone):** headshots +130% more and pierce Block and one shield. *Cost:* after a headshot, your Momentum drops to 0 at your next turn start. *Mastery (15 double kills):* every 6th shot.
- *1-B Rapid Reload (straight line)*
  - `a-light-bow` Light Bow (Trade-off minor): every 3rd shot; Swift shots count too. *Cost:* headshots -50%.
  - `a-snap-reload` Snap Reload (Minor): a crit on a Vulnerable enemy adds 1 to the counter.
  - **★2 `a-rapid-headshot` Gale Volley (Capstone):** every 2nd shot; a headshot crit gives 1 Momentum. *Cost:* headshots -20% more. *Mastery (40):* Crit Damage +25%.

**Axis 2: Short Arrow and Strong Bow** (ammo types, impaled recall)
- `a-pyeonjeon` Short Arrow (Major skill, a-1): Swift, PP 2. 70% Sharp within 3; makes the target Vulnerable and adds 1 impaled. *Mastery (30):* PP 3.
- *2-A Ammo Change (straight line)*
  - `a-blunt-head` Blunt Head (Minor): ranged attacks also count as Blunt and push 1.
  - `a-wall-pin` Pinning Shot (Minor): pushing an enemy into a wall or rock with an arrow Dazes it (so it's Vulnerable).
  - **★3 `a-heavy-bow` Armour-Breaker Bow (Capstone):** against an enemy with Defense or Block, your attacks take whichever nature it reacts to worst (Blunt or Internal), push 1 further, and deal double collision damage. *Mastery (20):* collisions deal extra per impaled stack.
- *2-B Reckless Recall (branches at the end)*
  - `a-impale` Barbed Arrow (Minor): ranged hits add 1 impaled.
  - 2-B-1: `a-recall` Feather Recall (Trade-off minor): a skill: Swift, cooldown 2. Pull every arrow out of enemies within 2: 65% Internal per stack, 1 Momentum per stack. *Cost:* only within 2; afterwards your ranged attacks reach 1 tile this turn.
    - **★4 `a-blood-quiver` Bloody Quiver (Capstone):** pulling 3+ stacks at once gives back all spent shot PP and makes the target Vulnerable; that turn's point-blank shots count as back attacks. *Cost:* while Recall is cooling down, Step cooldown +1. *Mastery (20):* recall reaches 3.
  - 2-B-2: `a-heavy-shaft` Lead Shaft (Minor): impaled gives +13% per stack; at 3+ stacks the enemy is Chilled.
    - **★5 `a-pin-cushion` Pin Cushion (Capstone):** 5 impaled bursts for 250% Internal and gives 2 impaled to adjacent enemies. *Mastery (15):* bursts at 4. Stacks passed on by a burst can set off another burst at once (each enemy bursts at most once per turn), so a crowd goes up in a chain.

**Axis 3: Hunting Ground** (measured kiting, ambushes)
- `a-vault` Snare Leap (Major skill, a-1): Swift, PP 1, cooldown 3, 1 Momentum. Leave a snare (2 turns) and leap 2 tiles back. An enemy stepping on it is rooted 1 turn and Vulnerable. *Mastery (20):* cooldown 2.
- *3-A Overwatch (straight line)*
  - `a-overwatch` Overwatch (Minor): once a turn, when an enemy steps on your snare or ends a move in your range, fire a 110% Sharp reaction shot that ignores range and cover.
  - `a-cross-2` [Powder Tips] (Cross-Hook): a snare going off, or a shot hitting a talisman tile, beacon or obstacle, explodes for 80% Internal around it. *(Mage, Engineer)*
  - **★6 `a-predator` Shadow Ambush (Capstone):** reaction shots at snared enemies are headshots; a hit resets Snare Leap. *Cost:* your own shots reach 1 less. *Mastery (20):* 2 reaction shots a turn.
- *3-B Domain and Wind Step (branches at the end)*
  - `a-snare-net` Net Snare (Minor): a snare also roots enemies next to it and adds 1 impaled.
  - 3-B-1: `a-driving-snare` Driving Snare (Major, new): when you place a snare you pick a direction (shown as an arrow). An enemy setting it off is pushed 2 tiles that way instead of being rooted (Net Snare's neighbours are still rooted). A pushed enemy landing on another snare sets it off too. *Mastery (30 pushes):* push 3.
    - Minors: Rusty Teeth (snare pushes deal 60% Internal and lower Defense by 3 for the fight); Chain Snares (a snare set off by a pushed enemy pushes it 1 further); Funnel (enemies pushed by snares are Chilled next turn); Spare Snares (Snare Leap places 2 snares, the second on the first empty adjacent tile clockwise).
    - **★7 `a-kill-zone` Kill Zone (Capstone):** mark up to 3 tiles at fight start and with each Snare Leap (moving the oldest mark). Enemies pushed onto or ending their move on a marked tile are Vulnerable and take +50% from you. Hitting an enemy on a marked tile gives 1 Momentum (once per enemy per turn). *Mastery (20 kills in the zone):* 4 marks.
  - 3-B-2: `a-light-step` Wind Step (Minor): the first shot after Snare Leap deals +35% and back attacks +20%.
    - **★8 `a-kite-master` Elusive Hunter (Capstone):** a crit or headshot gives 1 Momentum; your first Step each turn is Swift. *Cost:* Defense and Block gained -50%. *Mastery (25):* your first two Steps each turn.

### New systems this Archer needs
- **Directional snares:** a direction picked on placing, which pushes whatever sets it off.
- **Kill-zone marks:** marked tiles that make enemies on them Vulnerable.

---

## 4. Mage: Mana tempo, talisman chains, mirrors and time

*Not built yet.*

Carves talismans into tiles and sets them off (Burn, Freeze), reflects attacks, delays enemies, and can burn HP for spells. Minors add Max Mana, Mana refill, spell area and status duration. Mostly Internal; a spell-blade route keeps the weapon's Sharp or Blunt. No healing (effects that would heal give Block).

**Structure:** paths only split, never merge; every path ends in its own capstone (9). Every path passes at least 3 majors before its capstone. Brought skills: the free attack plus three actives (Five-Element Talisman, Water Mirror, Fleeting Moment), leaving a slot for another direction. 115 nodes: 18 majors, 9 capstones, 4 oaths, 6 Cross-Hooks, 78 minors.

### Paths

```
Entry (6 minors): m-1 Spiritual Insight (start of all three axes); side branches m-2 .. m-6

Axis 1 Talismans (36)
m-1 → [M1] Five-Element Talisman
  ├ 1-A Fire:  [M2] Fire Seal
  │    ├ 1-A-1 Chain:    [M3] Chain Blast → m-cross-4 → [Oath] Great Mana Drain → ★1 Samadhi Fire
  │    └ 1-A-2 Wildfire: [M4] Spreading Flame → ★2 Wildfire
  └ 1-B Frost: [M5] Frost Seal → [M6] Shatter → m-cross-5 → ★3 Endless Snowfield

Axis 2 Mirrors and Spell Blade (36)
m-1 → [M7] Water Mirror
  ├ 2-A Reflection: [M8] Refraction → [M9] Mirror Image → m-cross-1 → [Oath] Glass Body → ★4 Kaleidoscope
  └ 2-B Spell Blade: [M10] Rune Blade
       ├ 2-B-1 Blade: [M11] Yin-Yang Strike → ★5 Demon-Slaying Sword
       └ 2-B-2 Swap:  [M12] Phase Swap → m-cross-6 → ★6 Space Weaver

Axis 3 Time and the Forbidden (37)
m-1 → [M13] Fleeting Moment
  ├ 3-A Clockwork: [M14] Borrowed Time → [M15] Clockwork Tuning → m-cross-2 → ★7 Clockwork Sage
  └ 3-B Forbidden: [M16] Forbidden Chant
       ├ 3-B-1 Blood: [Oath] Price of Blood → [M17] Blood Chant → ★8 Blood Frenzy
       └ 3-B-2 Surge: [Oath] Empty Vessel → [M18] Crimson Surge → m-cross-3 → ★9 Mana Backlash
```

### Majors and capstones

**Axis 1: Talismans**
- **[M1] Five-Element Talisman** (kept): active, 2 Mana, Swift, range 3. Mark a tile (empty or under an enemy) for 2 turns. An enemy stepping on it, or your attack on an enemy standing on it, sets it off: 90% Internal to it and every adjacent unit. *Mastery (30):* range 4.
- **[M2] Fire Seal** (promoted): blasts Burn their targets for 2 turns (Internal at the end of their turn, ignoring defence); a blast on a Burning enemy deals its remaining Burn at once. *Mastery (25):* that also makes it Vulnerable for 1 turn.
- **[M3] Chain Blast** (promoted): a blast sets off other talismans within its area, each +25% (compounding). *Mastery (25):* chaining 2+ gives Block 8 when your action ends.
- **[Oath] Great Mana Drain:** Talisman costs 3 Mana. *Mastery (15 chains of 3+):* back to 2.
- **★1 Samadhi Fire** (reworked): setting off 2+ talismans in a turn makes blasts radius 2; the centre target is made Vulnerable just before the hit, and the ground burns for 2 turns (Burn 1 to enemies stepping on it). *Mastery (15):* each chain gives 1 Mana back (once per turn).
- **[M4] Spreading Flame** (new, replaces Ash Brand): at the end of a Burning enemy's turn, its Burn spreads (1 turn) to one adjacent enemy that isn't Burning (nearest, then clockwise from its front). Burning enemies lose 2 Defense for the fight. *Mastery (25 spreads):* a Burning enemy that dies sets every adjacent enemy Burning for 2 turns.
- **★2 Wildfire** (new, replaces Lord of Embers): Burn spreads to every adjacent enemy instead of one, and enemies that start their turn next to 2+ Burning enemies catch fire. Hitting a Burning enemy extends its Burn by 1 turn (once per enemy per turn). *Mastery (25):* Burn +30%.
- **[M5] Frost Seal** (promoted): blasts Chill; on a Chilled enemy they Freeze it (can't act, 1 turn) and make it Vulnerable. *Mastery (20):* Frozen enemies lose 3 Defense for 1 turn.
- **[M6] Shatter** (promoted): your spell or talisman damage on a Frozen or Vulnerable enemy sends 70% Internal to every adjacent enemy (once per enemy per turn). *Mastery (25):* those enemies are Chilled next turn.
- **★3 Endless Snowfield** (reworked): blasted tiles become ice for 2 turns: enemies crossing or starting their turn on ice are Chilled and Vulnerable; +50% Crit Damage on Frozen enemies. *Mastery (20):* each blast gives 1 Momentum (once per enemy per turn).

**Axis 2: Mirrors and Spell Blade**
- **[M7] Water Mirror** (kept): active, 2 Mana, Swift, cooldown 2. The next projectile or single-target spell at you this turn is cancelled and sent back at its caster. *Mastery (20):* 135%.
- **[M8] Refraction** (promoted): a reflected attack also hits every enemy adjacent to its target, making each Vulnerable for 1 turn. *Mastery (20):* they're Chilled next turn.
- **[M9] Mirror Image** (new): on a turn you use Water Mirror, gain 1 shield when your action ends; a melee hit on that shield or your Block takes 80% Internal back. *Mastery (20):* that also makes the attacker Vulnerable.
- **[Oath] Glass Body:** Max HP -20, Defense -1. *Mastery (25 reflections):* the Defense penalty goes.
- **★4 Kaleidoscope** (reworked): Water Mirror also reflects melee hits (after halving them); each reflection gives 1 Mana and 1 Momentum (once per enemy per turn). *Mastery (25):* cooldown 1.
- **[M10] Rune Blade** (promoted): your free attack and melee skills keep their nature and add +5 Internal per Mana held, ignoring defence. *Mastery (35):* +20% melee at 3+ Mana.
- **[M11] Yin-Yang Strike** (promoted): a melee hit gives 1 Mana (once per enemy per turn); on a Vulnerable target it also marks a free talisman under it (once per turn). *Mastery (25):* that talisman goes off at once for 70%.
- **★5 Demon-Slaying Sword** (reworked): melee attacks spend up to 3 Mana, +45% per Mana, take whichever nature the target reacts to worst, and make it Vulnerable just before they hit. *Mastery (20):* +55% per Mana.
- **[M12] Phase Swap** (new, replaces Blink Slash): once per turn, with at least 1 Mana, a Swift swap: trade places with any unit within 2 that you can see (enemy or ally). An enemy swapped onto your talisman sets it off. *Mastery (25):* an enemy you swap with is Vulnerable for 1 turn.
- **★6 Space Weaver** (new, replaces Void Rifter): Phase Swap can be used twice a turn; a swapped enemy lands facing away from you (your next hit on it is a back attack); swapping two enemies' places with each other is allowed (both within 2). *Mastery (20):* each swap gives Block 5 when your action ends.

**Axis 3: Time and the Forbidden**
- **[M13] Fleeting Moment** (kept): active, 2 Mana, Swift, cooldown 3, range 4. On an enemy: its telegraphed action happens 1 turn later. On yourself: your next Step this turn is Swift, and +1 Momentum. *Mastery (20 delays):* delayed enemies are Vulnerable for 1 turn.
- **[M14] Borrowed Time** (promoted): once a turn, short on Mana, borrow up to 2 from next turn's refill. *Mastery (25):* spells cast with borrowed Mana get +25% damage or defence.
- **[M15] Clockwork Tuning** (new): each Fleeting Moment lowers your other skills' cooldowns by 1; Block 4 per Mana left when your action ends. *Mastery (25):* Fleeting Moment costs 1 Mana (once per turn).
- **★7 Clockwork Sage** (kept): each delay lowers all cooldowns by 1 and gives 1 Momentum (once per enemy per turn). Once a fight, **Rewind**: Fleeting Moment on an enemy sends its multi-step telegraphed action back to its first step and makes it Vulnerable. No extra turns, no skipped enemy turns. *Mastery (15):* Rewind twice a fight.
- **[M16] Forbidden Chant** (new): Max Mana +1. Spending 3+ Mana in a turn makes that turn's last spell or blast pierce half of Defense and Block. *Mastery (30):* Block 7 when your action ends after it.
- **[Oath] Price of Blood:** Max HP -15. *Mastery (20 kills with HP-paid spells):* -5.
- **[M17] Blood Chant** (promoted): spells can cost 8 HP instead of Mana; HP-paid spells deal +35% and make their target Vulnerable just before they hit. *Mastery (30):* +1 Momentum per HP-paid spell (once per turn).
- **★8 Blood Frenzy** (reworked): at half HP or less, every spell and talisman is Swift (PP limits still apply); HP you pay is added ×1.5 to the Block you gain when your action ends. *Mastery (10 elite or boss kills at 30% HP or less):* 6 HP per spell.
- **[Oath] Empty Vessel:** on a turn you end at 0 Mana, your Defense is 0. *Mastery (25 turns ended at 0 Mana):* half Defense instead.
- **[M18] Crimson Surge** (promoted): +1 Mana refill each turn; the fewer Mana you have, the stronger your spells: the spell that takes you to 0 deals +45% and +35% Crit Damage. *Mastery (30):* reaching 0 Mana gives 1 Momentum next turn.
- **★9 Mana Backlash** (reworked): spending all your Mana (3+) to reach 0 in a turn sets off a blast: every enemy takes 180% Internal ignoring defence and is Vulnerable for 1 turn. *Mastery (25):* 220%, and they're Chilled.

### Minors

**Entry (6):** m-1 Spiritual Insight: Max Mana +2, Internal and spell damage +10%. m-2 Yin and Yang: +15% to Burning, Frozen or Vulnerable enemies; +1 Mana on a fight's first turn. m-3 Mana Flow: spending 2+ Mana this turn gives Block 6 when your action ends. m-4 Arcane Focus: spells and talismans reach 1 further, +15% spell Crit Damage. m-5 Elemental Affinity: your Burn and Chill last 1 turn longer. m-6 Gilded Catalyst: +1 Internal and talisman damage per 50 gold held (max +12).

**Axis 1 (24)**
- M1 Talisman: Double Carve (+20% blasts); Quick Script (your first Talisman each turn costs 1 less); Lasting Seal (talismans last 3 turns); Drawing Seal (a blast pulls enemies within 2 one tile toward it).
- M2 Fire Seal: Fierce Flame (+30% Burn); Ember Keep (a set-off Burn stays 1 turn); Heat Wall (with any enemy Burning, Block 6 when your action ends); Backfire (a Burning enemy that attacks takes one turn of Burn).
- M3 Chain Blast: Remote Trigger (marking a new talisman next to an old one sets the old one off); Blast Pressure (enemies hit by 2+ chained blasts are Chilled next turn); Residual Mana (2+ blasts in a turn: +1 Mana next turn); Armour Melt (blasted enemies lose 2 Defense for the fight).
- M4 Spreading Flame: Scorched Armour (Burning enemies deal -20% next attack); Fanned Flames (spread Burn lasts 2 turns); Painful Fire (+25% Internal to Burning enemies); Flare (hitting an enemy with 2+ turns of Burn makes it Vulnerable just before the hit, once per enemy per turn).
- M5 Frost Seal: Frostbite (Chilled or Frozen enemies deal -25% next attack); Frost Armour (freezing an enemy gives Block 8 when your action ends); Permafrost (enemies thawing are Chilled next turn); Cold Spread (a freeze also Chills enemies next to it).
- M6 Shatter: Ice Spike (100%); Brittle (your first hit on a Frozen enemy ignores its Block); Cold Return (a Shatter kill gives 1 Mana back, once per turn); Frozen Shards (Shatter targets lose 2 Defense for the fight).

**Axis 2 (24)**
- M7 Water Mirror: Clear Mirror (costs 1 Mana, once per turn); Mirror Wall (Block 7 when your action ends); Double Reflection (reflects up to 2 attacks this turn); Taunting Gleam (ranged enemies within 3 turn their telegraphed actions toward you).
- M8 Refraction: Wide Refraction (the 3 nearest enemies within 2 instead of the adjacent ones); Dazzling Flash (refraction targets deal -25% next attack); Refracted Power (hitting 2+ gives 1 Momentum, once per turn); Piercing Reflection (reflections ignore half of Defense and Block).
- M9 Mirror Image: Shard Burst (the mirror shield breaking deals 90% Internal to adjacent enemies); Phantom Step (your first Step after Water Mirror is Swift); Water Skin (take 25% less damage on a Water Mirror turn); Mirror Copy (blocking with Water Mirror gives 1 more shield next turn, twice per fight).
- M10 Rune Blade: Arcane Edge (+8 per Mana instead of +5); Spell Guard (a melee hit gives Block 5 when your action ends, once per turn); Keen Blade (+30% melee Crit Damage); Erode (Rune Blade hits lower Defense by 2 for 1 turn).
- M11 Yin-Yang Strike: Taiji Cycle (a spell after a melee hit costs 1 less Mana, once per turn); Charged Strike (if you spent Mana this turn, your next melee hit makes its target Vulnerable just before it lands, once per turn); Yin-Yang Guard (landing both a melee hit and a spell this turn gives Block 9); Seal Fencing (+35% melee while standing on your talisman).
- M12 Phase Swap: Rift Mark (the tile you left gets a 1-turn talisman, once per turn); Ambush Swap (+40% Crit Damage on your first melee hit after a swap); Long Swap (range 3); Phase Guard (-40% damage from ranged hits on a turn you swap).

**Axis 3 (24)**
- M13 Fleeting Moment: Time Ripple (enemies next to a delayed one are Chilled next turn); Quickened Mind (on yourself: +30% to your next spell or talisman); Rift (a delayed enemy takes 80% Internal ignoring defence); Saved Time (the first Fleeting Moment each fight costs no Mana).
- M14 Borrowed Time: Free Loan (borrow up to 3); Debt Forgiven (a kill on a borrowing turn cancels next turn's debt); Prepaid Guard (borrowing gives Block 8 when your action ends); Hasty Mana (a spell paid with borrowed Mana makes its target Vulnerable just before it hits, once per turn).
- M15 Clockwork Tuning: Fine Gears (Mage skill cooldowns -1, never below 2); Stored Time (+15% spell damage next turn per Mana left unspent, max +45%); Repeating Hand (delayed enemies deal -25% next turn); Clockwork Haste (Fleeting Moment on yourself makes your first two Steps Swift).
- M16 Forbidden Chant: Abyssal Mana (Max Mana +1, +15% Internal); Overload Seal (the pierce effect marks a talisman under its target, once per turn); Forbidden Recoil (breaking an enemy's Block with a spell makes it Vulnerable for 1 turn); Condense (+35% Crit Damage on your second spell in a turn).
- M17 Blood Chant: Pain to Power (+8% spell and Internal damage per 10% HP lost); Blood Shield (Block 6 per HP-paid spell); Life Extraction (an HP-paid spell kill gives Block equal to 15% of the target's Max HP); Cursed Blood (HP-paid spells add 2 Bleed).
- M18 Crimson Surge: Mana Release (spells at 1 Mana or less ignore Defense); Last Spark (your melee attack or Kick right after reaching 0 Mana is Swift, once per turn); Drained Armour (Block 10 when your action ends at 0 Mana); Quick Recharge (a kill at 0 Mana gives 1 Mana back, once per turn).

**Cross-Hooks (6)**
- m-cross-1 [Element Mirror] (2-A; Warrior, Cleric): reflecting an attack, or your Block or shield stopping a melee hit, marks and sets off a talisman under the attacker (once per enemy per turn).
- m-cross-2 [Haste Mantra] (3-A; Rogue, Archer, Engineer): on a turn you cast Fleeting Moment on yourself, ranged shots, Dash-type skills and Deploy cost no Momentum or Scrap (once per turn).
- m-cross-3 [Pain to Mana] (3-B-2; Cleric): starting your turn with self-damage or a debuff on you gives 1 more Mana, and Block 8 more when you reach 0 Mana.
- m-cross-4 [Trap Detonation] (1-A-1; Archer, Engineer): a blast next to your snare, beacon or turret sets it off and deals +35% (once per device per turn).
- m-cross-5 [Frost Shockwave] (1-B; Warrior, Rogue): spell or talisman damage on a Dazed, pushed-this-turn or Bleeding enemy pushes it 1 and sets off Shatter (once per enemy per turn).
- m-cross-6 [Mana Turret] (2-B-2; Rogue, Engineer): right after Phase Swap or Water Mirror, your nearest turret or beacon pulses once with +50% Internal (once per turn).

### New systems this Mage needs
- **Talisman tiles** and chained blasts (a queue that sets off talismans within a blast, compounding).
- **Reflection:** cancelling an incoming projectile or single-target spell (melee too, with Kaleidoscope) and sending it back.
- **Telegraph delay and Rewind:** pushing an enemy's telegraphed action back a turn, or resetting a multi-step action to its first step.
- **Tile effects:** ice and burning ground, alongside smoke.
- **Burn spread** between adjacent enemies (Wildfire).
- **Swapping places** with a unit (Phase Swap).
- **Alternative costs:** borrowed Mana and HP-paid spells.

---

## 5. Cleric: honest sustain, then turning healing and self-debuffs into damage

The healing direction. Deep in, healing and self-inflicted debuffs flip into volleys and blunt punishment.

**Entry**
- `c-1` Source of Vigour (Minor): Max HP +15, healing +15%.
- `c-2` Firm Faith (Minor, c-1): at turn end, if you spent Mana or healed this turn, Block +4 and your debuffs last 1 turn less.

**Axis 1: Healing Turned Around**
- `c-heal` Battle Heal (Major skill, c-1): Swift, PP 2, 1 Mana. Heal 16% of Max HP. *Mastery (500 healed):* 20%.
- *1-A Overheal Burst (straight line)*
  - `c-healing-nova` Healing Wave (Minor): Battle Heal also deals 80% of the amount healed as Blunt to adjacent enemies.
  - `c-overheal-store` Overflowing Life (Minor): overheal is kept as Grace (max 35); your next hit spends it all as Internal that ignores Defense.
  - **★1 `c-overload-heal` Life Overload (Capstone):** Battle Heal can target an enemy within 3 for 150% of the heal as Internal; at full HP, overheal ×1.5 and Grace up to 80. *Cost:* weapon attacks -30%. *Mastery (25):* PP 3.
- *1-B Delayed Pain (branches at the end)*
  - `c-delay-pain` Pain Deferred (Minor): 30% of each hit is taken over the next 2 turns instead; the deferred amount is added to your next attack as Internal.
  - `c-cross-1` [Cycle Grail] (Cross-Hook): spending Momentum or taking self-damage adds that much Grace. *(Rogue, Mage)*
  - **★2 `c-vessel-pain` Vessel of Pain (Capstone):** a finisher, Release Pain: deals 45% of all HP you lost and healed this fight as Internal to one target, ignoring defence. *Mastery (10 elite or boss kills):* 55%.
  - **★8 `c-sanctuary-aura` Sanctuary (Capstone):** at 20+ Grace, at turn end every enemy within 2 takes Internal equal to your Grace, and you and allies gain Block 5. *Mastery (25):* radius 3.

**Axis 2: Karma and Penance** (self-debuff engine, purge volley)
- `c-ward` Blessing and Brand (Major skill, c-1): Swift, PP 2, cooldown 2, 1 Mana. You get Guard for 2 turns (take 20% less damage; your first Step each turn is Swift); one enemy within 3 becomes Vulnerable. *Mastery (30 crits):* cooldown 1.
- `c-penance` Penance Brand (Trade-off minor, c-ward): attacks and heals +35%. *Cost:* each skill use puts a debuff on you for 2 turns, the first you lack in this order: Burn, Chill, Vulnerable.
- `c-martyr-aura` Resonance of Pain (Minor, c-penance): while debuffed, at turn start and on gaining a debuff, every enemy within 2 takes 30% Internal per debuff on you, ignoring defence; +3 Block per debuff.
- *2-A Keep them:* **★3 `c-calamity-vessel` Vessel of Calamity (Capstone):** your debuffs' harm is halved; with 3+ kinds on you, each of your attacks makes its target Vulnerable just before it hits, and each turn gives 1 Momentum and 1 Mana. *Cost:* healing received -40%. *Mastery (30 kills):* +5 Block per debuff.
- *2-B Release them:* **★4 `c-karma-volley` Karma Release (Capstone):** a skill, Judgement of Karma: remove all your debuffs and fire one 65% Internal beam per debuff removed at enemies within 3 (nearest first, then clockwise); the removed debuffs pass to the enemies hit. *Cost:* until your next turn, Block gained -50%. *Mastery (20 times 4+ at once):* 80% per beam.

**Axis 3: Smite** (Blunt punishment)
- `c-smite` Smite (Major skill, c-1): PP 2, 1 Mana. 140% Blunt to an adjacent enemy; +40% if you healed or were buffed this turn. *Mastery (25 kills):* 160% and knockback 1.
- *3-A Healing Mace (straight line)*
  - `c-holy-mace` Consecrated Mace (Minor): +4% Blunt damage per 10 HP healed this fight.
  - `c-heal-on-hit` Merciful Beating (Minor): Smite heals 15% of its damage and lowers the target's Defense by 3.
  - **★5 `c-saint-hammer` Saint's Hammer (Capstone):** at 80% HP or more, melee Blunt attacks hit the 3 tiles in front, push 1, and Daze on collision. *Mastery (30):* 65%.
- *3-B Bulwark and Zealot (branches at the end)*
  - `c-armor-bash` Shield Bash (Minor): your Block no longer ends with the turn; melee attacks deal +100% of your Block as Blunt.
  - 3-B-1: `c-bulwark-stance` Bulwark (Minor): attacking without stepping gives Block 6 and 25% less damage from the next hit.
    - **★6 `c-unbreakable` Unbreakable Judge (Capstone):** Block can reach 30% of Max HP; at 15+ Block, Smite has no cooldown or Mana cost. *Cost:* Step cooldown +1; no Dash-type skills. *Mastery (25):* +3 Block per Smite.
  - 3-B-2: `c-desperate-strength` Do or Die (Minor): +10% physical damage per 10% HP lost; double Momentum at half HP or less.
    - **★7 `c-blood-zealot` Mad Martyr (Capstone):** melee attacks cost 10% of current HP and add 400% of it as Internal ignoring defence; kills give back 25% of HP lost. *Cost:* you can't heal above half HP in a fight. *Mastery (10 elite or boss kills at low HP):* 7%.

---

## 6. Engineer: Scrap, field forging, beacon circuits

Collects Scrap in the fight and spends it on forging the weapon or building turrets and beacons. The one direction allowed to add skill slots. Minors add Scrap gain, construct HP, flat weapon damage and Block.

- **Scrap:** gained by breaking obstacles or an enemy's Block; spent on either axis.
- **Module swap:** Field Tempering can change the weapon's nature in the fight (saw = Sharp, vibration = Blunt, heat = Internal).

**Entry**
- `e-1` Scrap and Workbench (Minor): start fights with 2 Scrap; +1 Scrap per obstacle broken or enemy Block fully broken. Once a turn, an attack that breaks an obstacle is Swift.
- `e-2` Spare Parts (Minor, e-1): Scrap cap 6 → 10; each Scrap spent gives Block 3.

**Axis 1: Field Forging** (weapon modules, overheat)
- `e-forge` Field Tempering (Major skill, e-1): Swift, 1 Scrap. Fit one module for 3 turns (or swap): **Saw** (Sharp, back attacks +25%), **Vibration** (Blunt, knockback 1), **Heat** (Internal, +1 heat per hit). *Mastery (40 swaps):* 4 turns.
- *1-A Modding (branches at the end)*
  - `e-multi-mod` Splitting Wedge (Minor): +1 Scrap to also fit multi-hit: the basic melee attack becomes 3 hits of 40%.
  - 1-A-1: `e-dual-alloy` Dual Plating (Minor): two different modules at once.
    - **★1 `e-omni-arsenal` Universal Armoury (Capstone):** Tempering costs no Scrap once a turn; with 2+ modules, attacks take whichever nature the target reacts to worst and make it Vulnerable. *Mastery (30):* three modules.
  - 1-A-2: `e-shock-coil` Shock Coil (Minor): with multi-hit, melee hits the 3 tiles in front; the last hit sends a Blunt tremor around.
    - **★2 `e-quake-hammer` Quake Hammer (Capstone):** 4 hits; all 4 on one target Daze it on the 4th (so it's Vulnerable). *Cost:* -15% base weapon damage per attack. *Mastery (20):* +4 per hit.
- *1-B Battle Tempering (branches at the end)*
  - `e-reactive-temper` Hit Tempering (Minor): with a module fitted, hits on you are 25% weaker and give +2 heat.
  - 1-B-1: `e-heat-build` Preheat (Minor): at 3 heat the weapon Overheats: +80% Internal on every attack, ignoring defence.
    - **★3 `e-furnace-lord` Furnace Smith (Capstone):** while Overheated, Vent (Swift) spends it: 260% Internal along 3 tiles in a line, melting obstacles and enemy Block. *Cost:* Overheated for more than 2 turns without venting: you take 12% of Max HP as Burn and can't temper next turn. *Mastery (20):* +110%.
  - 1-B-2: `e-scrap-graft` Steel Graft (Minor): Hit Tempering or breaking Block or obstacles adds weight (max 5): +12% melee damage and +2 Block gained per stack.
    - **★4 `e-juggernaut-smith` Steel Juggernaut (Capstone):** at max weight, melee ignores half of Defense and pushes 2; slamming into a wall or obstacle breaks it, gives 1 Scrap and refills weight. *Mastery (20):* max at 4.

**Axis 2: Turrets and Beacons** (circuits)
- `e-deploy` Deploy (Major skill, e-1): Swift, 1 Scrap. Place a **turret** (20 HP; fires 85% Sharp or Blunt at the nearest enemy within 4 when a beacon within 3 pulses) or a **beacon** (15 HP; pulses when you hit it or an explosion hits it) on an empty tile within 2; up to 2 of each. *Mastery (50 volleys):* 105%.
- *2-A Signal Circuits (branches at the end)*
  - `e-signal-amp` Signal Amp (Minor): pulse radius 4; hitting a beacon with a fitted weapon gives every turret shot that module's effects.
  - 2-A-1: `e-signal-relay` Relay (Minor): a beacon in another's pulse pulses too (once per chain).
    - **★5 `e-chain-grid` Chain Grid (Capstone):** each relay doubles the volley (2 shots); with 2+ beacons, one pulse happens at turn start. *Mastery (30):* 3 beacons.
  - 2-A-2: `e-impact-sensor` Impact Sensor (Minor): beacons also pulse when hit by enemy area attacks, collisions or any multi-hit (up to 4 times a turn each).
    - **★6 `e-gatling-turret` Resonant Gatling (Capstone):** a turret firing 2+ times in a turn gains +25% per shot, compounding, and its shots make targets Vulnerable. *Cost:* beacons have 8 HP. *Mastery (20):* +30% armour pierce.
- *2-B Upgrades and Recycling (branches at the end)*
  - `e-field-upgrade` Field Upgrade (Minor): Swift, 1 Scrap: upgrade an adjacent turret or beacon to level 2.
  - 2-B-1: `e-modular-belt` Tool Belt (Trade-off minor): +1 skill slot. *Cost:* Max Mana -1.
    - **★7 `e-mobile-fortress` Mobile Fortress (Capstone):** +1 more skill slot (+2 total); constructs can reach level 3. *Cost:* Step cooldown +1. *Mastery (20):* +6 Block per upgrade.
  - 2-B-2: `e-scrap-recycle` Teardown (Minor): a skill: Swift. Take back one construct for all its Scrap, dealing Blunt shrapnel around it.
    - **★8 `e-demolition-expert` Demolition Expert (Capstone):** a construct destroyed or torn down blasts radius 2 for 180% Internal and makes enemies Vulnerable; its Scrap is collected and your next Deploy is free. *Mastery (25):* radius 3.

---

## 7. Hidden nodes (10)

Unlocked per **build**, not per direction: owning the key nodes of two builds reveals the node in the tree's centre. Three merge two skills into one slot; seven are passive cross-triggers or risk reversals.

**Merged skills (one slot)**
1. `h-talisman-dash` Seal Rush (Rogue Shadow Leap + Mage Talisman): the dash marks a talisman on every tile it crosses and sets off the one where it stops.
2. `h-penitent-bulwark` Penitent Bulwark (Warrior Grip Stance + Cleric Blessing and Brand): gain Block and damage reduction, make yourself Vulnerable, and set off Resonance of Pain at once.
3. `h-meteor-arrow` Ramming Bolt (Archer Short Arrow + Warrior Shoulder Ram): a Swift piercing shot that pushes targets 2, makes them Vulnerable and adds 1 impaled; a wall collision explodes for 100% Internal.

**Passives**
4. `h-blood-chalice` Blood Chalice (Rogue Vital Point, with the Price of Self-Harm oath, + Cleric Overheal): the oath's self-damage becomes Grace, released as Internal on your next hit.
5. `h-gatling-assassin` Gatling Assassin (Rogue Flurry + Engineer Impact Sensor): Flurry on your beacon doesn't hurt it; each hit pulses.
6. `h-overload-beacon` Karma Circuit (Cleric Karma Release + Engineer Impact Sensor): Judgement's beams also hit your beacons; turrets fire Internal shots once per debuff removed.
7. `h-molten-striker` Molten Striker (Engineer Preheat + Warrior Lift Slam): pushing an enemy into a wall or beacon while Overheated explodes for Internal around it and sets off the beacon.
8. `h-cursed-vessel` Cursed Vessel (Mage Blood Chant + Cleric Resonance of Pain): Mage forbidden-route penalties count as debuffs for Resonance and Judgement.
9. `h-spell-sniper` Spell Sniper (Archer Aim for the Vitals + Mage Talisman): shooting an enemy on a talisman sets off both and adds 2 to the headshot counter.
10. `h-ruthless-grappler` Ruthless Grappler (Warrior Bone Breaker + Rogue Weak Spot): a crit on a Vulnerable enemy keeps it Vulnerable and gives 1 Momentum and Block 4.

---

## Changes from the source design (2026-12-14)

- Internal is a nature tag; "ignores Defense/Block" stays only where a node says it. Explosive is dropped.
- Healing kept in Cleric and Warrior; elsewhere turned into Block (Burst Vein, Smoke Executioner mastery, Blood Frenzy mastery).
- Direct guaranteed crits (Vessel of Calamity, Bloody Quiver, Phantom Counter) now apply Vulnerable just before the hit.
- "Movement +1" became Swift Steps; "movement -1" became Step cooldown +1; enemy "move only 1" became Chill (moves every other turn).
- Mage's "stop time" became Rewind (stand-in, director to confirm).
- Penance's random debuff follows a fixed order.
- Master of the Hunt's "favourable spots" are the board's fixed choke tiles.
- Engineer may add skill slots (exception to "slots come only from augments").
