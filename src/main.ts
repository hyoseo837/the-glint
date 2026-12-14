// The game: the lobby, the tree, the run map, rooms and fights. One tap is one full turn; time only moves when the player acts.

import { Application, Container } from 'pixi.js';
import { ACT_1 } from './content/acts.ts';
import { DEPTHS, depthActs, depthRules } from './content/depths.ts';
import { BUILDS, type Build, FIGHTS, type Fight, HERO_ID, HERO_STATS, AUGMENT_BUILDS, ATTACK_TEXT, MASTERY_BUILDS, PUNCH_BUILD, RETIRED_BUILDS, SLOTS, attackLines, brought, createBrawl, defaultLoadout, isActive, masteredId, masteredSkills, patchSkills, placeCard, titleCase, trackerId } from './content/brawl.ts';
import { GROWTH } from './content/growth.ts';
import { NODES, TREE } from './content/tree.ts';
import { HOME, LAYOUT, type Spot } from './content/treeLayout.ts';
import { stressTree } from './content/treeStress.ts';
import { type ActionDef, endSwift, isReady, isSwift, type Battle, type Obstacle, type Team, type TickEvent, type Unit, battleResult, cooldownLeft, endTick, lineTargets, teamSteps } from './logic/battle.ts';
import { xpToNext } from './logic/growth.ts';
import { type Hex, hexDistance } from './logic/hex.ts';
import { hexKey } from './logic/path.ts';
import { type FoeRule, type Run, actName, nextAct, buyItem, priceOf, startMomentum, buyPotion, currentRoom, enterRoom, finishFight, heroStats, leaveShop, newRun, nextPick, nextRooms, pickAugment, roomFoes, statsIfWorn, takeDrop } from './logic/run.ts';
import { type Character, type Tree, type TreeNode, canPick, canRefund, clearDepth, heroFrom, investment, isPicked, isReachable, lockPicks, makeTree, newCharacter, openDepth, pick, refund, runPay } from './logic/tree.ts';
import { MAX_MOMENTUM } from './logic/triggers.ts';
import { endsTurn, type Choice, type Outcome, WAIT, choiceTile, endTurn, enemiesDecide, legalChoices, preview, startChoices } from './logic/turn.ts';
import { boom, enemyStrike, heroStrike, impact, masteredBurst } from './render/brawlMotion.ts';
import { type BrawlHandles, type Tap, drawBrawl } from './render/brawlView.ts';
import { tileCenter } from './render/board.ts';
import { hoverableElement } from './render/hover.ts';
import { drawMap } from './render/mapView.ts';
import { type NodeLook, createTreeView } from './render/treeView.ts';
import { spawnPopups, spawnText } from './render/popups.ts';
import { BUTTON_CARDS, type Card, cardFor, keywordText, nodeCard, nodeName, nodeText } from './ui/cards.ts';
import { type Keyword, keywordsIn } from './content/keywords.ts';
import { currentLesson, learn } from './ui/coach.ts';
import { type MenuState, compareText, drawChoice, drawMenu, modifierText } from './ui/menu.ts';
import { drawGear, itemCard } from './ui/gear.ts';
import { type StatSource, drawStats } from './ui/stats.ts';
import type { StatId } from './logic/stats.ts';
import { type Beat, type Before, MAX_MS, advance, isBoom, lookBefore, plan } from './ui/playback.ts';

/** How long the player's own action is shown, at least. */
const PLAYER_MS = 140;
const AFTER_MS = 100;
/** Taps this soon after a turn has played were probably meant to skip it. */
const STRAY_MS = 150;
/** After the last blow, before the result. */
const END_MS = 800;
const SHAKE_MS = 200;
/** How long an explosion shows before its damage numbers. */
const BOOM_FIRST_MS = 90;
const SAVE_KEY = 'glint';
const SEEN_KEY = 'glint-brawl-seen';
/** Version 5 runs came from the power picker: they get the old basics (Kick, Dash, Brace, Unleash), which everyone had then. */
const SAVE_VERSION = 14;
/** The characters: each one a tree and its points, apart from the run save. */
const CHARACTERS_KEY = 'glint-characters';
const CHARACTERS_VERSION = 5;
/** Version 1 characters grew on the old trunk (D-096), whose links are gone: every pick is paid back, at its old cost. */
const V1_COST = (id: string) => (['bow', 'pierce', 'reaper'].includes(id) ? 5 : 2);
/** Test tools (20 points to start, a reset, the thousand-node tree) when the address has ?dev. */
const DEV = new URLSearchParams(location.search).has('dev');
/** The learning aid: HP costs on every tile (D-094). */
const NUMBERS_KEY = 'glint-numbers';

interface Session {
  fight: Fight;
  builds: Build[];
  battle: Battle;
  hero: Unit;
  /** Lessons done so far, in the first fight. Null: no lessons. */
  lessons: string[] | null;
}

/** The run in progress, if any. */
let run: Run | null = null;
/** The fight on the board: the run's current room, or practice. */
let session: Session | null = null;
/** Every saved character; the screens show the current one. Characters can't be switched yet (no slots). */
let characters: { v: number; current: string; list: Character[] } = { v: CHARACTERS_VERSION, current: 'c1', list: [newCharacter('c1', DEV ? 20 : 0)] };
const me = () => characters.list.find((c) => c.id === characters.current)!;
/** The tree screen is up. */
let treeOpen = false;
/** The thousand-node test tree, while it's on screen (?dev). Its picks are never saved. */
let stress: { tree: Tree; nodes: TreeNode[]; layout: Map<string, Spot>; character: Character } | null = null;
/** The node whose card is pinned (the first tap of a pick), and the one hovered. */
let selected: string | null = null;
let hovered: string | null = null;
/** The keyword hovered (or tapped) in the pinned card: every node that has it lights up. */
let lit: Keyword | null = null;
/** How the last fight or run ended, for the menu. */
let result: string | null = null;
/** What just happened, shown on the map until the next room. */
let note = '';
/** The learning aid is on: show what every tap would cost you. */
let numbers = false;
let kicking = false;
/** The attack a tap uses, by id, if several reach. */
let chosen = '';
let playing = false;
let shown: TickEvent[] = [];
/** During a chain of explosions: the board without what the next ones will do. */
let staged: Before | null = null;
/** The enemy acting right now, and everyone who already has this turn. */
let acting: string | null = null;
let acted = new Set<string>();
/** Skipping to the end of this turn. */
let hurry = false;
let skip = () => {};
let endedAt = 0;
/** The current tap or key press is for skipping. */
let stray = false;
/** Who hit the hero last turn, and for how much. */
let blamed = new Set<string>();
let blame = '';
let handles: BrawlHandles | null = null;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const app = new Application();
await app.init({ resizeTo: el('board'), background: 0x15151c, antialias: true, autoDensity: true, resolution: window.devicePixelRatio });
el('board').prepend(app.canvas);
app.canvas.addEventListener('contextmenu', (e) => e.preventDefault()); // holding on touch
const arena = new Container();
const mapLayer = new Container();
/** Streaks and popups, on top of the board. */
const fxLayer = new Container();
const popupLayer = new Container();
fxLayer.eventMode = popupLayer.eventMode = 'none';
const treeLayer = new Container();
app.stage.addChild(arena, mapLayer, treeLayer, fxLayer, popupLayer);

// --- Saving: at the start of every turn's playback, so closing the page at any point loses nothing --

const remember = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked or full: play on without saving.
  }
};
const recall = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const forget = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing was saved either.
  }
};

/** Saves the run and the fight on the board (or `battle`: how the turn being shown will end). */
function save(battle = session?.battle): void {
  const fight = session && { name: session.fight.name, builds: session.builds.map((b) => b.id), lessons: session.lessons, battle };
  remember(SAVE_KEY, JSON.stringify({ v: SAVE_VERSION, run, fight }));
}

