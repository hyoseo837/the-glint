// The "Momentum brawl" prototype (proto.html): one tap is one full turn. Time only moves when the player acts.

import { Application, Container } from 'pixi.js';
import { BUILDS, type Build, FIGHTS, type Fight, HERO_ID, attackLines, createBrawl, titleCase } from './content/brawl.ts';
import { type Battle, type Obstacle, type Team, type TickEvent, type Unit, battleResult, cooldownLeft, endTick, lineTargets, teamSteps } from './logic/battle.ts';
import { type Hex, hexDistance } from './logic/hex.ts';
import { hexKey } from './logic/path.ts';
import { MAX_MOMENTUM } from './logic/triggers.ts';
import { type Choice, type Outcome, choiceTile, enemiesDecide, legalChoices, preview, startChoices } from './logic/turn.ts';
import { BUTTON_CARDS, type Card, cardFor } from './proto/cards.ts';
import { currentLesson, learn } from './proto/coach.ts';
import { drawMenu } from './proto/menu.ts';
import { type Beat, type Before, MAX_MS, advance, isBoom, lookBefore, plan } from './proto/playback.ts';
import { tileCenter } from './render/battleView.ts';
import { boom, enemyStrike, heroStrike } from './render/brawlMotion.ts';
import { type BrawlHandles, type Tap, drawBrawl } from './render/brawlView.ts';
import { hoverableElement } from './render/hover.ts';
import { spawnPopups } from './render/popups.ts';

/** How long the player's own action is shown, at least. */
const PLAYER_MS = 140;
const AFTER_MS = 100;
/** Taps this soon after a turn has played were probably meant to skip it. */
const STRAY_MS = 150;
/** After the last blow, before the result. */
const END_MS = 800;
const SHAKE_MS = 200;
const SAVE_KEY = 'glint-brawl';
const SEEN_KEY = 'glint-brawl-seen';
const WON_KEY = 'glint-brawl-won';
const SAVE_VERSION = 4;

interface Session {
  fight: Fight;
  builds: Build[];
  battle: Battle;
  hero: Unit;
  /** Lessons done so far, in the first fight. Null: no lessons. */
  lessons: string[] | null;
}

let session: Session | null = null;
/** Picked in the menu, for the next fight. */
let picked: Build[] = [];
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
/** Streaks and popups, on top of the board. */
const fxLayer = new Container();
const popupLayer = new Container();
fxLayer.eventMode = popupLayer.eventMode = 'none';
app.stage.addChild(arena, fxLayer, popupLayer);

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

function save(battle: Battle): void {
  if (!session) return;
  const { fight, builds, lessons } = session;
  remember(SAVE_KEY, JSON.stringify({ v: SAVE_VERSION, fight: fight.name, builds: builds.map((b) => b.id), lessons, battle }));
}

function load(): void {
  try {
    const data = JSON.parse(recall(SAVE_KEY) ?? 'null');
    const fight = FIGHTS.find((f) => f.name === data?.fight);
    if (data?.v !== SAVE_VERSION || !fight) return;
    const battle = data.battle as Battle;
    const hero = battle.units.find((u) => u.id === HERO_ID);
    if (!hero || battleResult(battle)) return;
    const builds = BUILDS.filter((b) => data.builds.includes(b.id));
    if (!fight.first) picked = builds;
    session = { fight, builds, battle, hero, lessons: data.lessons };
  } catch {
    forget(SAVE_KEY); // unreadable: start over
  }
}

function startFight(fight: Fight): void {
  if (playing) return;
  remember(SEEN_KEY, '1');
  const builds = fight.first ? [] : [...picked]; // the first fight teaches the basics, so no powers
  const battle = createBrawl(fight, builds);
  enemiesDecide(battle);
  session = { fight, builds, battle, hero: battle.units.find((u) => u.id === HERO_ID)!, lessons: fight.first ? [] : null };
  kicking = false;
  blamed = new Set();
  blame = '';
  for (const layer of [popupLayer, fxLayer]) layer.removeChildren().forEach((c) => c.destroy());
  showAttacks();
  save(battle);
  closeMenu();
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
  if (battleResult(done)) forget(SAVE_KEY);
  else {
    enemiesDecide(done);
    save(done);
  }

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
  const result = battleResult(battle);
  if (result) {
    if (result === 'won') remember(WON_KEY, '1');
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
  render();
  if (result) openMenu();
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
      onTap: () => void take(choice),
      onHover: (over) => (el('info').textContent = over ? describe(choice, o) : hint()),
    };
    // A piercing attack can be tapped anywhere along its line; the numbers go on the first tile.
    return tiles.map((tile, i) => (i === 0 ? { ...tap, tile } : { ...tap, tile, cost: '', gain: '' }));
  });
}

