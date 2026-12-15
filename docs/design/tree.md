# The tree (target design)

The six directions of the meta tree, adopted 2026-12-14 (source: the director's design chat, "6대 방향 통합 스킬 트리 설계서"). This is the **target**; the built tree is in `progression.md`. Directions are built one at a time (Rogue first); what's built moves into `progression.md` and the combat docs. Every number here is a stand-in for the balance milestone. Costs: Minor 4, Major 6, Capstone 10 (stand-ins).

## Shared rules

- **Three layers:** (1) the skeleton: each direction has 3 axes ending in 8 capstones ("conclusions"); (2) the glue: Cross-Hook minors that reward a second direction, and 10 hidden nodes unlocked by owning two builds; (3) the flesh: clusters of minor nodes spread through the tree, added later (Layer 3, about 300-400 nodes in total).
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

Built, without the Cross-Hooks. Where the built rules differ (charges, majors at par, holding your ground), `progression.md`, `combat.md` and D-188 to D-195 win.

Wins head-on: takes hits, sets up Dazed + Vulnerable, then breaks the target. Minors along every route add Max HP, Block and knockback resistance. Mostly Blunt; Internal (bone breaker, quake) and a Sharp option on Punch as alternatives.

**Entry**
- `w-1` Wrestler's Build (Minor): Max HP +15, Crit Damage +15%.
- `w-2` Sturdy Legs, Edged Hand (Minor, w-1): Defense +1, knockback resistance +1, Block gained +15%. Punch can be switched to Sharp.

**Axis 1: Hold the Line** (HP, damage reduction, counters)
- `w-stance` Grip Stance (Major skill, w-1): Swift, PP 1. This turn: take 35% less damage, gain Block, immune to knockback. *Mastery (reduce damage 30 times):* 45%.
- *1-A Diamond Body (straight line)*
  - `w-iron-skin` Iron Skin (Minor): Max HP +20, Defense +2.
  - `w-breathe` Breathing (Minor): at turn end, if Block soaked damage or you were hit this turn, heal 15% of HP lost this turn.
  - `w-cross-1` [Diamond Echo] (Cross-Hook): while healed this turn or carrying a debuff, damage your Block soaks heals you for 50% of it and gives 1 Mana. *(Cleric, Mage)*
  - **★1 `w-immovable` Immovable King (Capstone):** immune to forced movement and Dazed; take 15% less damage. Co-op: takes single hits aimed at an adjacent ally, for 50% less. *Cost:* Step cooldown +1; Dash-type skills reach half as far. *Mastery (25):* each hit taken gives Block 8.
- *1-B Counter (branches at the end)*
  - `w-thorns` Rebound (Minor): melee attackers take Blunt damage equal to 150% of your Defense.
  - 1-B-1: `w-counter-trip` Outer Trip (Minor): blocking a melee hit during Grip Stance pushes the attacker 1 and makes it Vulnerable.
    - **★2 `w-reversal` Inner Trip (Capstone):** whenever your Block or shield stops a melee hit, the attacker is Dazed and Vulnerable, and your next crit on it gets +50% Crit Damage. *Mastery (20 crits):* +1 Momentum on each reversal.
  - 1-B-2: `w-grudge` Grit (Minor): damage you reduced or blocked this turn is added to your next melee hit.
    - **★3 `w-shockwave-body` Echoing Body (Capstone):** when hit, deal 100% of the original damage as Internal to all adjacent enemies; doubled at half HP or less. *Cost:* your own attacks get -30% Crit Damage. *Mastery (15 kills):* radius 2.

**Axis 2: Lift and Slam** (single-target burst, wall Daze)
- `w-slam` Lift Slam (Major weapon, w-1): replaces Punch. 170% Blunt, knockback 1; into a wall or obstacle: Dazed (and so Vulnerable). *Mastery (20 collisions):* 210%.
- *2-A Earth Slam (branches at the end)*
  - `w-heavy-slam` Hurl Down (Minor): knockback +1, collision damage +100%, Crit Damage +25%.
  - 2-A-1: `w-aftershock` Tremor (Minor): an enemy Dazed by a wall spreads Vulnerable and Internal damage to enemies next to it.
    - **★4 `w-earthquake` Earthquake (Capstone):** each crit Dazes the target and enemies next to it (and so makes them Vulnerable) and lowers their Defense by 2 for the fight. *Mastery (25):* also 80% Internal to adjacent enemies.
  - 2-A-2: `w-bone-breaker` Bone Breaker (Minor): melee crits on Vulnerable targets also count as Internal, ignore Defense, and get +40% Crit Damage.
    - **★5 `w-execution-slam` Champion's Guillotine (Capstone):** a melee crit on a Dazed and Vulnerable enemy ignores Defense and Block; if it leaves the target at 30% HP or less, it dies. *Mastery (15):* 40%.
- *2-B All on One Blow (straight line)*
  - `w-plant-feet` Plant Feet (Minor): attacking without having stepped this turn: +35% melee damage.
  - `w-last-stand` Monster Strength (Trade-off minor): +10% melee damage per 10% HP lost. *Cost:* Block gained -40%.
  - `w-cross-2` [Shatter Echo] (Cross-Hook): a melee crit on a Burning, Frozen, impaled or Vulnerable enemy deals +25% Internal per status on it. *(Mage, Archer, Rogue)*
  - **★6 `w-one-blow` Overlord's Slam (Capstone):** a finisher skill (PP 1, cooldown 2): standing still, 420% Blunt and Internal to one target, knockback 3. *Cost:* next turn you can't use Swift skills and your Defense is halved. *Mastery (15 crits):* cooldown 1.

**Axis 3: Ram and Charge** (melee: collisions, closing in; nothing here is ranged)
- `w-ram` Shoulder Ram (Major skill, w-1): 2 charges, one back every 3 turns. An adjacent enemy: 100% Blunt, knockback 3. *Mastery (30 hits):* knockback 4.
- *3-A Collisions (straight line)*
  - `w-shatter-rock` Collision Shrapnel (Minor): an enemy you Rammed that collides with something deals 60% Sharp to the enemies around it and becomes Vulnerable.
  - *(`w-cross-3` Meteor Toss: removed until it has a design without range.)*
  - **★7 `w-boulder-storm` Unstoppable (Capstone):** a Ram that crits or kills returns a charge (once per enemy per turn) and roots the target 1 turn. *Mastery (20 crits):* knockback +1.
- *3-B Bull Charge (straight line)*
  - `w-bulldoze` Relentless Stride (Minor): after a Ram, your next Step toward that enemy is Swift, or your next melee hit deals +30%, whichever comes first.
  - **★8 `w-bull-charge` Bull Charge (Capstone):** Ram can target an enemy up to 3 tiles away in a straight line with nothing in between (you run up, then ram). A Ram that hits doesn't end your turn: you can chase and Ram again, or Lift Slam; your next non-Swift action that isn't a hitting Ram ends it. *Cost:* +20% damage from ranged hits. *Mastery (15 kills):* a Ram also makes its target Vulnerable.

---

## 2. Rogue: speed, smoke, multi-hits and blood

Gets behind enemies with quick moves and Swift, breaks fights open with smoke, and splits into a Sharp multi-hit engine and an Internal blood-letting build. Minors along every route add back-attack damage, armour bypass and Crit Damage.

**Entry**
- `r-1` Light Feet (Minor): back attacks +15%, Crit Damage +15%.
- `r-2` Weak Spot, Pommel Strike (Minor, r-1): back attacks make the target Vulnerable. Kick deals +40% (Blunt), to break heavy armour.

**Axis 1: Shadow Leap** (mobility, Swift)
- `r-dash` Shadow Leap (Major skill, r-1): PP 2, cooldown 2, 1 Momentum. Dash 2-3 tiles in a straight line through enemies, 85% Sharp to each enemy passed. *Mastery (30 passes):* 4 tiles.
- *1-A Swift Assassin (straight line)*
  - `r-swift-step` Instant Footwork (Minor): Shadow Leap becomes Swift.
  - `r-backstab-flow` Behind the Lines (Minor): stopping behind an enemy you passed makes it Vulnerable; back attacks +25%.
  - `r-cross-1` [Smoke Rush] (Cross-Hook): dashing through a projectile's path or next to a talisman tile, beacon or snare sets it off and gives 1 Momentum. *(Mage, Archer, Engineer)*
  - **★1 `r-endless-shadow` Endless Shadow (Capstone):** a crit or kill on Shadow Leap's path gives back its Momentum and 1 PP. *Cost:* your Defense is 0 and you take +20% damage. *Mastery (3 leaps in a turn, 15 times):* passing lowers enemy Defense by 2 for the fight.
- *1-B Afterimage (straight line)*
  - `r-afterimage` Mirage (Minor): a turn you Stepped or Dashed gives 1 shield (every 2nd turn).
  - **★2 `r-phantom-counter` Phantom Counter (Capstone):** when a shield stops a melee hit, you appear on the empty tile behind the attacker, make it Vulnerable, and counter for 150%. *Mastery (20):* +1 Momentum per counter.

**Axis 2: Smoke and Confusion** (turncoat, area control)
- `r-smoke` Smoke Bomb (Major skill, r-1): Swift, PP 1, cooldown 3. A tile within 3 and its neighbours become smoke for 2 turns. Enemies in smoke can't shoot and are Vulnerable. *Mastery (25 kills in smoke):* 3 turns.
- *2-A Poison Mist (branches at the end)*
  - `r-hallucinate` Hallucinogen (Trade-off minor): an enemy that starts its turn in smoke with an ally next to it becomes turncoat and attacks its own side. *Cost:* cooldown +1.
  - 2-A-1: `r-puppet-smoke` Puppet Mist (Minor): a turncoat that hits its ally becomes Vulnerable itself and deals +30%.
    - **★3 `r-betrayal-fog` Fog of Betrayal (Capstone):** each time an enemy in smoke hits an ally or dies, the smoke spreads 1 tile toward the nearest enemy, refreshes, and you gain 1 Momentum. *Mastery (15):* spreads up to 2.
  - 2-A-2: `r-choke-gas` Corrosive Mist (Minor): enemies in smoke take Internal poison each turn that ignores Defense, and lose 2 Defense.
    - **★4 `r-plague-cloud` Choking Cloud (Capstone):** each of your hits on an enemy in smoke sets off its poison once more; poisoned enemies can't be healed. *Mastery (25):* smoke range 5.
- *2-B Ambush (straight line)*
  - `r-ambush-veil` Ambush Veil (Minor): while you stand on smoke, every hit counts as a back attack, and Crit Damage +35%.
  - **★5 `r-smoke-executioner` Smoke Executioner (Capstone):** a crit kill on an enemy in smoke makes your next Step Swift and lowers Smoke Bomb's cooldown by 2. *Cost:* -30% Crit Damage against enemies outside smoke. *Mastery (20):* each such kill gives Block equal to 10% of your Max HP.

**Axis 3: Flurry and Blood** (multi-hit scaling, self-harm Internal)
- `r-flurry` Flurry (Major weapon, r-1): replaces Punch. 2 hits of 50% Sharp on one adjacent enemy. *Mastery (40 crits):* 3 hits.
- *3-A Crit Engine (straight line)*
  - `r-bleed-edge` Saw Blade (Minor): each further hit on the same enemy in a turn adds +6 and +15% Crit Damage.
  - `r-crit-momentum` Killing Flow (Minor): every 2 crits on Vulnerable enemies give 1 Momentum (at most 2 a turn).
  - `r-cross-2` [Vital Chain] (Cross-Hook): landing 3+ hits in a turn sets off every debuff on the target once more (Burn, impaled, Vulnerable...). *(Mage, Archer, Cleric)*
  - **★6 `r-blood-storm` Blood Storm (Capstone):** Flurry's last hit keeps the target Vulnerable, then strikes again once per hit landed this turn for 40%. *Cost:* single-hit skills deal -30%. *Mastery (20 kills):* the extra strikes are also Internal.
- *3-B Blood Letting (branches at the end)*
  - `r-chi-strike` Vital Point (Trade-off minor): the last hit of a melee attack is Internal, ignores Defense and Block, and deals +25%. *Cost:* at each turn start you take 6% of current HP as Internal.
  - 3-B-1: `r-rupture` Pressure Point (Minor): an enemy hit by Internal gains half Block for 2 turns; at half HP or less, every attack's first hit is also Internal.
    - **★7 `r-heart-piercer` Burst Vein (Capstone):** every 3 Internal hits on one enemy burst it for 16% of its Max HP (bosses 8%), ignoring Defense, and Daze it (so it's Vulnerable). You gain Block equal to half the burst. *Cost:* Sharp and Blunt attacks deal -35%. *Mastery (15 at 40% HP or less):* every 2 hits.
  - 3-B-2: `r-dart` Throwing Knife (Minor): a skill: Swift, PP 2. 60% Internal to an enemy within 4.
    - **★8 `r-shadow-needle` Shadow Needle (Capstone):** a knife that hits from behind or hits a Vulnerable enemy spends no PP and bounces to adjacent enemies, dealing Internal and making them Vulnerable. *Mastery (25):* range 5.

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
3. `h-meteor-arrow` Meteor Arrow (Archer Short Arrow + Warrior Boulder Toss): a Swift piercing shot that makes targets Vulnerable, adds impaled, and pushes them for wall Dazes. *Needs a redesign: Boulder Toss is gone (D-195).*

**Passives**
4. `h-blood-chalice` Blood Chalice (Rogue Blood Letting + Cleric Overheal): Vital Point's self-damage becomes Grace, released as Internal on your next hit.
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
