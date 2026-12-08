// Browser entry point: wires the battle logic to the view and to player input.

import { Application, Container, Text } from 'pixi.js';
import { BASH, REND, SLASH, STEP } from './content/actions.ts';
import { ACT_1 } from './content/acts.ts';
import { ENCOUNTERS } from './content/encounters.ts';
import { GROWTH } from './content/growth.ts';
import { HERO } from './content/units.ts';
import { arrowDirection } from './input/arrows.ts';
import { chooseAction } from './logic/ai.ts';
import {
  type ActionDef,
  type Battle,
  battleResult,
  cooldownLeft,
  createBattle,
  effectiveWindup,
  getUnit,
  hitTiles,
  idleUnits,
  inArena,
  isFreeToAct,
  moveTargets,
  startAction,
  type TickEvent,
  tickSteps,
  type Unit,
} from './logic/battle.ts';
import { type Direction, type Hex, HEX_DIRECTIONS, hexAdd, hexBoard, hexDirection, hexEquals } from './logic/hex.ts';
import { xpToNext } from './logic/growth.ts';
import { createRng } from './logic/random.ts';
import {
  buyPotion,
  currentRoom,
  enterRoom,
  finishFight,
  heroStats,
  leaveShop,
  newRun,
  nextRooms,
  pickLevelUp,
  type Run,
} from './logic/run.ts';
import { BASE_STATS } from './logic/stats.ts';
import { drawBattle, type TileInput } from './render/battleView.ts';
import { drawMap } from './render/mapView.ts';
import { drawMenu, type MenuOption, modifierText } from './render/menuView.ts';
import { spawnPopups } from './render/popups.ts';

const PLAYER_ID = 'hero';
/** Pause between automatic ticks while the player is committed to an action. */
const TICK_MS = 300;
/** How long each unit's action is shown before the next one resolves. Later: animation length. */
const EVENT_MS = 450;
/** Same, for a step: moves need less reading time than hits. */
const MOVE_EVENT_MS = 250;
/** Screen shake: how long, and how far in pixels when the player is hurt / an enemy is interrupted / an enemy is hurt. */
const SHAKE_MS = 220;
const SHAKE_PX = { hurt: 12, interrupt: 8, hit: 4 };
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Player skills: press the key (or tap the button), then pick a direction. */
const SKILLS = [
  { key: 'KeyA', label: 'A: slash', action: SLASH },
  { key: 'KeyS', label: 'S: bash (breaker, knockback)', action: BASH },
  { key: 'KeyD', label: 'D: rend (chip, bleed)', action: REND },
];

let run: Run;
/** HP restored by the last heal room, shown on the map until the next room. */
let healed = 0;
/** The current room's fight; only meaningful while run.state is 'fight'. */
let battle: Battle;
let hero: Unit;
/** Skill waiting for a direction, or null when the next direction input is a step. */
let aiming: ActionDef | null = null;
/** True while a tick is being played back; input waits until it's done. */
let playing = false;
/** The action being shown right now, if any. */
let shownEvent: TickEvent | undefined;
/** Learning aid: show what enemies intend (threat tiles, action text) instead of leaving it to their postures. */
let showIntent = true;
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Idle enemies decide before the player does, so the player can read and react. */
function startEnemyActions(): void {
  for (const unit of idleUnits(battle)) {
    if (unit.team !== 'enemy') continue;
    const choice = chooseAction(battle, unit);
    if (choice) startAction(battle, unit.id, choice.action, choice.dir);
  }
}

const app = new Application();
await app.init({ resizeTo: window, background: 0x15151c, antialias: true });
document.body.appendChild(app.canvas);

const style = { fill: 0xcccccc, fontSize: 16, fontFamily: 'monospace' };
const arena = new Container();
const mapLayer = new Container();
/** Level-up picks and the shop. */
const menuLayer = new Container();
/** Floating combat text; not cleared on redraw, so popups outlive ticks. */
const popupLayer = new Container();
popupLayer.eventMode = 'none';
const hud = new Text({ text: '', style });
hud.position.set(12, 12);

