# Cleric tree (target)

Designed 2026-12-21 with the director. The node list and the shape replace `docs/design/tree.md` → 5. Cleric; the shape is in `cleric-tree.png`. **The basics at the top of that section and its "New systems" list still hold.** The rules for every direction, the push rule and the building notes are in `warrior-tree.md`.

**Pays a price and gets it back.** The healing direction.

This is the earlier design with its builds and nodes, moved into the new tree shape, with a few simple new skills so that each build can fill its slots. Keep every skill as simple as its line says; the depth comes from combining them. Needs Mage's Burn and Chill: build it after the Mage.

- A skill node gives one skill for the loadout. A major gives a passive.
- Where a text gives a mastery, use it. New and changed nodes get the nearest simple one.
- Where an older text says Dazed for a collision between two units, the push rule wins: Staggered and Vulnerable.
- Cross-Hooks and hidden nodes are not part of this; leave them for later.

## Builds and the skills on their path

| Build | Skills |
|---|---|
| Life Overload | Battle Heal, Holy Burst |
| Soul Link | Battle Heal, Offering |
| Sanctuary | Battle Heal, Consecrate |
| Vessel of Calamity | Blessing and Brand, Penance Brand, Cursed Touch |
| Karma Release | Blessing and Brand, Penance Brand, Bitter Lash |
| High Priest's Mandate | Blessing and Brand, Radiant Beam |
| Saint's Hammer | Smite, Holy Leap |
| Unbreakable Judge | Smite, Shield Bash, Shield Wall |
| Mad Martyr | Smite, Shield Bash, Reckless Vow |

### Entry

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `c-1` | Minor | `t-4` | Source of Vigour | kept | Max HP +15, healing +15%. Free. |
| `c-ascetic-endurance` | Minor, on the way | `c-1` | Ascetic Endurance | kept | Take 15% less damage while you have a debuff. |
| `c-merciful-touch` | **Notable**, twig end | `c-ascetic-endurance` | Merciful Touch | kept | Each heal adds +4 to the Block you gain when your action ends; Crit Damage +15%. |
| `c-sacred-weight` | Minor, on the way | `c-1` | Sacred Weight | kept | Blunt attacks ignore 2 Defense and break Block at 1.5×. |

