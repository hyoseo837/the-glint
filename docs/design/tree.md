# The tree (target design)

The six directions of the meta tree, adopted 2026-12-14 (source: the director's design chat, "6대 방향 통합 스킬 트리 설계서"). This is the **target**; the built tree is in `progression.md`. Directions are built one at a time (Rogue first); what's built moves into `progression.md` and the combat docs. Every number here is a stand-in for the balance milestone. Costs: Minor 4, Major 6, Capstone 10 (stand-ins).

## Shared rules

- **Three layers:** (1) the skeleton: each direction has 3 axes ending in 8 capstones ("conclusions"; Warrior, Archer, Mage and Cleric have 9, Rogue 10, Engineer 11). Paths only split, never merge, and every path ends in its own capstone (D-196); (2) the glue: Cross-Hook minors that reward a second direction, and 10 hidden nodes unlocked by owning two builds; (3) the flesh: clusters of minor nodes spread through the tree, added later (Layer 3, about 300-400 nodes in total).
- **No forced splash:** no build needs a toll node from another direction; other directions are attractive alternatives. A Cross-Hook is a side branch off a path, never on it, so adding one later can't cut anyone off (D-204).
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
- **Recently pushed:** from the push until the end of your next turn. Every node that asks whether an enemy was pushed means this.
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

*Built (D-206), except the Cross-Hooks. Where the game reads a line differently: D-207, `combat.md`.*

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
- **[M15] Breaker of Lines** (new): melee hits on a recently pushed enemy ignore its Defense and get +35% Crit Damage. *Mastery (25):* killing a recently pushed enemy returns a Ram charge (once per enemy per turn).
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
- M15 Breaker of Lines: Chasing Blow (+25% damage to recently pushed enemies); Disable (recently pushed enemies deal -25% next attack); Rubble (colliding an enemy through an obstacle gives Block 10 when your action ends); Breakthrough (+35% Crit Damage on enemies at 0 Defense).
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
- **Trackers:** recently pushed enemies; tiles moved this turn; Grudge (damage taken and blocked during the enemy turn).
- **Telegraph redirection:** turning adjacent enemies' telegraphed actions toward you (Draw Fire).

---

## 2. Rogue: speed, smoke, multi-hits and blood

*Built in two milestones: **A** (axes 1 and 3, D-203) is done; **B** (axis 2: smoke, turncoat, Loaded Coin) and the Cross-Hooks are not. Where the build reads this design differently: D-205.*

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
- r-cross-4 [Shatter and Pierce] (1-B-2; Warrior): a back attack on a Dazed enemy, or a recently pushed one, ignores Defense and gets +40% Crit Damage.
- r-cross-5 [Overload Assassin] (2-B-2; Engineer): spending a shield or Evasion Charge makes your nearest turret or beacon pulse once, and gives Block 6.
- r-cross-6 [Penitent Blade] (3-B-1; Cleric): a crit while you carry self-damage or a debuff gives Block equal to 10% of HP lost when your action ends (Grace instead, with Cleric's Grace nodes).

### New systems this Rogue needs
- **Bleed:** stacks (cap 5, nodes can lift it), 3 turns, 25% Internal per stack at the end of the enemy's turn.
- **Evasion Charges:** kept across turns, max 2-3, one returns every N turns; spent only by a single hit of at least a set size.
- **Smoke tiles:** per-tile duration, block ranged attacks from units on them, make units on them Vulnerable, can spread.
- **Turncoat:** an enemy attacking its own side (nearest ally; ties clockwise from its front).
- **Shadow Decoy:** a 1-HP allied unit; joins your melee attacks; can swap places with you.
- **Loaded Coin:** a heads/tails flag per fight, flipped by Steps and Swift skills.
- **Trackers:** recently pushed enemies, afterimage marks, tiles moved this turn.
- **Conditional extra buttons** outside the 4 slots (Shadow Swap, Called Flip, Throw Loot), shown only while usable.
- **Loot and Throw Loot:** a stolen weapon cancels the enemy's attack and is held, by nature (max 2-3), to be thrown.
- **Hidden:** enemies don't start attacks aimed at you; attacking ends it.

---

## 3. Archer: rules distance, stacks weak points

*Not built yet.*

Ranged tactician: pure growth on the minors and ammo alternatives, sharp choices on headshot size against frequency, and a risky close-range recall build.

- **Bow** (a-bow, the direction's weapon): replaces Punch with Arrow Shot, a ranged Sharp attack at about Punch's damage. Every Archer path assumes it.
- **Headshot:** a per-fight counter from 0, +1 per ranged shot; the 5th shot is a headshot for 220%.
- **impaled:** ranged hits add stacks (max 5, 3 turns); each stack makes the target take +8% damage. Recall pulls them out for damage.

**Structure:** paths only split, never merge; every path ends in its own capstone (9). Every path passes at least 3 majors before its capstone. Brought skills: Bow (replaces the free attack) plus three actives (Short Arrow, Feather Recall, Snare Leap). 117 nodes: 18 majors + Bow, 9 capstones, 5 oaths, 6 Cross-Hooks, 78 minors.

### Paths

```
Entry: a-1 Keen Sight → a-bow Bow (Major weapon; start of all three axes); side branches a-2 .. a-6

Axis 1 Hundred-Step Shot (37)
a-bow → [M1] Aim for the Vitals
  ├ 1-A Heavy Sniper: [M2] Heavy Draw
  │    ├ 1-A-1 Pierce: [M3] Armour Piercer → a-cross-1 → [Oath] Sniper's Recoil → ★1 Hundred-Step Strike
  │    └ 1-A-2 Trick:  [M4] Bank Shot → ★2 Trick Shot Master
  └ 1-B Rapid:        [M5] Light Bow → [M6] Snap Reload → a-cross-4 → [Oath] Light Shafts → ★3 Gale Volley

Axis 2 Short Arrow and Strong Bow (36)
a-bow → [M7] Short Arrow
  ├ 2-A Ammo:         [M8] Blunt Head → [M9] Pinning Shot → a-cross-5 → ★4 Armour-Breaker Bow
  └ 2-B Impaled:      [M10] Barbed Arrow
       ├ 2-B-1 Recall: [Oath] Reckless Archer → [M11] Feather Recall → ★5 Bloody Quiver
       └ 2-B-2 Weight: [M12] Lead Shaft → a-cross-6 → ★6 Pin Cushion

Axis 3 Hunting Ground (37)
a-bow → [M13] Snare Leap
  ├ 3-A Overwatch:    [M14] Overwatch → [M15] Ambush Sights → a-cross-2 → [Oath] Fixed Position → ★7 Shadow Ambush
  └ 3-B Domain:       [M16] Net Snare
       ├ 3-B-1 Herder: [M17] Driving Snare → ★8 Kill Zone
       └ 3-B-2 Wind:   [M18] Wind Step → a-cross-3 → [Oath] Light Armour → ★9 Elusive Hunter
```

### Majors and capstones
Tags: (kept) from the earlier tree.md, (promoted) was a minor, (new).

- **a-bow Bow** (new as its own node): replaces Punch with Arrow Shot: Sharp, ranged, about Punch's damage, range 2 along the straight lines. *Mastery (40 shots):* range 3.

**Axis 1: Hundred-Step Shot**
- **[M1] Aim for the Vitals** (kept): turns on the headshot rule. *Mastery (25 headshot kills):* 250%.
- **[M2] Heavy Draw** (promoted): headshots come every 7th shot instead of 5th, but deal +90%, and half of it is Internal ignoring defence. *Mastery (30):* Block 10 when your action ends on a headshot turn.
- **[M3] Armour Piercer** (promoted): headshots go through every enemy in the line behind the first, making each Vulnerable for 1 turn. *Mastery (25):* +15% per enemy pierced, instead of falling off.
- **[Oath] Sniper's Recoil:** after a headshot, your Momentum drops to 0 at your next turn start. *Mastery (15 double kills):* it drops by 2 instead.
- **★1 Hundred-Step Strike** (reworked): headshots +130% more, and they pass through Block and one shield. *Mastery (15 double kills):* every 6th shot.
- **[M4] Bank Shot** (new): you can aim a shot at a rock, wall or board edge; it bounces once by a fixed mirror rule (the path is drawn while aiming) and flies on to its range. A bounced hit counts as a back attack. *Mastery (35 bounced hits):* bounced shots add 1 to the headshot counter.
- **★2 Trick Shot Master** (new): shots bounce twice; each bounce adds +30% damage; a bounced headshot pierces every enemy after the last bounce. *Mastery (20 kills with two bounces):* a two-bounce kill gives 1 PP back to a shooting skill (once per turn).
- **[M5] Light Bow** (promoted): headshots every 3rd shot, and Swift shots count; headshots deal -50%. *Mastery (45):* -25%.
- **[M6] Snap Reload** (promoted): a crit on a Vulnerable enemy adds 1 to the counter (once per enemy per turn). *Mastery (40):* a headshot makes your next ranged skill cost 1 less Momentum (min 0).
- **[Oath] Light Shafts:** headshots deal -20% more. *Mastery (two headshots in one turn, 15 times):* the penalty goes.
- **★3 Gale Volley** (reworked): headshots every 2nd shot. A headshot crit gives 1 Momentum and 1 PP back to its skill (once per enemy per turn). *Mastery (40):* headshots get +35% Crit Damage and add 1 Bleed.

**Axis 2: Short Arrow and Strong Bow**
- **[M7] Short Arrow** (kept): active, Swift, PP 2. 70% Sharp to an enemy within 3; it becomes Vulnerable for 1 turn and gets 1 impaled. *Mastery (30):* PP 3.
- **[M8] Blunt Head** (promoted): ranged attacks also count as Blunt and push 1. *Mastery (30):* +20% ranged damage to recently pushed enemies.
- **[M9] Pinning Shot** (promoted): an enemy pushed by your shot into a wall, obstacle or unit is Dazed (so Vulnerable) and gets 1 impaled. *Mastery (20):* +50% Blunt on the collision.
- **★4 Armour-Breaker Bow** (reworked): against an enemy with Defense or Block, your ranged attacks take whichever nature it reacts to worst, push 1 further, and deal double collision damage. *Mastery (20):* collisions deal 35% Internal ignoring defence per impaled stack.
- **[M10] Barbed Arrow** (promoted): ranged hits add 1 more impaled, and impaled lasts 4 turns. *Mastery (50 stacks):* attacks on enemies with 3+ impaled ignore 3 Defense.
- **[Oath] Reckless Archer:** after Feather Recall, your ranged attacks reach only 1 tile that turn, and while Recall cools down your Step cooldown is +1. *Mastery (20 close-range kills):* the Step penalty goes.
- **[M11] Feather Recall** (promoted): active, Swift, PP 1, cooldown 2. Pull every arrow out of enemies within 2: 65% Internal per stack, 1 Momentum (once per enemy per turn). *Mastery (30 stacks):* range 3.
- **★5 Bloody Quiver** (reworked): pulling 3+ stacks from one enemy gives back all PP spent on ranged skills this turn (once per enemy per turn) and makes it Vulnerable just before the damage; that turn's point-blank shots count as back attacks. *Mastery (20):* Block 4 per stack pulled when your action ends.
- **[M12] Lead Shaft** (promoted): impaled gives +13% per stack; enemies with 3+ impaled are Chilled. *Mastery (30 turns):* impaled enemies lose 1 Defense per stack.
- **★6 Pin Cushion** (reworked): reaching 5 impaled bursts all stacks for 250% Internal ignoring defence, and every adjacent enemy gets 2 impaled and becomes Vulnerable for 1 turn. Stacks passed on by a burst can set off another burst at once (each enemy bursts at most once per turn), so a crowd goes up in a chain. *Mastery (15):* bursts at 4.

**Axis 3: Hunting Ground**
- **[M13] Snare Leap** (kept): active, Swift, PP 1, cooldown 3, 1 Momentum. Leave a snare (2 turns) on your tile and leap 2 tiles back. An enemy stepping on it stops, is rooted 1 turn and becomes Vulnerable. *Mastery (20):* cooldown 2.
- **[M14] Overwatch** (promoted): during the enemy turn, when an enemy steps on your snare or ends a move within your range, fire a 110% Sharp reaction shot that ignores range and cover (once per turn). *Mastery (25):* it adds 1 impaled and 1 to the headshot counter.
- **[M15] Ambush Sights** (new): ending a turn without a Step puts you in ambush: Block 8 when your action ends, and Overwatch deals +35% this enemy turn. *Mastery (20):* ambush Overwatch hits Chill their target next turn.
- **[Oath] Fixed Position:** ranged attacks reach 1 less. *Mastery (20 Overwatch kills):* the penalty goes.
- **★7 Shadow Ambush** (reworked): Overwatch on a rooted or snared enemy is always a headshot, and a hit resets Snare Leap (once per enemy per turn). *Mastery (20):* 2 Overwatch shots a turn.
- **[M16] Net Snare** (promoted): a snare going off also roots every enemy next to it for 1 turn and gives each 1 impaled. *Mastery (20):* rooting 2+ at once gives 1 Momentum (once per turn).
- **[M17] Driving Snare** (new): when you place a snare you pick a direction (shown as an arrow). An enemy setting it off is pushed 2 tiles that way instead of being rooted (Net Snare's neighbours are still rooted). A pushed enemy landing on another snare sets it off too. *Mastery (30 pushes):* push 3.
- **★8 Kill Zone** (new): mark up to 3 tiles at fight start and with each Snare Leap (moving the oldest mark). Enemies pushed onto or ending their move on a marked tile are Vulnerable and take +50% from you. Hitting an enemy on a marked tile gives 1 Momentum (once per enemy per turn). *Mastery (20 kills in the zone):* 4 marks.
- **[M18] Wind Step** (promoted): on a turn you use Snare Leap, your next shot deals +35%, and +25% more from behind. *Mastery (25):* your first Step right after Snare Leap is Swift.
- **[Oath] Light Armour:** take +20% damage from melee hits. *Mastery (30 turns without being hit):* +10%.
- **★9 Elusive Hunter** (reworked): a crit or headshot gives 1 Momentum (once per enemy per turn); your first Step each turn is Swift; after a Step this turn, your shots get +12% Crit Damage per tile of distance to the target. *Mastery (25):* your first two Steps each turn are Swift.

### Minors

**Entry (6):** a-1 Keen Sight: ranged skills +1 range, Crit Damage +15%. a-2 Barbed Heads: ranged hits add 1 impaled. a-3 Light Quiver: Block 6 when your action ends with no enemy adjacent. a-4 Weakness Sight: +20% ranged Crit Damage on Vulnerable enemies. a-5 Wind Reader: your shots pass over the first rock in their way and deal +10%. a-6 Gilded Broadheads: +1 ranged damage per 50 gold held (max +12).

**Axis 1 (24)**
- M1 Aim for the Vitals: True Zero (+25% headshots); Spot the Vital (a headshot makes its target Vulnerable just before it hits, once per turn); Focused Breath (+1 Momentum on a headshot turn, once per turn); Opening Aim (the counter starts each fight at 2).
- M2 Heavy Draw: Steel String (+40% headshot Crit Damage); Shock Warhead (headshots deal 45% Blunt to enemies adjacent to the target); Still Sniper (+35% Heavy Draw headshots if you didn't Step last turn); Perfect Draw (a Heavy Draw headshot kill starts the counter at 2).
- M3 Armour Piercer: Shatter Warhead (pierced enemies lose 2 Defense for the fight); Terrain Breaker (headshots break breakable obstacles and one shield in the line and keep going); Chain Exposure (piercing 2+ gives 1 PP back to your next ranged skill, once per turn); Pierced Ankles (pierced enemies are Chilled next turn).
- M4 Bank Shot: Angle Read (+1 range after a bounce); Ricochet Spin (+20% per bounce); Cornered (a bounced shot at an enemy next to a wall pushes it into the wall: collision); Hidden Line (bounced shots ignore the first unit in their path).
- M5 Light Bow: Quick Pulls (from your second shot in a turn, +20%); Light Steps (after a headshot, your next Step is Swift, once per turn); Volley Guard (3+ shots in a turn give Block 8 when your action ends); Weak-Spot Flurry (a Light Bow headshot on a Vulnerable enemy adds 1 Bleed).
- M6 Snap Reload: Gap Shot (+20% ranged damage to Vulnerable enemies); Lethal Reload (every 2 ranged crits lower your other ranged skills' cooldowns by 1, once per turn); Retrieve Round (a headshot kill gives 1 PP back to its skill, once per turn); Building Intent (+8% Crit Damage per counter step, reset on a headshot).

**Axis 2 (24)**
- M7 Short Arrow: Keen Short Arrow (+25% Short Arrow); Barrel Boost (Short Arrow range 4 and ignores 2 Defense); Ambush Arrow (a Short Arrow from behind gets +35% Crit Damage and gives 1 Momentum, once per enemy per turn); Quick Exit (after Short Arrow, a free Swift Step backward, once per turn).
- M8 Blunt Head: Impact Arrow (Short Arrow pushes 2 with Blunt Head); Counterweight (+35% ranged Crit Damage on recently pushed enemies); Off Balance (enemies pushed by shots are Chilled next turn); Splinters (shooting one enemy into another deals 45% Sharp to both).
- M9 Pinning Shot: Nailed (an enemy Dazed by a pin is Chilled the turn after); Crush Arrow (+30% ranged damage to Dazed enemies); Wall Breaker (a pin Daze lowers Defense by 3 for the fight); Tactical Distance (a pin Daze gives Block 7 when your action ends).
- M10 Barbed Arrow: Deep Barbs (impaled cap 7); Bleeding Barbs (hitting an enemy with 3+ impaled adds 1 Bleed, once per enemy per turn); Painful Steps (an impaled enemy takes 15% Internal per stack when it moves); Expose (Short Arrow on an enemy with 2+ impaled makes it Vulnerable just before it hits).
- M11 Feather Recall: Sharp Extraction (85% per stack); Blood Shield (Block 3 per stack pulled); Lingering Barb (pulling 2+ leaves 1 stack behind); Recall Leap (after Recall, a free Swift Step backward, once per turn).
- M12 Lead Shaft: Heavy Barbs (enemies with 2+ impaled deal -20% next attack); Overload (+40% Crit Damage on enemies with 4+ impaled); Splinter Spread (an impaled enemy dying gives half its stacks, rounded up, to adjacent enemies); Heavy Steps (Chilled enemies get 1 more impaled per hit).

**Axis 3 (24)**
- M13 Snare Leap: Double Snare (also a second snare on the first empty adjacent tile, clockwise); Emergency Dodge (Snare Leap gives Block 7 when your action ends); Leaping Shot (after the leap, an automatic 50% Sharp shot at the nearest enemy); Flexible Landing (leap 2 or 3 tiles).
- M14 Overwatch: Precise Watch (140%); Stopping Shot (an Overwatch hit roots its target 1 turn); Watchful (+1 Momentum on an Overwatch shot, once per turn); Weak-Point Watch (Overwatch hits make the target Vulnerable for 1 turn).
- M15 Ambush Sights: Concealment (+6 ambush Block); Camouflage (-35% damage from ranged hits while in ambush); Opening Shot (your first shot after a turn in ambush makes its target Vulnerable just before it hits); Blind Spot (+45% Crit Damage on ambush Overwatch).
- M16 Net Snare: Tough Net (root lasts 2 turns, 1 on bosses); Entangle (netted enemies deal -25% next attack); Reuse Snare (a snare rooting an enemy lowers Snare Leap's cooldown by 1, once per turn); Prey Spotted (attacks on rooted enemies ignore Defense).
- M17 Driving Snare: Rusty Teeth (snare pushes deal 60% Internal and lower Defense by 3 for the fight); Chain Snares (a snare set off by a pushed enemy pushes it 1 further); Funnel (enemies pushed by snares are Chilled next turn); Spare Snares (Snare Leap places 2 snares, the second on the first empty adjacent tile clockwise).
- M18 Wind Step: Gale Steps (moving 2+ tiles this turn gives Block 7 when your action ends); Circling Shot (ranged back attacks add 1 more impaled); Wind's Blessing (Snare Leap gives 1 shield, twice per fight); Pursuit Shot (a ranged skill right after a Step costs 1 less Momentum, min 0, once per turn).

**Cross-Hooks (6)**
- a-cross-1 [Resonant Shot] (1-A-1; Warrior, Mage, Rogue): shooting a Dazed, Frozen, rooted or Bleeding enemy adds 2 to the counter and counts as a back attack (once per enemy per turn).
- a-cross-2 [Powder Tips] (3-A; Mage, Engineer): your snare going off, or a shot hitting a talisman tile, beacon, turret or breakable obstacle, explodes for 80% Internal in radius 1 and adds 1 impaled (once per device per turn).
- a-cross-3 [Smoke Archer] (3-B-2; Rogue, Mage): you can shoot from smoke (immune to its ranged block), and shots at enemies in smoke count as back attacks with +35% Crit Damage.
- a-cross-4 [Arrow Rain Chain] (1-B; Rogue, Engineer): landing 3+ ranged hits in a turn sets off each damage-over-time status on the target once more (once per enemy per turn).
- a-cross-5 [Shatter Tips] (2-A; Warrior, Mage): a ranged crit on a recently pushed or Frozen enemy ignores Defense and deals +25% Internal per status on it.
- a-cross-6 [Poison and Thorns] (2-B-2; Rogue, Cleric): hitting an enemy with 2+ impaled and Bleed or another debuff blocks its healing and Block for 1 turn and gives you Block 6 when your action ends.

### New systems this Archer needs
- **Headshot counter:** per fight, starts at 0 (or 2 with nodes), counts ranged shots, fires at a target number (2-7 by nodes), then resets.
- **impaled:** a stacking debuff (cap 5, 7 with nodes; 3-4 turns) raising damage taken; Recall removes stacks for damage.
- **Overwatch reactions:** a player shot during the enemy turn, after an enemy's move or a snare (like the Sentry's Guard, on the player's side).
- **Snares:** tile objects that root and make Vulnerable, or push in a set direction (Driving Snare).
- **Bouncing shots:** a fixed mirror rule off rocks, walls and the board edge, drawn while aiming.
- **Kill-zone marks** on tiles.
- **Shooting over a rock** (Wind Reader).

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

*Not built yet. Depends on Mage's Burn and Chill.*

The healing direction. Deep in, healing and self-inflicted debuffs flip into volleys, auras and blunt punishment. Healing is allowed here (with Warrior, the only directions that heal).

**Structure:** paths only split, never merge; every path ends in its own capstone (9). Every path passes at least 3 majors before its capstone. Brought skills: the free attack plus three actives (Battle Heal, Blessing and Brand, Smite). Release Pain and Judgement of Karma are transformed versions of existing skills, not extra slots. 116 nodes: 18 majors, 9 capstones, 5 oaths, 6 Cross-Hooks, 78 minors.

**Depends on Mage's statuses:** Penance Brand puts Burn and Chill on you, so Cleric is built after Mage (or those statuses come with it).

### Paths

```
Entry (6 minors): c-1 Source of Vigour (start of all three axes); side branches c-2 .. c-6

Axis 1 Healing Turned Around (36)
c-1 → [M1] Battle Heal
  ├ 1-A Overheal Battery: [M2] Healing Wave → [M3] Overflowing Life → c-cross-4 → [Oath] Vow of Peace → ★1 Life Overload
  └ 1-B Pain:             [M4] Pain Deferred
       ├ 1-B-1 Link:      [M5] Chalice of Endurance → c-cross-1 → ★2 Soul Link
       └ 1-B-2 Aura:      [M6] Radiance of Grace → ★3 Sanctuary

Axis 2 Karma and Penance (37)
c-1 → [M7] Blessing and Brand
  ├ [M8] Penance Brand
  │    ├ 2-A Keep:    [M9] Resonance of Pain → c-cross-5 → [Oath] Refuse Healing → ★4 Vessel of Calamity
  │    └ 2-B Release: [M10] Karma Ledger → c-cross-2 → [Oath] Open Atonement → ★5 Karma Release
  └ 2-C Guardian:     [M11] Vow of Protection → [M12] Guiding Light → ★6 High Priest's Mandate

Axis 3 Smite (37)
c-1 → [M13] Smite
  ├ 3-A Healing Mace: [M14] Consecrated Mace → [M15] Merciful Beating → c-cross-3 → ★7 Saint's Hammer
  └ 3-B Shield or Blood: [M16] Shield Bash
       ├ 3-B-1 Fortress: [M17] Bastion → c-cross-6 → [Oath] Heavy Plate → ★8 Unbreakable Judge
       └ 3-B-2 Martyr:   [M18] Desperate Strength → [Oath] Blood Oath → ★9 Mad Martyr
```

### Majors and capstones

**Axis 1: Healing Turned Around**
- **[M1] Battle Heal** (kept): active, Swift, PP 2, 1 Mana. Heal yourself or an ally within 3 for 16% of Max HP. *Mastery (500 healed):* 20%.
- **[M2] Healing Wave** (promoted): Battle Heal also deals 80% of the amount healed (overheal included) as Internal to every enemy next to the one healed. *Mastery (30):* 110%.
- **[M3] Overflowing Life** (promoted): overheal is kept as **Grace** (max 35); your next hit spends it all as Internal that ignores Defense. *Mastery (25):* spending 20+ Grace makes the target Vulnerable just before the hit.
- **[Oath] Vow of Peace:** your free attack and melee skills deal -30%. *Mastery (15 kills with Battle Heal):* -10%.
- **★1 Life Overload** (reworked): Battle Heal can target an enemy within 3, dealing 150% of the heal as Internal ignoring defence. At full HP, Grace gained ×1.5 and the cap is 80. *Mastery (25):* PP 3.
- **[M4] Pain Deferred** (promoted): 30% of each hit on you is taken over your next 2 turns instead; the deferred amount is added to your next melee hit as Internal ignoring defence. *Mastery (30):* 40%, and +1 Momentum when deferred damage lands (once per enemy per turn).
- **[M5] Chalice of Endurance** (new): the Chalice counts HP you lost plus HP you healed this fight. +10% Internal per 50 counted (max +50%); healing also gives Grace equal to 30% of the heal. *Mastery (1,000 counted):* once per fight, a hit that would drop you to 0 leaves you at 1 HP and heals 25%.
- **★2 Soul Link** (new, replaces Vessel of Pain): Battle Heal can **brand** an enemy within 3 instead (one at a time). While branded, half the damage you take is also dealt to it as Internal ignoring defence, and each of your heals deals it 50% of the amount. The brand moves to the nearest enemy when its target dies. *Mastery (10 elite or boss kills):* the full damage you take is mirrored.
- **[M6] Radiance of Grace** (new): with 15+ Grace, your hits spend only 10 Grace at a time; while you hold Grace you take 20% less damage. *Mastery (25 turns holding Grace):* +1 Mana at your turn start while holding Grace (once per turn).
- **★3 Sanctuary** (reworked): with 20+ Grace when your action ends, every enemy within 2 takes Internal equal to your Grace, ignoring defence, and you and allies in range gain Block 6. Grace isn't spent. *Mastery (25):* radius 3.

**Axis 2: Karma and Penance**
- **[M7] Blessing and Brand** (kept): active, Swift, PP 2, cooldown 2, 1 Mana. You or an ally get **Guard** for 2 turns (20% less damage; the first Step each turn is Swift); one enemy within 3 becomes Vulnerable for 1 turn. *Mastery (30 crits):* cooldown 1.
- **[M8] Penance Brand** (promoted): attacks and heals +35%. *Cost:* each active skill you use puts a debuff on you for 2 turns, the first you lack in this order: Burn, Chill, Vulnerable. *Mastery (40):* those debuffs harm you 25% less.
- **[M9] Resonance of Pain** (promoted): at your turn start while debuffed, and whenever you gain a debuff, every enemy within 2 takes 35% Internal per kind of debuff on you, ignoring defence; Block +4 per kind when your action ends. *Mastery (35):* they're Chilled next turn.
- **[Oath] Refuse Healing:** healing you receive -40%. *Mastery (30 kills with 3 kinds on you):* -15%.
- **★4 Vessel of Calamity** (reworked): your debuffs harm you half as much; with 3+ kinds on you, each of your attacks makes its target Vulnerable just before it hits, and your turn start gives 1 Momentum and 1 Mana. *Mastery (30):* +7 Block per kind instead of +4.
- **[M10] Karma Ledger** (new): gaining a debuff or taking debuff damage adds 1 Karma (max 6). +12% Crit Damage per Karma; each debuff that ends heals 4% of Max HP. *Mastery (40):* at 4+ Karma, your active skills cost 1 less Mana (min 0, once per turn).
- **[Oath] Open Atonement:** after Judgement of Karma, take +20% damage until your next turn. *Mastery (20 Judgements):* +10%.
- **★5 Karma Release** (reworked): with 3+ debuffs on you, Blessing and Brand becomes **Judgement of Karma**: remove all your debuffs and Karma, and fire one 75% Internal beam per thing removed at enemies within 3 (nearest first, ties clockwise from your front), ignoring defence; the removed debuffs pass to the enemies hit. *Mastery (20 volleys of 4+):* 95% per beam, and hits make targets Vulnerable.
- **[M11] Vow of Protection** (new): Guard also covers one unit next to its target (a co-op ally, a decoy or a turret); an enemy that hits a Guarded unit becomes Vulnerable for 1 turn. *Mastery (25):* +1 Momentum when a Guarded unit is hit (once per turn).
- **[M12] Guiding Light** (new): your hits on enemies made Vulnerable by Blessing and Brand ignore Defense; while Guarded, your first two Steps each turn are Swift and can pass through enemies. *Mastery (30 kills while Guarded):* a kill resets Blessing and Brand's cooldown (once per turn).
- **★6 High Priest's Mandate** (new): while Guarded, your skills reach 2 further, your hits on Vulnerable enemies get +25% Crit Damage, and your first attack or heal each turn also reaches every unit next to its target at 60%. *Mastery (25):* 85%, and +1 Mana when it spreads (once per turn).

**Axis 3: Smite**
- **[M13] Smite** (kept): active, PP 2, 1 Mana. 140% Blunt to an adjacent enemy; +40% if you healed or gained a buff (Guard, Grace...) this turn. *Mastery (25 kills):* 160% and knockback 1.
- **[M14] Consecrated Mace** (promoted): +5% Blunt damage per 15 HP healed this fight (max +60%). *Mastery (40):* with 200+ healed this fight, melee hits add 35% Internal ignoring defence.
- **[M15] Merciful Beating** (promoted): Smite heals you for 15% of its damage and lowers the target's Defense by 3 for the fight. *Mastery (30):* a Smite crit heals 25% and gives 1 Momentum (once per enemy per turn).
- **★7 Saint's Hammer** (reworked): at 80% HP or more, melee Blunt attacks hit the 3 tiles in front, push 1, and Daze on collision (so Vulnerable). *Mastery (30):* 65%.
- **[M16] Shield Bash** (promoted): your Block doesn't vanish when your action ends: what's left after the enemy turn carries into your next turn. Melee hits deal extra Blunt equal to your Block (not spent). *Mastery (30):* with 10+ Block, melee hits make their target Vulnerable just before they land (once per enemy per turn).
- **[M17] Bastion** (new, replaces the Bulwark copy): carried-over Block grows 25% at your turn start (up to 30% of Max HP). *Mastery (25):* +40% Smite Crit Damage while you hold 20+ Block.
- **[Oath] Heavy Plate:** Step cooldown +1; no Dash-type skills. *Mastery (25 Smites at 15+ Block):* the Step penalty goes.
- **★8 Unbreakable Judge** (reworked): Block can reach 40% of Max HP. At 15+ Block, Smite is Swift and costs no Mana or PP, once per enemy per turn, so you can hammer every adjacent enemy in one turn. *Mastery (25):* each Smite gives Block 4.
- **[M18] Desperate Strength** (promoted): +12% physical damage per 10% HP lost; at half HP or less, Momentum gains are doubled. *Mastery (30):* at half HP or less, melee hits ignore half of Defense.
- **[Oath] Blood Oath:** you can't heal above 50% of Max HP in a fight. *Mastery (10 elite or boss kills at half HP or less):* 65%.
- **★9 Mad Martyr** (reworked): melee attacks cost 10% of current HP and add 400% of it as Internal ignoring defence; a kill heals 25% of HP lost and keeps the next attack's Vulnerable-before-hit. *Mastery (10):* the cost is 7% (damage still counts 10%).

### Minors

**Entry (6):** c-1 Source of Vigour: Max HP +15, healing +15%. c-2 Firm Faith: if you spent Mana or healed this turn, Block 5 when your action ends, and your debuffs last 1 turn less. c-3 Merciful Touch: each heal adds +4 to the Block you gain when your action ends; Crit Damage +15%. c-4 Ascetic Endurance: take 15% less damage while you have a debuff. c-5 Sacred Weight: Blunt attacks ignore 2 Defense and break Block at 1.5×. c-6 Alms of Grace: per 50 gold held, healing +3% (max +24%) and Max HP +2 (max +20).

**Axis 1 (24)**
- M1 Battle Heal: Swift Prayer (the first Battle Heal each fight costs no Mana); Cleansing Touch (Battle Heal removes the target's most recent debuff); Lingering Vigour (the healed unit gets Block 6 when your action ends); Healing Momentum (+25% to your next melee hit on a turn you healed).
- M2 Healing Wave: Holy Impact (wave targets are pushed 1 outward); Holy Ring (hitting 2+ gives 1 Momentum, once per turn); Dazzling Wave (wave targets deal -20% next attack); Wide Wave (the 3 nearest enemies within 2 instead of the adjacent ones).
- M3 Overflowing Life: Spring of Grace (Grace cap +15); Blessed Surplus (start fights with 10 Grace); Grace Burst (+35% Crit Damage when spending Grace); Holy Shield (spending 25+ Grace at once gives 1 shield, twice per fight).
- M4 Pain Deferred: Endure (deferred damage lands 20% weaker); Patient Strike (+20% melee while damage is deferred); Pain Shield (on a turn damage was deferred, Block equal to half of it when your action ends); Purge Pain (Battle Heal clears deferred damage and adds it to the heal).
- M5 Chalice of Endurance: Blood and Tears (losing HP gives Grace equal to 20% of it); Chalice Blessing (+5 Max HP for the fight per 100 counted); Focused Pain (with 150+ counted, +40% Internal Crit Damage); Cycle Prayer (a kill on a turn you healed gives 1 PP back to Battle Heal, once per turn).
- M6 Radiance of Grace: Armour of Light (Defense +2 while holding 10+ Grace); Holy Steps (your first Step each turn is Swift while holding 15+ Grace); Halo (adjacent enemies deal -25% while you hold 20+ Grace); Keep Grace (spend 5 at a time instead of 10).

**Axis 2 (24)**
- M7 Blessing and Brand: Double Brand (also brands the first adjacent enemy clockwise); Warm Guard (Guard heals 8% of Max HP, 3 times per fight); Holy Brand (+30% Crit Damage on enemies it branded); Afterglow (Block 8 when your action ends on the turn Guard runs out).
- M8 Penance Brand: Ascetic Vigour (gaining a debuff heals 4% of Max HP, once per turn); Painful Power (+12% spell and Internal damage per kind of debuff on you); Flagellation (while Burning, your next melee hit adds your Burn damage as Internal); Silent Practice (Chill doesn't stop your first Step each turn).
- M9 Resonance of Pain: Wider Pain (radius 3); Contagious Pain (enemies hit by Resonance get a 1-turn copy of your first debuff, once per enemy per turn); Holy Penance (Defense +3 with 2+ kinds on you); Iron Spirit (while Vulnerable yourself, take 50% less from the bonus).
- M10 Karma Ledger: Heavy Karma (cap 10); Karma Shield (each debuff you remove gives Block 6 when your action ends); Weight of Sin (hits ignore 1 Defense per Karma); Quick Atonement (at 3+ Karma, Firm Faith shortens debuffs by 1 more turn).
- M11 Vow of Protection: Bond Wall (next to a Guarded ally, you both gain Block 6 when your action ends); Devoted Guard (a single hit on an adjacent ally hits you instead for 35% less, once per turn); Comradeship (guarding an ally gives 1 Momentum and 1 Mana, once per turn); Shared Strike (a Guarded ally's attack is joined by your 50% Blunt hit if within 3, once per turn).
- M12 Guiding Light: Shining Charge (+12% to your next attack per tile moved while Guarded); Radiant Shield (moving 2+ tiles while Guarded gives 1 shield, twice per fight); Light of Judgement (hits on Vulnerable enemies remove one shield first); Holy Wind (your first Step after Blessing and Brand is Swift).

**Axis 3 (24)**
- M13 Smite: Holy Strike (+25% Smite); Breaking Smite (Smite breaks Block at 2× and ignores 3 Defense); Divine Punishment (a Smite crit adds 80% Internal ignoring defence); Faithful Flurry (a Smite kill gives 1 PP and 1 Mana back, once per turn).
- M14 Consecrated Mace: Weight of Life (+35% Blunt Crit Damage at 80% HP or more); Healing Tremor (pushing an enemy with Blunt heals 3% of Max HP, once per enemy per turn); Holy Shockwave (a pushed enemy that collides deals 50% Internal to adjacent enemies); Holy Armour (Max HP +25, Defense +1).
- M15 Merciful Beating: Penitent Blow (Smite on an enemy at 0 Defense makes it Vulnerable just before it hits); Saving Hand (overheal from Merciful Beating becomes Grace); Disabling Blow (Smitten enemies deal -25% next attack); Harsh Lesson (Defense -4 instead of -3).
- M16 Shield Bash: Heavy Shield (Block gained +20%); Shield Shove (Shield Bash pushes 1 and Chills next turn); Keep the Wall (carried Block cap +15); Shield Counter (Block stopping a whole melee hit strikes back for half your Block as Blunt, once per enemy per turn).
- M17 Bastion: Fortify (+6 Block when your action ends if you didn't Step this turn); Hold Formation (immune to knockback and Dazed while you hold 20+ Block); Solid Blow (+25% melee while you hold 20+ Block); Guard Focus (Block 4 per Mana left when your action ends).
- M18 Desperate Strength: Last Stand (at half HP or less, Block equal to 15% of HP lost when your action ends); Berserker Rage (+10% Crit Damage per 10% HP lost); Death's Door (at 30% HP or less, melee hits make their target Vulnerable just before they land, once per enemy per turn); Blood Joy (a kill at half HP or less gives 2 Momentum, once per turn).

**Cross-Hooks (6)**
- c-cross-1 [Cycle Grail] (1-B-1; Rogue, Mage): spending Momentum or taking self-damage (Price of Blood, Price of Self-Harm, Mad Martyr...) gives that much Grace (max 25 a turn).
- c-cross-2 [Atonement Transfer] (2-B; Warrior, Archer): hitting a Burning, Frozen, Bleeding, impaled or Dazed enemy removes one of your debuffs and sets off each of its damage-over-time statuses once more (once per enemy per turn).
- c-cross-3 [Holy Fire Mace] (3-A; Mage): Smite on a Burning enemy or one on a talisman sets off the talisman, extends the Burn by 1 turn, and heals +30% more.
- c-cross-4 [Holy Flame] (1-A; Mage, Archer): Battle Heal or Healing Wave hitting a Burning or impaled enemy deals 35% Internal ignoring defence per stack or turn (once per enemy per turn).
- c-cross-5 [Cursed Relic] (2-A; Rogue, Mage): standing on smoke, or carrying self-harm or blood-magic penalties, counts as a debuff kind for Resonance of Pain and Vessel of Calamity.
- c-cross-6 [Steel Citadel] (3-B-1; Warrior, Engineer): holding carried-over Block next to your turret or beacon, or blocking a hit, makes your nearest construct pulse once and gives +1 Defense for the fight (max 3).

### New systems this Cleric needs
- **Grace:** stored overheal (cap 35, up to 80 with nodes), spent on hits or kept for auras.
- **Deferred damage:** part of each hit queued over the next 2 turns.
- **Carried-over Block** (Shield Bash), an exception to "your Block ends with your action".
- **Fixed-order self-debuffs** (Burn, Chill, Vulnerable).
- **Per-fight totals:** HP healed and HP lost this fight.
- **Soul Link brand:** mirroring damage you take onto one enemy.
- **Guard** on allies (co-op allies, decoys, turrets).
- **Vulnerable on the hero** (D-201): the next hit you take deals +50%, and that hit consumes it. Add it to `keywords.md` when Cleric is built.

### Watch item
- Self-harm builds now exist in three directions (Rogue Vital Point, Mage Blood Chant, Cleric Mad Martyr). Each works differently (turn-start tax, HP as Mana, HP per melee hit), but check in play that they feel distinct.

---

## 6. Engineer: Scrap, field forging, beacon circuits

*Not built yet.*

Collects Scrap in the fight and spends it on forging the weapon or building turrets and beacons. The one direction allowed to add skill slots. Minors add Scrap gain, construct HP, flat weapon damage and Block.

- **Scrap:** start each fight with 2 (cap 6). +1 when you break an obstacle or fully break an enemy's Block (once per target per turn). Spent on forging or on building and upgrading constructs.
- **Modules:** Field Tempering fits a weapon module for some turns: Saw (Sharp), Vibration (Blunt), Heat (Internal).

**Structure:** paths only split, never merge; every path ends in its own capstone (11). Every path passes at least 3 majors before its capstone. Three axes, about 133 nodes. Brought skills: the free attack plus three actives (Field Tempering, Deploy, Barricade); Vent, Teardown and Throw-type actions are transformed versions of these, not extra slots. Detonate (Detonation Network) is a conditional extra button, like Rogue's Throw Loot: outside the 4 slots, shown only while usable. Tool Belt and Mobile Fortress add up to 2 skill slots.

### Paths

```
Entry (7 minors): e-1 Scrap and Workbench (start of all three axes); side branches e-2 .. e-7

Axis 1 Field Forging (45)
e-1 → [M1] Field Tempering
  ├ 1-A Weapon Mods: [M2] Module Rack
  │    ├ 1-A-1 Juggler: [M3] Quick Swap → e-cross-1 → ★1 Module Juggler
  │    └ 1-A-2 Nails:   [M4] Nail Driver → e-cross-4 → [Oath] Heavy Magazine → ★2 Rivet Storm
  └ 1-B Battle Forging: [M5] Hit Tempering
       ├ 1-B-1 Furnace: [M6] Preheat → e-cross-5 → [Oath] Critical Warning → ★3 Furnace Smith
       └ 1-B-2 Magnet:  [M7] Magnetic Core → e-cross-2 → ★4 Electromagnet

Axis 2 Turrets and Beacons (44)
e-1 → [M8] Deploy
  ├ 2-A Circuits: [M9] Signal Amp
  │    ├ 2-A-1 Grid:    [M10] Relay → e-cross-3 → ★5 Chain Grid
  │    └ 2-A-2 Gatling: [M11] Impact Sensor → e-cross-6 → [Oath] Light Beacons → ★6 Resonant Gatling
  └ 2-B Upgrades: [M12] Field Upgrade
       ├ 2-B-1 Fortress: [Oath] Mana Rewiring → [M13] Tool Belt → [Oath] Heavy Frame → ★7 Mobile Fortress
       └ 2-B-2 Demolition: [M14] Teardown → ★8 Demolition Expert

Axis 3 Barricades and Mines (37)
e-1 → [M15] Barricade
  ├ 3-A Walls (straight): [M16] Reinforced Walls → [M17] Spiked Walls → e-cross-7 → ★9 Crushing Walls
  └ 3-B Mines:            [M18] Mine Layer
       ├ 3-B-1 Network:   [M19] Shaped Charges → [Oath] Unstable Payload → ★10 Detonation Network
       └ 3-B-2 Bombs:     [M20] Satchel Charge → e-cross-8 → [Oath] Short Fuse → ★11 Sticky Bomb
```

### Majors and capstones

**Axis 1: Field Forging**
- **[M1] Field Tempering** (kept): active, Swift, 1 Scrap. Fit or swap one module for 3 turns; it starts at par with the plain weapon and adds a trait. Saw: the free attack is Sharp, back attacks +25%. Vibration: Blunt, pushes 1. Heat: Internal, +1 Heat per hit (max 3). *Mastery (40):* 4 turns.
- **[M2] Module Rack** (new, replaces Splitting Wedge as the branch start): you can hold two different modules at once; both traits apply. *Mastery (35):* Block 7 when your action ends while holding two.
- **[M3] Quick Swap** (new): the first module swap each turn costs no Scrap; swapping a module out fires its **parting shot** on your next hit (Saw: +1 Bleed; Vibration: push 1 more; Heat: +2 Heat). *Mastery (30):* +1 Momentum on a turn you swap twice (once per turn).
- **★1 Module Juggler** (new, replaces Universal Armoury): you can hold all three modules; each swap in a turn adds +20% to your next hit (stacking until you hit), and a hit right after swapping makes its target Vulnerable just before it lands (once per enemy per turn). Module pairs held together unlock their resonance (the minors below) for free. *Mastery (30):* swaps are Swift and cost nothing twice a turn.
- **[M4] Nail Driver** (new, replaces Shock Coil): +1 Scrap when tempering turns the free attack into a nail gun: 3 nails of 35% at range 2 in a straight line. A target with a wall, obstacle or unit behind it is **pinned** (rooted 1 turn). *Mastery (35):* +3 per nail.
- **[Oath] Heavy Magazine:** nails deal -15% each. *Mastery (20 pins that kill):* -5%.
- **★2 Rivet Storm** (new, replaces Quake Hammer): the nail gun fires 4 nails; all 4 on one pinned target Daze it (so Vulnerable) and fix it in place (can't be pushed, can't move) for 1 turn; nails passing a pinned target continue to the next one in line. *Mastery (20):* +5 per nail.
- **[M5] Hit Tempering** (promoted): while holding a module, take 25% less damage, and each hit on you adds 2 Heat (once per enemy per turn). *Mastery (30):* each hit adds +4 to the Block you gain when your action ends.
- **[M6] Preheat** (promoted): at 3 Heat you Overheat: melee hits add 80% Internal ignoring defence and make their target Vulnerable just before they land (once per enemy per turn). *Mastery (30):* Overheating gives Block 10 when your action ends.
- **[Oath] Critical Warning:** staying Overheated for more than 2 turns without venting deals 12% of Max HP as Burn at turn end and blocks tempering next turn. *Mastery (20 vent kills):* 6%.
- **★3 Furnace Smith** (reworked): while Overheated, Field Tempering becomes **Vent** (Swift, no Scrap): spend all Heat to blast 3 tiles in a straight line for 260% Internal ignoring defence, melting obstacles and enemy Block. *Mastery (20):* 340%, and it Burns for 2 turns.
- **[M7] Magnetic Core** (new, replaces Steel Graft): Hit Tempering and breaking obstacles or Block add Charge (max 5). Your Kick and Vibration hits can **pull** instead of push (toward you), 1 tile per 2 Charge. *Mastery (25):* at 3+ Charge you can't be pushed or Dazed.
- **★4 Electromagnet** (new, replaces Steel Juggernaut): at 5 Charge, once per turn you can spend it (Swift) to pull every enemy that has Block or a shield, and every Scrap on the board, 2 tiles toward you; pulled enemies that collide with each other or you take collision damage and lose their Block. *Mastery (20):* every enemy within 3 is pulled, not only armoured ones.

**Axis 2: Turrets and Beacons**
- **[M8] Deploy** (kept): active, Swift, 1 Scrap. Place on an empty tile within 2 (up to 2 of each): a **turret** (20 HP; when a beacon within 3 pulses, fires 85% Sharp or Blunt at the nearest enemy within 4, ties clockwise from its front) or a **beacon** (15 HP; pulses when your attack or an explosion hits it, up to 3 times a turn). *Mastery (50 volleys):* 105%.
- **[M9] Signal Amp** (promoted): pulse radius 4; hitting a beacon with a moduled weapon gives every turret answering it that module's nature and trait. *Mastery (30):* that hit is Swift (once per turn).
- **[M10] Relay** (promoted): a beacon in another's pulse pulses too (once per chain). *Mastery (30):* each relay gives Block 6 when your action ends.
- **★5 Chain Grid** (reworked): relayed pulses make turrets fire twice; with 2+ beacons, the oldest pulses once at your turn start; enemies inside a pulse are Vulnerable for 1 turn (once per enemy per turn). *Mastery (30):* 3 beacons and 3 turrets.
- **[M11] Impact Sensor** (promoted): beacons also pulse when hit by enemy area attacks, colliding units or any multi-hit (each hit counts; up to 4 per beacon per turn). *Mastery (40):* every 3rd sensor pulse gives 1 Scrap (once per turn).
- **[Oath] Light Beacons:** beacons have 8 HP. *Mastery (20 triple volleys):* 12.
- **★6 Resonant Gatling** (reworked): a turret firing 2+ times in one turn deals +25% per shot, compounding; its hits make targets Vulnerable just before they land (once per enemy per turn). *Mastery (20):* turret shots pierce 30% of Defense and get +35% Crit Damage.
- **[M12] Field Upgrade** (promoted): Deploy next to your construct upgrades it to level 2 (Swift, 1 Scrap): +15 Max HP and full repair; turrets +35%; beacons also discharge 40% Internal on pulse. *Mastery (25):* a level-2 construct destroyed drops 1 Scrap.
- **[Oath] Mana Rewiring:** Max Mana -1. *Mastery (20 fights won with 5 skills brought):* the penalty goes.
- **[M13] Tool Belt** (promoted): **+1 skill slot.** Using 2+ different active skills in a turn gives Block 7 when your action ends. *Mastery (30):* using 3+ gives 1 Momentum (once per turn).
- **[Oath] Heavy Frame:** Step cooldown +1. *Mastery (15 level-3 constructs):* the penalty goes.
- **★7 Mobile Fortress** (reworked): **+1 more skill slot** (+2 total); constructs reach level 3 (+30 HP; turrets fire twice; beacon radius 5). Next to your construct, take 25% less damage and can't be pushed. *Mastery (20):* each upgrade adds +6 to the Block you gain when your action ends, for the fight.
- **[M14] Teardown** (promoted): Field Tempering aimed at your construct tears it down (Swift, no Scrap): all its Scrap back, 80% Blunt shrapnel and push 1 to adjacent enemies. *Mastery (25):* Block 8 when your action ends.
- **★8 Demolition Expert** (reworked): a construct destroyed or torn down explodes in radius 2 for 180% Internal ignoring defence and makes enemies Vulnerable for 1 turn; its Scrap is collected and your next Deploy is free. *Mastery (25):* radius 3, and Burn 2 turns.

**Axis 3: Barricades and Mines** (the board as your own terrain: walls that block and crush, mines that push and chain, bombs on your own timer)
- **[M15] Barricade** (new): active, Swift, 1 Scrap. Build a barricade (12 HP) on an empty tile within 2. It blocks movement and shots like a rock, counts as a wall for collisions, and can be broken (it gives its Scrap back when you break it, not when enemies do). Up to 3. *Mastery (40 built):* 4 at once.
- **[M16] Reinforced Walls** (new): barricades have +10 HP; two of your barricades side by side share damage taken. Enemies attacking a barricade instead of you lose 1 Defense for the fight (once per enemy). *Mastery (30):* barricades regain 3 HP at your turn start.
- **[M17] Spiked Walls** (new): an enemy that collides with your barricade takes double collision damage and is Dazed (so Vulnerable); the barricade loses 4 HP. *Mastery (30):* +1 Scrap per such collision (once per turn).
- **★9 Crushing Walls** (new): hitting your own barricade (any attack or Kick) slides it 1 tile away from you; anything in its way is pushed with it and collides at the end. A barricade slid into an enemy against a wall or another barricade crushes it for 200% Blunt. *Mastery (20 crushes):* slides go 2 tiles.
- **[M18] Mine Layer** (new): Barricade can place a **mine** instead (both visible to everyone): an enemy stepping on it, or pushed onto it, sets it off for 100% Blunt and pushes every unit next to it 1 tile outward. Up to 3 mines. *Mastery (30):* mines cost no Scrap once per turn.
- **[M19] Shaped Charges** (new): you pick a mine's blast direction when placing it: it pushes along that line 2 tiles instead of outward. Units pushed onto another mine set it off at once. *Mastery (25 chains):* +25% per mine in a chain.
- **[Oath] Unstable Payload:** your mines also hurt you (half damage) if you're next to them. *Mastery (20 chains of 3+):* they no longer hurt you.
- **★10 Detonation Network** (new): once per turn, a Swift **Detonate** sets off all your mines at once, in an order you see beforehand (nearest to you first); each mine set off adds +20% to the next. Mines can be placed up to range 3. *Mastery (20):* 5 mines.
- **[M20] Satchel Charge** (new): Barricade can instead **stick a charge** on an adjacent enemy. It goes off at the end of the next enemy turn (shown on the enemy, like an enemy telegraph): 150% Blunt to it and everything adjacent. Pushing or pulling the carrier moves the charge with it. *Mastery (25):* range 2.
- **[Oath] Short Fuse:** if a charge goes off next to you, you take its full damage. *Mastery (20 multi-kills):* half.
- **★11 Sticky Bomb** (new): charges stack on one enemy (each adds +100% to the blast); a carrier killed early drops its charges on its tile to go off on time; you can hold up to 3 charges at once. *Mastery (20):* charges also Daze (so Vulnerable) everything they hit.

### Minors

**Entry (7):** e-1 Scrap and Workbench: start fights with 2 Scrap; +1 per obstacle or enemy Block broken (once per target per turn); once a turn, an attack that breaks an obstacle is Swift. e-2 Spare Parts: Scrap cap 10; each Scrap spent gives Block 3 when your action ends. e-3 Demolition Sight: +40% against obstacles and Block. e-4 Reinforced Tools: constructs +8 Max HP; +3 weapon damage while holding a module. e-5 Circuit Tuning: your first Scrap skill each fight costs 1 less. e-6 Gilded Tinker: +1 weapon and turret damage per 50 gold held (max +12). e-7 Piston Kick: Kick +40% (Blunt); kicking an enemy into your construct or a wall gives 1 Scrap (once per turn).

**Axis 1 (28)**
- M1 Field Tempering: Keen Saw (Saw: +35% Crit Damage, crits add 1 Bleed); High-Output Vibration (Vibration pushes 1 further and Chills next turn); Hot Weld (Heat: +3 Internal per Heat); Practised Tempering (each swap gives Block 6 when your action ends).
- M2 Module Rack: Saw-Vibration Resonance (a back-attack push into a wall Dazes); Vibration-Heat Resonance (pushed enemies release 50% Internal around them); Heat-Saw Resonance (+40% Crit Damage on Bleeding or Burning enemies); Alloy Synergy (+20% free attack with two modules).
- M3 Quick Swap: Hot Swap (swapping into Heat gives 2 Heat); Clean Change (a swap removes your most recent debuff, once per turn); Rhythm (+15% per swap this turn, max +45%); Ready Rack (start fights with one module of your choice fitted).
- M4 Nail Driver: Long Barrel (range 3); Armour Nails (nails break Block at 1.5×); Nail Wall (pinned enemies block movement and shots like a rock for 1 turn); Last Nail (the last nail ignores Defense).
- M5 Hit Tempering: Reactive Armour (hits on you take 30% Internal back per Heat); Heat Keep (Heat doesn't vanish at turn end); Heat Coating (take 75% less Burn and gain 1 Heat each turn while Burning); Tempered Body (Max HP +20, Defense +1 while holding a module).
- M6 Preheat: Rapid Preheat (tempering gives 2 Heat); Incandescent (+45% Crit Damage while Overheated); Melt Strike (Overheated hits lower Defense by 2 for the fight); Heat Shield (ending your action Overheated gives Block 9).
- M7 Magnetic Core: Lodestone (pulled enemies are Chilled next turn); Scrap Magnet (Scrap within 2 comes to you at your turn start); Polarity (+1 Charge when an enemy collides with you); Attract and Strike (+30% on your next hit against an enemy you pulled this turn).

**Axis 2 (28)**
- M8 Deploy: Emergency Drop (the first Deploy each fight is free); Long Barrel (turret range 5, +25% Crit Damage); Dug In (Block 4 per adjacent construct when your action ends); Proximity Pulse (an enemy ending its move next to a beacon makes it pulse, once per turn).
- M9 Signal Amp: Wide Broadcast (pulse radius 5); Interference (enemies in a pulse lose 2 Defense for 1 turn); Amplified Fire (+25% pulse shots); Backflow (pulsing a beacon by hitting it gives Block 6 when your action ends, once per turn).
- M10 Relay: Efficient Relay (relayed pulses don't count toward a beacon's limit); Field Lines (enemies on the straight line between two beacons take 60% Internal per pulse); Synced Aim (a relay makes turrets aim at the lowest-HP enemy and make it Vulnerable, once per turn); Overcharge (2+ relays in a turn: +1 Scrap next turn).
- M11 Impact Sensor: Hypersensitive (6 pulses per beacon per turn); Shock Return (an enemy hitting your construct takes 70% Blunt back and the nearest beacon pulses); Combo Sync (landing 3+ hits on one enemy makes the nearest beacon pulse once more, once per turn); Cooling (a turret firing 3+ times in a turn gives it and you Block 7 when your action ends).
- M12 Field Upgrade: Remote Mod (upgrade constructs within 3); Repair Drone (constructs repair 5 at turn end); Shield Generator (upgrading to level 2+ gives that construct and you 1 shield, twice per fight); Heavy Turret (level 2+ turrets deal 40% to units next to their target).
- M13 Tool Belt: Multitask (using 2+ different skills makes your next skill cost 1 less Scrap or Mana, once per turn); Tactical Belt (your first Step on a fight's first turn is Swift); Gear Mastery (+6% damage and +6% Crit Damage per skill brought); Mobile Maintenance (each active skill used adds +3 to the Block you gain when your action ends).
- M14 Teardown: Salvage (+1 extra Scrap per teardown, once per turn); Shrapnel Spray (120% and 2 Bleed); Tactical Retreat (a free Swift Step backward after a teardown, once per turn); Unstable Core (constructs at half HP or less when your action ends deal double damage when destroyed).

**Axis 3 (24)**
- M15 Barricade: Quick Build (the first Barricade each fight is free); Sturdy Frame (+6 HP); Cover (standing next to your barricade: -25% damage from ranged hits); Scrap Wall (breaking your own barricade gives Block 6 when your action ends).
- M16 Reinforced Walls: Overlapping Plates (barricades side by side give you Block 3 each when your action ends); Taunt Post (enemies adjacent to a barricade attack it if they can't reach you); Rebar (barricades can't be pushed); Fast Mortar (Barricade's range 3).
- M17 Spiked Walls: Barbs (enemies attacking a barricade take 30% Sharp back and 1 Bleed); Impact Plates (+50% collision damage into your barricades); Ricochet Wall (a unit that collides with your barricade bounces 1 tile back); Splinters (a broken barricade deals 60% Sharp to adjacent enemies).
- M18 Mine Layer: Blast Radius (+1 radius push, damage unchanged); Lure (an enemy whose shortest path crosses a mine walks over it); Kick Primer (a kicked enemy landing on a mine sets it off for +50%); Recovery (stepping onto your own mine picks it up and returns its Scrap).
- M19 Shaped Charges: Long Shove (pushes 3); Directed Shrapnel (+30% to the first unit hit); Domino Primer (a mine set off by a chain is +1 tile push); Guide Lines (shows every chain's result when you hover a mine).
- M20 Satchel Charge: Heavy Charge (+50% blast); Wide Blast (radius 2, -25% damage); Quick Stick (Satchel is Swift once per turn); Marked Carrier (the carrier is Vulnerable until it blows).

**Cross-Hooks (8)**
- e-cross-1 [Elemental Alloy] (1-A-1; Mage, Cleric): while holding a module and either carrying a debuff or standing on a talisman, melee hits set off the talisman and add 1 Burn and 1 Bleed (once per enemy per turn).
- e-cross-2 [Impact Imprint] (1-B-2; Warrior, Rogue): an enemy you pushed or pulled, or one recently pushed by anyone, colliding with an obstacle, wall or construct explodes for 90% Internal in radius 1 and gives 1 Scrap and 1 Momentum (once per target per turn).
- e-cross-3 [Mana Line] (2-A-1; Mage, Archer): a pulse sets off talismans and snares inside it and gives 1 Mana (once per device per turn).
- e-cross-4 [Shatter Resonance] (1-A-2; Warrior): nails on a Dazed enemy ignore Defense and each sends a 30% Blunt shockwave.
- e-cross-5 [Firestorm Chain] (1-B-1; Mage, Rogue): Overheated hits or Vent hitting a Burning or Bleeding enemy, or one on smoke, ignite for 120% Internal and set off its damage-over-time once more (once per enemy per turn).
- e-cross-6 [Guided Barrage] (2-A-2; Rogue, Archer): turret hits on impaled, Bleeding or Vulnerable enemies get +45% Crit Damage and add 1 impaled or Bleed (whichever it already has; once per enemy per turn).
- e-cross-7 [Arena Walls] (3-A; Warrior): Warrior pushes and Rams into your barricades count as wall collisions with Spiked Walls' Daze.
- e-cross-8 [Fire Charge] (3-B-2; Mage, Rogue): a charge going off on smoke, a talisman or a Burning enemy also Burns everything it hits for 2 turns.

### New systems this Engineer needs
- **Scrap:** a per-fight resource from breaking obstacles and enemy Block (needs **breakable obstacles**, shared with Warrior).
- **Weapon modules and Heat:** up to three timed modules; a Heat counter (0-3) that turns Field Tempering into Vent when Overheated.
- **Constructs:** turrets and beacons with HP and levels 1-3; pulses that spread to turrets and relay between beacons.
- **Bonus skill slots** (Tool Belt, Mobile Fortress) in the loadout and the battle screen.
- **Pinning** (Nail Driver) and **pulling** (Magnetic Core, Electromagnet).
- **Player-built terrain:** player-built obstacles with HP (barricades); mines (visible tile traps with push); player-owned delayed blasts shown like enemy telegraphs (charges); sliding obstacles.

---

## 7. Hidden nodes (10)

Unlocked per **build**, not per direction: owning the key nodes of two builds reveals the node in the tree's centre. Three merge two skills into one slot; seven are passive cross-triggers or risk reversals.

**Merged skills (one slot)**
1. `h-talisman-dash` Seal Rush (Rogue Shadow Leap + Mage Talisman): the dash marks a talisman on every tile it crosses and sets off the one where it stops. *(checked)*
2. `h-penitent-bulwark` Penitent Bulwark (Warrior Grip Stance + Cleric Blessing and Brand): gain Block and damage reduction, make yourself Vulnerable, and set off Resonance of Pain at once. *(checked; needs hero Vulnerable, D-201)*
3. `h-meteor-arrow` Ramming Bolt (Archer Short Arrow + Warrior Shoulder Ram): a Swift piercing shot that pushes targets 2, makes them Vulnerable and adds 1 impaled; a wall collision explodes for 100% Internal. *(checked)*

**Passives**
4. `h-blood-chalice` Blood Chalice (Rogue Vital Point, with the Price of Self-Harm oath, + Cleric Overflowing Life): the oath's self-damage becomes Grace, released as Internal on your next hit. *(checked)*
5. `h-gatling-assassin` Gatling Assassin (Rogue Flurry + Engineer Impact Sensor): Flurry on your beacon doesn't hurt it; each hit pulses. *(checked)*
6. `h-overload-beacon` Karma Circuit (Cleric Karma Release + Engineer Impact Sensor): Judgement's beams also hit your beacons; turrets fire Internal shots once per debuff removed. *(checked)*
7. `h-molten-striker` Molten Striker (Engineer Preheat + Warrior Lift Slam): pushing an enemy into a wall or beacon while Overheated explodes for Internal around it and sets off the beacon. *(checked)*
8. `h-cursed-vessel` Cursed Vessel (Mage Blood Chant + Cleric Resonance of Pain): Mage forbidden-route penalties count as debuffs for Resonance and Judgement. *(checked)*
9. `h-spell-sniper` Spell Sniper (Archer Aim for the Vitals + Mage Talisman): shooting an enemy on a talisman sets off both and adds 2 to the headshot counter. *(checked)*
10. `h-mirror-walls` Mirror Walls (Archer Bank Shot + Engineer Barricade): your barricades are perfect mirrors: shots bouncing off them don't count toward your bounce limit and gain +30% each time. (A passive; uses two of the new builds.)

Checked 2026-12-14 against the reworked directions. Pairs per direction: Warrior 3, Rogue 3, Archer 3, Mage 3, Cleric 4, Engineer 4.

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
