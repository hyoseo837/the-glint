# Overnight log

## Done
- Tree screen: notable look, mastery ring, curved links, gold for mastery only.
- Warrior Entry and axis 3 (Billiards, Siege Juggernaut, Bull Charge): committed, pushed; `?dev` buttons; layout regrown unevenly.

## Warrior is finished
All three axes (9 builds), each with a `?dev` button. Screenshot: screens/warrior.png.
Bot runs: Gatekeeper and Echoing Body win nearly every run (watch for too strong); Bull Charge, Guillotine and Reversal rarely win.

## Rogue: Entry, Chain and axis 3 (Blood Storm, Burst Vein, Shadow Needle)
Built with `?dev` buttons. Bots: Shadow Needle wins every run; Blood Storm and Burst Vein die early in bot runs (they win single fights). Screenshot: screens/rogue.png.

## Rogue axis 1, Shadows (Endless Shadow, Phantom Counter, Master Thief)
Rebuilt, with `?dev` buttons. Bots: Phantom Counter wins every run; Master Thief half; Endless Shadow dies early. Screenshot: screens/rogue.png.
Checked in a browser: every build so far starts a fight and takes taps with no errors.

## Rogue axis 2, Smoke (Fog of Betrayal, Choking Cloud, Unseen, Gilded Trickster)
Built with `?dev` buttons; the Rogue is finished (10 builds). New: smoke, Poison, Whisper, Hidden, coins (src/logic/smoke.ts). Screenshot: screens/rogue.png.
Bots lose with all four (Choking Cloud wins one in four): they play smoke badly, so try them by hand.

## Archer Entry and axis 1, Hundred-Step Shot (Hundred-Step Strike, Trick Shot Master, Gale Volley)
Built with `?dev` buttons (src/logic/shot.ts, src/content/archer.ts). Screenshot: screens/archer.png. Bots: Strike half, Volley one in four, Trick Shot none. No browser errors.

## Archer axis 2, Short Arrow and Strong Bow (Armour-Breaker Bow, Bloody Quiver, Pin Cushion)
Built with `?dev` buttons (src/logic/barb.ts). Bots: Bow wins every run (watch for too strong), Quiver three in four, Cushion half. No browser errors.
Fixed on the way: Vanish could be pressed forever while standing in smoke.

## Tree layout: six slices
Positions are computed (scripts/layout-tree.ts writes src/content/treeSpots.ts; run it after adding or re-wiring nodes). Every direction keeps its own 60°, reaches about as far, and a test checks slices, overlaps and crossings.
- My take: Rogue zigzags, the Warrior swings gently, the Archer runs straight.

## Archer axis 3, Hunting Ground (Shadow Ambush, Kill Zone, Elusive Hunter). The Archer is finished.
Built with `?dev` buttons (src/logic/hunt.ts). Bots: Shadow Ambush wins every run, Elusive Hunter three in four, Kill Zone none (bots lay snares badly; try by hand). Random fights: no crash, previews match.
Fixed on the way: "ranged skills reach 1 further" only reached the basic shot, never the Archer's skills; Rope Arrow's mastery did nothing.
- Snare Leap can land in any direction, not only backward. A Driving Snare is two taps: where to land, then which tile beside you it throws toward.
- Overwatch counts range by distance, not straight lines. It shoots an enemy before it acts, or after it walks into range.
- Bait turns enemies within 3 around at once, including the step they were about to take.

## Mage axis 1, Talismans (Samadhi Fire, Wildfire, Endless Snowfield)
Built with `?dev` buttons (src/logic/talisman.ts). Random fights over all 31 dev builds (scripts/stress.ts): no crash, previews match. Bots: Wildfire wins half; Samadhi Fire and Snowfield none (bots set up and detonate badly; try by hand).
- A blast hurts enemies only, not you, your decoy or kegs.
- Burn is 6 a turn. Freeze lasts like a Daze: this enemy turn and through your next one.
- Ice Shatter is the Mage's "Shatter" (the Warrior has one by that name).
- Masteries the design didn't give for the new skills (Drawing Wind, Spreading Flame, Fireball, Frost Nova, Chain Blast's) are stand-ins of mine.
- A fire blast or Fireball on smoke ignites it, as Ignite does.