### Axis 1: Healing Turned Around

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `c-battle-heal` | **Major, skill** | `c-ascetic-endurance` | Battle Heal | kept | Swift, PP 2, 1 Mana. Heal yourself or an ally within 3 for 16% of Max HP. *Mastery (500 healed):* 20%. |
| `c-swift-prayer` | Minor, on the way | `c-battle-heal` | Swift Prayer | kept | The first Battle Heal each fight costs no Mana. |
| `c-lingering-vigour` | Minor, twig | `c-swift-prayer` | Lingering Vigour | kept | The healed unit gets Block 6 when your action ends. |
| `c-cleansing-touch` | **Notable**, twig end | `c-lingering-vigour` | Cleansing Touch | kept | Battle Heal removes the target's most recent debuff. |
| `c-healing-wave` | **Major** | `c-swift-prayer` | Healing Wave | kept | Battle Heal also deals 80% of the amount healed (overheal included) as Internal to every enemy next to the one healed. *Mastery (30):* 110%. |
| `c-holy-impact` | Minor, on the way | `c-healing-wave` | Holy Impact | kept | Wave targets are pushed 1 outward. |
| `c-holy-ring` | Minor, twig | `c-holy-impact` | Holy Ring | kept | Hitting 2+ gives 1 Momentum, once per turn. |
| `c-wide-wave` | **Notable**, twig end | `c-holy-ring` | Wide Wave | kept | The 3 nearest enemies within 2 instead of the adjacent ones. |
| `c-dazzling-wave` | Minor, on the way | `c-holy-impact` | Dazzling Wave | kept | Wave targets deal -20% next attack. |
| `c-overflowing-life` | **Major** | `c-dazzling-wave` | Overflowing Life | kept | Overheal is kept as **Grace** (max 35); your next hit spends it all as Internal that ignores Defense. *Mastery (25):* spending 20+ Grace makes the target Vulnerable just before the hit. |
| `c-spring-of-grace` | Minor, on the way | `c-overflowing-life` | Spring of Grace | kept | Grace cap +15. |
| `c-grace-burst` | Minor, twig | `c-spring-of-grace` | Grace Burst | kept | +35% Crit Damage when spending Grace. |
| `c-holy-shield` | **Notable**, twig end | `c-grace-burst` | Holy Shield | kept | Spending 25+ Grace at once gives 1 shield, twice per fight. |
| `c-blessed-surplus` | Minor, on the way | `c-spring-of-grace` | Blessed Surplus | kept | Start fights with 10 Grace. |
| `c-holy-burst` | **Major, skill** | `c-blessed-surplus` | Holy Burst | new | Cooldown 2. Spend all your Grace: every enemy within 2 takes that much Internal, ignoring defence. |
| `c-afterglow-prayer` | Minor, on the way | `c-holy-burst` | Afterglow Prayer | new | Holy Burst leaves you 5 Grace. |
| `c-vow-of-peace` | Oath | `c-afterglow-prayer` | Vow of Peace | kept | Your free attack and melee skills deal -30%. *Mastery (15 kills with Battle Heal):* -10%. |
| `c-life-overload` | **★ Capstone** | `c-vow-of-peace` | Life Overload | kept | Battle Heal can target an enemy within 3, dealing 150% of the heal as Internal ignoring defence. At full HP, Grace gained ×1.5 and the cap is 80. *Mastery (25):* PP 3. |
| `c-healing-momentum` | Minor, on the way | `c-battle-heal` | Healing Momentum | kept | +25% to your next melee hit on a turn you healed. |
| `c-pain-deferred` | **Major** | `c-healing-momentum` | Pain Deferred | kept | 30% of each hit on you is taken over your next 2 turns instead; the deferred amount is added to your next melee hit as Internal ignoring defence. *Mastery (30):* 40%, and +1 Momentum when deferred damage lands (once per enemy per turn). |
| `c-endure` | Minor, on the way | `c-pain-deferred` | Endure | kept | Deferred damage lands 20% weaker. |
| `c-chalice-of-endurance` | **Major** | `c-endure` | Chalice of Endurance | kept | The Chalice counts HP you lost plus HP you healed this fight. +10% Internal per 50 counted (max +50%); healing also gives Grace equal to 30% of the heal. *Mastery (1,000 counted):* once per fight, a hit that would drop you to 0 leaves you at 1 HP and heals 25%. |
| `c-chalice-blessing` | Minor, on the way | `c-chalice-of-endurance` | Chalice Blessing | kept | +5 Max HP for the fight per 100 counted. |
| `c-focused-pain` | Minor, twig | `c-chalice-blessing` | Focused Pain | kept | With 150+ counted, +40% Internal Crit Damage. |
| `c-cycle-prayer` | **Notable**, twig end | `c-focused-pain` | Cycle Prayer | kept | A kill on a turn you healed gives 1 PP back to Battle Heal, once per turn. |
| `c-blood-and-tears` | Minor, on the way | `c-chalice-blessing` | Blood and Tears | kept | Losing HP gives Grace equal to 20% of it. |
| `c-offering` | **Major, skill** | `c-blood-and-tears` | Offering | new | Swift, cooldown 2. Lose 8 HP: 120% Internal to an enemy within 4. |
| `c-willing-heart` | Minor, on the way | `c-offering` | Willing Heart | new | Offering also gives 6 Block. |
| `c-soul-link` | **★ Capstone** | `c-willing-heart` | Soul Link | kept | Battle Heal can **brand** an enemy within 3 instead (one at a time). While branded, half the damage you take is also dealt to it as Internal ignoring defence, and each of your heals deals it 50% of the amount. The brand moves to the nearest enemy when its target dies. *Mastery (10 elite or boss kills):* the full damage you take is mirrored. |
| `c-patient-strike` | Minor, on the way | `c-pain-deferred` | Patient Strike | kept | +20% melee while damage is deferred. |
| `c-purge-pain` | Minor, twig | `c-patient-strike` | Purge Pain | kept | Battle Heal clears deferred damage and adds it to the heal. |
| `c-pain-shield` | **Notable**, twig end | `c-purge-pain` | Pain Shield | kept | On a turn damage was deferred, Block equal to half of it when your action ends. |
| `c-radiance-of-grace` | **Major** | `c-patient-strike` | Radiance of Grace | kept | With 15+ Grace, your hits spend only 10 Grace at a time; while you hold Grace you take 20% less damage. *Mastery (25 turns holding Grace):* +1 Mana at your turn start while holding Grace (once per turn). |
| `c-keep-grace` | Minor, on the way | `c-radiance-of-grace` | Keep Grace | kept | Spend 5 at a time instead of 10. |
| `c-halo` | Minor, twig | `c-keep-grace` | Halo | kept | Adjacent enemies deal -25% while you hold 20+ Grace. |
| `c-holy-steps` | **Notable**, twig end | `c-halo` | Holy Steps | kept | Your first Step each turn is Swift while holding 15+ Grace. |
| `c-armour-of-light` | Minor, on the way | `c-keep-grace` | Armour of Light | kept | Defense +2 while holding 10+ Grace. |
| `c-consecrate` | **Major, skill** | `c-armour-of-light` | Consecrate | new | Swift, 1 Mana, cooldown 3. Your tile and those next to it are holy for 3 turns: you take 15% less there, and enemies there take 15% more. |
| `c-wide-circle` | Minor, on the way | `c-consecrate` | Wide Circle | new | Holy ground lasts 4 turns. |
| `c-sanctuary` | **★ Capstone** | `c-wide-circle` | Sanctuary | kept | With 20+ Grace when your action ends, every enemy within 2 takes Internal equal to your Grace, ignoring defence, and you and allies in range gain Block 6. Grace isn't spent. *Mastery (25):* radius 3. |