const saveCharacters = () => remember(CHARACTERS_KEY, JSON.stringify(characters));

/** Builds by id. Runs started before the tree may still carry retired powers: they play on until the run ends. */
const buildsOf = (ids: string[]) => [PUNCH_BUILD, ...BUILDS, ...AUGMENT_BUILDS, ...MASTERY_BUILDS, ...RETIRED_BUILDS].filter((b) => ids.includes(b.id));

/** The builds a character's tree owns, in the order they were bought. */
const owned = (c: Character) => heroFrom(TREE, c, HERO_STATS).builds.flatMap((id) => BUILDS.find((b) => b.id === id) ?? []);
/** A major node's mastery, if it has one (D-125). */
const masteryOf = (id: string) => BUILDS.find((b) => b.id === id)?.mastery;
const isMastered = (c: Character, id: string) => (c.mastery[id] ?? 0) >= (masteryOf(id)?.goal ?? Infinity);
/** What a character brings into a fight: passives, its attack and its loadout (D-124), each mastered one improved (D-125). */
const bringing = (c: Character) => {
  const ids = brought(owned(c), c.attack, c.loadout);
  return [...ids, ...ids.filter((id) => isMastered(c, id)).map(masteredId)];
};

/**
 * Collects a run turn's steps toward mastery (D-125): what `done` counted that `before` hadn't, for nodes not mastered
 * yet. Returns the nodes just mastered, already applied to the run, the saved fight and `done`'s hero.
 * ponytail: the character is saved a moment before the fight; a page closed in between counts that turn twice.
 */
function collectMastery(before: Battle, done: Battle): string[] {
  const c = me();
  const now: string[] = [];
  for (const [id, n] of Object.entries(done.progress ?? {})) {
    const goal = masteryOf(id)?.goal;
    const gained = n - (before.progress?.[id] ?? 0);
    if (!goal || gained <= 0 || isMastered(c, id)) continue;
    c.mastery[id] = Math.min(goal, (c.mastery[id] ?? 0) + gained);
    if (c.mastery[id] < goal) continue;
    now.push(id);
    const b = MASTERY_BUILDS.find((x) => x.id === masteredId(id))!;
    run!.powers.push(b.id);
    session!.builds.push(b);
    const hero = done.units.find((u) => u.id === HERO_ID);
    if (hero) hero.skills = patchSkills(hero.skills, [b]);
  }
  saveCharacters();
  return now;
}

/** The moment a node is mastered: a burst on the hero and on the skill's button, and its name. It never holds up the turn. */
function celebrate(id: string): void {
  const { hero } = session!;
  const b = MASTERY_BUILDS.find((x) => x.id === masteredId(id))!;
  hero.skills = patchSkills(hero.skills, [b]);
  masteredBurst(fxLayer, app.ticker, hero.pos);
  spawnText(popupLayer, app.ticker, `${BUILDS.find((x) => x.id === id)!.name} mastered!`, hero.pos, 'triumph');
  for (const skill of Object.keys(b.skills ?? {})) {
    const button = document.getElementById(skill);
    button?.classList.add('celebrate');
    window.setTimeout(() => button?.classList.remove('celebrate'), 1600);
  }
}

function load(): void {
  numbers = recall(NUMBERS_KEY) === '1';
  try {
    const saved = JSON.parse(recall(CHARACTERS_KEY) ?? 'null');
    if (saved?.v === 1)
      for (const c of saved.list as Character[]) {
        c.points += c.picked.reduce((sum, id) => sum + V1_COST(id), 0);
        c.picked = [];
        c.fresh = [];
      }
    // Before loadouts (D-124): the first weapon as the attack, then skills in the order bought, up to the slots.
    if (saved?.v === 1 || saved?.v === 2) for (const c of saved.list as Character[]) Object.assign(c, defaultLoadout(owned(c)));
    // Before mastery (D-125): no progress yet.
    if (saved?.v >= 1 && saved.v <= 3) for (const c of saved.list as Character[]) c.mastery = {};
    // Before depths (D-144): nothing cleared, depth 1.
    if (saved?.v >= 1 && saved.v <= 4) for (const c of saved.list as Character[]) Object.assign(c, { cleared: 0, depth: 1 });
    if (saved?.v >= 1 && saved.v <= CHARACTERS_VERSION) characters = { ...saved, v: CHARACTERS_VERSION };
  } catch {
    // unreadable: a fresh character
  }
  try {
    const data = JSON.parse(recall(SAVE_KEY) ?? 'null');
    if (data?.v === 5 && data.run) data.run.powers = ['kick', 'dash', 'brace', 'unleash', ...data.run.powers];
    // Runs from before augments (D-117) carry on, offered them from the next elite.
    if ((data?.v === 5 || data?.v === 6) && data.run) Object.assign(data.run, { augments: [], pendingAugments: 0, augmentOffer: [], invested: {} });
    // Runs from before augments came from level-ups (D-128): unpicked level-ups become augments; bonuses already picked stay.
    if (data?.v >= 5 && data.v <= 7 && data.run) {
      const r = data.run;
      Object.assign(r, { growth: GROWTH, act: { ...r.act, rewards: ACT_1.rewards }, pendingAugments: r.pendingAugments + (r.pendingLevels ?? 0) });
      delete r.pendingLevels;
      delete r.offer;
      delete r.act.augmentAfter;
      if (r.state === 'levelUp') nextPick(r);
    }
    // Runs from before equipment (D-128): nothing worn, today's items.
    if (data?.v >= 5 && data.v <= 8 && data.run) Object.assign(data.run, { equipment: {}, drop: null });
    // Runs from before augments became the engine and the run (D-138): today's augments and XP curve; augments already picked stay.
    if (data?.v >= 5 && data.v <= 9 && data.run) Object.assign(data.run, { growth: GROWTH, spare: data.run.spare ?? [] });
    else if (!(data?.v >= 10 && data.v <= SAVE_VERSION)) return;
    // Runs from before depths (D-144): depth 1, today's game (a saved act without `shopItems` sells 2).
    if (data.v < 11 && data.run) data.run.depth = 1;
    // Fights from before Block (D-157): the hero's Brace gains Block now, instead of halving damage.
    if (data.v < 12) for (const u of data.fight?.battle?.units ?? []) for (const a of u.skills) if (a.effect?.type === 'brace') a.effect = { type: 'block', powerPercent: 200, pattern: [{ q: 0, r: 0 }] };
    // Runs from before three acts (D-153): in act 1, with acts 2-3 ahead and a boss that pays like an elite.
    if (data.v < 13 && data.run) {
      const r = data.run as Run;
      Object.assign(r, { actNo: 1, roomsBefore: 0, ahead: depthActs(r.depth).slice(1), act: { ...r.act, rewards: { ...r.act.rewards, boss: r.act.rewards.elite } } });
    }
    // Fights from before Swift and crits: the saved Dash turns Swift, and crits earn Momentum.
    if (data.v < 14) for (const u of data.fight?.battle?.units ?? []) {
      for (const a of u.skills) if (a.id === 'dash') a.tags = [...(a.tags ?? []), 'swift'];
      if (u.id === HERO_ID) u.triggers.push({ on: 'crit', do: [{ type: 'momentum', amount: 1 }] });
    }
    run = data.run;
    const fight = FIGHTS.find((f) => f.name === data.fight?.name);
    if (!fight) return;
    const battle = data.fight.battle as Battle;
    session = { fight, builds: buildsOf(data.fight.builds), battle, hero: battle.units.find((u) => u.id === HERO_ID)!, lessons: data.fight.lessons };
    // The page was closed while the last blow played: what happened, happened.
    if (battleResult(battle)) endFight();
  } catch {
    forget(SAVE_KEY); // unreadable: start over
  }
}