function button(label: string, y: number, onTap: () => void): Text {
  const b = new Text({ text: `[ ${label} ]`, style: { ...style, fill: 0xffffff } });
  b.position.set(12, y);
  b.eventMode = 'static';
  b.cursor = 'pointer';
  b.on('pointertap', onTap);
  return b;
}
const skillButtons = SKILLS.map((s, i) => button(s.label, 66 + i * 26, () => toggleAim(s.action)));
const actionButtons = [button('wait', 40, wait), ...skillButtons];
// Restarting resumes the fight from its start, like quitting mid-fight will (HP as on entry).
const restartButton = button('R: restart fight', 66 + SKILLS.length * 26 + 16, startFight);
const intentButton = button('', 66 + SKILLS.length * 26 + 42, toggleIntent);
const continueButton = button('Enter: continue', 40, continueRun);
/** Below the map HUD (up to four lines). */
const newRunButton = button('new run', 104, startNewRun);
app.stage.addChild(arena, mapLayer, menuLayer, popupLayer, hud, ...actionButtons, restartButton, intentButton, continueButton, newRunButton);

function startNewRun(): void {
  if (playing) return;
  run = newRun(ACT_1, GROWTH, createRng(Date.now()), { ...BASE_STATS, maxHp: HERO.hp, ...HERO.stats });
  healed = 0;
  render();
}

/** Test link: ?fight=lone-goblin opens that fight directly, as the run's first room. */
function openTestFight(): void {
  const slug = (name: string) => name.toLowerCase().replaceAll(' ', '-');
  const wanted = new URLSearchParams(location.search).get('fight');
  const encounter = wanted && ENCOUNTERS.find((e) => slug(e.name) === slug(wanted));
  if (!encounter) return;
  const room = nextRooms(run)[0]!;
  room.encounter = encounter.name;
  pickRoom(room.id);
}

function pickRoom(id: number): void {
  if (playing || run.state !== 'map') return;
  const hpBefore = run.hp;
  enterRoom(run, id);
  healed = run.hp - hpBefore;
  const type = run.rooms[id]!.type;
  if (type === 'heal' || type === 'shop') render();
  else startFight();
}

/** After a fight ends: back to the map (or the end of the run) with the HP left. */
function continueRun(): void {
  const result = run.state === 'fight' ? battleResult(battle) : null;
  if (playing || !result) return;
  finishFight(run, result === 'won' ? hero.hp : 0);
  popupLayer.removeChildren().forEach((c) => c.destroy());
  render();
}

/** Starts (or restarts) the current room's fight, with the hero's HP from the run. */
function startFight(): void {
  if (playing || run.state !== 'fight') return;
  const name = currentRoom(run)!.encounter;
  const encounter = ENCOUNTERS.find((e) => e.name === name);
  if (!encounter) throw new Error(`Unknown encounter: ${name}`);
  const units = encounter.units.map((u) => (u.id === PLAYER_ID ? { ...u, hp: run.hp, stats: heroStats(run) } : u));
  battle = createBattle(hexBoard(...encounter.board), units, encounter.obstacles);
  hero = getUnit(battle, PLAYER_ID);
  aiming = null;
  popupLayer.removeChildren().forEach((c) => c.destroy());
  startEnemyActions();
  render();
}

function canAct(): boolean {
  return run.state === 'fight' && !playing && isFreeToAct(hero) && !battleResult(battle);
}

function render(): void {
  const inFight = run.state === 'fight';
  const inMenu = run.state === 'levelUp' || run.state === 'shop';
  arena.visible = popupLayer.visible = inFight;
  mapLayer.visible = !inFight && !inMenu;
  menuLayer.visible = inMenu;
  newRunButton.visible = !inFight;
  if (!inFight) for (const b of [...actionButtons, restartButton, intentButton, continueButton]) b.visible = false;
  if (inFight) renderBattle();
  else if (inMenu) renderMenu();
  else renderMap();
}

/** Level, XP, gold, stats and potions: what the run has grown so far. */
function runSummary(): string {
  const stats = heroStats(run);
  const potions = run.potions.map((a) => `${a.potion.name} (${a.fightsLeft} fights)`).join(', ');
  return [
    `Lv ${run.level} (XP ${run.xp}/${xpToNext(GROWTH, run.level)})   HP ${run.hp}/${stats.maxHp}   Gold ${run.gold}`,
    `Power ${stats.power}  Defense ${stats.defense}  Haste ${stats.haste}%  Crit ${stats.critDamage}%` +
      `  Lifesteal ${stats.lifesteal}%  Tenacity ${stats.tenacity}%  CDR ${stats.cooldownReduction}%`,
    ...(potions ? [`Potions: ${potions}`] : []),
  ].join('\n');
}

