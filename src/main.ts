// The game: the menu, the run map, rooms and fights. One tap is one full turn; time only moves when the player acts.

import { Application, Container } from 'pixi.js';
import { ACT_1 } from './content/acts.ts';
import { BUILDS, type Build, FIGHTS, type Fight, HERO_ID, HERO_STATS, attackLines, createBrawl, titleCase } from './content/brawl.ts';
import { GROWTH } from './content/growth.ts';
import { type Battle, type Obstacle, type Team, type TickEvent, type Unit, battleResult, cooldownLeft, endTick, lineTargets, teamSteps } from './logic/battle.ts';
import { xpToNext } from './logic/growth.ts';
import { type Hex, hexDistance } from './logic/hex.ts';
import { hexKey } from './logic/path.ts';
import { type Run, buyPotion, currentRoom, enterRoom, finishFight, heroStats, leaveShop, newRun, nextRooms, pickLevelUp } from './logic/run.ts';
import { MAX_MOMENTUM } from './logic/triggers.ts';
import { type Choice, type Outcome, choiceTile, enemiesDecide, legalChoices, preview, startChoices } from './logic/turn.ts';
import { boom, enemyStrike, heroStrike } from './render/brawlMotion.ts';
import { type BrawlHandles, type Tap, drawBrawl } from './render/brawlView.ts';
import { tileCenter } from './render/board.ts';
import { hoverableElement } from './render/hover.ts';
import { drawMap } from './render/mapView.ts';
import { spawnPopups } from './render/popups.ts';
import { BUTTON_CARDS, type Card, cardFor } from './ui/cards.ts';
import { currentLesson, learn } from './ui/coach.ts';
import { drawChoice, drawMenu, modifierNote, modifierText } from './ui/menu.ts';
import { type Beat, type Before, MAX_MS, advance, isBoom, lookBefore, plan } from './ui/playback.ts';

/** How long the player's own action is shown, at least. */
const PLAYER_MS = 140;
const AFTER_MS = 100;
/** Taps this soon after a turn has played were probably meant to skip it. */
const STRAY_MS = 150;
/** After the last blow, before the result. */
const END_MS = 800;
const SHAKE_MS = 200;
const SAVE_KEY = 'glint';
const SEEN_KEY = 'glint-brawl-seen';
/** The powers picked last, for the next run. */
const POWERS_KEY = 'glint-powers';
const SAVE_VERSION = 5;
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
/** Picked in the menu, for the next run. */
let picked: Build[] = [];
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
app.stage.addChild(arena, mapLayer, fxLayer, popupLayer);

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

function load(): void {
  numbers = recall(NUMBERS_KEY) === '1';
  picked = BUILDS.filter((b) => (recall(POWERS_KEY) ?? '').split(',').includes(b.id));
  try {
    const data = JSON.parse(recall(SAVE_KEY) ?? 'null');
    if (data?.v !== SAVE_VERSION) return;
    run = data.run;
    const fight = FIGHTS.find((f) => f.name === data.fight?.name);
    if (!fight) return;
    const battle = data.fight.battle as Battle;
    session = { fight, builds: BUILDS.filter((b) => data.fight.builds.includes(b.id)), battle, hero: battle.units.find((u) => u.id === HERO_ID)!, lessons: data.fight.lessons };
    // The page was closed while the last blow played: what happened, happened.
    if (battleResult(battle)) endFight();
  } catch {
    forget(SAVE_KEY); // unreadable: start over
  }
}

function startFight(fight: Fight, builds: Build[], hero?: { hp: number; stats: Unit['stats'] }): void {
  remember(SEEN_KEY, '1');
  const battle = createBrawl(fight, builds, hero);
  enemiesDecide(battle);
  session = { fight, builds, battle, hero: battle.units.find((u) => u.id === HERO_ID)!, lessons: fight.first ? [] : null };
  kicking = false;
  blamed = new Set();
  blame = '';
  for (const layer of [popupLayer, fxLayer]) layer.removeChildren().forEach((c) => c.destroy());
  showAttacks();
  save();
}

/** A fight outside a run. The first fight teaches the basics, so no powers. */
function practice(fight: Fight): void {
  if (playing) return;
  startFight(fight, fight.first ? [] : picked);
  closeMenu();
}