const price = (o: Outcome) => (o.dies ? 'DEATH' : o.hpLost ? `-${o.hpLost}` : '');

function gain({ action: { id, effect } }: Choice, o: Outcome): string {
  if (o.kills) return `${o.kills} KO`;
  if (effect?.type !== 'line' && id !== 'kick') return id !== 'brace' && o.booms ? 'BOOM' : '';
  if (o.booms) return o.booms > 1 ? `${o.booms} BOOM` : 'BOOM';
  return o.dazed ? 'DAZE' : o.damage ? String(o.damage) : '';
}

function describe(choice: Choice, o: Outcome): string {
  const parts = [
    o.dies ? 'this kills you' : o.hpLost ? `you lose ${o.hpLost} HP` : 'no damage to you',
    ...(o.hit ? [`${o.damage} damage to ${o.hit} ${o.hit > 1 ? 'enemies' : 'enemy'}`] : []),
    ...(o.kills ? [`${o.kills} KO`] : []),
    ...(o.dazed ? [`${o.dazed} dazed`] : []),
    ...(o.healed ? [`heal ${o.healed}`] : []),
    ...(o.momentum ? [`${o.momentum > 0 ? '+' : ''}${o.momentum} Momentum`] : []),
  ];
  return `${titleCase(choice.action.id)}: ${parts.join(' · ')}`;
}

function hint(): string {
  if (!session) return '';
  if (kicking) return 'Pick a direction to kick';
  return blame || [`${session.fight.name} · turn ${session.battle.tick + 1}`, ...session.builds.map((b) => b.name)].join(' · ');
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
  if (!session) return;
  const { battle, hero } = session;
  const free = !playing && !battleResult(battle);
  const choices = free ? legalChoices(battle, hero) : [];
  handles = drawBrawl(arena, staged ? { ...battle, units: staged.units, obstacles: staged.obstacles } : battle, app.screen.width, app.screen.height, { taps: free ? taps(choices) : [], events: shown, waiting: free, hp: staged?.hp ?? null, acting, acted, blamed, onInspect: inspect });
  for (const layer of [popupLayer, fxLayer]) {
    layer.position.copyFrom(arena.position);
    layer.scale.copyFrom(arena.scale);
  }

  const hp = el('hp');
  const heroHp = staged?.hp.get(HERO_ID) ?? hero.hp;
  hp.querySelector('div')!.style.width = `${(heroHp / hero.stats.maxHp) * 100}%`;
  hp.querySelector('span')!.textContent = `${heroHp} HP`;
  el('momentum').innerHTML = Array.from({ length: MAX_MOMENTUM }, (_, i) => `<i class="${i < hero.momentum ? 'on' : ''}"></i>`).join('');
  el('info').textContent = hint();
  const lesson = session.lessons && currentLesson(session.lessons);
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
  label('unleash', 'Unleash', u ? `hits ${u.hit}${u.kills ? `, ${u.kills} KO` : ''}` : hero.momentum < MAX_MOMENTUM ? 'needs full Momentum' : 'nobody near', !!u, u && price(u));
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
  hoverableElement(el(id), {
    over: () => !playing && showCard(BUTTON_CARDS[id]!),
    out: () => showCard(null),
    tap: () => {
      if (stray) return;
      const choice = session && !playing && !battleResult(session.battle) && legalChoices(session.battle, session.hero).find((c) => c.action.id === id);
      if (id === 'kick') {
        kicking = !!choice && !kicking;
        render();
      } else if (choice) void take(choice);
    },
  });
}
el('skip').onclick = () => {
  if (!session || playing) return;
  session.lessons = null;
  save(session.battle);
  render();
};

// --- The menu -----------------------------------------------------------------------------------

function closeMenu(): void {
  el('menu').hidden = true;
  render();
}

function openMenu(): void {
  if (playing) return;
  showCard(null);
  const result = session && battleResult(session.battle);
  drawMenu(el('menu'), {
    newcomer: !recall(SEEN_KEY) && !session,
    hasWon: !!recall(WON_KEY),
    result: session && result ? (result === 'won' ? `You won ${session.fight.name} in ${session.battle.tick} turns, with ${session.hero.hp} HP left` : `${session.fight.name} beat you on turn ${session.battle.tick}. ${blame}`) : null,
    current: session && !result ? session.fight.name : null,
    picked,
    onPick: (builds) => {
      picked = builds;
      openMenu();
    },
    onFight: startFight,
    onBack: closeMenu,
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
  const attack = el('attacks').children[Number(e.key) - 1];
  if (attack && el('menu').hidden && !stray) choose(attack.id);
  if (e.key === 'Escape' && kicking) {
    kicking = false;
    render();
  }
});
if (session) {
  showAttacks();
  render();
} else openMenu();
