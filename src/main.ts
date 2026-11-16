// Browser entry point. Rendering lives here; game logic does not.

import { Application, Container, Text } from 'pixi.js';
import { type ActionDef, createBattle, idleUnits, startAction, tick } from './logic/battle.ts';
import { hexBoard } from './logic/hex.ts';
import { drawBattle } from './render/battleView.ts';

// ponytail: demo only. Idle units auto-repeat one action so the clock is visible.
// Replaced by real player input and enemy AI when combat rules land.
const DEMO_ACTIONS: Record<string, ActionDef> = {
  hero: { id: 'strike', windup: 1, active: 1, recovery: 1 },
  goblin: { id: 'heavy', windup: 3, active: 1, recovery: 2 },
  archer: { id: 'aim', windup: 2, active: 1, recovery: 3 },
};

const battle = createBattle(hexBoard(4, 4, 6), [
  // Player starts bottom-left, enemies top-right (Pokémon-battle framing).
  { id: 'hero', team: 'player', pos: { q: 1, r: 7 } },
  { id: 'goblin', team: 'enemy', pos: { q: 7, r: 1 } },
  { id: 'archer', team: 'enemy', pos: { q: 8, r: 2 } },
]);

function startIdleActions(): void {
  for (const unit of idleUnits(battle)) {
    const action = DEMO_ACTIONS[unit.id];
    if (action) startAction(battle, unit.id, action);
  }
}

const app = new Application();
await app.init({ resizeTo: window, background: 0x15151c, antialias: true });
document.body.appendChild(app.canvas);

const arena = new Container();
const hud = new Text({ text: '', style: { fill: 0xcccccc, fontSize: 16, fontFamily: 'monospace' } });
hud.position.set(12, 12);
app.stage.addChild(arena, hud);

function render(): void {
  drawBattle(arena, battle, app.screen.width, app.screen.height);
  hud.text = `tick ${battle.tick}   [space / tap: next tick]`;
}

function step(): void {
  tick(battle);
  startIdleActions();
  render();
}

startIdleActions();
render();
app.renderer.on('resize', render);
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    step();
  }
});
app.canvas.addEventListener('pointerdown', step);