function startFight(fight: Fight, builds: Build[], hero?: { hp: number; stats: Unit['stats']; momentum?: number }, foes: FoeRule[] = []): void {
  remember(SEEN_KEY, '1');
  const battle = createBrawl(fight, builds, hero, foes);
  enemiesDecide(battle);
  session = { fight, builds, battle, hero: battle.units.find((u) => u.id === HERO_ID)!, lessons: fight.first ? [] : null };
  kicking = false;
  blamed = new Set();
  blame = '';
  for (const layer of [popupLayer, fxLayer]) layer.removeChildren().forEach((c) => c.destroy());
  showAttacks();
  save();
}

/** A fight outside a run, with the character's tree. The first fight lends Kick, to teach it before it's bought. */
function practice(fight: Fight): void {
  if (playing) return;
  const { stats } = heroFrom(TREE, me(), HERO_STATS);
  const builds = bringing(me());
  startFight(fight, buildsOf(fight.first ? [...builds, 'kick'] : builds), { hp: stats.maxHp, stats });
  closeMenu();
}

/** The fight in the run's current room, with the run's HP and stats. */
function startRoomFight(): void {
  const r = run!;
  // Each brought major node not mastered yet carries its condition, counting toward mastery (D-125).
  const tracked = r.powers.filter((id) => masteryOf(id) && !isMastered(me(), id)).map(trackerId);
  startFight(FIGHTS.find((f) => f.name === currentRoom(r)!.encounter)!, buildsOf([...r.powers, ...tracked]), { hp: r.hp, stats: heroStats(r), momentum: startMomentum(r) }, roomFoes(r));
}

/** A run is over: it pays meta points by its depth (D-098, D-103, D-144), and a win opens the next depth. */
function payOut(r: Run, abandoned = false): string {
  const first = clearDepth(me(), r, DEPTHS.length);
  const pay = runPay(r, DEPTHS[r.depth - 1]!.points, first, abandoned);
  const total = pay.rooms + pay.win + pay.first;
  me().points += total;
  // ponytail: the characters are saved before the run is cleared, so closing the page in between could pay twice; one key for both if it matters.
  saveCharacters();
  const parts = pay.win ? `: +${pay.rooms} for rooms, +${pay.win} for the win${pay.first ? `, +${pay.first} first clear` : ''}` : '';
  return `+${total} point${total === 1 ? '' : 's'}${parts}${first && r.depth < DEPTHS.length ? `. Depth ${r.depth + 1} is open` : ''}`;
}

/** XP earned this run so far, across levels. */
const totalXp = (r: Run) => Array.from({ length: r.level }, (_, l) => xpToNext(r.growth, l)).reduce((s, n) => s + n, r.xp);

/** After the last blow: back to the run (map, level-up or its end), or to the menu after practice. */
function endFight(): void {
  const { battle, hero, fight } = session!;
  const won = battleResult(battle) === 'won';
  session = null;
  if (run?.state === 'fight') {
    const { level, gold } = run;
    const xp = totalXp(run);
    finishFight(run, won ? hero.hp : 0);
    const state = run.state as Run['state']; // changed by finishFight
    // What it actually paid, augments included (D-138).
    const healed = run.hp - hero.hp;
    note = won ? `Won ${fight.name}: +${run.gold - gold} gold, +${totalXp(run) - xp} XP${healed > 0 ? `, healed ${healed}` : ''}${run.level > level ? ', level up: a new augment!' : ''}` : '';
    if (state === 'lost') result = `Run over in ${actName(run.act)} on floor ${currentRoom(run)!.floor + 1}: ${fight.name} beat you. ${payOut(run)}. ${blame}`;
    if (state === 'won') result = `Run cleared at depth ${run.depth}! The boss fell with ${run.hp} HP left in you. ${payOut(run)}.`;
    if (state === 'lost' || state === 'won') run = null;
  } else result = won ? `You won ${fight.name} in ${battle.tick} turns, with ${hero.hp} HP left` : `${fight.name} beat you on turn ${battle.tick}. ${blame}`;
  save();
}

// --- A turn -------------------------------------------------------------------------------------

async function take(choice: Choice): Promise<void> {
  if (!session || playing || stray || battleResult(session.battle)) return;
  const { battle, hero } = session;
  playing = true;
  hurry = false;
  kicking = false;
  blamed = new Set();
  blame = '';
  acted = new Set();
  showCard(null);

  // How the turn ends is known before it's shown: it's saved right away, and the playback is timed to fit.
  const swift = !endsTurn([choice]); // the turn goes on: no enemies, no tick
  const done = structuredClone(battle);
  startChoices(done, [choice]);
  const turn = { player: [...teamSteps(done, 'player')], enemy: swift ? [] : [...teamSteps(done, 'enemy')] };
  if (swift) endSwift(done);
  else for (const _ of endTick(done));
  // Mastery counts only in a run's fights (D-125); it applies from the next action.
  const mastered = run?.state === 'fight' ? collectMastery(battle, done) : [];
  if (session.lessons) session.lessons = learn(session.lessons, choice, [...turn.player, ...turn.enemy].flat());
  if (!swift && !battleResult(done)) enemiesDecide(done);
  save(done);

  const { effect } = choice.action;
  if ((effect?.type === 'line' || choice.action.id === 'kick') && choice.dir !== undefined) {
    const last = effect?.type === 'line' ? (choice.target ?? lineTargets(battle, hero, effect, choice.dir).at(-1)) : undefined;
    heroStrike(fxLayer, app.ticker, hero, choice.dir, last && hexDistance(last, hero.pos) > 1 ? tileCenter(last) : null, choice.action.tags?.includes('spell') ? 0xff8a3c : 0xbfe0ff);
  }
  startChoices(battle, [choice]);
  await play('player', plan(turn.player, MAX_MS.player));
  if (!swift) await play('enemy', plan(turn.enemy, MAX_MS.enemy));
  acting = null;
  if (swift) endSwift(battle);
  shown = swift ? [] : [...endTick(battle)];
  feedback(shown);
  mastered.forEach(celebrate);
  render();
  const over = battleResult(battle);
  if (over) {
    hurry = false; // skipping to the end still shows the end
    await until(performance.now() + END_MS);
  } else if (!swift) {
    await until(performance.now() + AFTER_MS);
    enemiesDecide(battle);
  }
  shown = [];
  acted = new Set();
  playing = false;
  endedAt = performance.now();
  if (over) {
    endFight();
    show();
  } else render();
}

/** Plays one team's part of the turn: unit by unit, explosion by explosion. */
async function play(team: Team, script: Beat[][]): Promise<void> {
  const { battle, hero } = session!;
  const lost = { hp: 0, to: [] as string[] };
  let n = 0;
  let clock = performance.now();
  let before = lookBefore(battle);
  for (const _ of teamSteps(battle, team)) {
    const beats = script[n++]!;
    const units = before.units;
    for (const [i, beat] of beats.entries()) {
      if (beat.events.length === 0) continue;
      advance(before, beat);
      const last = i === beats.length - 1;
      shown = beat.events;
      feedback(beat.events, i);
      for (const e of beat.events) {
        // A keg's blast that catches you is named too, whoever set it off.
        const burnt = e.type === 'strike' && e.everyone && e.hits.find((h) => h.unitId === HERO_ID);
        if (burnt) {
          lost.hp += burnt.damage;
          lost.to.push('keg');
        }
        const unit = e.type === 'hit' && units.find((u) => u.id === e.unitId);
        if (e.type !== 'hit' || !unit || unit.team !== 'enemy') continue;
        const hit = e.hits.find((h) => h.unitId === HERO_ID);
        enemyStrike(fxLayer, app.ticker, unit, hero, !!hit);
        if (!hit) continue;
        blamed.add(unit.id);
        lost.hp += hit.damage;
        lost.to.push(unit.kind ?? unit.id);
      }
      if (lost.hp) blame = `You lost ${lost.hp}: ${[...new Set(lost.to)].map((k) => `${k} ×${lost.to.filter((x) => x === k).length}`).join(', ')}`;
      if (team === 'enemy') {
        acting = beat.events[0]!.unitId;
        acted.add(acting);
      }
      if (hurry) continue;
      staged = last ? null : before;
      render();
      clock += Math.max(beat.ms, team === 'player' && last ? PLAYER_MS : 0);
      await until(clock);
    }
    before = lookBefore(battle);
  }
  staged = null;
}

