// Arrow-key direction input. Importing this module starts tracking held keys.

import type { Direction } from '../logic/hex.ts';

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

export function arrowDirection(code: string): Direction | undefined {
  const side = code === 'ArrowLeft' ? 'left' : code === 'ArrowRight' ? 'right' : null;
  if (!side) return undefined;
  const vertical = heldKeys.has('ArrowUp') ? 'up-' : heldKeys.has('ArrowDown') ? 'down-' : '';
  return ARROW_DIRS[vertical + side];
}

window.addEventListener('keydown', (e) => heldKeys.add(e.code));
window.addEventListener('keyup', (e) => heldKeys.delete(e.code));
window.addEventListener('blur', () => heldKeys.clear()); // keyup is lost if focus leaves mid-press