/** The options of the level-up pick or the shop, numbered in order. */
function menuOptions(): MenuOption[] {
  if (run.state === 'levelUp') {
    return run.offer.map((m, i) => ({ label: modifierText(m), enabled: true, onPick: () => menuPick(() => pickLevelUp(run, i)) }));
  }
  if (run.state !== 'shop') return [];
  return [
    ...GROWTH.potions.map((p) => {
      const inStock = run.stock.includes(p.id);
      const effect = p.modifiers.map(modifierText).join(', ');
      return {
        label: `${p.name}: ${effect} for ${p.fights} fights · ${inStock ? `${p.price} gold` : 'sold'}`,
        enabled: inStock && run.gold >= p.price,
        onPick: () => menuPick(() => buyPotion(run, p.id)),
      };
    }),
    { label: 'leave', enabled: true, key: 'Enter', onPick: () => menuPick(() => leaveShop(run)) },
  ];
}

function menuPick(choose: () => void): void {
  if (playing) return;
  choose();
  render();
}

function renderMenu(): void {
  const title =
    run.state === 'levelUp'
      ? `Level ${run.level - run.pendingLevels + 1}! Pick one`
      : `Shop · ${run.gold} gold · potions are drunk at once`;
  drawMenu(menuLayer, app.screen.width, app.screen.height, title, menuOptions());
  hud.text = `Act 1   ${runSummary()}`;
}

function renderMap(): void {
  drawMap(mapLayer, run, app.screen.width, app.screen.height, pickRoom);
  const status =
    run.state === 'won'
      ? 'Run cleared!   Enter: new run'
      : run.state === 'lost'
        ? `Run over on floor ${currentRoom(run)!.floor + 1}.   Enter: new run`
        : `pick the next room: tap it or press its number${healed ? `   rested: +${healed} HP` : ''}`;
  hud.text = `Act 1   ${status}   (F fight, E elite, H heal, S shop, B boss)\n${runSummary()}`;
}

function renderBattle(): void {
  let input: TileInput | undefined;
  const skill = aiming;
  if (canAct()) {
    input = skill
      ? {
          kind: 'attack',
          tiles: HEX_DIRECTIONS.map((d) => hexAdd(hero.pos, d)).filter((h) => inArena(battle, h)),
          onTap: tapTile,
          preview: (tile) => hitTiles(battle, hero.pos, skill, hexDirection(hero.pos, tile)!),
        }
      : { kind: 'move', tiles: moveTargets(battle, PLAYER_ID), onTap: tapTile };
  }
  drawBattle(arena, battle, app.screen.width, app.screen.height, showIntent, input, shownEvent);
  popupLayer.position.copyFrom(arena.position);
  popupLayer.scale.copyFrom(arena.scale);

  const result = battleResult(battle);
  const help = result
    ? `${result === 'won' ? 'Victory!' : 'Defeated.'}   Enter: continue`
    : aiming
      ? `${aiming.id}: pick a direction (orange tile or arrows), Esc to cancel`
      : 'move: blue tile or ←/→ (hold ↑/↓ for diagonals)   wait: space   skills: A, S, D';
  const room = currentRoom(run)!;
  hud.text = `Floor ${room.floor + 1} ${room.type}: ${room.encounter}   tick ${battle.tick}   ${help}`;
  for (const b of actionButtons) b.visible = canAct();
  SKILLS.forEach((s, i) => {
    // Base and effective windup (Haste), so players can work out breakpoints; cooldown if any.
    const windup = effectiveWindup(hero, s.action);
    const cd = cooldownLeft(battle, hero, s.action);
    const timing = `windup ${s.action.windup}${windup === s.action.windup ? '' : `→${windup}`}`;
    skillButtons[i]!.text = `[ ${s.label} · ${timing}${cd > 0 ? ` · cooldown ${cd}` : ''} ]`;
    skillButtons[i]!.alpha = cd > 0 ? 0.45 : 1;
  });
  restartButton.visible = !playing && !result;
  intentButton.visible = !result;
  intentButton.text = `[ T: ${showIntent ? 'hide' : 'show'} enemy intent ]`;
  continueButton.visible = !playing && !!result;
}