/** Waits until then, or until a tap skips the rest of the turn. */
function until(time: number): Promise<void> {
  return new Promise((resolve) => {
    if (hurry) return resolve();
    const timer = window.setTimeout(resolve, Math.max(0, time - performance.now()));
    skip = () => {
      hurry = true;
      window.clearTimeout(timer);
      resolve();
    };
  });
}

// A tap while a turn plays skips to its end. It does nothing else, and neither does one that came just too late.
for (const type of ['pointerdown', 'keydown']) {
  window.addEventListener(
    type,
    () => {
      stray = playing || performance.now() - endedAt < STRAY_MS;
      if (playing) skip();
    },
    { capture: true },
  );
}

/** Popups, explosions and the shake. `link`: how far down a chain of explosions this is. */
function feedback(events: TickEvent[], link = 0): void {
  const { battle } = session!;
  for (const e of events) {
    if (e.type === 'move' || e.type === 'shove' || (e.type === 'hit' && e.hits.length === 0)) continue;
    const pop = () => spawnPopups(popupLayer, app.ticker, e, battle.units.find((u) => u.id === e.unitId)?.pos);
    // An explosion first, then its numbers (D-108).
    if (isBoom(e)) window.setTimeout(pop, BOOM_FIRST_MS);
    else pop();
    if (e.type !== 'hit' && e.type !== 'strike') continue;
    const hurt = e.hits.filter((h) => h.unitId === HERO_ID).reduce((sum, h) => sum + h.damage, 0);
    if (e.type === 'strike' && e.pos) boom(fxLayer, app.ticker, e.pos);
    if (e.type === 'strike' && e.kind === 'slam') {
      // A push that hits something: its own beat, right as the slide arrives (D-107).
      const pushed = e.hits[0]!;
      const kicker = battle.units.find((u) => u.id === e.unitId);
      if (kicker) impact(fxLayer, app.ticker, battle.units.find((u) => u.id === pushed.unitId), pushed.pos, kicker.pos);
      shake(8);
      continue;
    }
    // Each explosion in a chain shakes a little harder than the last.
    shake(Math.min(12, hurt ? 3 + hurt / 5 : isBoom(e) ? 5 + link : 4));
  }
}

let shaking = { px: 0, start: -SHAKE_MS };
function shake(px: number): void {
  if (!reducedMotion.matches) shaking = { px, start: performance.now() };
}
app.ticker.add(() => {
  const age = performance.now() - shaking.start;
  const left = Math.max(0, 1 - age / SHAKE_MS);
  const x = (Math.sin(age / 14) * shaking.px * left) / arena.scale.x;
  arena.pivot.set(x, 0);
});

// --- Showing it ---------------------------------------------------------------------------------

/** What each tappable tile does right now. */
function taps(choices: Choice[]): Tap[] {
  const { battle, hero } = session!;
  // Attacks first, the chosen one before the others: the first to claim a tile gets it.
  const order = (c: Choice) => (c.action.id === chosen ? 0 : c.action.effect?.type === 'line' ? 1 : 2);
  const taken = new Set<string>();
  return [...choices].sort((a, b) => order(a) - order(b)).flatMap((choice): Tap[] => {
    const { id, effect } = choice.action;
    // Passing is the End Turn button's, not a tile's (D-158).
    if (kicking !== (id === 'kick') || id === 'wait') return [];
    const at = id === 'brace' ? hero.pos : choiceTile(hero, choice);
    // A straight shot can be tapped anywhere along its line; an aimed one (Free Aim) on its target.
    const all: Hex[] = effect?.type === 'line' && !choice.target ? lineTargets(battle, hero, effect, choice.dir!) : at ? [at] : [];
    const tiles = all.filter((t) => !taken.has(hexKey(t)));
    if (tiles.length === 0) return [];
    for (const t of tiles) taken.add(hexKey(t));
    const o = preview(battle, choice);
    const tap: Omit<Tap, 'tile'> = {
      kind: id === 'brace' ? 'self' : id === 'dash' ? 'dash' : id === 'step' ? 'move' : 'attack',
      cost: price(o),
      gain: gain(choice, o),
      dealt: o.dealt,
      absorbed: o.absorbed,
      blast: o.blast,
      onTap: () => void take(choice),
      onHover: (over) => (el('info').textContent = over ? describe(choice, o) : hint()),
    };
    // A piercing attack can be tapped anywhere along its line; the cost goes on the first tile.
    return tiles.map((tile, i) => (i === 0 ? { ...tap, tile } : { ...tap, tile, cost: '' }));
  });
}

/** The HP a tap costs you: only with the learning aid on (D-094). */
const price = (o: Outcome) => (numbers && o.hpLost ? `-${o.hpLost}` : '');

/** What else a tap does, in a word, shown while its tile is hovered. Damage shows on the HP bars instead. */
function gain({ action: { id } }: Choice, o: Outcome): string {
  if (id === 'brace') return '';
  const boom = o.booms ? (o.booms > 1 ? `${o.booms} BOOM` : 'BOOM') : o.dazed ? 'DAZE' : '';
  return [o.guarded ? 'GUARD' : '', o.blocked ? 'SHIELD' : '', o.crit ? 'CRIT' : '', boom].filter(Boolean).join(' ');
}

/** The top bar while a tile is hovered: no exact numbers, except your own HP with the learning aid on. */
function describe(choice: Choice, o: Outcome): string {
  const soaked = Object.values(o.absorbed).reduce((sum, n) => sum + n, 0);
  const parts = [
    ...(numbers ? [o.hpLost ? `you lose ${o.hpLost} HP` : 'no damage to you', ...(o.healed ? [`heal ${o.healed}`] : [])] : []),
    ...(o.hit ? [`hits ${o.hit} ${o.hit > 1 ? 'enemies' : 'enemy'}`] : []),
    ...(o.guarded ? [`a sentry strikes ${o.guarded > 1 ? `${o.guarded} times` : ''}`.trim()] : []),
    ...(o.blocked ? [`${o.blocked} stopped by a shield`] : []),
    ...(soaked ? [`Block soaks ${soaked}`] : []),
    ...(o.crit ? ['crit'] : []),
    ...(o.back ? ['from behind'] : []),
    ...(o.dazed ? [`${o.dazed} dazed`] : []),
    ...(o.momentum ? [`${o.momentum > 0 ? '+' : ''}${o.momentum} Momentum`] : []),
  ];
  const name = choice.action === WAIT ? 'End Turn' : titleCase(choice.action.id) + (isSwift(choice.action) ? ' (Swift)' : '');
  return [name, parts.join(' · ')].filter(Boolean).join(': ');
}

