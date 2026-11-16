// Browser entry point. Rendering lives here; game logic does not.

import { Application, Container, Text } from 'pixi.js';
import { type ActionDef, createBattle, getUnit, idleUnits, moveTargets, startAction, tick } from './logic/battle.ts';
import { type Hex, hexBoard, hexEquals } from './logic/hex.ts';
import { drawBattle } from './render/battleView.ts';

const PLAYER_ID = 'hero';
// ponytail: placeholder timing until movement stats exist.
const STEP: ActionDef = { id: 'step', windup: 0, active: 1, recovery: 0, effect: 'move' };
/** Delay between ticks while the player is committed to an action. */
const TICK_MS = 150;

// Arrow keys: Left/Right step; hold Up or Down first to make it diagonal.
// Up/Down alone do nothing (pointy-top hexes have no straight up/down neighbor).
const STEP_DIRS: Record<string, Hex> = {
  left: { q: -1, r: 0 },
  right: { q: 1, r: 0 },
  'up-left': { q: 0, r: -1 },
  'up-right': { q: 1, r: -1 },
  'down-left': { q: -1, r: 1 },
  'down-right': { q: 0, r: 1 },
};
const heldKeys = new Set<string>();

function arrowStep(code: string): Hex | undefined {
  const side = code === 'ArrowLeft' ? 'left' : code === 'ArrowRight' ? 'right' : null;
  if (!side) return undefined;
  const vertical = heldKeys.has('ArrowUp') ? 'up-' : heldKeys.has('ArrowDown') ? 'down-' : '';
  return STEP_DIRS[vertical + side];
}

// ponytail: demo only. Idle enemies auto-repeat one action so the clock is visible.
// Replaced by enemy AI when combat rules land.
const DEMO_ACTIONS: Record<string, ActionDef> = {
  goblin: { id: 'heavy', windup: 3, active: 1, recovery: 2 },
  archer: { id: 'aim', windup: 2, active: 1, recovery: 3 },
};

const battle = createBattle(hexBoard(4, 4, 6), [
  // Player starts bottom-left, enemies top-right (Pokémon-battle framing).
  { id: PLAYER_ID, team: 'player', pos: { q: 1, r: 7 } },
  { id: 'goblin', team: 'enemy', pos: { q: 7, r: 1 } },
  { id: 'archer', team: 'enemy', pos: { q: 8, r: 2 } },
]);
const hero = getUnit(battle, PLAYER_ID);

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
const waitButton = new Text({ text: '[ wait ]', style: { ...style, fill: 0xffffff } });
waitButton.position.set(12, 40);
waitButton.eventMode = 'static';
waitButton.cursor = 'pointer';
waitButton.on('pointertap', wait);
app.stage.addChild(arena, hud, waitButton);

function render(): void {
  const input = hero.current ? undefined : { tiles: moveTargets(battle, PLAYER_ID), onTap: move };
  drawBattle(arena, battle, app.screen.width, app.screen.height, input);
  hud.text = `tick ${battle.tick}   move: tap a blue tile, or ←/→ (hold ↑/↓ for diagonals)   wait: space or [wait]`;
  waitButton.visible = !hero.current;
}

/** Ends the current tick, then keeps going on its own while the player is committed. */
function advance(): void {
  tick(battle);
  startEnemyActions();
  render();
  if (hero.current) setTimeout(advance, TICK_MS);
}

function move(to: Hex): void {
  if (hero.current) return;
  startAction(battle, PLAYER_ID, STEP, to);
  advance();
}

function wait(): void {
  if (!hero.current) advance();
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
  const dir = arrowStep(e.code);
  if (dir) {
    const to = { q: hero.pos.q + dir.q, r: hero.pos.r + dir.r };
    // Blocked or off-board directions are ignored.
    if (!hero.current && moveTargets(battle, PLAYER_ID).some((h) => hexEquals(h, to))) move(to);
  } else if (e.code === 'Space') {
    wait();
  }
});