### Axis 2: Karma and Penance

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `c-blessing-and-brand` | **Major, skill** | `c-sacred-weight` | Blessing and Brand | kept | Swift, PP 2, cooldown 2, 1 Mana. You or an ally get **Guard** for 2 turns (20% less damage; the first Step each turn is Swift); one enemy within 3 becomes Vulnerable for 1 turn. *Mastery (30 crits):* cooldown 1. |
| `c-holy-brand` | Minor, on the way | `c-blessing-and-brand` | Holy Brand | kept | +30% Crit Damage on enemies it branded. |
| `c-penance-brand` | **Major, skill** | `c-holy-brand` | Penance Brand | changed | Swift, no Mana, PP 1. Put a debuff on yourself for 2 turns, the first you lack: Burn, Chill, Vulnerable. Gain 1 Mana and 1 Momentum, and deal and heal 35% more this turn. |
| `c-silent-practice` | Minor, on the way | `c-penance-brand` | Silent Practice | kept | Chill doesn't stop your first Step each turn. |
| `c-resonance-of-pain` | **Major** | `c-silent-practice` | Resonance of Pain | kept | At your turn start while debuffed, and whenever you gain a debuff, every enemy within 2 takes 35% Internal per kind of debuff on you, ignoring defence; Block +4 per kind when your action ends. *Mastery (35):* they're Chilled next turn. |
| `c-wider-pain` | Minor, on the way | `c-resonance-of-pain` | Wider Pain | kept | Radius 3. |
| `c-iron-spirit` | Minor, twig | `c-wider-pain` | Iron Spirit | kept | While Vulnerable yourself, take 50% less from the bonus. |
| `c-contagious-pain` | **Notable**, twig end | `c-iron-spirit` | Contagious Pain | kept | Enemies hit by Resonance get a 1-turn copy of your first debuff, once per enemy per turn. |
| `c-holy-penance` | Minor, on the way | `c-wider-pain` | Holy Penance | kept | Defense +3 with 2+ kinds on you. |
| `c-cursed-touch` | **Major, skill** | `c-holy-penance` | Cursed Touch | new | Cooldown 2. 100% Internal to an enemy next to you, and it gets a copy of every debuff on you. |
| `c-heavy-curse` | Minor, on the way | `c-cursed-touch` | Heavy Curse | new | Copied debuffs last 1 turn longer. |
| `c-refuse-healing` | Oath | `c-heavy-curse` | Refuse Healing | kept | Healing you receive -40%. *Mastery (30 kills with 3 kinds on you):* -15%. |
| `c-vessel-of-calamity` | **★ Capstone** | `c-refuse-healing` | Vessel of Calamity | kept | Your debuffs harm you half as much; with 3+ kinds on you, each of your attacks makes its target Vulnerable just before it hits, and your turn start gives 1 Momentum and 1 Mana. *Mastery (30):* +7 Block per kind instead of +4. |
| `c-ascetic-vigour` | Minor, on the way | `c-penance-brand` | Ascetic Vigour | kept | Gaining a debuff heals 4% of Max HP, once per turn. |
| `c-painful-power` | Minor, twig | `c-ascetic-vigour` | Painful Power | kept | +12% spell and Internal damage per kind of debuff on you. |
| `c-flagellation` | **Notable**, twig end | `c-painful-power` | Flagellation | kept | While Burning, your next melee hit adds your Burn damage as Internal. |
| `c-karma-ledger` | **Major** | `c-ascetic-vigour` | Karma Ledger | kept | Gaining a debuff or taking debuff damage adds 1 Karma (max 6). +12% Crit Damage per Karma; each debuff that ends heals 4% of Max HP. *Mastery (40):* at 4+ Karma, your active skills cost 1 less Mana (min 0, once per turn). |
| `c-heavy-karma` | Minor, on the way | `c-karma-ledger` | Heavy Karma | kept | Cap 10. |
| `c-quick-atonement` | Minor, twig | `c-heavy-karma` | Quick Atonement | kept | At 3+ Karma, Firm Faith shortens debuffs by 1 more turn. |
| `c-karma-shield` | **Notable**, twig end | `c-quick-atonement` | Karma Shield | kept | Each debuff you remove gives Block 6 when your action ends. |
| `c-weight-of-sin` | Minor, on the way | `c-heavy-karma` | Weight of Sin | kept | Hits ignore 1 Defense per Karma. |
| `c-bitter-lash` | **Major, skill** | `c-weight-of-sin` | Bitter Lash | new | Cooldown 1. 90% Blunt to an enemy next to you, 20% more per debuff on you. |
| `c-sting` | Minor, on the way | `c-bitter-lash` | Sting | new | Bitter Lash gives 1 Karma. |
| `c-open-atonement` | Oath | `c-sting` | Open Atonement | kept | After Judgement of Karma, take +20% damage until your next turn. *Mastery (20 Judgements):* +10%. |
| `c-karma-release` | **★ Capstone** | `c-open-atonement` | Karma Release | kept | With 3+ debuffs on you, Blessing and Brand becomes **Judgement of Karma**: remove all your debuffs and Karma, and fire one 75% Internal beam per thing removed at enemies within 3 (nearest first, ties clockwise from your front), ignoring defence; the removed debuffs pass to the enemies hit. *Mastery (20 volleys of 4+):* 95% per beam, and hits make targets Vulnerable. |
| `c-warm-guard` | Minor, on the way | `c-blessing-and-brand` | Warm Guard | kept | Guard heals 8% of Max HP, 3 times per fight. |
| `c-double-brand` | Minor, twig | `c-warm-guard` | Double Brand | kept | Also brands the first adjacent enemy clockwise. |
| `c-afterglow` | **Notable**, twig end | `c-double-brand` | Afterglow | kept | Block 8 when your action ends on the turn Guard runs out. |
| `c-vow-of-protection` | **Major** | `c-warm-guard` | Vow of Protection | kept | Guard also covers one unit next to its target (a co-op ally, a decoy or a turret); an enemy that hits a Guarded unit becomes Vulnerable for 1 turn. *Mastery (25):* +1 Momentum when a Guarded unit is hit (once per turn). |
| `c-comradeship` | Minor, on the way | `c-vow-of-protection` | Comradeship | kept | Guarding an ally gives 1 Momentum and 1 Mana, once per turn. |
| `c-devoted-guard` | Minor, twig | `c-comradeship` | Devoted Guard | kept | A single hit on an adjacent ally hits you instead for 35% less, once per turn. |
| `c-shared-strike` | **Notable**, twig end | `c-devoted-guard` | Shared Strike | kept | A Guarded ally's attack is joined by your 50% Blunt hit if within 3, once per turn. |
| `c-bond-wall` | Minor, on the way | `c-comradeship` | Bond Wall | kept | Next to a Guarded ally, you both gain Block 6 when your action ends. |
| `c-guiding-light` | **Major** | `c-bond-wall` | Guiding Light | kept | Your hits on enemies made Vulnerable by Blessing and Brand ignore Defense; while Guarded, your first two Steps each turn are Swift and can pass through enemies. *Mastery (30 kills while Guarded):* a kill resets Blessing and Brand's cooldown (once per turn). |
| `c-holy-wind` | Minor, on the way | `c-guiding-light` | Holy Wind | kept | Your first Step after Blessing and Brand is Swift. |
| `c-shining-charge` | Minor, twig | `c-holy-wind` | Shining Charge | kept | +12% to your next attack per tile moved while Guarded. |
| `c-radiant-shield` | **Notable**, twig end | `c-shining-charge` | Radiant Shield | kept | Moving 2+ tiles while Guarded gives 1 shield, twice per fight. |
| `c-light-of-judgement` | Minor, on the way | `c-holy-wind` | Light of Judgement | kept | Hits on Vulnerable enemies remove one shield first. |
| `c-radiant-beam` | **Major, skill** | `c-light-of-judgement` | Radiant Beam | new | 1 Mana, cooldown 2. 90% Internal to enemies in a straight line of 4; allies in it are healed for 8% of Max HP. |
| `c-bright-path` | Minor, on the way | `c-radiant-beam` | Bright Path | new | Radiant Beam makes the first enemy it hits Vulnerable. |
| `c-high-priests-mandate` | **★ Capstone** | `c-bright-path` | High Priest's Mandate | kept | While Guarded, your skills reach 2 further, your hits on Vulnerable enemies get +25% Crit Damage, and your first attack or heal each turn also reaches every unit next to its target at 60%. *Mastery (25):* 85%, and +1 Mana when it spreads (once per turn). |