function hint(): string {
  if (!session) return '';
  if (kicking) return 'Pick an enemy to kick';
  const where = run ? `Floor ${currentRoom(run)!.floor + 1}: ` : '';
  const rooted = session.hero.statuses.some((s) => s.id === 'rooted');
  const stuck = rooted && legalChoices(session.battle, session.hero)[0]?.action === WAIT;
  const netted = stuck ? 'Netted, nothing in reach: End Turn to pass. ' : rooted ? "Netted: you can't step this turn. " : '';
  const goesOn = session.hero.used ? 'Your turn goes on: act again or End Turn. ' : '';
  return blame || `${goesOn}${netted}${where}${session.fight.name} · turn ${session.battle.tick + 1}`;
}

/** The info card. `keywords`: highlight keyword terms (tree nodes). */
function showCard(card: Card | null, keywords = false): void {
  el('card').hidden = !card;
  if (card) el('card').replaceChildren(...[card.title, ...card.lines].map((text, i) => {
    const line = document.createElement(i ? 'p' : 'b');
    line.append(...(keywords ? keywordText(text) : [document.createTextNode(text)]));
    return line;
  }));
}

function inspect(thing: Unit | Obstacle | null): void {
  if (playing) return;
  handles?.inspect(thing && 'id' in thing ? thing : null);
  // In a run fight, an enemy's card names the depth rules that touch it.
  showCard(thing && cardFor(thing, run?.state === 'fight' ? roomFoes(run) : []));
}

function render(): void {
  const fight = !treeOpen && session;
  arena.visible = fxLayer.visible = popupLayer.visible = !!fight;
  mapLayer.visible = !treeOpen && !session && run?.state === 'map';
  treeLayer.visible = treeOpen;
  el('tree-panel').hidden = !treeOpen;
  el('hp').style.visibility = treeOpen ? 'hidden' : '';
  // Only the skills the hero has; Momentum only if something spends it. Hidden, not removed, so the board keeps its size.
  const has = (id: string) => !!fight && fight.hero.skills.some((a) => a.id === id);
  el('momentum').style.visibility = fight && fight.hero.skills.some((a) => a.cost) ? '' : 'hidden';
  el('mana').style.display = fight && fight.hero.skills.some((a) => a.mana) ? '' : 'none';
  el('xp').style.display = !treeOpen && !session && run?.state === 'map' ? '' : 'none';
  el('side').hidden = treeOpen || !(fight || (run?.state === 'map' && !session));
  el('attacks').hidden = !fight;
  for (const id of ['kick', 'unleash', 'brace']) el(id).hidden = !has(id);
  el('end-turn').hidden = !fight;
  // A mastered skill's button carries a gold mark (D-125).
  const gold = fight ? masteredSkills(fight.builds) : new Set<string>();
  for (const b of [...el('attacks').children, el('kick'), el('unleash'), el('brace')]) b.classList.toggle('mastered', gold.has(b.id));
  if (treeOpen) renderTree();
  else if (session) renderFight();
  else if (run?.state === 'map') renderMap();
}

function meter(hp: number, max: number): void {
  el('hp').querySelector('div')!.style.width = `${(hp / max) * 100}%`;
  el('hp').querySelector('span')!.textContent = `${hp} HP`;
}

function renderMap(): void {
  const r = run!;
  const stats = heroStats(r);
  el('side').replaceChildren(drawGear(r.equipment), statPanel());
  const inset = sideInset();
  mapLayer.position.set(inset.x, inset.y);
  drawMap(mapLayer, r, app.screen.width - inset.x, app.screen.height - inset.y, (id) => (showCard(null), pickRoom(id)), (room) => showCard(room && { title: `Elite: ${room.encounter}`, lines: [FIGHTS.find((f) => f.name === room.encounter)?.note ?? ''] }));
  meter(r.hp, stats.maxHp);
  const need = xpToNext(r.growth, r.level);
  el('xp').querySelector('div')!.style.width = `${(r.xp / need) * 100}%`;
  el('xp').querySelector('span')!.textContent = `Next augment: ${r.xp}/${need} XP`;
  const potions = r.potions.map((a) => `${a.potion.name} (${a.fightsLeft})`);
  // The room key goes last: on a narrow screen it's the part that can be cut off.
  const augments = r.augments.length ? [`Augments: ${r.augments.map((a) => a.name).join(', ')}`] : [];
  el('info').textContent = [`Depth ${r.depth}`, actName(r.act), note, `Level ${r.level + 1}`, `${r.gold} gold`, ...potions, ...augments, note ? '' : 'Rooms: F fight, E elite, H rest, S shop, B boss'].filter(Boolean).join(' · ');
  el('coach').hidden = true;
}

/** Where every stat comes from: the tree, then (in a run) old level-ups, augments, gear and potions. */
function statPanel(): HTMLElement {
  const base = run ? run.heroBase : heroFrom(TREE, me(), HERO_STATS).stats;
  const tree = (Object.keys(HERO_STATS) as StatId[]).flatMap((stat) => (base[stat] !== HERO_STATS[stat] ? [{ stat, add: base[stat] - HERO_STATS[stat] }] : []));
  const sources: StatSource[] = [{ label: 'tree', modifiers: tree }];
  if (base === run?.heroBase) {
    sources.push({ label: 'level-ups', modifiers: run.bonuses }, ...run.augments.map((a) => ({ label: a.name, modifiers: a.modifiers ?? [] })));
    sources.push(...Object.values(run.equipment).map((i) => ({ label: i.name, modifiers: i.modifiers })), ...run.potions.map((p) => ({ label: p.potion.name, modifiers: p.potion.modifiers })));
  }
  return drawStats(HERO_STATS, sources, (card) => showCard(card));
}

/** The room the side panel takes: on the left, or (narrow screens) across the top. */
function sideInset(): { x: number; y: number } {
  const side = el('side');
  if (side.hidden) return { x: 0, y: 0 };
  return app.screen.width < 760 ? { x: 0, y: side.offsetHeight + 8 } : { x: side.offsetWidth + 20, y: 0 };
}

