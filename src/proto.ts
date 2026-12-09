// The "Momentum brawl" prototype (proto.html): one tap is one full turn. Time only moves when the player acts.

import { Application, Container } from 'pixi.js';
import { BUILDS, type Build, FIGHTS, type Fight, HERO_ID, MAX_BUILDS, type Mode, createBrawl } from './content/brawl.ts';
import { type Battle, type TickEvent, type Unit, battleResult, cooldownLeft, endTick, isFree, teamSteps } from './logic/battle.ts';
import { MAX_MOMENTUM } from './logic/triggers.ts';
import { type Choice, type Outcome, choiceTile, enemiesDecide, legalChoices, preview, startChoices } from './logic/turn.ts';
import { type Tap, drawBrawl } from './render/brawlView.ts';
import { spawnPopups } from './render/popups.ts';

/** How long the player's part of a turn is shown, then the enemies'. */
const PLAYER_MS = 140;
const ENEMY_MS = 220;
/** After the last blow, before the result. */
const END_MS = 800;
const SHAKE_MS = 200;
const SAVE_KEY = 'glint-brawl';
const SAVE_VERSION = 1;

interface Session {
  fight: Fight;
  mode: Mode;
  builds: Build[];
  battle: Battle;
  hero: Unit;
}

let session: Session | null = null;
/** Picked in the menu, for the next fight (the mode also applies to the current one). */
let mode: Mode = 'fight';
let picked: Build[] = [];
let shoving = false;
let playing = false;
let shown: TickEvent[] = [];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const app = new Application();
await app.init({ resizeTo: el('board'), background: 0x15151c, antialias: true, autoDensity: true, resolution: window.devicePixelRatio });
el('board').appendChild(app.canvas);
const arena = new Container();
const popupLayer = new Container();
popupLayer.eventMode = 'none';
app.stage.addChild(arena, popupLayer);

// --- Saving: after every turn, so closing the page at any point loses nothing -------------------

function save(): void {
  if (!session) return;
  const { fight, builds, battle } = session;
  const data = { v: SAVE_VERSION, fight: fight.name, mode: session.mode, builds: builds.map((b) => b.id), battle };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Storage blocked or full: play on without saving.
  }
}

function load(): void {
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null');
    const fight = FIGHTS.find((f) => f.name === data?.fight);
    if (data?.v !== SAVE_VERSION || !fight) return;
    const battle = data.battle as Battle;
    const hero = battle.units.find((u) => u.id === HERO_ID);
    if (!hero || battleResult(battle)) return;
    mode = data.mode;
    picked = BUILDS.filter((b) => data.builds.includes(b.id));
    session = { fight, mode, builds: [...picked], battle, hero };
  } catch {
    localStorage.removeItem(SAVE_KEY); // unreadable: start over
  }
}

function startFight(fight: Fight, builds: Build[]): void {
  if (playing) return;
  const battle = createBrawl(fight, mode, builds);
  enemiesDecide(battle);
  session = { fight, mode, builds: [...builds], battle, hero: battle.units.find((u) => u.id === HERO_ID)! };
  shoving = false;
  popupLayer.removeChildren().forEach((c) => c.destroy());
  save();
  closeMenu();
}

// --- A turn -------------------------------------------------------------------------------------

async function take(choice: Choice): Promise<void> {
  if (!session || playing || battleResult(session.battle)) return;
  const { battle } = session;
  playing = true;
  shoving = false;
  startChoices(battle, [choice]);
  shown = [...teamSteps(battle, 'player')];
  feedback(shown);
  render();
  await sleep(PLAYER_MS);

  shown = [...teamSteps(battle, 'enemy'), ...endTick(battle)];
  const result = battleResult(battle);
  if (result) localStorage.removeItem(SAVE_KEY);
  else {
    enemiesDecide(battle);
    save();
  }
  feedback(shown);
  render();
  if (result) await sleep(END_MS);
  else if (shown.length > 0) await sleep(ENEMY_MS);
  shown = [];
  playing = false;
  render();
  if (result) openMenu();
}