/**
 * Plays the current tick one action at a time (player first, then enemies by speed), then
 * keeps ticking on its own while the player is committed.
 */
async function advance(): Promise<void> {
  playing = true;
  for (;;) {
    /** The tile the player stepped off this tick, if any: stepping out of a hit as it lands is a dodge. */
    let steppedOff: Hex | undefined;
    for (const event of tickSteps(battle)) {
      shownEvent = event;
      render();
      if (event.type === 'move' && event.unitId === PLAYER_ID && event.moved) steppedOff = event.from;
      const off = steppedOff;
      const dodged = event.type === 'hit' && event.hits.length === 0 && off && event.tiles.some((t) => hexEquals(t, off));
      spawnPopups(popupLayer, app.ticker, event, battle.units.find((u) => u.id === event.unitId)?.pos, dodged ? hero.pos : undefined);
      if (event.type === 'hit' && event.hits.length > 0) {
        const hurt = event.hits.some((h) => h.unitId === PLAYER_ID);
        shake(hurt ? SHAKE_PX.hurt : event.hits.some((h) => h.interrupted) ? SHAKE_PX.interrupt : SHAKE_PX.hit);
      }
      await sleep(event.type === 'move' ? MOVE_EVENT_MS : EVENT_MS); // ponytail: fixed delay; await the event's animation once sprites exist
    }
    shownEvent = undefined;
    startEnemyActions();
    render();
    // Keep going while the player is committed or can't act (e.g. stunned).
    if (battleResult(battle) || isFreeToAct(hero)) break;
    await sleep(TICK_MS);
  }
  playing = false;
  render();
}

/** Shakes the board sideways, dying out over SHAKE_MS. */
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

function toggleIntent(): void {
  if (run.state !== 'fight') return;
  showIntent = !showIntent;
  render();
}

/** Starts the aimed skill, or a step, in `dir`. Blocked steps are ignored. */
function act(dir: Direction): void {
  if (!canAct()) return;
  const action = aiming ?? STEP;
  const to = hexAdd(hero.pos, HEX_DIRECTIONS[dir]!);
  if (action === STEP && !moveTargets(battle, PLAYER_ID).some((h) => hexEquals(h, to))) return;
  aiming = null;
  startAction(battle, PLAYER_ID, action, dir);
  void advance();
}

function tapTile(tile: Hex): void {
  const dir = hexDirection(hero.pos, tile);
  if (dir !== null) act(dir);
}

function wait(): void {
  if (!canAct()) return;
  aiming = null;
  void advance();
}

function toggleAim(action: ActionDef): void {
  if (!canAct() || cooldownLeft(battle, hero, action) > 0) return;
  aiming = aiming === action ? null : action;
  render();
}

startNewRun();
openTestFight();
app.renderer.on('resize', render);
window.addEventListener('keydown', (e) => {
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const dir = arrowDirection(e.code);
  const skill = SKILLS.find((s) => s.key === e.code);
  const digit = /^Digit([1-9])$/.exec(e.code);
  if (digit) {
    const i = Number(digit[1]) - 1;
    if (run.state === 'levelUp' || run.state === 'shop') {
      const option = menuOptions().filter((o) => !o.key)[i];
      if (option?.enabled) option.onPick();
    } else {
      const room = nextRooms(run)[i];
      if (room) pickRoom(room.id);
    }
  } else if (e.code === 'Enter') {
    if (run.state === 'fight') continueRun();
    else if (run.state === 'shop') menuPick(() => leaveShop(run));
    else if (run.state === 'won' || run.state === 'lost') startNewRun();
  } else if (dir !== undefined) act(dir);
  else if (e.code === 'Space') wait();
  else if (e.code === 'Escape' && aiming) {
    aiming = null;
    render();
  } else if (e.code === 'KeyR' && run.state === 'fight' && !battleResult(battle)) startFight();
  else if (e.code === 'KeyT') toggleIntent();
  else if (skill) toggleAim(skill.action);
});