function renderFight(): void {
  const { battle, hero } = session!;
  // PP shows only when a skill has more than one.
  const pp = (a: ActionDef) => ((a.pp ?? 1) > 1 ? `${a.pp! - (hero.used?.[a.id] ?? 0)}/${a.pp} PP` : '');
  el('side').replaceChildren(statPanel());
  const inset = sideInset();
  const free = !playing && !battleResult(battle);
  const choices = free ? legalChoices(battle, hero) : [];
  handles = drawBrawl(arena, staged ? { ...battle, units: staged.units, obstacles: staged.obstacles } : battle, app.screen.width - inset.x, app.screen.height - inset.y, { taps: free ? taps(choices) : [], events: shown, waiting: free, hp: staged?.hp ?? null, acting, acted, blamed, onInspect: inspect });
  arena.position.set(arena.x + inset.x, arena.y + inset.y);
  for (const layer of [popupLayer, fxLayer]) {
    layer.position.copyFrom(arena.position);
    layer.scale.copyFrom(arena.scale);
  }

  meter(staged?.hp.get(HERO_ID) ?? hero.hp, hero.stats.maxHp);
  // One icon and a number each, never a row of pips (D-133).
  el('momentum').innerHTML = `<i class="${hero.momentum >= MAX_MOMENTUM ? 'on' : ''}"></i><b>${hero.momentum}/${MAX_MOMENTUM}</b>`;
  el('mana').innerHTML = `<i></i><b>${hero.mana}/${hero.stats.maxMana}</b>`;
  el('info').textContent = hint();
  const lesson = session!.lessons && currentLesson(session!.lessons, hero.skills.map((a) => a.id));
  el('coach').hidden = !lesson;
  el('coach').querySelector('span')!.textContent = lesson ?? '';

  for (const b of el('attacks').children) {
    b.setAttribute('aria-pressed', String(!kicking && b.id === chosen));
    const a = hero.skills.find((s) => s.id === b.id);
    if (a?.mana) b.setAttribute('aria-disabled', String(a.mana > hero.mana));
    if (a) b.querySelector('small')!.textContent = [a.tags?.join(', '), a.mana && `${a.mana} Mana`, pp(a)].filter(Boolean).join(' · ');
  }

  const label = (id: string, name: string, note: string, usable: boolean, cost = '') => {
    const b = el(id);
    const a = hero.skills.find((s) => s.id === id);
    const small = [a && isSwift(a) && 'swift', note, a && pp(a)].filter(Boolean).join(' · ');
    b.innerHTML = `${name}${cost ? ` <b class="cost">${cost}</b>` : ''}<small>${small}</small>`;
    b.setAttribute('aria-disabled', String(!usable));
  };
  const find = (id: string) => choices.find((c) => c.action.id === id);
  const outcome = (c: Choice | undefined) => (c ? preview(battle, c) : undefined);
  const kick = hero.skills.find((a) => a.id === 'kick');
  const wait = kick ? cooldownLeft(battle, hero, kick) : 0;
  label('kick', 'Kick', wait && !(kick && isReady(battle, hero, kick)) ? `ready in ${wait}` : 'push one into things', !!find('kick'));
  el('kick').setAttribute('aria-pressed', String(kicking));
  const [unleash, brace] = [find('unleash'), find('brace')];
  const [u, b] = [outcome(unleash), outcome(brace)];
  label('unleash', 'Unleash', u ? '30 to all within 2' : hero.momentum < MAX_MOMENTUM ? 'needs full Momentum' : 'nobody near', !!u, u && price(u));
  const gives = hero.skills.find((a) => a.id === 'brace')?.effect;
  label('brace', 'Brace', `gain ${gives?.type === 'block' ? Math.round((hero.stats.power * gives.powerPercent) / 100) : 0} Block`, !!b, b && price(b));
  const pass = free && endTurn(hero);
  label('end-turn', 'End Turn', '', !!pass, pass ? price(preview(battle, pass)) : '');
}

/** A button per attack: which one a tap uses. */
function showAttacks(): void {
  const { hero, builds } = session!;
  const attacks = hero.skills.filter((a) => a.effect?.type === 'line');
  chosen = attacks[0]?.id ?? '';
  el('attacks').replaceChildren(
    ...attacks.map((a) => {
      const b = Object.assign(document.createElement('button'), { id: a.id, textContent: titleCase(a.id) });
      b.append(Object.assign(document.createElement('small'), { textContent: [a.tags?.join(', '), a.mana && `${a.mana} Mana`].filter(Boolean).join(' · ') }));
      hoverableElement(b, {
        over: () => !playing && showCard({ title: titleCase(a.id), lines: attackLines(a, builds) }),
        out: () => showCard(null),
        tap: () => !stray && choose(a.id),
      });
      return b;
    }),
  );
}

function choose(id: string): void {
  if (playing) return;
  chosen = id;
  kicking = false;
  render();
}

for (const id of ['kick', 'unleash', 'brace']) {
  const choice = () => session && !playing && !battleResult(session.battle) && legalChoices(session.battle, session.hero).find((c) => c.action.id === id);
  hoverableElement(el(id), {
    over: () => {
      if (playing) return;
      showCard(BUTTON_CARDS[id]!);
      // Hovering Unleash asks what it would do, like hovering a tile.
      const c = id === 'unleash' && choice();
      if (c) {
        const { dealt, absorbed } = preview(session!.battle, c);
        handles?.preview(dealt, absorbed);
      }
    },
    out: () => {
      showCard(null);
      handles?.preview(null);
    },
    tap: () => {
      if (stray) return;
      const c = choice();
      if (id === 'kick') {
        kicking = !!c && !kicking;
        render();
      } else if (c) void take(c);
    },
  });
}
// End Turn (D-158): pass without acting. Hovering it says what the enemies would do to you.
hoverableElement(el('end-turn'), {
  over: () => {
    if (playing) return;
    showCard(BUTTON_CARDS['end-turn']!);
    const c = session && !battleResult(session.battle) && endTurn(session.hero);
    if (c) el('info').textContent = describe(c, preview(session!.battle, c));
  },
  out: () => {
    showCard(null);
    el('info').textContent = hint();
  },
  tap: () => {
    const c = !stray && session && !playing && !battleResult(session.battle) && endTurn(session.hero);
    if (c) void take(c);
  },
});
el('skip').onclick = () => {
  if (!session || playing) return;
  session.lessons = null;
  save(session.battle);
  render();
};

// --- Between fights --------------------------------------------------------------------------------

function pickRoom(id: number): void {
  if (playing || run?.state !== 'map') return;
  const before = run.hp;
  enterRoom(run, id);
  note = run.hp > before ? `Rested: +${run.hp - before} HP` : '';
  if ((run.state as Run['state']) === 'fight') startRoomFight();
  save();
  show();
}

/** Whatever comes now: the fight, the map, a level-up, the shop, or the menu. */
function show(): void {
  showCard(null);
  const r = run;
  if (treeOpen || session || r?.state === 'map') {
    el('menu').hidden = true;
    render();
    return;
  }
  render();
  if (r?.state === 'augment') {
    const stats = heroStats(r);
    const held = r.augments.length ? [`You have: ${r.augments.map((a) => a.name).join(', ')}.`] : [];
    // The reward reads as a level-up's (D-128, D-138).
    const title = `Level ${r.level - r.pendingAugments + 2}! Pick an augment`;
    drawChoice(el('menu'), title, ['An augment powers your run: slots, healing, gold, resources. It lasts until the run ends. Each level-up brings one; elites give the most XP.', `${r.hp}/${stats.maxHp} HP · ${r.gold} gold`, ...held],
      r.augmentOffer.map((a, i) => ({
        name: a.name,
        note: `${a.direction ?? 'Any build'} · ${a.text}`,
        onClick: () => betweenFights(() => pickAugment(r, i)),
      })));
  } else if (r?.state === 'act') {
    const next = actName(r.ahead[0]!);
    const held = r.augments.length ? [`You have: ${r.augments.map((a) => a.name).join(', ')}.`] : [];
    drawChoice(el('menu'), `${actName(r.act)} cleared! ${next}`, [...(note ? [note] : []), 'A new map waits, and you are healed to full. Gold, equipment, potions, level, XP and augments come with you.', `Level ${r.level + 1} · ${r.gold} gold`, ...held],
      [{ name: `Enter ${next}`, note: '', onClick: () => betweenFights(() => { nextAct(r); note = ''; }) }],
      undefined,
      drawGear(r.equipment));
  } else if (r?.state === 'loot') {
    // The drop (an elite's or a boss's), compared with what's worn in its slot (D-128).
    const item = r.drop!;
    const worn = r.equipment[item.slot];
    const shown = document.createElement('div');
    shown.className = 'drop';
    shown.append(itemCard(item), Object.assign(document.createElement('span'), { textContent: `→ ${titleCase(item.slot)}` }), drawGear(r.equipment, item.slot));
    drawChoice(el('menu'), `${currentRoom(r)!.type === 'boss' ? 'The boss' : 'The elite'} dropped: ${item.name}`, [worn ? `It goes on your ${item.slot}, where you wear ${worn.name}. Equipment lasts until the run ends.` : `Your ${item.slot} slot is empty. Equipment lasts until the run ends.`],
      worn
        ? [
            { name: 'Wear it', note: compareText(heroStats(r), statsIfWorn(r, item)), onClick: () => betweenFights(() => takeDrop(r, true)) },
            { name: `Keep ${worn.name}`, note: `${item.name} is left behind`, onClick: () => betweenFights(() => takeDrop(r, false)) },
          ]
        : [{ name: 'Put it on', note: compareText(heroStats(r), statsIfWorn(r, item)), onClick: () => betweenFights(() => takeDrop(r, true)) }],
      undefined,
      shown);
  } else if (r?.state === 'shop') {
    const items = (r.growth.items ?? []).filter((i) => r.stock.includes(i.id));
    drawChoice(el('menu'), `Shop · ${r.gold} gold`, ['Potions are drunk at once and last 3 fights. Equipment is worn at once, for the rest of the run.'],
      [
        ...r.growth.potions.map((p) => {
          const sold = !r.stock.includes(p.id);
          return { name: p.name, note: `${p.modifiers.map(modifierText).join(', ')} · ${sold ? 'sold' : `${priceOf(r, p.price)} gold`}`, disabled: sold || r.gold < priceOf(r, p.price), onClick: () => betweenFights(() => buyPotion(r, p.id)) };
        }),
        ...items.map((i) => {
          const worn = r.equipment[i.slot];
          return { name: `${i.name} (${i.slot})`, note: `${compareText(heroStats(r), statsIfWorn(r, i))}${worn ? ` · replaces ${worn.name}` : ''} · ${priceOf(r, i.price)} gold`, disabled: r.gold < priceOf(r, i.price), onClick: () => betweenFights(() => buyItem(r, i.id)) };
        }),
      ],
      { name: 'Leave', note: '', onClick: () => betweenFights(() => leaveShop(r)) },
      items.length ? drawGear(r.equipment) : undefined);
  } else return openMenu();
  el('menu').hidden = false;
}