/** Popups and the shake. Everything that hit the hero at once is one number. */
function feedback(events: TickEvent[]): void {
  const { battle, hero } = session!;
  let hurt = 0;
  let dealt = false;
  for (const e of events) {
    if (e.type === 'move') continue;
    if (e.type === 'hit') {
      const onHero = e.hits.filter((h) => h.unitId === HERO_ID);
      hurt += onHero.reduce((sum, h) => sum + h.damage, 0);
      dealt ||= e.hits.length > onHero.length;
      if (onHero.length || e.hits.length === 0) continue;
    }
    spawnPopups(popupLayer, app.ticker, e, battle.units.find((u) => u.id === e.unitId)?.pos);
  }
  if (hurt > 0) {
    const hit = { unitId: HERO_ID, pos: hero.pos, damage: hurt, crit: false, interrupted: false, killed: hero.hp <= 0, statuses: [], knockedTo: null };
    spawnPopups(popupLayer, app.ticker, { type: 'hit', unitId: '', actionId: '', tiles: [], hits: [hit], healed: 0 });
  }
  if (hurt > 0) shake(Math.min(16, 6 + hurt / 5));
  else if (dealt) shake(4);
}

function shake(px: number): void {
  if (reducedMotion.matches) return;
  const born = performance.now();
  const update = () => {
    const age = performance.now() - born;
    const left = Math.max(0, 1 - age / SHAKE_MS);
    arena.pivot.set((Math.sin(age / 14) * px * left) / arena.scale.x, 0);
    if (left === 0) app.ticker.remove(update);
  };
  app.ticker.add(update);
}

// --- Showing it ---------------------------------------------------------------------------------

/** What each tappable tile does right now. */
function taps(choices: Choice[]): Tap[] {
  const { battle, hero } = session!;
  return choices.flatMap((choice): Tap[] => {
    const id = choice.action.id;
    const tile = id === 'brace' ? hero.pos : choiceTile(hero, choice);
    if (!tile || shoving !== (id === 'shove')) return [];
    // Walking: an empty neighbor is a step, never a swing at thin air.
    if (id === 'swing' && session!.mode === 'walk' && isFree(battle, tile)) return [];
    const o = preview(battle, choice);
    const gain = o.kills ? `${o.kills} KO` : o.hit > 0 && id !== 'brace' ? `${o.damage}` : '';
    const kind = id === 'brace' ? 'self' : id === 'dash' ? 'dash' : id === 'step' ? 'move' : 'attack';
    return [{ tile, kind, cost: price(o), gain, onTap: () => void take(choice), onHover: (over) => (el('info').textContent = over ? describe(choice, o) : hint()) }];
  });
}

const price = (o: Outcome) => (o.dies ? 'DEATH' : o.hpLost ? `-${o.hpLost}` : '');

function describe(choice: Choice, o: Outcome): string {
  const lunging = choice.action.id === 'swing' && session!.mode === 'fight' && isFree(session!.battle, choiceTile(session!.hero, choice)!);
  const parts = [
    o.dies ? 'this kills you' : o.hpLost ? `you lose ${o.hpLost} HP` : 'no damage to you',
    ...(o.hit ? [`${o.damage} damage to ${o.hit}`] : []),
    ...(o.kills ? [`${o.kills} KO`] : []),
    ...(o.healed ? [`heal ${o.healed}`] : []),
    ...(o.momentum ? [`${o.momentum > 0 ? '+' : ''}${o.momentum} Momentum`] : []),
  ];
  const name = lunging ? 'lunge' : choice.action.id;
  return `${name[0]!.toUpperCase()}${name.slice(1)}: ${parts.join(' · ')}`;
}

const hint = () =>
  !session
    ? ''
    : shoving
      ? 'Pick a direction to shove'
      : `${session.fight.name} · turn ${session.battle.tick + 1} · ${[session.mode === 'fight' ? 'Fight to move' : 'Walk freely', ...session.builds.map((b) => b.name)].join(', ')}`;

function render(): void {
  if (!session) return;
  const { battle, hero } = session;
  const free = !playing && !battleResult(battle);
  const choices = free ? legalChoices(battle, hero) : [];
  drawBrawl(arena, battle, app.screen.width, app.screen.height, { taps: free ? taps(choices) : [], events: shown, danger: !shown.length || !battle.units.some((u) => shown.some((e) => e.unitId === u.id && u.team === 'enemy')) });
  popupLayer.position.copyFrom(arena.position);
  popupLayer.scale.copyFrom(arena.scale);

  const hp = el('hp');
  hp.querySelector('div')!.style.width = `${(hero.hp / hero.stats.maxHp) * 100}%`;
  hp.querySelector('span')!.textContent = `${hero.hp} HP`;
  el('momentum').innerHTML = Array.from({ length: MAX_MOMENTUM }, (_, i) => `<i class="${i < hero.momentum ? 'on' : ''}"></i>`).join('');
  el('info').textContent = hint();

  const label = (id: string, name: string, note: string, choice: Choice | undefined, cost = '') => {
    const b = el<HTMLButtonElement>(id);
    b.innerHTML = `${name}${cost ? ` <b class="cost">${cost}</b>` : ''}<small>${note}</small>`;
    b.disabled = !choice;
  };
  const find = (id: string) => choices.find((c) => c.action.id === id);
  const outcome = (c: Choice | undefined) => (c ? preview(battle, c) : undefined);
  const shove = hero.skills.find((a) => a.id === 'shove')!;
  const wait = cooldownLeft(battle, hero, shove);
  label('shove', 'Shove', wait ? `ready in ${wait}` : 'push them into things', find('shove'));
  el('shove').setAttribute('aria-pressed', String(shoving));
  const [unleash, brace] = [find('unleash'), find('brace')];
  const [u, b] = [outcome(unleash), outcome(brace)];
  label('unleash', 'Unleash', u ? `hits ${u.hit}${u.kills ? `, ${u.kills} KO` : ''}` : hero.momentum < MAX_MOMENTUM ? 'needs full Momentum' : 'nobody near', unleash, u && price(u));
  label('brace', 'Brace', 'half damage this turn', brace, b && price(b));
}

