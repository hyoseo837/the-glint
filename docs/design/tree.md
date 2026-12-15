# The tree (target design)

The six directions of the meta tree, adopted 2026-12-14 (source: the director's design chat, "6대 방향 통합 스킬 트리 설계서"). This is the **target**; the built tree is in `progression.md`. Directions are built one at a time (Rogue first); what's built moves into `progression.md` and the combat docs. Every number here is a stand-in for the balance milestone. Costs: Minor 4, Major 6, Capstone 10 (stand-ins).

## Shared rules

- **Three layers:** (1) the skeleton: each direction has 3 axes ending in 8 capstones ("conclusions"; Warrior has 9, Rogue 10). Paths only split, never merge, and every path ends in its own capstone (D-196); (2) the glue: Cross-Hook minors that reward a second direction, and 10 hidden nodes unlocked by owning two builds; (3) the flesh: clusters of minor nodes spread through the tree, added later (Layer 3, about 300-400 nodes in total).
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

**Structure:** paths only split, never merge; every path ends in its own capstone (9). Every path passes at least 3 majors before its capstone. Brought skills: Lift Slam (replaces the free attack) plus three actives (Grip Stance, Shoulder Ram, Overlord's Slam). 115 nodes: 18 majors, 9 capstones, 4 oaths, 6 Cross-Hooks, 78 minors.

**Wording rule used here:** "if you didn't Step last turn" (holding your ground) is the condition for standing-still bonuses on attacks, since a Step ends the turn.

### Paths

```
Entry (6 minors): w-1 Wrestler's Build (start of all three axes); side branches w-2 .. w-6

Axis 1 Hold the Line (37)
w-1 → [M1] Grip Stance
  ├ 1-A Diamond Body: [M2] Iron Skin → [M3] Bulwark Guard → w-cross-1 → [Oath] Oath of Stillness → ★1 Immovable King
  └ 1-B Counter:      [M4] Thorns
       ├ 1-B-1 Trip:  [M5] Outer Trip → ★2 Inner Trip
       └ 1-B-2 Grudge: [M6] Grudge → w-cross-4 → [Oath] Reckless Spirit → ★3 Echoing Body

Axis 2 Lift and Slam (36)
w-1 → [M7] Lift Slam
  ├ 2-A Earth and Bone: [M8] Hurl Down
  │    ├ 2-A-1 Quake: [M9] Tremor → w-cross-5 → ★4 Earthquake
  │    └ 2-A-2 Bone:  [M10] Bone Breaker → ★5 Champion's Guillotine
  └ 2-B One Blow:     [M11] Plant Feet → [M12] Monster Strength → w-cross-2 → [Oath] Resolve to Kill → ★6 Overlord's Slam

Axis 3 Ram and Charge (36)
w-1 → [M13] Shoulder Ram
  ├ 3-A Collision:    [M14] Collision Shrapnel → [M15] Breaker of Lines → w-cross-3 → ★7 Unstoppable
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
- **★1 Immovable King** (kept): immune to forced movement and Dazed; take 15% less damage. Co-op: takes single hits aimed at an adjacent ally, for 50% less. *Mastery (25):* each hit taken adds +4 to the Block you gain when your action ends (max +20).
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
- **[M12] Monster Strength** (promoted): +12% melee damage and +8% Crit Damage per 10% HP lost. *Mastery (30 attacks at half HP or less):* at half HP or less, melee attacks also count as Internal.
- **[Oath] Resolve to Kill:** after Overlord's Slam, you can't use Swift skills next turn and your Defense is halved. *Mastery (15 crits with it):* the Defense penalty goes.
- **★6 Overlord's Slam** (reworked): an active finisher, PP 1, cooldown 2, 2 Momentum, usable only if you didn't Step last turn. The adjacent target is made Vulnerable just before the hit: 420% Blunt and Internal, knockback 3. *Mastery (15 crits):* cooldown 1, and 50% of overkill spreads to adjacent enemies.

**Axis 3: Ram and Charge**
- **[M13] Shoulder Ram** (kept): active, 2 charges (one returns every 3 turns; each use ends the turn). 100% Blunt to an adjacent enemy, knockback 3. A Ram into a wall or obstacle doesn't Daze by itself. *Mastery (30):* knockback 4.
- **[M14] Collision Shrapnel** (promoted): an enemy pushed by Shoulder Ram or Kick that collides with a wall, obstacle or unit sends 60% Sharp shrapnel to every enemy around the impact and becomes Vulnerable for 1 turn. Shrapnel never hurts you. *Mastery (25):* 90%, and shrapnel makes its targets Vulnerable too.
- **[M15] Breaker of Lines** (new): melee hits on an enemy pushed this turn ignore its Defense and get +35% Crit Damage. *Mastery (25):* killing an enemy pushed this turn returns a Ram charge (once per enemy per turn).
- **★7 Unstoppable** (reworked): a Ram that crits or kills returns its charge (once per enemy per turn) and roots and makes Vulnerable its target for 1 turn; a Rammed enemy hitting a wall or obstacle takes 120% Internal ignoring defence. *Mastery (20 crits):* knockback +1, and your next melee hit on a rooted enemy deals +30%.
- **[M16] Relentless Stride** (promoted): right after a Ram or Kick, your first Step toward the enemy you pushed is Swift, and your next melee hit on it deals +30%. *Mastery (25):* +1 Momentum on that Step (once per turn).
- **[M17] Vanguard Breach** (new): a melee hit (Lift Slam, Ram or Kick) after moving 2+ tiles in a straight line this turn breaks half the target's Block and pushes every other adjacent enemy 1. *Mastery (25):* the target is made Vulnerable just before the hit (once per enemy per turn).
- **★8 Siege Juggernaut** (new): your Steps and straight runs go through breakable obstacles, breaking them; each break gives +40% to your next attack and +1 Momentum (once per turn). Attacks ignore 2 Defense per tile you moved this turn. *Mastery (20 breaks):* every Step on a fight's first turn is Swift.
- **[M18] Frenzied Charge** (new): on a turn you Ram, Lift Slam is Swift (once per turn); Lift Slam on the enemy you just Rammed deals +35%. *Mastery (20 combos):* +1 Momentum per combo (once per enemy per turn).
- **[Oath] Reckless Charge:** +20% damage from ranged hits. *Mastery (20 charge kills):* +5%.
- **★9 Bull Charge** (kept): Shoulder Ram can target an enemy up to 3 tiles away on a clear straight line (you run up, then ram). A Ram that hits doesn't end your turn: chase and Ram again, or Lift Slam; the turn ends with your next action that is neither a hitting Ram nor Swift. *Mastery (15 kills):* a charging Ram makes its target Vulnerable just before it hits.

### Minors

**Entry (6):** w-1 Wrestler's Build: Max HP +15, Crit Damage +15%. w-2 Sturdy Legs, Edged Hand: Defense +1, knockback resistance +1, Block gained +15%; Punch can be switched to Sharp *(the toggle is parked until something reacts to it)*. w-3 Iron Shins: Kick +40% (Blunt) and pushes 1 further. w-4 Battle Breath: if you were hit or blocked this turn, heal 15% of HP lost this turn when your action ends. w-5 Fighting Stance: +20% melee damage if you didn't Step last turn. w-6 Golden Armour: per 50 gold held, Max HP +3 (max +30) and +1 to the Block you gain when your action ends (max +6).

**Axis 1 (24)**
- M1 Grip Stance: Practised Stance (Grip Stance Block +6; cooldown never below 2); Steel Muscle (Grip Stance gives Block equal to 6% of Max HP, 3 times per fight); Low Centre (+1 Momentum per hit taken during Grip Stance, once per enemy per turn); Glare (adjacent enemies' next attacks deal -15%).
- M2 Iron Skin: Stone Body (Defense +2, Dazed on you lasts 1 turn less, min 1); Unbroken Will (at half HP or less, Block equal to twice your Defense when your action ends); Iron Jaw (no single hit takes more than 25% of your Max HP); Heavy Armour (Max HP +25, knockback resistance +1).
- M3 Bulwark Guard: Firm Line (+20% melee damage while Bulwark is armed); Raise Shields (Bulwark Block +6); Focused Guard (a turn you use Grip Stance arms Bulwark even if you Stepped); Unmoving (melee attackers hitting you while Bulwark is armed are Chilled next turn).
- M4 Thorns: Sharp Studs (Thorns can be Sharp, +50%); Shock Absorb (enemies hurt by Thorns deal -15% next attack); Draw Fire (adjacent enemies' telegraphed actions turn toward you when your action ends); Spiked Wall (Block 4 per adjacent enemy when your action ends).
- M5 Outer Trip: Gap Kick (a trip also deals 50% of Kick as Blunt); Off Balance (a tripped enemy that collides loses 2 Defense for the fight); Ready Guard (the turn after Grip Stance, Block 6 when your action ends); Exploit (+25% Crit Damage on enemies made Vulnerable by a trip).
- M6 Grudge: Boiling Blood (+30% Crit Damage with 15+ Grudge); Price of Pain (at your next turn start, heal 25% of the HP that built Grudge); Overwhelming Spirit (a Grudge release makes its target Vulnerable just before it hits); Unyielding (a Grudge kill gives Block equal to 8% of Max HP).

**Axis 2 (24)**
- M7 Lift Slam: Strong Back (+25% Lift Slam); Big Throw (Lift Slam knockback 2); Crushing Impact (+100% collision damage); Repeat Slam (+1 Momentum when Lift Slam Dazes, once per enemy per turn).
- M8 Hurl Down: Footlock (enemies that collide are Chilled next turn); Domino (two enemies colliding both take 50% Blunt); Takedown Kick (Kick collisions deal +100% damage); Battle Surge (a wall collision gives Block 6 when your action ends).
- M9 Tremor: Spreading Crack (enemies hit by Tremor are Chilled next turn); Resonance (Tremor hitting 2+ gives 1 Momentum, once per turn); Collapse (+30% Lift Slam on Dazed enemies); Earth's Roar (Tremor reaches the 3 nearest enemies within 2 instead of the adjacent 6).
- M10 Bone Breaker: Armour Crush (Bone Breaker strips Block at double rate first); Vital Blow (+35% Crit Damage on Dazed enemies); Bloodlust (a Bone Breaker kill gives Block equal to 10% of Max HP); Crushing Blow (Lift Slam on a Vulnerable enemy removes one shield before damage).
- M11 Plant Feet: Mountain's Weight (attacks ignore 3 Defense if you didn't Step last turn); Gather Strength (ending a turn without moving: +40% to your first melee hit next turn); Unshaken (holding your ground, pushes go 1 further); Heavy Guard (Block 7 when your action ends if you didn't Step this turn).
- M12 Monster Strength: Lion's Roar (at half HP or less, melee hits make the target Vulnerable, once per enemy per turn); Survival Instinct (at 40% HP or less, heal 12% of melee damage dealt, once per turn); Last Breath (at 30% HP or less, the target is made Vulnerable just before your hit and Momentum gains +1, once per turn); Berserker Spirit (+2 to the Block you gain when your action ends per 15% HP lost).

**Axis 3 (24)**
- M13 Shoulder Ram: Steel Shoulder (+30% Ram); Quick Breath (a Ram charge returns every 2 turns); Reserve Strength (Ram max charges +1, to 3); Shockwave (a Ram also pushes other adjacent enemies 1).
- M14 Collision Shrapnel: Accelerated Impact (+35% collision damage per tile pushed); Shattered Bones (shrapnel targets lose 2 Defense for the fight); Ricochet (in an enemy-on-enemy collision, the second enemy is pushed 1 further along the line); Impact Stun (shrapnel targets are Chilled next turn).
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
- **Chain collisions:** a pushed unit pushing the next one along the line.
- **Per-turn trackers:** enemies pushed this turn; tiles moved this turn; Grudge (damage taken and blocked during the enemy turn).
- **Telegraph redirection:** turning adjacent enemies' telegraphed actions toward you (Draw Fire).

---

## 2. Rogue: speed, smoke, multi-hits and blood

*The built Rogue (`progression.md`) will be reworked to this design in two milestones: **A** (axes 1 and 3: Bleed, Evasion Charges, Shadow Decoy) and **B** (axis 2: smoke, turncoat, Loaded Coin). Until then the built rules stand.*

Gets behind enemies with quick moves and Swift, breaks fights open with smoke, and splits into a Sharp multi-hit engine and an Internal blood-letting build. Minors along every route add back-attack damage, armour bypass and Crit Damage.

**Structure:** paths only split, never merge; every path ends in its own capstone (10). Every path passes at least 3 majors before its capstone. Brought skills: Flurry (replaces the free attack) plus four actives (Shadow Leap, Phantom Decoy, Smoke Bomb, Throwing Knife). Shadow Swap and the coin's Swift flip are conditional extra buttons outside the 4 slots, shown next to the skill squares only while usable. 115 nodes: 19 majors, 10 capstones, 4 oaths, 6 Cross-Hooks, 76 minors.

### Paths

```
Entry (6 minors): r-1 Light Feet (start of all three axes); side branches r-2 .. r-6

Axis 1 Shadow Leap (33)
r-1 → [M1] Shadow Leap
  ├ 1-A Chain Pierce:  [M2] Piercing Slash → [M3] Sprint → r-cross-1 → [Oath] Shadow Pact → ★1 Endless Shadow
  └ 1-B Mirage:        [M4] Mirage
       ├ 1-B-1 Decoy:  [M5] Phantom Decoy → ★2 Phantom Counter
       └ 1-B-2 Thief:  [M6] Shadow Pilfer → r-cross-4 → ★3 Phantom Thief

Axis 2 Smoke and Confusion (39)
r-1 → [M7] Smoke Bomb
  ├ 2-A Madness and Rot: [M8] Hallucinogen Mist
  │    ├ 2-A-1 Betrayal: [M9] Incite Fog → ★4 Fog of Betrayal
  │    └ 2-A-2 Rot:      [M10] Corrosive Mist → ★5 Choking Cloud
  └ 2-B Ambush and Coin: [M11] Ambush Veil
       ├ 2-B-1 Execution: [M12] Shadow Ambush → r-cross-3 → [Oath] Oath of Darkness → ★6 Smoke Executioner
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
- **[M6] Shadow Pilfer** (new, the thief path): passing an enemy with Shadow Leap, or a crit from behind, steals 1 shield or up to 10 Block from it for yourself (once per enemy per turn). The Block cap rises by 2 per 50 gold held. *Mastery (25):* the target becomes Vulnerable for 1 turn.
- **★3 Phantom Thief** (new): while you hold stolen Block or a stolen shield, every attack adds Internal damage equal to the stolen amount (a shield counts as 25), ignoring defence; while you hold a shield or an Evasion Charge, +10% Crit Damage per 40 gold held (max +60%). *Mastery (20 kills while holding stolen defence):* start fights with 1 extra Evasion Charge.

**Axis 2: Smoke and Confusion**
- **[M7] Smoke Bomb** (kept): active, Swift, PP 1, cooldown 3. A tile within 3 and its 6 neighbours become smoke for 2 turns. Enemies on smoke can't use ranged attacks and are Vulnerable. *Mastery (25 kills in smoke):* 3 turns.
- **[M8] Hallucinogen Mist** (promoted): an enemy starting its turn on smoke becomes turncoat: it attacks its nearest ally (ties: clockwise from its front) with its basic attack. *Mastery (25):* both the turncoat and the ally it hits become Vulnerable for 1 turn.
- **[M9] Incite Fog** (new): each turncoat hit extends the smoke under the turncoat by 1 turn and gives you 1 Momentum (once per enemy per turn). *Mastery (20):* turncoat attacks deal +35%.
- **★4 Fog of Betrayal** (reworked): when an enemy in smoke hits an ally or dies, the smoke spreads 2 tiles toward the nearest enemy (ties: clockwise from its front). An enemy dying in smoke explodes for 20% of its Max HP as Internal, ignoring defence. *Mastery (20):* enemies caught in the explosion turn turncoat for 1 turn.
- **[M10] Corrosive Mist** (promoted): an enemy ending its turn on smoke takes 40% Internal ignoring Defense and loses 1 Defense for the fight (max 4). *Mastery (40):* +60% against Bleeding enemies.
- **★5 Choking Cloud** (reworked): each of your hits on an enemy in smoke sets off its corrosion and Bleed once more; enemies in smoke can't heal or gain Block. *Mastery (30):* when your action ends (before enemies act), gain Block 5 per enemy standing on smoke.
- **[M11] Ambush Veil** (promoted): every attack you make while standing on smoke counts as a back attack. *Mastery (30):* standing on smoke when your action ends gives Block 8.
- **[M12] Shadow Ambush** (new): the turn you first enter smoke from outside (Step or Dash), your first Step is Swift and your next attack deals +30%. *Mastery (20):* entering smoke returns an Evasion Charge (twice per fight).
- **[Oath] Oath of Darkness:** -35% Crit Damage against enemies outside smoke. *Mastery (25 kills in smoke):* -10%.
- **★6 Smoke Executioner** (reworked): a crit kill on an enemy in smoke makes your next Step Swift, lowers Smoke Bomb's cooldown by 2, and leaves a new smoke tile (2 turns) where it died. *Mastery (20):* each such kill adds +10 to the Block you gain when your action ends (this turn only).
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

**Axis 1 (21)**
- M1 Shadow Leap: Instant Footwork (Shadow Leap is Swift); Behind the Lines (stopping behind a passed enemy makes it Vulnerable, back attacks +25%); Feint (enemies passed turn their telegraphed action 180°); Shadow Wall (Block 4 per enemy passed).
- M2 Piercing Slash: Flash Chain (passing 2+ in one leap lowers its cooldown by 1, once per turn); Mark Harvest (each mark set off adds +4 to the Block you gain when your action ends); Wind Cut (marked enemies are Chilled next turn); Cutting Arc (+40% per enemy instead of +25%).
- M3 Sprint: Quick Step (your first Step each turn is Swift); Momentum Thrust (+12% to your next attack per tile moved this turn); Deadly Exit (after a Sprint hit, a free Swift Step backward, once per turn).
- M4 Mirage: Lingering Image (max charges +1, to 3); Quick Reset (every 2 crits shorten the next charge's wait by 1, once per turn); Keen Sense (charges trigger from 6% of Max HP, stand-in 5+); Taunting Feet (while holding a charge, adjacent enemies' telegraphed actions turn toward you when your action ends).
- M5 Phantom Decoy: Shadow Swap (while Decoy is cooling down, spend 1 Momentum to swap places with the decoy; Swift, once per turn; an extra button); Decoy Burst (a decoy destroyed or expiring deals 70% Sharp to adjacent enemies and makes them Vulnerable); Double Image (summoning gives you and the decoy 1 shield each).
- M6 Shadow Pilfer: Disarm (the robbed enemy's next attack deals -25%); Expose (stripping all of an enemy's Block or shield makes it Vulnerable); Greed (+2 more Block cap per 50 gold).

**Axis 2 (25)**
- M7 Smoke Bomb: Thick Veil (smoke also fills a 3-tile cone behind the target tile); Smoke Storm (enemies in the area are pulled 1 tile toward the centre); Opening Smoke (the first Smoke Bomb each fight spends no PP); Blinding Haze (enemies on smoke deal -20%).
- M8 Hallucinogen Mist: Contagion (an enemy hit by a turncoat turns turncoat next turn if on smoke); Misfire (an enemy turned turncoat while winding up a ranged or area attack fires it at its nearest ally); Distrust (with 2+ enemies in smoke, they all lose 2 Defense); Aftermath (an enemy whose turncoat ends is Chilled next turn).
- M9 Incite Fog: Whispers of Madness (turncoat attacks deal +30%); Blood Incitement (a turncoat hit that breaks Block adds 2 Bleed); Bystander (with a turncoat in smoke, Block 6 when your action ends).
- M10 Corrosive Mist: Concentrate (+25% corrosion); Choke (corroded enemies are Chilled next turn); Erosion (corrosion deals double to Block).
- M11 Ambush Veil: Fangs in the Dark (+35% Crit Damage when attacking from smoke); Smoke Rest (ending your action on smoke shortens the next Evasion Charge wait by 1); No Footprints (leaving smoke still counts as standing on it that turn); Ambush Step (your first Step starting on smoke is Swift).
- M12 Shadow Ambush: Price of Surprise (the first hit after entering smoke adds 2 Bleed); Smoke Leap (a Shadow Leap ending on smoke lowers its cooldown by 1, once per turn); Dark Sight (attacking an enemy in smoke from outside counts as a back attack).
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
- **Conditional extra buttons** outside the 4 slots (Shadow Swap, Called Flip), shown only while usable.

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
    - **★5 `a-pin-cushion` Pin Cushion (Capstone):** 5 impaled bursts for 250% Internal and gives 2 impaled to adjacent enemies. *Mastery (15):* bursts at 4.

**Axis 3: Hunting Ground** (measured kiting, ambushes)
- `a-vault` Snare Leap (Major skill, a-1): Swift, PP 1, cooldown 3, 1 Momentum. Leave a snare (2 turns) and leap 2 tiles back. An enemy stepping on it is rooted 1 turn and Vulnerable. *Mastery (20):* cooldown 2.
- *3-A Overwatch (straight line)*
  - `a-overwatch` Overwatch (Minor): once a turn, when an enemy steps on your snare or ends a move in your range, fire a 110% Sharp reaction shot that ignores range and cover.
  - `a-cross-2` [Powder Tips] (Cross-Hook): a snare going off, or a shot hitting a talisman tile, beacon or obstacle, explodes for 80% Internal around it. *(Mage, Engineer)*
  - **★6 `a-predator` Shadow Ambush (Capstone):** reaction shots at snared enemies are headshots; a hit resets Snare Leap. *Cost:* your own shots reach 1 less. *Mastery (20):* 2 reaction shots a turn.
- *3-B Domain and Wind Step (branches at the end)*
  - `a-snare-net` Net Snare (Minor): a snare also roots enemies next to it and adds 1 impaled.
  - 3-B-1: `a-rust-trap` Rusty Teeth (Minor): snared enemies lose 3 Defense and take Internal each turn.
    - **★7 `a-hunting-ground` Master of the Hunt (Capstone):** 2 snares are set at fight start on the board's fixed choke tiles; hitting a snared enemy gives 1 Momentum and 1 Mana. *Mastery (20):* 3 snares.
  - 3-B-2: `a-light-step` Wind Step (Minor): the first shot after Snare Leap deals +35% and back attacks +20%.
    - **★8 `a-kite-master` Elusive Hunter (Capstone):** a crit or headshot gives 1 Momentum; your first Step each turn is Swift. *Cost:* Defense and Block gained -50%. *Mastery (25):* your first two Steps each turn.

---

## 4. Mage: Mana tempo, talisman chains, mirrors and time

Carves talismans into tiles and sets them off (Burn, Freeze), reflects attacks, delays enemies, and can burn HP for spells. Minors add Max Mana, Mana refill, spell area and status duration. Mostly Internal; a spell-blade route keeps the weapon's Sharp or Blunt.

**Entry**
- `m-1` Spiritual Insight (Minor): Max Mana +2, Internal and spell damage +10%.
- `m-2` Yin and Yang (Minor, m-1): +15% damage to Burning, Frozen or Vulnerable enemies; +1 Mana on each fight's first turn.

**Axis 1: Talismans** (tile marks, Burn and Freeze)
- `m-talisman` Five-Element Talisman (Major skill, m-1): 2 Mana, Swift, range 3. Mark a tile for 2 turns. An enemy stepping on it, or your attack on an enemy standing on it, sets it off: 90% Internal to it and its neighbours. *Mastery (30):* range 4.
- *1-A Hellfire (branches at the end)*
  - `m-fire-seal` Fire Seal (Minor): a blast Burns (2 turns); on a Burning target, the Burn's remaining damage happens at once.
  - 1-A-1: `m-chain-blast` Chain Blast (Minor): a blast sets off talismans next to it, +25% each.
    - **★1 `m-inferno` Samadhi Fire (Capstone):** setting off 2+ talismans in a turn: radius 2, and the centre target becomes Vulnerable. *Cost:* Talisman costs 3 Mana. *Mastery (15 chains of 3+):* a chain gives 1 Mana back.
  - 1-A-2: `m-ash-curse` Ash Brand (Minor): Burning enemies lose 2 Defense; your Crit Damage on them +30%.
    - **★2 `m-ember-lord` Lord of Embers (Capstone):** a crit on a Burning enemy extends the Burn by 1 turn, and Burn gets half your Crit Damage bonus. *Mastery (25):* Burn +30%.
- *1-B Eternal Frost (straight line)*
  - `m-frost-seal` Frost Seal (Minor): a blast Chills; on a Chilled target it Freezes and makes it Vulnerable.
  - `m-shatter-ice` Shatter (Minor): your spell hitting a Frozen or Vulnerable enemy deals 70% Internal around it.
  - **★3 `m-glacial-domain` Endless Snowfield (Capstone):** blasted tiles become ice for 2 turns: enemies crossing are Chilled and Vulnerable; Crit Damage +50% on Frozen enemies. *Mastery (20):* blasts give 1 Momentum.

**Axis 2: Mirrors** (reflection, spell blade)
- `m-mirror` Water Mirror (Major skill, m-1): 2 Mana, Swift, cooldown 2. The next projectile or single-target spell at you this turn is cancelled and sent back. *Mastery (20):* reflects 135%.
- *2-A Reflection (straight line)*
  - `m-refract` Refraction (Minor): a reflected shot also hits enemies next to its target and makes them Vulnerable.
  - `m-cross-1` [Element Mirror] (Cross-Hook): when Water Mirror reflects, or your Block stops a melee hit, a talisman is marked and set off under the attacker. *(Warrior, Cleric)*
  - **★4 `m-kaleidoscope` Kaleidoscope (Capstone):** Water Mirror also reflects melee hits (after halving them); each reflection gives 1 Mana and 1 Momentum. *Cost:* Max HP -20. *Mastery (25):* cooldown 1.
- *2-B Spell Blade (straight line)*
  - `m-rune-blade` Rune Blade (Minor): your attack and melee weapon skills add +5 Internal per Mana held, keeping the weapon's own nature.
  - `m-spell-strike` Yin-Yang Strike (Minor): a melee hit gives 1 Mana; on a Vulnerable target it also marks a talisman under you (Swift, free).
  - **★5 `m-demon-slayer` Demon-Slaying Sword (Capstone):** melee attacks spend up to 3 Mana, +45% per Mana, and take whichever nature the target reacts to worst. *Mastery (20):* +55% per Mana.

**Axis 3: Bending Time** (delaying enemies, forbidden power)
- `m-chrono` Fleeting Moment (Major skill, m-1): 2 Mana, Swift, cooldown 3, range 4. On an enemy: its telegraphed action happens 1 turn later. On yourself: your next Step this turn is Swift. *Mastery (20 delays):* a delayed enemy is also Vulnerable.
- *3-A Clockwork (straight line)*
  - `m-time-debt` Borrowed Time (Minor): once a turn, short on Mana, borrow 2 from next turn's refill.
  - `m-cross-2` [Haste Mantra] (Cross-Hook): after Fleeting Moment on yourself, projectiles, Dashes and smelting cost no Momentum or Scrap this turn. *(Rogue, Archer, Engineer)*
  - **★6 `m-clockwork` Clockwork Sage (Capstone):** each delay lowers all your cooldowns by 1 and gives 1 Momentum. Once a fight, **Rewind**: an enemy's telegraphed action starts over from its first step. *(Rewind replaces the original "stop time", which skipped the enemy turn. Stand-in, director to confirm.)* *Mastery (15):* Rewind twice a fight.
- *3-B Forbidden Overload (branches at the end)*
  - `m-blood-chant` Blood Chant (Trade-off minor): spells can cost 8 HP instead of Mana; HP-paid spells deal +35%. *Cost:* healing received -50%.
  - 3-B-1: `m-crimson-surge` Crimson Tide (Minor): +15% spell Crit Damage per 10% HP lost.
    - **★7 `m-blood-archmage` Blood Frenzy (Capstone):** at half HP or less, every spell is Swift. *Cost:* you can't gain Block or shields. *Mastery (10 elite or boss kills at 30% HP or less):* HP-paid spells cost 6.
  - 3-B-2: `m-mana-compress` Compressed Vein (Trade-off minor): +1 Mana refill each turn; Max Mana fixed at 3.
    - **★8 `m-mana-overload` Mana Backlash (Capstone):** spending all 3 Mana at once blasts every enemy in sight for 180% Internal and makes them Vulnerable. *Cost:* on a turn you hit 0 Mana, your Defense is 0. *Mastery (25):* 220%.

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