function betweenFights(act: () => void): void {
  act();
  save();
  show();
}

// --- The tree -----------------------------------------------------------------------------------

/** The tree on screen: the character's, or the test tree. */
const shownTree = () => stress ?? { tree: TREE, nodes: NODES, layout: LAYOUT, character: me() };
/** The builds the shown tree gives, so a weapon's card can say what it replaces. */
const shownBuilds = () => heroFrom(shownTree().tree, shownTree().character, HERO_STATS).builds;
/** The character's steps toward a node's mastery (none on the test tree). */
const progressOf = (id: string) => (stress ? undefined : (me().mastery[shownTree().tree.get(id)?.build ?? ''] ?? 0));
/** Set once a node has been tapped: the tree screen's hint is needed no more. */
const HINT_SEEN = 'glint-tree-hint';

/** The character's tree changes only between runs. */
const treeLocked = () => !stress && !!run;

const treeView = createTreeView(treeLayer, app.renderer, () => app.screen, {
  hover: (id) => {
    if (hovered === id) return;
    hovered = id;
    markTree();
    // Hovering only previews a node; its card is pinned by tapping it.
    showCard(id ? nodeCard(shownTree().tree.get(id)!, shownBuilds(), progressOf(id)) : null, true);
  },
  select: (id) => {
    selected = id;
    if (id) localStorage.setItem(HINT_SEEN, '1');
    lit = null;
    markTree();
    drawTreePanel();
  },
});

/** The keyword terms in each node's description, per tree shown. */
const termsCache = new WeakMap<TreeNode[], Map<string, string[]>>();
function termsOf(nodes: TreeNode[]): Map<string, string[]> {
  let terms = termsCache.get(nodes);
  if (!terms) termsCache.set(nodes, (terms = new Map(nodes.map((n) => [n.id, keywordsIn(nodeText(n))]))));
  return terms;
}

function look(id: string): NodeLook {
  const { tree, character: c } = shownTree();
  if (isPicked(tree, c, id)) return !stress && isMastered(c, tree.get(id)?.build ?? '') ? 'mastered' : 'picked';
  if (!isReachable(tree, c, id)) return 'locked';
  return !treeLocked() && canPick(tree, c, id) ? 'open' : 'near';
}

/** Rings: hover, the pinned node, and every node whose description has the lit keyword (combo hints across directions). */
function markTree(): void {
  const { nodes } = shownTree();
  const terms = termsOf(nodes);
  const glow = lit ? nodes.filter((n) => terms.get(n.id)!.includes(lit!.term)).map((n) => n.id) : [];
  treeView.mark(hovered, selected, glow);
}

function openTree(): void {
  treeOpen = true;
  selected = hovered = lit = null;
  el('menu').hidden = true;
  treeView.center(HOME);
  show();
}

function closeTree(): void {
  treeOpen = false;
  stress = null;
  selected = hovered = lit = null;
}

function renderTree(): void {
  const { nodes, layout, character: c } = shownTree();
  treeView.draw({ nodes, layout, look, name: nodeName });
  markTree();
  el('info').textContent = [stress ? `Test tree (${nodes.length} nodes)` : 'Character 1', `${c.points} point${c.points === 1 ? '' : 's'}`, treeLocked() ? "the tree can't change during a run" : 'drag to move, wheel or pinch to zoom'].join(' · ');
  el('coach').hidden = true;
  drawTreePanel();
}

const points = (n: number) => `${n} point${n === 1 ? '' : 's'}`;

/** The pinned node: what it does, with keywords to hover, and Pick or Take back. Picking takes two taps: the node, then the button. */
function drawTreePanel(): void {
  const { tree, character: c } = shownTree();
  const n = selected ? tree.get(selected) : undefined;
  const tag = (name: string, text: string) => Object.assign(document.createElement(name), { textContent: text });
  const action = (text: string, act: () => void) => {
    const b = tag('button', text);
    b.onclick = () => {
      act();
      if (!stress) saveCharacters();
      render();
    };
    return b;
  };
  const parts: HTMLElement[] = [];
  if (n) {
    const card = nodeCard(n, shownBuilds(), progressOf(n.id));
    const light = (k: Keyword | null) => {
      lit = k;
      markTree();
      definition.textContent = k ? `${k.term}: ${k.text}` : '';
      definition.hidden = !k;
    };
    const on = { enter: light, leave: () => light(null), tap: (k: Keyword) => light(lit === k ? null : k) };
    const line = (name: string, text: string) => {
      const l = tag(name, '');
      l.append(...keywordText(text, on));
      return l;
    };
    const definition = tag('p', lit ? `${lit.term}: ${lit.text}` : '');
    definition.className = 'definition';
    definition.hidden = !lit;
    // On top: the panel grows upward from the bottom, so the keyword under the mouse stays put.
    parts.push(definition, line('b', card.title), ...card.lines.map((l) => line('p', l)));
    if (isPicked(tree, c, n.id)) {
      if (!treeLocked() && canRefund(tree, c, n.id))
        parts.push(
          action(n.cost ? `Take back (+${points(n.cost)})` : 'Take back', () => {
            refund(tree, c, n.id);
            if (c.attack === n.build) c.attack = null;
            c.loadout = c.loadout.map((id) => (id === n.build ? null : id));
          }),
        );
      else parts.push(tag('p', n.kind === 'root' ? 'Yours from the start.' : c.fresh.includes(n.id) ? 'Picked. Take back what grows from it first.' : 'Picked: permanent since a run started with it.'));
    } else if (treeLocked()) parts.push(tag('p', "The tree can't change during a run."));
    else if (!isReachable(tree, c, n.id)) parts.push(tag('p', `${n.cost ? points(n.cost) : 'Free'}. Pick a node next to it first.`));
    else if (!canPick(tree, c, n.id)) parts.push(tag('p', `Needs ${points(n.cost)}: you have ${c.points}.`));
    else
      parts.push(
        action(n.cost ? `Pick for ${points(n.cost)}` : 'Pick (free)', () => {
          pick(tree, c, n.id);
          // A new skill goes into the loadout if there's room; a first weapon takes Punch's place (D-124).
          const b = BUILDS.find((x) => x.id === n.build);
          if (stress || !b || !isActive(b)) return;
          if (b.weapon && !c.attack) c.attack = b.id;
          else {
            const free = c.loadout.indexOf(null);
            if (free >= 0) c.loadout[free] = b.id;
            else if (c.loadout.length < SLOTS) c.loadout.push(b.id);
          }
        }),
      );
  } else if (!localStorage.getItem(HINT_SEEN)) parts.push(tag('p', 'Tap a node to pin its card. Hover a highlighted keyword in it to light up every node that has it.'));
  const center = tag('button', 'Center');
  center.className = 'plain';
  center.onclick = () => treeView.center(HOME);
  el('tree-panel').replaceChildren(...parts, center);
}