## Mage axis 2, Mirrors and Spell Blade (Kaleidoscope, Demon-Slaying Sword, Space Weaver)
Built with `?dev` buttons (src/logic/mirror.ts). Random fights: no crash, previews match. Bots: the first two win every run (watch for too strong), Space Weaver half. No browser errors.
- A ranged attack is any enemy attack that isn't melee. A reflection deals what the attack would have done to its caster.
- Demon-Slaying Sword drinks its Mana once per swing; it goes past armour when the target has any (the only "worse nature" today).
- Erode lowers Defense for your own hits that turn.
- Masteries the design didn't give (Light Ray, Yin-Yang, Flying Slash, Phase Swap, Banish) are stand-ins of mine.

## Mage axis 3, Time and the Forbidden (Clockwork Sage, Blood Frenzy, Mana Backlash). The Mage is finished.
Built with `?dev` buttons (src/logic/time.ts). Random fights: no crash, previews match. Bots: Blood Frenzy and Mana Backlash win every run, Clockwork Sage one in four.
Fixed on the way: with Lifesteal, the preview left out what the Decoy's hit heals.
- Borrowed Mana and HP payment happen on their own when Mana is short (borrowing first); no extra tap.
- Echo recasts the last spell at any target it could have now. Only its damage is weakened; setting a talisman or raising the mirror echoes whole.
- Price of Blood's mastery can't give Max HP back, so it gives 8 Block for a Blood Spear kill instead.
- Fine Gears takes a turn off spells of 3 or more.
- Masteries the design didn't give are stand-ins of mine.

