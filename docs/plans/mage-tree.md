# Mage tree (target)

Designed 2026-12-21 with the director. The node list and the shape replace `docs/design/tree.md` → 4. Mage; the shape is in `mage-tree.png`. **The basics at the top of that section and its "New systems" list still hold.** The rules for every direction, the push rule and the building notes are in `warrior-tree.md`.

**Leaves magic on the floor and ties it together.** Mana refills every turn.

This is the earlier design with its builds and nodes, moved into the new tree shape, with a few simple new skills so that each build can fill its slots. Keep every skill as simple as its line says; the depth comes from combining them. Kaleidoscope works mostly in the enemy turn.

- A skill node gives one skill for the loadout. A major gives a passive.
- Where a text gives a mastery, use it. New and changed nodes get the nearest simple one.
- Where an older text says Dazed for a collision between two units, the push rule wins (`warrior-tree.md`, rule 6).
- Cross-Hooks and hidden nodes are not part of this; leave them for later.

## Builds and the skills on their path

| Build | Skills |
|---|---|
| Samadhi Fire | Five-Element Talisman, Chain Blast, Drawing Wind |
| Wildfire | Five-Element Talisman, Spreading Flame, Fireball |
| Endless Snowfield | Five-Element Talisman, Shatter, Frost Nova |
| Kaleidoscope | Water Mirror, Light Ray |
| Demon-Slaying Sword | Water Mirror, Yin-Yang Strike, Flying Slash |
| Space Weaver | Water Mirror, Phase Swap, Banish |
| Clockwork Sage | Fleeting Moment, Echo |
| Blood Frenzy | Fleeting Moment, Forbidden Chant, Blood Spear |
| Mana Backlash | Fleeting Moment, Forbidden Chant, Mana Surge |

### Entry

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `m-1` | Minor | `t-4` | Spiritual Insight | kept | Max Mana +2, Internal and spell damage +10%. Free. |
| `m-elemental-affinity` | Minor, on the way | `m-1` | Elemental Affinity | kept | Your Burn and Chill last 1 turn longer. |
| `m-mana-flow` | **Notable**, twig end | `m-elemental-affinity` | Mana Flow | kept | Spending 2+ Mana this turn gives Block 6 when your action ends. |
| `m-gilded-catalyst` | Minor, on the way | `m-1` | Gilded Catalyst | kept | +1 Internal and talisman damage per 50 gold held (max +12). |

