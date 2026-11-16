// Browser entry point: wires the battle logic to the view and to player input.

import { Application, Container, Text } from 'pixi.js';
import { BASH, REND, SLASH, STEP } from './content/actions.ts';
import { ENCOUNTERS } from './content/encounters.ts';
import { arrowDirection } from './input/arrows.ts';
import { chooseAction } from './logic/ai.ts';
import {
  type ActionDef,
  type Battle,
  battleResult,
  createBattle,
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
import { drawBattle, type TileInput } from './render/battleView.ts';
import { spawnPopups } from './render/popups.ts';

const PLAYER_ID = 'hero';
/** Pause between automatic ticks while the player is committed to an action. */
const TICK_MS = 300;
/** How long each unit's action is shown before the next one resolves. Later: animation length. */
const EVENT_MS = 450;
/** Same, for a step: moves need less reading time than hits. */
const MOVE_EVENT_MS = 250;

/** Player skills: press the key (or tap the button), then pick a direction. */
const SKILLS = [
  { key: 'KeyA', label: 'A: slash', action: SLASH },
  { key: 'KeyS', label: 'S: bash (breaker, knockback)', action: BASH },
  { key: 'KeyD', label: 'D: rend (chip, bleed)', action: REND },
];

let encounterIndex = 0;
let battle: Battle;
let hero: Unit;
/** Skill waiting for a direction, or null when the next direction input is a step. */
let aiming: ActionDef | null = null;
/** True while a tick is being played back; input waits until it's done. */
let playing = false;
/** The action being shown right now, if any. */
let shownEvent: TickEvent | undefined;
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
const actionButtons = [
  button('wait', 40, wait),
  ...SKILLS.map((s, i) => button(s.label, 66 + i * 26, () => toggleAim(s.action))),
];
const fightButtons = [
  button('R: restart', 66 + SKILLS.length * 26 + 16, () => startEncounter(encounterIndex)),
  button('N: next fight', 66 + SKILLS.length * 26 + 42, () => startEncounter(encounterIndex + 1)),
];
app.stage.addChild(arena, popupLayer, hud, ...actionButtons, ...fightButtons);

function startEncounter(index: number): void {
  if (playing) return;
  encounterIndex = ((index % ENCOUNTERS.length) + ENCOUNTERS.length) % ENCOUNTERS.length;
  const encounter = ENCOUNTERS[encounterIndex]!;
  battle = createBattle(hexBoard(...encounter.board), encounter.units, encounter.obstacles);
  hero = getUnit(battle, PLAYER_ID);
  aiming = null;
  popupLayer.removeChildren().forEach((c) => c.destroy());
  startEnemyActions();
  render();
}

function canAct(): boolean {
  return !playing && isFreeToAct(hero) && !battleResult(battle);
}

function render(): void {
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
  drawBattle(arena, battle, app.screen.width, app.screen.height, input, shownEvent);
  popupLayer.position.copyFrom(arena.position);
  popupLayer.scale.copyFrom(arena.scale);

  const result = battleResult(battle);
  const help = result
    ? `${result === 'won' ? 'Victory!' : 'Defeated.'}  R: restart   N: next fight`
    : aiming
      ? `${aiming.id}: pick a direction (orange tile or arrows), Esc to cancel`
      : 'move: blue tile or ←/→ (hold ↑/↓ for diagonals)   wait: space   skills: A, S, D';
  hud.text = `${ENCOUNTERS[encounterIndex]!.name}   tick ${battle.tick}   ${help}`;
  for (const b of actionButtons) b.visible = canAct();
  for (const b of fightButtons) b.visible = !playing;
}

/**
 * Plays the current tick one action at a time (player first, then enemies by speed), then
 * keeps ticking on its own while the player is committed.
 */
async function advance(): Promise<void> {
  playing = true;
  for (;;) {
    for (const event of tickSteps(battle)) {
      shownEvent = event;
      render();
      spawnPopups(popupLayer, app.ticker, event, battle.units.find((u) => u.id === event.unitId)?.pos);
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
  if (!canAct()) return;
  aiming = aiming === action ? null : action;
  render();
}

startEncounter(0);
app.renderer.on('resize', render);
window.addEventListener('keydown', (e) => {
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const dir = arrowDirection(e.code);
  const skill = SKILLS.find((s) => s.key === e.code);
  if (dir !== undefined) act(dir);
  else if (e.code === 'Space') wait();
  else if (e.code === 'Escape' && aiming) {
    aiming = null;
    render();
  } else if (e.code === 'KeyR') startEncounter(encounterIndex);
  else if (e.code === 'KeyN') startEncounter(encounterIndex + 1);
  else if (skill) toggleAim(skill.action);
});
