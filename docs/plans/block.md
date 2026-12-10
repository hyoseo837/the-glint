# Block: the approved-pending plan (planner, 2026-12-10)

Delete this file once Block is built. Design: `design/combat.md` → Block, D-157.

**For the player:** a silver plate icon with a number on the HP bar's left end. Block soaks damage before HP (after a shield); enemy Block lasts through the hero's next tap, the hero's until the end of the turn. It soaks everything that costs HP (crits, collisions, explosions, marks, Sentry strikes); interrupts, daze and Momentum still happen. Intent patterns: Brute every 4th turn within 3 tiles: Block 20; Duelist's combo gets a 4th step, parry for 15 Block; Shieldbearer every 3rd turn: 15 Block to each adjacent ally; Chief every 4th turn: rally, 10 Block to itself and allies within 2. Others attack only. A shield-stopped hit's tile label becomes SHIELD.

**Waiting for the user's answers:** (1) the hero's Block: Brace becomes "gain 20 Block" (recommended) or a separate Guard skill; (2) depth 9 becomes "every enemy starts each of your turns with N Block", N = 5 recommended (3 / 8); (3) "enemies gain more Block whenever they gain it" stays a spare (recommended); (4) icon: silver plate (recommended) or dark steel blue.

## Implementer notes
- Start after the depth rework is committed.
- Pipeline: skill% -> rage -> crit -> Defense -> round (min 1) -> [Brace half if kept] -> shield (whole hit, Block untouched) -> Block absorbs -> HP. One shared absorb(unit, dmg) next to breakShield in battle.ts; call from hit() (battle.ts) and strike() (triggers.ts; blasts, slams, marks, strikeBack). Record `absorbed?` on HitResult and Struck; `damage` stays HP only (Lifesteal, preview().dealt stay right). hit/hurt triggers and interrupts still run on a fully absorbed hit.
- State: Unit.block?: number (missing = 0). New Effect { type: 'block'; powerPercent; pattern } ([0,0] = self, else allies on tiles); hitTiles locks tiles at start, they move with a push; gains add up within a turn; amounts % of Power.
- Expiry: clear enemy team's Block when teamSteps(battle,'enemy') starts (whole team at once); clear player team's Block in endTick before 'turn' triggers.
- Depth 9 rule: TriggerEffect { type: 'block'; amount } in fire(); foes({ text: 'Depth 9: starts each of your turns with 5 Block.', triggers: [{ on: 'turn', do: [{ type: 'block', amount: 5 }] }] }); 'turn' fires in endTick after the enemy clear. hardened passes rule triggers to summoned goblins. Saved runs keep old depth-9 rule.
- AI (ai.ts): generalise the summoner's use-when-ready branch to block skills with a cooldown: self Block when hero within 3 tiles; ally Block when >=1 ally on its tiles. Cooldowns: Brute 3 (20 Block self), Shieldbearer 2 (15 to each adjacent ally, needs an adjacent ally), Chief 3 (rally 10 to self + allies within 2). Duelist: combo [n,4] with parry (15 Block) as step 3, replacing its rest; lunge recovery 0; non-hit combo step used at once (chooseAction/firingTiles only consider hit steps). Unique skill ids (depth-5 UPGRADES patch by id: flail, net, guard, call).
- Preview (turn.ts): Outcome.absorbed per unit from the hero's own hit/strike events; hpLost already includes hero Block.
- View (brawlView.ts): Block icon (silver plate, distinct from 0xc9ccd6 grey) with counted() on HP bar's left end (watch the hero's Momentum diamond); show bar when block>0; drawBadge branch 'block': "Block N" self, "+N" allies; silver tiles on enemy hover; Block number shows what's left while hovering; grey popup for absorbed; enemyStrike poses in brawlMotion.ts (add-content skill lists places).
- Wording: main.ts ~532 'BLOCK' tile label -> 'SHIELD'; top bar "N blocked by a shield" -> "stopped by". cards.ts: Block line, intent lines, Brace text. ENEMY_TEXT in brawl.ts.
- Saves: SAVE_VERSION -> 12, accept 11 and 10, nothing to migrate.
- Bots: copyOf copies block; naive bot filters Brace by id (keep id 'brace'). Sims depths 1 and 10 with trunk, trunk+Dash chain, trunk+Arcane Bolt, short.
- Tests: shield then Block then HP; enemy Block survives hero's tap; hero Block gone at turn end; ally Block from earlier in enemy phase survives; blasts and collisions absorbed; Lifesteal ignores absorbed; interrupts on fully absorbed hits; deterministic patterns incl. parry; preview absorbed; mid-fight save round-trip keeps Block.
- Risks: Shield wall too sturdy; depth 9 hits Dash/Unleash hardest; icon clutter.
- Steps: 1 rule + Brute + Duelist; 2 Shieldbearer + Chief ally Block; 3 hero Block (user's pick); 4 depth 9 Block + bots.