### Axis 1: Talismans

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `m-five-element-talisman` | **Major, skill** | `m-elemental-affinity` | Five-Element Talisman | kept | 2 Mana, Swift, range 3. Mark a tile (empty or under an enemy) for 2 turns. An enemy stepping on it, or your attack on an enemy standing on it, sets it off: 90% Internal to it and every adjacent unit. *Mastery (30):* range 4. |
| `m-double-carve` | Minor, on the way | `m-five-element-talisman` | Double Carve | kept | +20% blasts. |
| `m-quick-script` | Minor, twig | `m-double-carve` | Quick Script | kept | Your first Talisman each turn costs 1 less. |
| `m-drawing-seal` | **Notable**, twig end | `m-quick-script` | Drawing Seal | kept | A blast pulls enemies within 2 one tile toward it. |
| `m-fire-seal` | **Major** | `m-double-carve` | Fire Seal | kept | Blasts Burn their targets for 2 turns (Internal at the end of their turn, ignoring defence); a blast on a Burning enemy deals its remaining Burn at once. *Mastery (25):* that also makes it Vulnerable for 1 turn. |
| `m-fierce-flame` | Minor, on the way | `m-fire-seal` | Fierce Flame | kept | +30% Burn. |
| `m-backfire` | Minor, twig | `m-fierce-flame` | Backfire | kept | A Burning enemy that attacks takes one turn of Burn. |
| `m-heat-wall` | **Notable**, twig end | `m-backfire` | Heat Wall | kept | With any enemy Burning, Block 6 when your action ends. |
| `m-chain-blast` | **Major, skill** | `m-fierce-flame` | Chain Blast | changed | 1 Mana, cooldown 2. Set off all your talismans at once, wherever you are. A blast also sets off talismans in its area. Each one after the first deals 25% more. |
| `m-residual-mana` | Minor, on the way | `m-chain-blast` | Residual Mana | kept | 2+ blasts in a turn: +1 Mana next turn. |
| `m-blast-pressure` | Minor, twig | `m-residual-mana` | Blast Pressure | kept | Enemies hit by 2+ chained blasts are Chilled next turn. |
| `m-remote-trigger` | **Notable**, twig end | `m-blast-pressure` | Remote Trigger | kept | Marking a new talisman next to an old one sets the old one off. |
| `m-armour-melt` | Minor, on the way | `m-residual-mana` | Armour Melt | kept | Blasted enemies lose 2 Defense for the fight. |
| `m-drawing-wind` | **Major, skill** | `m-armour-melt` | Drawing Wind | new | 1 Mana, Swift, cooldown 2. Pull every enemy within 2 of a tile 1 tile toward it. |
| `m-gust` | Minor, on the way | `m-drawing-wind` | Gust | new | Drawing Wind also deals 30% Internal. |
| `m-great-mana-drain` | Oath | `m-gust` | Great Mana Drain | kept | Talisman costs 3 Mana. *Mastery (15 chains of 3+):* back to 2. |
| `m-samadhi-fire` | **★ Capstone** | `m-great-mana-drain` | Samadhi Fire | kept | Setting off 2+ talismans in a turn makes blasts radius 2; the centre target is made Vulnerable just before the hit, and the ground burns for 2 turns (Burn 1 to enemies stepping on it). *Mastery (15):* each chain gives 1 Mana back (once per turn). |
| `m-ember-keep` | Minor, on the way | `m-fire-seal` | Ember Keep | kept | A set-off Burn stays 1 turn. |
| `m-spreading-flame` | **Major, skill** | `m-ember-keep` | Spreading Flame | changed | 1 Mana, Swift, cooldown 2. Burn an enemy within 3 for 2 turns. If it already burns, every enemy next to it catches fire too. |
| `m-fanned-flames` | Minor, on the way | `m-spreading-flame` | Fanned Flames | kept | Spread Burn lasts 2 turns. |
| `m-scorched-armour` | Minor, twig | `m-fanned-flames` | Scorched Armour | kept | Burning enemies deal -20% next attack. |
| `m-flare` | **Notable**, twig end | `m-scorched-armour` | Flare | kept | Hitting an enemy with 2+ turns of Burn makes it Vulnerable just before the hit, once per enemy per turn. |
| `m-painful-fire` | Minor, on the way | `m-fanned-flames` | Painful Fire | kept | +25% Internal to Burning enemies. |
| `m-fireball` | **Major, skill** | `m-painful-fire` | Fireball | new | 2 Mana, cooldown 2. 90% Internal to a tile within 4 and everyone next to it; burning enemies take 40% more. |
| `m-dry-tinder` | Minor, on the way | `m-fireball` | Dry Tinder | new | Fireball makes the enemy in the middle Burn for 1 turn. |
| `m-wildfire` | **★ Capstone** | `m-dry-tinder` | Wildfire | kept | Burn spreads to every adjacent enemy instead of one, and enemies that start their turn next to 2+ Burning enemies catch fire. Hitting a Burning enemy extends its Burn by 1 turn (once per enemy per turn). *Mastery (25):* Burn +30%. |
| `m-lasting-seal` | Minor, on the way | `m-five-element-talisman` | Lasting Seal | kept | Talismans last 3 turns. |
| `m-frost-seal` | **Major** | `m-lasting-seal` | Frost Seal | kept | Blasts Chill; on a Chilled enemy they Freeze it (can't act, 1 turn) and make it Vulnerable. *Mastery (20):* Frozen enemies lose 3 Defense for 1 turn. |
| `m-permafrost` | Minor, on the way | `m-frost-seal` | Permafrost | kept | Enemies thawing are Chilled next turn. |
| `m-frostbite` | Minor, twig | `m-permafrost` | Frostbite | kept | Chilled or Frozen enemies deal -25% next attack. |
| `m-frost-armour` | **Notable**, twig end | `m-frostbite` | Frost Armour | kept | Freezing an enemy gives Block 8 when your action ends. |
| `m-cold-spread` | Minor, on the way | `m-permafrost` | Cold Spread | kept | A freeze also Chills enemies next to it. |
| `m-shatter` | **Major, skill** | `m-cold-spread` | Shatter | changed | 2 Mana, cooldown 2. 120% Internal to an enemy within 4. A Chilled or Frozen one also sends 70% to every enemy next to it. |
| `m-ice-spike` | Minor, on the way | `m-shatter` | Ice Spike | kept | 100%. |
| `m-cold-return` | Minor, twig | `m-ice-spike` | Cold Return | kept | A Shatter kill gives 1 Mana back, once per turn. |
| `m-brittle` | **Notable**, twig end | `m-cold-return` | Brittle | kept | Your first hit on a Frozen enemy ignores its Block. |
| `m-frozen-shards` | Minor, on the way | `m-ice-spike` | Frozen Shards | kept | Shatter targets lose 2 Defense for the fight. |
| `m-frost-nova` | **Major, skill** | `m-frozen-shards` | Frost Nova | new | 1 Mana, Swift, cooldown 4. Enemies next to you are Chilled and pushed 1. |
| `m-cold-air` | Minor, on the way | `m-frost-nova` | Cold Air | new | Frost Nova gives 3 Block per enemy hit. |
| `m-endless-snowfield` | **★ Capstone** | `m-cold-air` | Endless Snowfield | kept | Blasted tiles become ice for 2 turns: enemies crossing or starting their turn on ice are Chilled and Vulnerable; +50% Crit Damage on Frozen enemies. *Mastery (20):* each blast gives 1 Momentum (once per enemy per turn). |

### Axis 2: Mirrors and Spell Blade

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `m-water-mirror` | **Major, skill** | `m-gilded-catalyst` | Water Mirror | kept | 2 Mana, Swift, cooldown 3. The next projectile or single-target spell at you this turn is cancelled and sent back at its caster. *Mastery (20):* 135%. |
| `m-clear-mirror` | Minor, on the way | `m-water-mirror` | Clear Mirror | kept | Costs 1 Mana, once per turn. |
| `m-refraction` | **Major** | `m-clear-mirror` | Refraction | kept | A reflected attack also hits every enemy adjacent to its target, making each Vulnerable for 1 turn. *Mastery (20):* they're Chilled next turn. |
| `m-dazzling-flash` | Minor, on the way | `m-refraction` | Dazzling Flash | kept | Refraction targets deal -25% next attack. |
| `m-piercing-reflection` | Minor, twig | `m-dazzling-flash` | Piercing Reflection | kept | Reflections ignore half of Defense and Block. |
| `m-wide-refraction` | **Notable**, twig end | `m-piercing-reflection` | Wide Refraction | kept | The 3 nearest enemies within 2 instead of the adjacent ones. |
| `m-refracted-power` | Minor, on the way | `m-dazzling-flash` | Refracted Power | kept | Hitting 2+ gives 1 Momentum, once per turn. |
| `m-mirror-image` | **Major** | `m-refracted-power` | Mirror Image | kept | On a turn you use Water Mirror, gain 1 shield when your action ends; a melee hit on that shield or your Block takes 80% Internal back. *Mastery (20):* that also makes the attacker Vulnerable. |
| `m-phantom-step` | Minor, on the way | `m-mirror-image` | Phantom Step | kept | Your first Step after Water Mirror is Swift. |
| `m-shard-burst` | Minor, twig | `m-phantom-step` | Shard Burst | kept | The mirror shield breaking deals 90% Internal to adjacent enemies. |
| `m-mirror-copy` | **Notable**, twig end | `m-shard-burst` | Mirror Copy | kept | Blocking with Water Mirror gives 1 more shield next turn, twice per fight. |
| `m-water-skin` | Minor, on the way | `m-phantom-step` | Water Skin | kept | Take 25% less damage on a Water Mirror turn. |
| `m-light-ray` | **Major, skill** | `m-water-skin` | Light Ray | new | 2 Mana, cooldown 2. 100% Internal to everyone in a straight line of 5; 50% more if you reflected something since your last turn. |
| `m-prism` | Minor, on the way | `m-light-ray` | Prism | new | Light Ray deals 20% more for each enemy after the first. |
| `m-glass-body` | Oath | `m-prism` | Glass Body | kept | Max HP -20, Defense -1. *Mastery (25 reflections):* the Defense penalty goes. |
| `m-kaleidoscope` | **★ Capstone** | `m-glass-body` | Kaleidoscope | kept | Water Mirror also reflects melee hits (after halving them); each reflection gives 1 Mana and 1 Momentum (once per enemy per turn). *Mastery (25):* cooldown 2. |
| `m-mirror-wall` | Minor, on the way | `m-water-mirror` | Mirror Wall | kept | Block 7 when your action ends. |
| `m-double-reflection` | Minor, twig | `m-mirror-wall` | Double Reflection | kept | Reflects up to 2 attacks this turn. |
| `m-taunting-gleam` | **Notable**, twig end | `m-double-reflection` | Taunting Gleam | kept | Ranged enemies within 3 turn their telegraphed actions toward you. |
| `m-rune-blade` | **Major** | `m-mirror-wall` | Rune Blade | kept | Your free attack and melee skills keep their nature and add +5 Internal per Mana held, ignoring defence. *Mastery (35):* +20% melee at 3+ Mana. |
| `m-keen-blade` | Minor, on the way | `m-rune-blade` | Keen Blade | kept | +30% melee Crit Damage. |
| `m-erode` | Minor, twig | `m-keen-blade` | Erode | kept | Rune Blade hits lower Defense by 2 for 1 turn. |
| `m-spell-guard` | **Notable**, twig end | `m-erode` | Spell Guard | kept | A melee hit gives Block 5 when your action ends, once per turn. |
| `m-yin-yang-strike` | **Major, skill** | `m-keen-blade` | Yin-Yang Strike | changed | No Mana, cooldown 3. 120% to an enemy next to you, and you gain 1 Mana. On a Vulnerable enemy it also marks a free talisman under it. |
| `m-seal-fencing` | Minor, on the way | `m-yin-yang-strike` | Seal Fencing | kept | +35% melee while standing on your talisman. |
| `m-yin-yang-guard` | Minor, twig | `m-seal-fencing` | Yin-Yang Guard | kept | Landing both a melee hit and a spell this turn gives Block 9. |
| `m-charged-strike` | **Notable**, twig end | `m-yin-yang-guard` | Charged Strike | kept | If you spent Mana this turn, your next melee hit makes its target Vulnerable just before it lands, once per turn. |
| `m-taiji-cycle` | Minor, on the way | `m-seal-fencing` | Taiji Cycle | kept | A spell after a melee hit costs 1 less Mana, once per turn. |
| `m-flying-slash` | **Major, skill** | `m-taiji-cycle` | Flying Slash | new | Cooldown 2. Spend all your Mana: a cut 3 tiles long, 60% plus 30% per Mana, with your weapon's nature. |
| `m-keen-arc` | Minor, on the way | `m-flying-slash` | Keen Arc | new | Flying Slash reaches 4 tiles. |
| `m-demon-slaying-sword` | **★ Capstone** | `m-keen-arc` | Demon-Slaying Sword | kept | Melee attacks spend up to 3 Mana, +45% per Mana, take whichever nature the target reacts to worst, and make it Vulnerable just before they hit. *Mastery (20):* +55% per Mana. |
| `m-arcane-edge` | Minor, on the way | `m-rune-blade` | Arcane Edge | kept | +8 per Mana instead of +5. |
| `m-phase-swap` | **Major, skill** | `m-arcane-edge` | Phase Swap | changed | 1 Mana, Swift, cooldown 1. Trade places with any unit within 2. An enemy put onto your talisman sets it off. |
| `m-long-swap` | Minor, on the way | `m-phase-swap` | Long Swap | kept | Range 3. |
| `m-ambush-swap` | Minor, twig | `m-long-swap` | Ambush Swap | kept | +40% Crit Damage on your first melee hit after a swap. |
| `m-rift-mark` | **Notable**, twig end | `m-ambush-swap` | Rift Mark | kept | The tile you left gets a 1-turn talisman, once per turn. |
| `m-phase-guard` | Minor, on the way | `m-long-swap` | Phase Guard | kept | -40% damage from ranged hits on a turn you swap. |
| `m-banish` | **Major, skill** | `m-phase-guard` | Banish | new | 2 Mana, cooldown 3. Move an enemy within 3 to any free tile within 3 of it. It keeps facing the same way. |
| `m-dizzy-landing` | Minor, on the way | `m-banish` | Dizzy Landing | new | A banished enemy deals 25% less with its next attack. |
| `m-space-weaver` | **★ Capstone** | `m-dizzy-landing` | Space Weaver | kept | Phase Swap can be used twice a turn; a swapped enemy lands facing away from you (your next hit on it is a back attack); swapping two enemies' places with each other is allowed (both within 2). *Mastery (20):* each swap gives Block 5 when your action ends. |

### Axis 3: Time and the Forbidden

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `m-arcane-focus` | Minor, on the way | `m-gilded-catalyst` | Arcane Focus | kept | Spells and talismans reach 1 further, +15% spell Crit Damage. |
| `m-yin-and-yang` | **Notable**, twig end | `m-arcane-focus` | Yin and Yang | kept | +15% to Burning, Frozen or Vulnerable enemies; +1 Mana on a fight's first turn. |
| `m-fleeting-moment` | **Major, skill** | `m-arcane-focus` | Fleeting Moment | kept | 2 Mana, Swift, cooldown 4, range 4. On an enemy: its telegraphed action happens 1 turn later. On yourself: your next Step this turn is Swift, and +1 Momentum. *Mastery (20 delays):* delayed enemies are Vulnerable for 1 turn. |
| `m-quickened-mind` | Minor, on the way | `m-fleeting-moment` | Quickened Mind | kept | On yourself: +30% to your next spell or talisman. |
| `m-borrowed-time` | **Major** | `m-quickened-mind` | Borrowed Time | kept | Once a turn, short on Mana, borrow up to 2 from next turn's refill. *Mastery (25):* spells cast with borrowed Mana get +25% damage or defence. |
| `m-free-loan` | Minor, on the way | `m-borrowed-time` | Free Loan | kept | Borrow up to 3. |
| `m-debt-forgiven` | Minor, twig | `m-free-loan` | Debt Forgiven | kept | A kill on a borrowing turn cancels next turn's debt. |
| `m-hasty-mana` | **Notable**, twig end | `m-debt-forgiven` | Hasty Mana | kept | A spell paid with borrowed Mana makes its target Vulnerable just before it hits, once per turn. |
| `m-prepaid-guard` | Minor, on the way | `m-free-loan` | Prepaid Guard | kept | Borrowing gives Block 8 when your action ends. |
| `m-clockwork-tuning` | **Major** | `m-prepaid-guard` | Clockwork Tuning | kept | Each Fleeting Moment lowers your other skills' cooldowns by 1; Block 4 per Mana left when your action ends. *Mastery (25):* Fleeting Moment costs 1 Mana (once per turn). |
| `m-repeating-hand` | Minor, on the way | `m-clockwork-tuning` | Repeating Hand | kept | Delayed enemies deal -25% next turn. |
| `m-stored-time` | Minor, twig | `m-repeating-hand` | Stored Time | kept | +15% spell damage next turn per Mana left unspent, max +45%. |
| `m-clockwork-haste` | **Notable**, twig end | `m-stored-time` | Clockwork Haste | kept | Fleeting Moment on yourself makes your first two Steps Swift. |
| `m-fine-gears` | Minor, on the way | `m-repeating-hand` | Fine Gears | kept | Mage skill cooldowns -1, never below 2. |
| `m-echo` | **Major, skill** | `m-fine-gears` | Echo | new | Swift, cooldown 3. Cast your last spell again at half strength, at no Mana. |
| `m-clear-echo` | Minor, on the way | `m-echo` | Clear Echo | new | Echo has 65% of the strength. |
| `m-clockwork-sage` | **★ Capstone** | `m-clear-echo` | Clockwork Sage | kept | Each delay lowers all cooldowns by 1 and gives 1 Momentum (once per enemy per turn). Once a fight, **Rewind**: Fleeting Moment on an enemy sends its multi-step telegraphed action back to its first step and makes it Vulnerable. No extra turns, no skipped enemy turns. *Mastery (15):* Rewind twice a fight. |
| `m-saved-time` | Minor, on the way | `m-fleeting-moment` | Saved Time | kept | The first Fleeting Moment each fight costs no Mana. |
| `m-time-ripple` | Minor, twig | `m-saved-time` | Time Ripple | kept | Enemies next to a delayed one are Chilled next turn. |
| `m-rift` | **Notable**, twig end | `m-time-ripple` | Rift | kept | A delayed enemy takes 80% Internal ignoring defence. |
| `m-forbidden-chant` | **Major, skill** | `m-saved-time` | Forbidden Chant | changed | 3 Mana, cooldown 2. 180% Internal to an enemy within 3 and 90% to every enemy next to it. Pierces half of Defense and Block. |
| `m-abyssal-mana` | Minor, on the way | `m-forbidden-chant` | Abyssal Mana | kept | Max Mana +1, +15% Internal. |
| `m-price-of-blood` | Oath | `m-abyssal-mana` | Price of Blood | kept | Max HP -15. *Mastery (20 kills with HP-paid spells):* -5. |
| `m-blood-chant` | **Major** | `m-price-of-blood` | Blood Chant | kept | Spells can cost 8 HP instead of Mana; HP-paid spells deal +35% and make their target Vulnerable just before they hit. *Mastery (30):* +1 Momentum per HP-paid spell (once per turn). |
| `m-blood-shield` | Minor, on the way | `m-blood-chant` | Blood Shield | kept | Block 6 per HP-paid spell. |
| `m-pain-to-power` | Minor, twig | `m-blood-shield` | Pain to Power | kept | +8% spell and Internal damage per 10% HP lost. |
| `m-life-extraction` | **Notable**, twig end | `m-pain-to-power` | Life Extraction | kept | An HP-paid spell kill gives Block equal to 15% of the target's Max HP. |
| `m-cursed-blood` | Minor, on the way | `m-blood-shield` | Cursed Blood | kept | HP-paid spells add 2 Bleed. |
| `m-blood-spear` | **Major, skill** | `m-cursed-blood` | Blood Spear | new | Costs 10 HP, no Mana, cooldown 2. 150% Internal to the first enemy in a straight line of 5. |
| `m-thirst` | Minor, on the way | `m-blood-spear` | Thirst | new | A Blood Spear kill gives 8 Block. |
| `m-blood-frenzy` | **★ Capstone** | `m-thirst` | Blood Frenzy | kept | At half HP or less, every spell and talisman is Swift (PP limits still apply); HP you pay is added ×1.5 to the Block you gain when your action ends. *Mastery (10 elite or boss kills at 30% HP or less):* 6 HP per spell. |
| `m-condense` | Minor, on the way | `m-forbidden-chant` | Condense | kept | +35% Crit Damage on your second spell in a turn. |
| `m-overload-seal` | Minor, twig | `m-condense` | Overload Seal | kept | The pierce effect marks a talisman under its target, once per turn. |
| `m-forbidden-recoil` | **Notable**, twig end | `m-overload-seal` | Forbidden Recoil | kept | Breaking an enemy's Block with a spell makes it Vulnerable for 1 turn. |
| `m-empty-vessel` | Oath | `m-condense` | Empty Vessel | kept | On a turn you end at 0 Mana, your Defense is 0. *Mastery (25 turns ended at 0 Mana):* half Defense instead. |
| `m-crimson-surge` | **Major** | `m-empty-vessel` | Crimson Surge | kept | +1 Mana refill each turn; the fewer Mana you have, the stronger your spells: the spell that takes you to 0 deals +45% and +35% Crit Damage. *Mastery (30):* reaching 0 Mana gives 1 Momentum next turn. |
| `m-mana-release` | Minor, on the way | `m-crimson-surge` | Mana Release | kept | Spells at 1 Mana or less ignore Defense. |
| `m-quick-recharge` | Minor, twig | `m-mana-release` | Quick Recharge | kept | A kill at 0 Mana gives 1 Mana back, once per turn. |
| `m-last-spark` | **Notable**, twig end | `m-quick-recharge` | Last Spark | changed | Your melee attack right after reaching 0 Mana is Swift, once per turn. |
| `m-drained-armour` | Minor, on the way | `m-mana-release` | Drained Armour | kept | Block 10 when your action ends at 0 Mana. |
| `m-mana-surge` | **Major, skill** | `m-drained-armour` | Mana Surge | new | Swift, cooldown 4. Gain 2 Mana now; refill 1 less next turn. |
| `m-deep-well` | Minor, on the way | `m-mana-surge` | Deep Well | new | Mana Surge also gives 1 Momentum. |
| `m-mana-backlash` | **★ Capstone** | `m-deep-well` | Mana Backlash | kept | Spending all your Mana (3+) to reach 0 in a turn sets off a blast: every enemy takes 180% Internal ignoring defence and is Vulnerable for 1 turn. *Mastery (25):* 220%, and they're Chilled. |