el('shove').onclick = () => {
  shoving = !shoving;
  render();
};
for (const id of ['unleash', 'brace']) {
  el(id).onclick = () => {
    const choice = session && !playing && legalChoices(session.battle, session.hero).find((c) => c.action.id === id);
    if (choice) void take(choice);
  };
}

// --- The menu -----------------------------------------------------------------------------------

function closeMenu(): void {
  el('menu').hidden = true;
  if (session && session.mode !== mode && !battleResult(session.battle)) {
    session.mode = mode;
    session.hero.skills = createBrawl(session.fight, mode, session.builds).units.find((u) => u.id === HERO_ID)!.skills;
    save();
  }
  render();
}

function openMenu(): void {
  if (playing) return;
  const result = session && battleResult(session.battle);
  const root = document.createElement('div');
  const add = (html: string) => root.insertAdjacentHTML('beforeend', html);
  const row = (buttons: { html: string; pressed?: boolean; disabled?: boolean; onClick: () => void }[]) => {
    const div = document.createElement('div');
    div.className = 'row';
    for (const { html, pressed, disabled, onClick } of buttons) {
      const b = document.createElement('button');
      b.innerHTML = html;
      if (pressed !== undefined) b.setAttribute('aria-pressed', String(pressed));
      b.disabled = disabled ?? false;
      b.onclick = onClick;
      div.append(b);
    }
    root.append(div);
  };
  const again = (change: () => void) => () => {
    change();
    openMenu();
  };

  if (session && result) {
    add(`<h2>${result === 'won' ? `You won ${session.fight.name} in ${session.battle.tick} turns, with ${session.hero.hp} HP left` : `${session.fight.name} beat you on turn ${session.battle.tick}`}</h2>`);
  } else if (session) row([{ html: `Back to ${session.fight.name}`, onClick: closeMenu }]);
  else
    add(`<h2>Momentum brawl (prototype)</h2>
      <p>Tap once: you act, then every enemy acts. Red tiles get hit this turn (outlined ones, next turn). Red numbers are the HP a tap costs you; yellow is what you get.</p>
      <p>Orange: attack. Green: dash through enemies, for 2 Momentum. Blue: step. Yourself: brace. Hitting and getting hit earns Momentum; kills heal 3.</p>`);

  add('<h2>Movement</h2>');
  row([
    { html: 'Fight to move<small>lunge at enemies or dash</small>', pressed: mode === 'fight', onClick: again(() => (mode = 'fight')) },
    { html: 'Walk freely<small>step anywhere, or dash</small>', pressed: mode === 'walk', onClick: again(() => (mode = 'walk')) },
  ]);
  add(`<h2>Build (up to ${MAX_BUILDS}, for the next fight)</h2>`);
  row(
    BUILDS.map((b) => {
      const on = picked.includes(b);
      return { html: `${b.name}<small>${b.text}</small>`, pressed: on, disabled: !on && picked.length >= MAX_BUILDS, onClick: again(() => (picked = on ? picked.filter((p) => p !== b) : [...picked, b])) };
    }),
  );
  add('<h2>Start a fight</h2>');
  row(FIGHTS.map((f) => ({ html: `${f.name}<small>${Object.entries(f.enemies).map(([k, at]) => `${at.length} ${k}${at.length > 1 ? 's' : ''}`).join(', ')}</small>`, onClick: () => startFight(f, picked) })));
  el('menu').replaceChildren(root);
  el('menu').hidden = false;
}
el('open-menu').onclick = openMenu;

load();
app.renderer.on('resize', render);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && shoving) {
    shoving = false;
    render();
  }
});
if (session) render();
else openMenu();