### Axis 3: Smite

| Id | Kind | After | Name | | Effect |
|---|---|---|---|---|---|
| `c-alms-of-grace` | Minor, on the way | `c-sacred-weight` | Alms of Grace | kept | Per 50 gold held, healing +3% (max +24%) and Max HP +2 (max +20). |
| `c-firm-faith` | **Notable**, twig end | `c-alms-of-grace` | Firm Faith | kept | If you spent Mana or healed this turn, Block 5 when your action ends, and your debuffs last 1 turn less. |
| `c-smite` | **Major, skill** | `c-alms-of-grace` | Smite | kept | PP 2, 1 Mana. 140% Blunt to an adjacent enemy; +40% if you healed or gained a buff (Guard, Grace...) this turn. *Mastery (25 kills):* 160% and knockback 1. |
| `c-holy-strike` | Minor, on the way | `c-smite` | Holy Strike | kept | +25% Smite. |
| `c-divine-punishment` | Minor, twig | `c-holy-strike` | Divine Punishment | kept | A Smite crit adds 80% Internal ignoring defence. |
| `c-faithful-flurry` | **Notable**, twig end | `c-divine-punishment` | Faithful Flurry | kept | A Smite kill gives 1 PP and 1 Mana back, once per turn. |
| `c-consecrated-mace` | **Major** | `c-holy-strike` | Consecrated Mace | kept | +5% Blunt damage per 15 HP healed this fight (max +60%). *Mastery (40):* with 200+ healed this fight, melee hits add 35% Internal ignoring defence. |
| `c-holy-armour` | Minor, on the way | `c-consecrated-mace` | Holy Armour | kept | Max HP +25, Defense +1. |
| `c-holy-shockwave` | Minor, twig | `c-holy-armour` | Holy Shockwave | kept | A pushed enemy that collides deals 50% Internal to adjacent enemies. |
| `c-healing-tremor` | **Notable**, twig end | `c-holy-shockwave` | Healing Tremor | kept | Pushing an enemy with Blunt heals 3% of Max HP, once per enemy per turn. |
| `c-weight-of-life` | Minor, on the way | `c-holy-armour` | Weight of Life | kept | +35% Blunt Crit Damage at 80% HP or more. |
| `c-merciful-beating` | **Major** | `c-weight-of-life` | Merciful Beating | kept | Smite heals you for 15% of its damage and lowers the target's Defense by 3 for the fight. *Mastery (30):* a Smite crit heals 25% and gives 1 Momentum (once per enemy per turn). |
| `c-harsh-lesson` | Minor, on the way | `c-merciful-beating` | Harsh Lesson | kept | Defense -4 instead of -3. |
| `c-saving-hand` | Minor, twig | `c-harsh-lesson` | Saving Hand | kept | Overheal from Merciful Beating becomes Grace. |
| `c-penitent-blow` | **Notable**, twig end | `c-saving-hand` | Penitent Blow | kept | Smite on an enemy at 0 Defense makes it Vulnerable just before it hits. |
| `c-disabling-blow` | Minor, on the way | `c-harsh-lesson` | Disabling Blow | kept | Smitten enemies deal -25% next attack. |
| `c-holy-leap` | **Major, skill** | `c-disabling-blow` | Holy Leap | new | 1 Mana, cooldown 3. Jump to a free tile within 3: 60% Blunt to everyone next to it, pushed 1. |
| `c-heavy-fall` | Minor, on the way | `c-holy-leap` | Heavy Fall | new | Holy Leap heals you for 5% of Max HP. |
| `c-saints-hammer` | **★ Capstone** | `c-heavy-fall` | Saint's Hammer | kept | At 80% HP or more, melee Blunt attacks hit the 3 tiles in front, push 1, and Daze on collision (so Vulnerable). *Mastery (30):* 65%. |
| `c-breaking-smite` | Minor, on the way | `c-smite` | Breaking Smite | kept | Smite breaks Block at 2× and ignores 3 Defense. |
| `c-shield-bash` | **Major, skill** | `c-breaking-smite` | Shield Bash | changed | Cooldown 1. 100% Blunt to an enemy next to you, plus all your Block, which isn't spent. While you own this node, Block left after the enemy turn stays for your next turn. |
| `c-heavy-shield` | Minor, on the way | `c-shield-bash` | Heavy Shield | kept | Block gained +20%. |
| `c-shield-shove` | Minor, twig | `c-heavy-shield` | Shield Shove | kept | Shield Bash pushes 1 and Chills next turn. |
| `c-shield-counter` | **Notable**, twig end | `c-shield-shove` | Shield Counter | kept | Block stopping a whole melee hit strikes back for half your Block as Blunt, once per enemy per turn. |
| `c-bastion` | **Major** | `c-heavy-shield` | Bastion | kept | Carried-over Block grows 25% at your turn start (up to 30% of Max HP). *Mastery (25):* +40% Smite Crit Damage while you hold 20+ Block. |
| `c-solid-blow` | Minor, on the way | `c-bastion` | Solid Blow | kept | +25% melee while you hold 20+ Block. |
| `c-hold-formation` | Minor, twig | `c-solid-blow` | Hold Formation | kept | Immune to knockback and Dazed while you hold 20+ Block. |
| `c-fortify` | **Notable**, twig end | `c-hold-formation` | Fortify | kept | +6 Block when your action ends if you didn't Step this turn. |
| `c-guard-focus` | Minor, on the way | `c-solid-blow` | Guard Focus | kept | Block 4 per Mana left when your action ends. |
| `c-shield-wall` | **Major, skill** | `c-guard-focus` | Shield Wall | new | Swift, cooldown 3. Gain 12 Block. |
| `c-thick-plate` | Minor, on the way | `c-shield-wall` | Thick Plate | new | Shield Wall gives 4 more Block. |
| `c-heavy-plate` | Oath | `c-thick-plate` | Heavy Plate | kept | Step cooldown +1; no Dash-type skills. *Mastery (25 Smites at 15+ Block):* the Step penalty goes. |
| `c-unbreakable-judge` | **★ Capstone** | `c-heavy-plate` | Unbreakable Judge | kept | Block can reach 40% of Max HP. At 15+ Block, Smite is Swift and costs no Mana or PP, once per enemy per turn, so you can hammer every adjacent enemy in one turn. *Mastery (25):* each Smite gives Block 4. |
| `c-keep-the-wall` | Minor, on the way | `c-shield-bash` | Keep the Wall | kept | Carried Block cap +15. |
| `c-desperate-strength` | **Major** | `c-keep-the-wall` | Desperate Strength | kept | +12% physical damage per 10% HP lost; at half HP or less, Momentum gains are doubled. *Mastery (30):* at half HP or less, melee hits ignore half of Defense. |
| `c-berserker-rage` | Minor, on the way | `c-desperate-strength` | Berserker Rage | kept | +10% Crit Damage per 10% HP lost. |
| `c-last-stand` | Minor, twig | `c-berserker-rage` | Last Stand | kept | At half HP or less, Block equal to 15% of HP lost when your action ends. |
| `c-deaths-door` | **Notable**, twig end | `c-last-stand` | Death's Door | kept | At 30% HP or less, melee hits make their target Vulnerable just before they land, once per enemy per turn. |
| `c-blood-joy` | Minor, on the way | `c-berserker-rage` | Blood Joy | kept | A kill at half HP or less gives 2 Momentum, once per turn. |
| `c-reckless-vow` | **Major, skill** | `c-blood-joy` | Reckless Vow | new | Swift, cooldown 3. Lose 10% of your current HP: your next attack this turn deals 60% more. |
| `c-no-regrets` | Minor, on the way | `c-reckless-vow` | No Regrets | new | If that attack kills, get the HP back. |
| `c-blood-oath` | Oath | `c-no-regrets` | Blood Oath | kept | You can't heal above 50% of Max HP in a fight. *Mastery (10 elite or boss kills at half HP or less):* 65%. |
| `c-mad-martyr` | **★ Capstone** | `c-blood-oath` | Mad Martyr | kept | Melee attacks cost 10% of current HP and add 400% of it as Internal ignoring defence; a kill heals 25% of HP lost and keeps the next attack's Vulnerable-before-hit. *Mastery (10):* the cost is 7% (damage still counts 10%). |
