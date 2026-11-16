// Browser entry point: wires the battle logic to the view and to player input.

import { Application, Container, Text } from 'pixi.js';
import { AIMED_SHOT, BASH, SLASH, SMASH, STEP } from './content/actions.ts';
import {
  type ActionDef,
  battleResult,
  createBattle,
  getUnit,
  idleUnits,
  inArena,
  moveTargets,
  startAction,
  tick,
} from './logic/battle.ts';
import { type Direction, type Hex, HEX_DIRECTIONS, hexAdd, hexBoard, hexDirection, hexEquals } from './logic/hex.ts';
import { drawBattle, type TileInput } from './render/battleView.ts';

const PLAYER_ID = 'hero';
/** Delay between ticks while the player is committed to an action. */
const TICK_MS = 150;

/** Player skills: press the key (or tap the button), then pick a direction. */
const SKILLS = [
  { key: 'KeyA', label: 'A: slash', action: SLASH },
  { key: 'KeyS', label: 'S: bash (breaker)', action: BASH },
];

// Arrow keys: Left/Right pick a direction; hold Up or Down first to make it diagonal.
// Up/Down alone do nothing (pointy-top hexes have no straight up/down neighbor).
const ARROW_DIRS: Record<string, Direction> = {
  right: 0,
  'up-right': 1,
  'up-left': 2,
  left: 3,
  'down-left': 4,
  'down-right': 5,
};
const heldKeys = new Set<string>();

function arrowDirection(code: string): Direction | undefined {
  const side = code === 'ArrowLeft' ? 'left' : code === 'ArrowRight' ? 'right' : null;
  if (!side) return undefined;
  const vertical = heldKeys.has('ArrowUp') ? 'up-' : heldKeys.has('ArrowDown') ? 'down-' : '';
  return ARROW_DIRS[vertical + side];
}

// ponytail: demo only. Idle enemies repeat one attack in their facing direction.
// Replaced by enemy AI next.
const DEMO_ACTIONS: Record<string, ActionDef> = { goblin: SMASH, archer: AIMED_SHOT };

const battle = createBattle(hexBoard(4, 4, 6), [
  // Player starts bottom-left, enemies top-right (Pokémon-battle framing), facing each other.
  { id: PLAYER_ID, team: 'player', pos: { q: 1, r: 7 }, hp: 10, facing: 1 },
  { id: 'goblin', team: 'enemy', pos: { q: 7, r: 1 }, hp: 6, speed: 2, facing: 4 },
  { id: 'archer', team: 'enemy', pos: { q: 8, r: 2 }, hp: 4, speed: 1, facing: 4 },
]);
const hero = getUnit(battle, PLAYER_ID);
/** Skill waiting for a direction, or null when the next direction input is a step. */
let aiming: ActionDef | null = null;

function startEnemyActions(): void {
  for (const unit of idleUnits(battle)) {
    const action = DEMO_ACTIONS[unit.id];
    if (action) startAction(battle, unit.id, action);
  }
}

const app = new Application();
await app.init({ resizeTo: window, background: 0x15151c, antialias: true });
document.body.appendChild(app.canvas);

const style = { fill: 0xcccccc, fontSize: 16, fontFamily: 'monospace' };
const arena = new Container();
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
const buttons = [
  button('wait', 40, wait),
  ...SKILLS.map((s, i) => button(s.label, 66 + i * 26, () => toggleAim(s.action))),
];
app.stage.addChild(arena, hud, ...buttons);

function canAct(): boolean {
  return !hero.current && !battleResult(battle);
}

function render(): void {
  let input: TileInput | undefined;
  if (canAct()) {
    input = aiming
      ? {
          kind: 'attack',
          tiles: HEX_DIRECTIONS.map((d) => hexAdd(hero.pos, d)).filter((h) => inArena(battle, h)),
          onTap: tapTile,
        }
      : { kind: 'move', tiles: moveTargets(battle, PLAYER_ID), onTap: tapTile };
  }
  drawBattle(arena, battle, app.screen.width, app.screen.height, input);

  const result = battleResult(battle);
  const help = result
    ? `${result === 'won' ? 'Victory!' : 'Defeated.'}  (reload to restart)`
    : aiming
      ? `${aiming.id}: pick a direction (orange tile or arrows), Esc to cancel`
      : 'move: blue tile or ←/→ (hold ↑/↓ for diagonals)   wait: space   skills: A, S';
  hud.text = `tick ${battle.tick}   ${help}`;
  for (const b of buttons) b.visible = canAct();
}

/** Ends the current tick, then keeps going on its own while the player is committed. */
function advance(): void {
  tick(battle);
  startEnemyActions();
  render();
  if (hero.current && !battleResult(battle)) setTimeout(advance, TICK_MS);
}

/** Starts the aimed skill, or a step, in `dir`. Blocked steps are ignored. */
function act(dir: Direction): void {
  if (!canAct()) return;
  const action = aiming ?? STEP;
  const to = hexAdd(hero.pos, HEX_DIRECTIONS[dir]!);
  if (action === STEP && !moveTargets(battle, PLAYER_ID).some((h) => hexEquals(h, to))) return;
  aiming = null;
  startAction(battle, PLAYER_ID, action, dir);
  advance();
}

function tapTile(tile: Hex): void {
  const dir = hexDirection(hero.pos, tile);
  if (dir !== null) act(dir);
}

function wait(): void {
  if (!canAct()) return;
  aiming = null;
  advance();
}

function toggleAim(action: ActionDef): void {
  if (!canAct()) return;
  aiming = aiming === action ? null : action;
  render();
}

startEnemyActions();
render();
app.renderer.on('resize', render);
window.addEventListener('keyup', (e) => heldKeys.delete(e.code));
window.addEventListener('blur', () => heldKeys.clear()); // keyup is lost if focus leaves mid-press
window.addEventListener('keydown', (e) => {
  heldKeys.add(e.code);
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const dir = arrowDirection(e.code);
  const skill = SKILLS.find((s) => s.key === e.code);
  if (dir !== undefined) act(dir);
  else if (e.code === 'Space') wait();
  else if (e.code === 'Escape' && aiming) {
    aiming = null;
    render();
  } else if (skill) toggleAim(skill.action);
});