## Cleric axis 1, Healing Turned Around (Life Overload, Soul Link, Sanctuary)
Built with `?dev` buttons (src/logic/cleric.ts, src/content/cleric.ts). Random fights: no crash, previews match. Bots: the first two win every run, Sanctuary 3 in 4. No browser errors.
- The Cleric's first link crossed the trunk's side branch (Kick, Catch Your Breath), so that branch now sits just under the trunk.
- Only skill heals make Grace and count for the Chalice; Lifesteal doesn't.
- Grace and put-off damage sit on top of the hit: Block takes them, Defense doesn't.
- Put-off damage lands half on each of the next two turns.
- Healing Wave is reduced by Defense (the design doesn't say it ignores it).
- Grace and delayed damage show as small numbers beside Mana; holy ground is pale gold.
- Masteries of mine: Holy Burst, Offering, Consecrate.

## Cleric axis 2, Karma and Penance (Vessel of Calamity, Karma Release, High Priest's Mandate)
Built with `?dev` buttons (src/logic/karma.ts). Random fights: no crash, previews match. Bots: High Priest wins every run; Vessel 1 in 4 and Karma Release none (they burn themselves with Penance Brand; a player should look).
Fixed on the way, an old bug: hitting an already dead unit could delete another unit from the fight.
- **Parked (needs co-op allies):** Comradeship, Devoted Guard, Shared Strike, Bond Wall are on the tree and do nothing alone. Vow of Protection works for your own Guard.
- Guiding Light's "pass through enemies" isn't built (a Step is one tile).
- Silent Practice, Iron Spirit and Vessel's halving cover Chill and Vulnerable; Vessel also halves your Burn.
- Copied debuffs (Cursed Touch) last 2 turns.

## Cleric axis 3, Smite (Saint's Hammer, Unbreakable Judge, Mad Martyr). The Cleric is finished.
Built with `?dev` buttons (src/logic/smite.ts). Random fights: no crash, previews match. Bots: all three win every run (watch for too strong).
- Block only carries over once you own Shield Bash, up to 20 (35 with Keep the Wall, 40% of Max HP with Judge).
- Unbreakable Judge: the free Smite is offered only toward enemies beside you that haven't had one this turn; after that Smite costs as normal.
- Mad Martyr's cost is paid once per attack, however many it hits.
- "Gained a buff" for Smite means healed, holding Grace or Guarded.
- Masteries of mine: Shield Bash, Holy Leap, Shield Wall, Reckless Vow, Consecrated Mace.

## Engineer axis 1, Field Forging (Module Juggler, Rivet Storm, Furnace Smith, Electromagnet)
Built with `?dev` buttons (src/logic/forge.ts, src/content/engineer.ts). Random fights: no crash, previews match. Bots lose nearly every run: these builds lean on the free attack and on setting up, which bots can't do; a player should judge.
- Fitting a module is one button per module (Saw, Vibration, Heat, and the Nail gun from Nail Driver), sharing Field Tempering's slot. Magnetic Core is likewise two buttons, pull and push.
- Heat fades after a turn in which you made none (the design says it vanishes; otherwise Overheat could never be reached without Heat Keep).
- Nail Wall: a pinned enemy can't be pushed (it already blocks like a rock).
- Ready Rack always fits the Saw.
- **Parked:** Scrap Magnet (no Scrap lies on the board yet); Electromagnet doesn't pull Scrap either; nails don't carry on past a pinned target (Rivet Storm); Saw-Vibration Resonance is already true of every push into a wall.
- Masteries of mine: Overdrive, Rip Out, Stoke, Magnetic Core, Repulse.

## Engineer axis 2, Turrets and Beacons (Chain Grid, Resonant Gatling, Mobile Fortress, Demolition Expert)
Built with `?dev` buttons (src/logic/beacons.ts). Turrets are squares, beacons light-blue points; dots above show the level. Random fights: no crash, previews match. Bots can't use these (0 to 1 win in 4): they don't place beacons and hit them.
- Deploy is two buttons, turret and beacon, in one slot; up to 3 uses a turn, paid in Scrap.
- A beacon is set off by any of your line attacks that reaches it, including the free one.
- A module's trait on turret shots: Saw 1 Bleed, Vibration push 1, Heat Burn 1 turn.
- Impact Sensor reads "pulses when an enemy hits it, and once per hit of yours".
- Focus Fire shoots at once rather than changing where the next volley goes.
- **Parked:** the penalties of Mana Rewiring and Light Beacons aren't counted toward "fights won" style masteries (stand-ins).
- Masteries of mine: Remote Pulse, Focus Fire, Relocate, Scrap Shot, Mana Rewiring.

## Engineer axis 3, Barricades and Mines (Crushing Walls, Detonation Network, Sticky Bomb). The Engineer is finished: all six directions are built.
Built with `?dev` buttons (src/logic/walls.ts). Barricades are grey slabs, mines orange dots (a yellow pip shows a shaped one's way), charges a red ring. Random fights: no crash, previews match. Bots lose every run with these: they don't set anything up.
- A shot stops on your own barricade, and so hits it (breaking it, or sliding it with Crushing Walls).
- A charge goes off after the enemies of the same turn have acted.
- Mine and barricade are separate skills in their own slots, as the newer tree file says.
- Quick Stick: Satchel is already Swift in the newer text, so it readies a turn sooner instead.
- **Parked:** Guide Lines (chain preview), Lure (changes how enemies think). Taunt Post is already how enemies behave.
- Masteries of mine: Slide, Crate, Launcher.

## Step A, audit (done)
Checked every node against its design file: names, kinds, links, card text and mastery rewards. Links that differ are the irregular-shape moves (Warrior only).
- Fixed: 8 mastery rewards that differed from the design (Armour Piercer, Hundred-Step Strike, Price of Blood, Consecrated Mace, Impact Sensor, Mana Rewiring); Terrain Breaker also breaks a shield; Vow of Protection covers a Decoy or construct beside you; Impact Sensor answers a unit thrown into a beacon; Tracer only marks the Focus Fire target; Divine Punishment's and Domino's card numbers.
- Still different, on purpose: co-op-only Cleric nodes do nothing alone; Guide Lines, Lure and Scrap Magnet are parked; Ready Rack fits the Saw (no choice); Quick Stick shortens the cooldown; Radiant Beam and High Priest don't heal allies (there are none yet).
- Mastery conditions are simpler than the design's (e.g. "kills" for "double kills"): stand-ins.
- Heavy Plate's "no Dash-type skills" is not enforced; only the Step penalty.

## Step B, mixing (done)
All 1,352 pairs of builds from two directions, 16 random fights each: no crash, no endless turn, no preview that lies. Checked the shared states in rogue-tree.md; one did nothing (knives couldn't go into your own constructs) and works now.
Five pairs to try, each a `?dev` button ("Pair: ..."):
1. **Smoke and snares** (Fog of Betrayal + Kill Zone): hold them in the smoke and turn them on each other.
2. **Fire in the fog** (Choking Cloud + Samadhi Fire): the second talisman blast sets the smoke off.
3. **Rupture and Burn** (Blood Storm + Wildfire): Rupture cashes the fire along with the Bleed.
4. **Coins and rams** (Gilded Trickster + Billiards): one Shoulder Ram takes several coins.
5. **Knives in the walls** (Shadow Needle + Crushing Walls): park a knife in a barricade, slide it, Blink there.
- Phantom Counter can't Guard its Decoy with Blessing and Brand (Guard is on you); Vow of Protection covers a Decoy beside you.

## Step C, tidy (done)
- The retired prototype powers moved out of the game into tests/logic/retired.ts (no save that still loads carries them).
- Removed dead helpers, unused imports and four unused perk names. Tree and build data are identical to before.
- Smoothness in a headless browser: tree screen opens in under half a second and pans at 60 frames a second; in the biggest mixed fights a preview takes under 9 ms. Worth a feel check on your machine.
- Kept: the `?dev` thousand-node tree, and save migrations for old characters.

## Step D, bot table (done): docs/plans/bot-table.md
- Found by the runs: the hero could reach 0 HP from their own blast or burn and the fight went on, with endless free taps (Detonation Network with Unstable Payload). Fixed: at 0 HP the fight is lost.
- Worth a look: builds the bot wins nothing with are mostly set-up builds (most Engineer ones, Fog of Betrayal, Gilded Trickster, Blood Storm, Endless Shadow, Karma Release, Endless Snowfield). The bot can't tell us whether they are weak or just need a person.

## Step E, the glint look (built, branch prove/glint-look only)
- Menu: "New look: the glint", off by default. Fights only.
- Hero: gold blade plus the tree's shapes, stages 1-4, main and second direction. Warrior and Rogue only; the other four show the bare blade. ?dev: the "Look" button bottom right steps tree / 0-4.
- Enemies: one grey shape per kind with a point or notch at the front. Red stays for danger.
- Hits: wind-up, strike, hold on contact, break (kills are cut along the hit), settle. A turn keeps the same time budget.
- Not done: the stage-up moment on the tree screen; per-direction motion signatures; weight by result (crit shake, multi-hit rhythm); enemy attacks and pushes move as before; kegs, rocks and constructs look as before.
- Screenshots: docs/plans/screens/look-*.png.

## After the playtest
- Follow Through: 20% Blunt (was 60%), only on a pushed enemy 2+ tiles away, pushes it 1 tile and takes its tile.

## Next
All five steps are done. Waiting for the director to play.

## Calls made
- All Warrior points come back to old characters (every price changed).
- Shrapnel "Vulnerable a turn longer": after a collision a crit doesn't use Vulnerable up.
- Hard Stop "60% + 20% per tile": read in the design's percentages (12, +4 a tile).
- Bull Charge loses bot runs (single-target); balance, left alone.
- Heavy Landing and Exploit numbers are stand-ins; Exploit uses the thrown enemy's "tripped" mark.
- Inner Trip's second enemy is the nearest one within 3, and with it you can choose an enemy 3 away.
- Gatekeeper no longer needs Grip Stance brought.
- All Rogue points come back to old characters too.
- Chain counts different skills used before the attack that ends the turn; Step, Punch, Flurry and Lift Slam don't count as skills.
- Rupture cashes Poison (as if it wore off) and Impaled (an arrow as a stack of Bleed) at half. Burn once fire exists.
- Burst Vein dev build also takes the Throwing Knife branch, for a third skill.
- Sprint is the attack that ends the turn, after 3 tiles; Swift attacks don't use it.
- Shadow Swap's "between the two" also counts enemies on the straight line between you and the Decoy.
- A thrown bow hits everyone in the straight line to the target; a thrown magic weapon the target and those around it.
- Quick Step left the Rogue's tree (the design doesn't have it); the Warrior's Swift Step is unchanged.
- Poison: damage equal to its stacks; outside smoke it loses 1 stack each turn.
- Smoke stops a ranged attack already aimed when the smoke lands, and none is started from inside it.
- Called Shot: the coin flies to the weakest enemy in reach instead of asking for a third tap.
- Ignite from a fire blast is left for when fire exists (Mage, Engineer).
- Coins need gold: practice fights give 100; in a run, coins spent in a won fight come off the run's gold.
- Room for Smoke: the Blood axis turned outward, past the Rogue's slice toward the Archer's; it will need another look when the Archer is drawn.
- Heavy Draw's and headshot's bonuses multiply the arrow; "+25% headshots" style bonuses add together.
- A bounced arrow may leave the wall in any direction but straight on or straight back, and the game picks the shortest way. Bank Shot reaches 5, plus Keen Sight's 1.
- "1 PP back" (Chain Exposure, Retrieve Round, Gale Volley) lets that skill be used again this turn.
- Ranged means any arrow or thrown skill except thrown Loot and Throwing Knife for the headshot count.
- Masteries the design didn't give for new majors are stand-ins of mine (Bow, Heavy Draw, Bank Shot, Split Arrow, Piercing Arrow, Snap Reload, Arrow Rain).
- A "pin" is an arrow's push into a rock or the edge, which Dazes as any push of yours does.
- Quick Exit and Recall Leap make the next Step Swift in any direction, not only backward.
- Masteries the design didn't give are stand-ins of mine (Pinning Shot, Rope Arrow, Lead Shaft, Reckless Archer, Armour-Breaker Bow).