// --- The menu -----------------------------------------------------------------------------------

function closeMenu(): void {
  el('menu').hidden = true;
  show();
}

/** The lobby's loadout, as cards and slots (D-127). During a run it's only shown. */
function loadoutMenu(c: Character, locked: boolean): MenuState['loadout'] {
  const mine = owned(c).filter(isActive);
  if (!mine.length) return null;
  const brought = c.loadout.filter((id) => id !== null);
  const names = [c.attack ? titleCase(BUILDS.find((b) => b.id === c.attack)!.weapon!.id) : 'Punch', ...brought.map((id) => BUILDS.find((b) => b.id === id)!.name)];
  const upgrades = (b: Build) => owned(c).filter((x) => x.skills?.[b.adds?.id ?? b.weapon!.id] || (b.weapon && x.modifies && b.weapon.tags?.includes(x.modifies.tag))).length;
  const extra = (b: Build) => (upgrades(b) ? ` · ${upgrades(b)} upgrade${upgrades(b) === 1 ? '' : 's'}` : '');
  // The card's line: the first sentence, or two if the first says too little ("A spell.").
  const first = (text: string) => {
    const [a = '', b = ''] = text.split(/(?<=\.) /);
    return a.length < 20 && b ? `${a} ${b}` : a;
  };
  const cards = [
    { id: 'punch', name: 'Punch', kind: 'Attack', text: ATTACK_TEXT.punch!, full: `Punch: ${ATTACK_TEXT.punch}` },
    ...mine.map((b) => {
      const name = b.weapon ? titleCase(b.weapon.id) : b.name;
      const full = b.weapon ? ATTACK_TEXT[b.weapon.id]! : b.text;
      return { id: b.id, name, kind: `${b.weapon ? 'Attack or skill' : 'Skill'}${extra(b)}`, text: first(full), full: `${name}: ${full}` };
    }),
  ];
  const weapon = (id: string) => !!BUILDS.find((b) => b.id === id)?.weapon;
  return {
    note: `${names.join(', ')} (${brought.length} of ${SLOTS} slots)`,
    view: {
      cards,
      state: { attack: c.attack, loadout: c.loadout },
      slots: SLOTS,
      locked,
      fits: (id, to) => placeCard({ attack: c.attack, loadout: c.loadout }, id, to, weapon),
      onChange: (next) => {
        Object.assign(c, next);
        saveCharacters();
        openMenu();
      },
    },
  };
}

/** The lobby's line on what a depth pays; the first-clear bonus only until it's won there. */
function depthPays(n: number, c: Character): string {
  const p = DEPTHS[n - 1]!.points;
  return `Pays ${p.room} point${p.room === 1 ? '' : 's'} a room, +${p.win} for a win${n > c.cleared ? `, +${p.first} the first time you clear it` : ''}.`;
}

function openMenu(): void {
  if (playing) return;
  showCard(null);
  closeTree();
  const r = run;
  const c = me();
  const open = openDepth(c, DEPTHS.length);
  const depth = r?.depth ?? Math.min(c.depth, open);
  drawMenu(el('menu'), {
    newcomer: !recall(SEEN_KEY) && !r && !session,
    result,
    run: r && `${actName(r.act)}, floor ${(currentRoom(r)?.floor ?? 0) + 1} of ${r.act.floors + 1}`,
    practice: !r && session ? session.fight.name : null,
    character: `Character 1 · ${c.points} point${c.points === 1 ? '' : 's'} · ${c.picked.length} node${c.picked.length === 1 ? '' : 's'}`,
    loadout: loadoutMenu(c, !!r),
    depth: { n: depth, rules: depthRules(depth), pays: depthPays(depth, c) },
    depths: DEPTHS.map((_, i) => ({ note: i < c.cleared ? 'cleared' : i < open ? 'open' : `win depth ${i} first`, locked: i >= open })),
    onDepth: (n) => {
      c.depth = n;
      saveCharacters();
      openMenu();
    },
    numbers,
    onNumbers: () => {
      numbers = !numbers;
      remember(NUMBERS_KEY, numbers ? '1' : '');
      openMenu();
    },
    onTree: openTree,
    onStartRun: () => {
      // Picks become permanent once a run starts with them.
      lockPicks(c);
      saveCharacters();
      const { stats } = heroFrom(TREE, c, HERO_STATS);
      // Skills left at home: what a Spare Hand augment can bring along (D-138).
      const home = owned(c).filter((b) => isActive(b) && !bringing(c).includes(b.id)).map((b) => ({ id: b.id, name: b.name }));
      const [act, ...ahead] = depthActs(depth);
      run = newRun(act!, GROWTH, Date.now() >>> 0, stats, bringing(c), investment(TREE, c), home, depth, ahead);
      session = null;
      result = null;
      note = '';
      remember(SEEN_KEY, '1');
      save();
      closeMenu();
    },
    onPractice: (fight) => {
      result = null;
      practice(fight);
    },
    onBack: closeMenu,
    onAbandon: () => {
      if (!confirm('Abandon this run? It ends here, and pays for the rooms you got through.')) return;
      result = `Run abandoned. ${payOut(run!, true)}.`;
      run = null;
      session = null;
      save();
      openMenu();
    },
    onSkipIntro: () => {
      remember(SEEN_KEY, '1');
      openMenu();
    },
    dev: DEV
      ? {
          onSkipAct: r?.ahead.length
            ? () => {
                // Whatever was going on is dropped: straight to the act screen.
                Object.assign(r, { state: 'act', drop: null, stock: [], augmentOffer: [] });
                session = null;
                note = '';
                save();
                closeMenu();
              }
            : null,
          onDepths: () => {
            c.cleared = Math.max(c.cleared, DEPTHS.length - 1);
            saveCharacters();
            openMenu();
          },
          onReset: () => {
            if (!confirm('Reset the character? Its tree and points are gone.')) return;
            characters.list = characters.list.map((x) => (x.id === c.id ? newCharacter(c.id, 20) : x));
            saveCharacters();
            openMenu();
          },
          onPoints: () => {
            c.points += 20;
            saveCharacters();
            openMenu();
          },
          onStress: () => {
            const { nodes, layout } = stressTree();
            stress = { tree: makeTree(nodes), nodes, layout, character: newCharacter('test', 10000) };
            openTree();
          },
        }
      : null,
  });
  el('menu').hidden = false;
}
el('open-menu').onclick = openMenu;

load();
app.renderer.on('resize', render);
window.addEventListener('keydown', (e) => {
  const n = Number(e.key) - 1;
  const attack = el('attacks').children[n];
  if (!el('menu').hidden || stray) return;
  if (session && attack) choose(attack.id);
  const room = !session && run && nextRooms(run)[n];
  if (room) pickRoom(room.id);
  if (e.key === 'Escape' && kicking) {
    kicking = false;
    render();
  }
});
if (session) showAttacks();
show();