/** The fight in the run's current room, with the run's HP and stats. */
function startRoomFight(): void {
  const r = run!;
  startFight(FIGHTS.find((f) => f.name === currentRoom(r)!.encounter)!, BUILDS.filter((b) => r.powers.includes(b.id)), { hp: r.hp, stats: heroStats(r) });
}

/** After the last blow: back to the run (map, level-up or its end), or to the menu after practice. */
function endFight(): void {
  const { battle, hero, fight } = session!;
  const won = battleResult(battle) === 'won';
  session = null;
  if (run?.state === 'fight') {
    const level = run.level;
    const reward = run.act.rewards[currentRoom(run)!.type as 'fight'];
    finishFight(run, won ? hero.hp : 0);
    const state = run.state as Run['state']; // changed by finishFight
    note = won ? `Won ${fight.name}: +${reward.gold} gold, +${reward.xp} XP${run.level > level ? ', level up!' : ''}` : '';
    if (state === 'lost') result = `Run over on floor ${currentRoom(run)!.floor + 1}: ${fight.name} beat you. ${blame}`;
    if (state === 'won') result = `Run cleared! The boss fell with ${run.hp} HP left in you.`;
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
  const done = structuredClone(battle);
  startChoices(done, [choice]);
  const turn = { player: [...teamSteps(done, 'player')], enemy: [...teamSteps(done, 'enemy')] };
  for (const _ of endTick(done));
  if (session.lessons) session.lessons = learn(session.lessons, choice, [...turn.player, ...turn.enemy].flat());
  if (!battleResult(done)) enemiesDecide(done);
  save(done);

  const { effect } = choice.action;
  if ((effect?.type === 'line' || choice.action.id === 'kick') && choice.dir !== undefined) {
    const last = effect?.type === 'line' ? lineTargets(battle, hero, effect, choice.dir).at(-1) : undefined;
    heroStrike(fxLayer, app.ticker, hero, choice.dir, last && hexDistance(last, hero.pos) > 1 ? tileCenter(last) : null, choice.action.tags?.includes('spell') ? 0xff8a3c : 0xbfe0ff);
  }
  startChoices(battle, [choice]);
  await play('player', plan(turn.player, MAX_MS.player));
  await play('enemy', plan(turn.enemy, MAX_MS.enemy));
  acting = null;
  shown = [...endTick(battle)];
  feedback(shown);
  render();
  const over = battleResult(battle);
  if (over) {
    hurry = false; // skipping to the end still shows the end
    await until(performance.now() + END_MS);
  } else {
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
    if (e.type === 'move' || (e.type === 'hit' && e.hits.length === 0)) continue;
    spawnPopups(popupLayer, app.ticker, e, battle.units.find((u) => u.id === e.unitId)?.pos);
    if (e.type !== 'hit' && e.type !== 'strike') continue;
    const hurt = e.hits.filter((h) => h.unitId === HERO_ID).reduce((sum, h) => sum + h.damage, 0);
    if (e.type === 'strike' && e.pos) boom(fxLayer, app.ticker, e.pos);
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
    if (kicking !== (id === 'kick')) return [];
    const at = id === 'brace' ? hero.pos : choiceTile(hero, choice);
    const all: Hex[] = effect?.type === 'line' ? lineTargets(battle, hero, effect, choice.dir!) : at ? [at] : [];
    const tiles = all.filter((t) => !taken.has(hexKey(t)));
    if (tiles.length === 0) return [];
    for (const t of tiles) taken.add(hexKey(t));
    const o = preview(battle, choice);
    const tap: Omit<Tap, 'tile'> = {
      kind: id === 'brace' ? 'self' : id === 'dash' ? 'dash' : id === 'step' ? 'move' : 'attack',
      cost: price(o),
      gain: gain(choice, o),
      dealt: o.dealt,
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
  if (o.booms) return o.booms > 1 ? `${o.booms} BOOM` : 'BOOM';
  return o.dazed ? 'DAZE' : '';
}

/** The top bar while a tile is hovered: no exact numbers, except your own HP with the learning aid on. */
function describe(choice: Choice, o: Outcome): string {
  const parts = [
    ...(numbers ? [o.hpLost ? `you lose ${o.hpLost} HP` : 'no damage to you', ...(o.healed ? [`heal ${o.healed}`] : [])] : []),
    ...(o.hit ? [`hits ${o.hit} ${o.hit > 1 ? 'enemies' : 'enemy'}`] : []),
    ...(o.dazed ? [`${o.dazed} dazed`] : []),
    ...(o.momentum ? [`${o.momentum > 0 ? '+' : ''}${o.momentum} Momentum`] : []),
  ];
  return [titleCase(choice.action.id), parts.join(' · ')].filter(Boolean).join(': ');
}

function hint(): string {
  if (!session) return '';
  if (kicking) return 'Pick a direction to kick';
  const where = run ? `Floor ${currentRoom(run)!.floor + 1}: ` : '';
  return blame || [`${where}${session.fight.name} · turn ${session.battle.tick + 1}`, ...session.builds.map((b) => b.name)].join(' · ');
}

function showCard(card: Card | null): void {
  el('card').hidden = !card;
  if (card) el('card').replaceChildren(...[card.title, ...card.lines].map((text, i) => Object.assign(document.createElement(i ? 'p' : 'b'), { textContent: text })));
}

function inspect(thing: Unit | Obstacle | null): void {
  if (playing) return;
  handles?.inspect(thing && 'id' in thing ? thing : null);
  showCard(thing && cardFor(thing));
}

function render(): void {
  arena.visible = fxLayer.visible = popupLayer.visible = !!session;
  mapLayer.visible = !session && run?.state === 'map';
  // Hidden, not removed, so the board keeps its size.
  for (const id of ['momentum', 'attacks', 'kick', 'unleash', 'brace']) el(id).style.visibility = session ? '' : 'hidden';
  if (session) renderFight();
  else if (run?.state === 'map') renderMap();
}

function meter(hp: number, max: number): void {
  el('hp').querySelector('div')!.style.width = `${(hp / max) * 100}%`;
  el('hp').querySelector('span')!.textContent = `${hp} HP`;
}

function renderMap(): void {
  const r = run!;
  const stats = heroStats(r);
  drawMap(mapLayer, r, app.screen.width, app.screen.height, pickRoom);
  meter(r.hp, stats.maxHp);
  const potions = r.potions.map((a) => `${a.potion.name} (${a.fightsLeft})`);
  // The room key goes last: on a narrow screen it's the part that can be cut off.
  el('info').textContent = [note, `Level ${r.level + 1} (${r.xp}/${xpToNext(r.growth, r.level)} XP)`, `${r.gold} gold`, ...potions, note ? '' : 'Rooms: F fight, E elite, H rest, S shop, B boss'].filter(Boolean).join(' · ');
  el('coach').hidden = true;
}

function renderFight(): void {
  const { battle, hero } = session!;
  const free = !playing && !battleResult(battle);
  const choices = free ? legalChoices(battle, hero) : [];
  handles = drawBrawl(arena, staged ? { ...battle, units: staged.units, obstacles: staged.obstacles } : battle, app.screen.width, app.screen.height, { taps: free ? taps(choices) : [], events: shown, waiting: free, hp: staged?.hp ?? null, acting, acted, blamed, onInspect: inspect });
  for (const layer of [popupLayer, fxLayer]) {
    layer.position.copyFrom(arena.position);
    layer.scale.copyFrom(arena.scale);
  }

  meter(staged?.hp.get(HERO_ID) ?? hero.hp, hero.stats.maxHp);
  el('momentum').innerHTML = Array.from({ length: MAX_MOMENTUM }, (_, i) => `<i class="${i < hero.momentum ? 'on' : ''}"></i>`).join('');
  el('info').textContent = hint();
  const lesson = session!.lessons && currentLesson(session!.lessons);
  el('coach').hidden = !lesson;
  el('coach').querySelector('span')!.textContent = lesson ?? '';

  for (const b of el('attacks').children) b.setAttribute('aria-pressed', String(!kicking && b.id === chosen));

  const label = (id: string, name: string, note: string, usable: boolean, cost = '') => {
    const b = el(id);
    b.innerHTML = `${name}${cost ? ` <b class="cost">${cost}</b>` : ''}<small>${note}</small>`;
    b.setAttribute('aria-disabled', String(!usable));
  };
  const find = (id: string) => choices.find((c) => c.action.id === id);
  const outcome = (c: Choice | undefined) => (c ? preview(battle, c) : undefined);
  const wait = cooldownLeft(battle, hero, hero.skills.find((a) => a.id === 'kick')!);
  label('kick', 'Kick', wait ? `ready in ${wait}` : 'push them into things', !!find('kick'));
  el('kick').setAttribute('aria-pressed', String(kicking));
  const [unleash, brace] = [find('unleash'), find('brace')];
  const [u, b] = [outcome(unleash), outcome(brace)];
  label('unleash', 'Unleash', u ? '30 to all within 2' : hero.momentum < MAX_MOMENTUM ? 'needs full Momentum' : 'nobody near', !!u, u && price(u));
  label('brace', 'Brace', 'half damage this turn', !!b, b && price(b));
}

/** A button per attack: which one a tap uses. */
function showAttacks(): void {
  const { hero, builds } = session!;
  const attacks = hero.skills.filter((a) => a.effect?.type === 'line');
  chosen = attacks[0]?.id ?? '';
  el('attacks').replaceChildren(
    ...attacks.map((a) => {
      const b = Object.assign(document.createElement('button'), { id: a.id, textContent: titleCase(a.id) });
      b.append(Object.assign(document.createElement('small'), { textContent: a.tags?.join(', ') }));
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
      if (c) handles?.preview(preview(session!.battle, c).dealt);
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
  if (session || r?.state === 'map') {
    el('menu').hidden = true;
    render();
    return;
  }
  render();
  if (r?.state === 'levelUp') {
    const stats = heroStats(r);
    drawChoice(el('menu'), `Level ${r.level - r.pendingLevels + 2}! Pick one`, [`${r.hp}/${stats.maxHp} HP · Power ${stats.power} · Defense ${stats.defense} · Lifesteal ${stats.lifesteal}%`],
      r.offer.map((m, i) => ({ name: modifierText(m), note: modifierNote(m), onClick: () => betweenFights(() => pickLevelUp(r, i)) })));
  } else if (r?.state === 'shop') {
    drawChoice(el('menu'), `Shop · ${r.gold} gold`, ['Potions are drunk at once and last 3 fights.'],
      r.growth.potions.map((p) => {
        const sold = !r.stock.includes(p.id);
        return { name: p.name, note: `${p.modifiers.map(modifierText).join(', ')} · ${sold ? 'sold' : `${p.price} gold`}`, disabled: sold || r.gold < p.price, onClick: () => betweenFights(() => buyPotion(r, p.id)) };
      }),
      { name: 'Leave', note: '', onClick: () => betweenFights(() => leaveShop(r)) });
  } else return openMenu();
  el('menu').hidden = false;
}

function betweenFights(act: () => void): void {
  act();
  save();
  show();
}

// --- The menu -----------------------------------------------------------------------------------

function closeMenu(): void {
  el('menu').hidden = true;
  show();
}

function openMenu(): void {
  if (playing) return;
  showCard(null);
  const r = run;
  drawMenu(el('menu'), {
    newcomer: !recall(SEEN_KEY) && !r && !session,
    result,
    run: r && `Floor ${(currentRoom(r)?.floor ?? 0) + 1} of ${r.act.floors + 1} · ${r.powers.length ? BUILDS.filter((b) => r.powers.includes(b.id)).map((b) => b.name).join(', ') : 'no powers'}`,
    practice: !r && session ? session.fight.name : null,
    picked,
    numbers,
    onNumbers: () => {
      numbers = !numbers;
      remember(NUMBERS_KEY, numbers ? '1' : '');
      openMenu();
    },
    onPick: (builds) => {
      picked = builds;
      remember(POWERS_KEY, builds.map((b) => b.id).join(','));
      openMenu();
    },
    onStartRun: () => {
      run = newRun(ACT_1, GROWTH, Date.now() >>> 0, HERO_STATS, picked.map((b) => b.id));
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
      if (!confirm('Abandon this run? It ends here.')) return;
      run = null;
      session = null;
      result = 'Run abandoned.';
      save();
      openMenu();
    },
    onSkipIntro: () => {
      remember(SEEN_KEY, '1');
      openMenu();
    },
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
